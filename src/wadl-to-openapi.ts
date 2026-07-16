#!/usr/bin/env node
/*
 * Copyright 2026 Canonical Ltd.  This software is licensed under the
 * GNU Affero General Public License version 3 (see the file LICENSE).
 *
 * Standalone converter: fetch a Launchpad WADL description from a running
 * Launchpad instance (launchpad.net by default) and emit an equivalent
 * OpenAPI 3.0 specification as YAML or JSON.
 *
 * Launchpad exposes a hypermedia web service: resource URLs are discovered at
 * runtime from the service root and from links in other resources, rather than
 * being fixed URI templates. The conversion models each WADL `resource_type`
 * as follows:
 *
 *   - Top-level collections reachable from the service root keep their concrete
 *     path (e.g. `/branches`).
 *   - Every other resource type is modelled with a single templated path
 *     parameter (e.g. `/{branch}`) standing for the runtime URL path of a
 *     resource of that type.
 *   - A named operation (invoked by adding a `ws.op` query argument to a
 *     resource URL) is emitted as a distinct sub-path for uniqueness, with
 *     `ws.op` kept as a required, fixed-value query parameter.
 *
 * WADL JSON representations (`*-full`, `*-diff`, `*-page`, ...) become reusable
 * schemas under `components/schemas`.
 *
 * Runs on Node >= 20 (native fetch) or Bun. No Launchpad checkout required.
 */

import { XMLParser } from "fast-xml-parser";
import { stringify as stringifyYaml } from "yaml";
import { writeFileSync } from "node:fs";
import { readFile } from "node:fs/promises";

const WADL_ACCEPT = "application/vd.sun.wadl+xml";

const SPECIAL_RESOURCE_TYPES: Record<string, true> = {
  "service-root": true,
  HostedFile: true,
  ScalarValue: true,
};

// ---------------------------------------------------------------------------
// XML helpers
// ---------------------------------------------------------------------------

type XmlNode = Record<string, unknown>;

/** Coerce a possibly-undefined / single / array value into an array. */
function asArray<T>(value: T | T[] | undefined | null): T[] {
  if (value === undefined || value === null) return [];
  return Array.isArray(value) ? value : [value];
}

/** Return the first element of a possibly-array value. */
function first<T>(value: T | T[] | undefined | null): T | undefined {
  if (value === undefined || value === null) return undefined;
  return Array.isArray(value) ? value[0] : value;
}

/** Read an XML attribute (stored with the `@_` prefix). */
function attr(node: unknown, name: string): string | undefined {
  if (!node || typeof node !== "object") return undefined;
  const value = (node as XmlNode)[`@_${name}`];
  return value === undefined ? undefined : String(value);
}

/** Recursively collect all text content beneath a node (like itertext). */
function collectText(node: unknown, out: string[]): void {
  if (node === null || node === undefined) return;
  if (typeof node === "string" || typeof node === "number") {
    out.push(String(node));
    return;
  }
  if (Array.isArray(node)) {
    for (const item of node) collectText(item, out);
    return;
  }
  if (typeof node === "object") {
    for (const [key, value] of Object.entries(node as XmlNode)) {
      if (key.startsWith("@_")) continue; // skip attributes
      collectText(value, out);
    }
  }
}

function collapse(text: string | undefined): string | undefined {
  if (text === undefined) return undefined;
  const cleaned = text.replace(/\s+/g, " ").trim();
  return cleaned || undefined;
}

/** Plain-text documentation from an element's `doc` child, if any. */
function docText(node: unknown): string | undefined {
  const doc = first((node as XmlNode | undefined)?.doc);
  if (doc === undefined) return undefined;
  const out: string[] = [];
  collectText(doc, out);
  return collapse(out.join(" "));
}

/** Representation id referenced by an href like `.../#branch-full`. */
function representationId(href: string | undefined): string | undefined {
  if (!href) return undefined;
  return href.includes("#") ? href.split("#", 2)[1] : undefined;
}

// ---------------------------------------------------------------------------
// OpenAPI types (loose)
// ---------------------------------------------------------------------------

type OpenApiSchema = Record<string, unknown>;
type OpenApiOperation = Record<string, unknown>;
type OpenApiPathItem = Record<string, OpenApiOperation>;

const VALID_METHODS: Record<string, true> = {
  get: true,
  put: true,
  post: true,
  delete: true,
  patch: true,
  head: true,
  options: true,
  trace: true,
};

// ---------------------------------------------------------------------------
// Converter
// ---------------------------------------------------------------------------

class Converter {
  private readonly application: XmlNode;
  private readonly version: string;
  private readonly representations = new Map<string, XmlNode>();
  private readonly resourceTypes = new Map<string, XmlNode>();
  private readonly schemas: Record<string, OpenApiSchema> = {};
  private readonly toplevel = new Map<string, string>();

  constructor(application: XmlNode, version: string) {
    this.application = application;
    this.version = version;
    for (const rep of asArray<XmlNode>(
      application.representation as XmlNode[],
    )) {
      const id = attr(rep, "id");
      if (id) this.representations.set(id, rep);
    }
    for (const rt of asArray<XmlNode>(application.resource_type as XmlNode[])) {
      const id = attr(rt, "id");
      if (id) this.resourceTypes.set(id, rt);
    }
    this.buildSchemas();
    this.buildToplevel();
  }

  // -- schemas --------------------------------------------------------------

  private paramSchema(param: XmlNode): OpenApiSchema {
    const name = attr(param, "name");
    const hasLink = param.link !== undefined;
    const linkNode = first(param.link);
    const options = asArray<XmlNode>(param.option as XmlNode[]);
    const schema: OpenApiSchema = {};
    if (hasLink) {
      schema.type = "string";
      schema.format = "uri";
      const target =
        linkNode && typeof linkNode === "object"
          ? representationId(attr(linkNode, "resource_type"))
          : undefined;
      if (target) schema["x-lp-resource-type"] = target;
    } else if (options.length > 0) {
      schema.type = "string";
      schema.enum = options.map((o) => attr(o, "value"));
    } else if (name === "total_size" || name === "start") {
      schema.type = "integer";
    } else if (name === "entries") {
      schema.type = "array";
      schema.items = { type: "object" };
    } else {
      schema.type = "string";
    }
    const description = docText(param);
    if (description) schema.description = description;
    return schema;
  }

  private representationSchema(rep: XmlNode): OpenApiSchema {
    const properties: Record<string, OpenApiSchema> = {};
    const required: string[] = [];
    for (const param of asArray<XmlNode>(rep.param as XmlNode[])) {
      const path = attr(param, "path") ?? "";
      if (path.includes("[*]")) continue; // describes links inside entries
      const name = attr(param, "name");
      if (!name) continue;
      properties[name] = this.paramSchema(param);
      if (attr(param, "required") === "true") required.push(name);
    }
    const schema: OpenApiSchema = { type: "object" };
    if (Object.keys(properties).length > 0) schema.properties = properties;
    if (required.length > 0) schema.required = required;
    return schema;
  }

  private buildSchemas(): void {
    for (const [id, rep] of this.representations) {
      if (attr(rep, "mediaType") === "application/json") {
        this.schemas[id] = this.representationSchema(rep);
      }
    }
  }

  private schemaRef(id: string | undefined): OpenApiSchema | undefined {
    if (id && id in this.schemas) {
      return { $ref: `#/components/schemas/${id}` };
    }
    return undefined;
  }

  // -- top-level collections ------------------------------------------------

  private buildToplevel(): void {
    const serviceRoot = this.representations.get("service-root-json");
    if (!serviceRoot) return;
    for (const param of asArray<XmlNode>(serviceRoot.param as XmlNode[])) {
      const linkNode = first(param.link);
      if (!linkNode || typeof linkNode !== "object") continue;
      const target = representationId(attr(linkNode, "resource_type"));
      if (!target) continue;
      let segment = attr(param, "name") ?? "";
      for (const suffix of ["_collection_link", "_link"]) {
        if (segment.endsWith(suffix)) {
          segment = segment.slice(0, -suffix.length);
          break;
        }
      }
      this.toplevel.set(target, segment);
    }
  }

  // -- methods / paths ------------------------------------------------------

  private static allRequestParams(request: XmlNode): XmlNode[] {
    const params = asArray<XmlNode>(request.param as XmlNode[]);
    for (const rep of asArray<XmlNode>(request.representation as XmlNode[])) {
      params.push(...asArray<XmlNode>(rep.param as XmlNode[]));
    }
    return params;
  }

  private static methodWsop(method: XmlNode): string | undefined {
    const request = first(method.request) as XmlNode | undefined;
    if (!request) return undefined;
    for (const param of Converter.allRequestParams(request)) {
      if (attr(param, "name") === "ws.op") return attr(param, "fixed");
    }
    return undefined;
  }

  private static wsopParameter(value: string): OpenApiSchema {
    return {
      name: "ws.op",
      in: "query",
      required: true,
      description: "The name of the operation being invoked.",
      schema: { type: "string", enum: [value] },
    };
  }

  private namedOpParamsAndBody(method: XmlNode): {
    parameters: OpenApiSchema[];
    requestBody?: OpenApiSchema;
  } {
    const request = first(method.request) as XmlNode | undefined;
    const parameters: OpenApiSchema[] = [];
    const bodyProperties: Record<string, OpenApiSchema> = {};
    const bodyRequired: string[] = [];
    const rep = request
      ? (first(request.representation) as XmlNode | undefined)
      : undefined;
    const formEncoded =
      rep !== undefined &&
      attr(rep, "mediaType") === "application/x-www-form-urlencoded";
    const source = rep ?? request;
    const sourceParams = source
      ? asArray<XmlNode>(source.param as XmlNode[])
      : [];
    for (const param of sourceParams) {
      const name = attr(param, "name");
      if (!name || name === "ws.op") continue;
      const schema = this.paramSchema(param);
      if (formEncoded) {
        bodyProperties[name] = schema;
        if (attr(param, "required") === "true") bodyRequired.push(name);
      } else {
        const openapiParam: OpenApiSchema = { name, in: "query" };
        if (attr(param, "required") === "true") openapiParam.required = true;
        const description = schema.description;
        delete schema.description;
        if (description) openapiParam.description = description;
        openapiParam.schema = schema;
        parameters.push(openapiParam);
      }
    }
    let requestBody: OpenApiSchema | undefined;
    if (formEncoded && Object.keys(bodyProperties).length > 0) {
      const bodySchema: OpenApiSchema = {
        type: "object",
        properties: bodyProperties,
      };
      if (bodyRequired.length > 0) bodySchema.required = bodyRequired;
      requestBody = {
        required: true,
        content: {
          "application/x-www-form-urlencoded": { schema: bodySchema },
        },
      };
    }
    return { parameters, requestBody };
  }

  private responseRef(method: XmlNode): OpenApiSchema | undefined {
    const response = first(method.response) as XmlNode | undefined;
    if (!response) return undefined;
    for (const rep of asArray<XmlNode>(response.representation as XmlNode[])) {
      const ref = this.schemaRef(representationId(attr(rep, "href")));
      if (ref) return ref;
    }
    return undefined;
  }

  private static okResponse(
    ref: OpenApiSchema | undefined,
    description = "Successful response",
  ): OpenApiSchema {
    const response: OpenApiSchema = { description };
    if (ref) response.content = { "application/json": { schema: ref } };
    return response;
  }

  private requestBodyRef(method: XmlNode): OpenApiSchema | undefined {
    const request = first(method.request) as XmlNode | undefined;
    if (!request) return undefined;
    const rep = first(request.representation) as XmlNode | undefined;
    if (!rep) return undefined;
    const ref = this.schemaRef(representationId(attr(rep, "href")));
    if (!ref) return undefined;
    return {
      required: true,
      content: { "application/json": { schema: ref } },
    };
  }

  private buildPaths(): Record<string, OpenApiPathItem> {
    const paths: Record<string, OpenApiPathItem> = {};
    if (this.resourceTypes.has("service-root")) {
      paths["/"] = {
        get: {
          tags: ["service-root"],
          summary: "The root of the web service.",
          operationId: "service-root-get",
          responses: {
            "200": Converter.okResponse(this.schemaRef("service-root-json")),
          },
        },
      };
    }

    for (const [rtId, resourceType] of this.resourceTypes) {
      if (SPECIAL_RESOURCE_TYPES[rtId] || rtId.endsWith("-page-resource")) {
        continue;
      }
      const isToplevel = this.toplevel.has(rtId);
      const base = isToplevel ? `/${this.toplevel.get(rtId)}` : `/{${rtId}}`;
      const pathParam: OpenApiSchema | undefined = isToplevel
        ? undefined
        : {
            name: rtId,
            in: "path",
            required: true,
            description: `URL path segment identifying the ${rtId} resource.`,
            schema: { type: "string" },
          };
      const rtDoc = docText(resourceType);
      for (const method of asArray<XmlNode>(
        resourceType.method as XmlNode[],
      )) {
        const httpMethod = (attr(method, "name") ?? "").toLowerCase();
        if (!VALID_METHODS[httpMethod]) continue;
        const operationId = attr(method, "id");
        const wsop = Converter.methodWsop(method);
        if (wsop !== undefined) {
          const key = `${base}/${wsop}`;
          const { parameters, requestBody } =
            this.namedOpParamsAndBody(method);
          const operation: OpenApiOperation = { tags: [rtId] };
          const summary = docText(method);
          if (summary) {
            operation.summary = summary.slice(0, 120);
            operation.description = summary;
          }
          if (operationId) operation.operationId = operationId;
          operation.parameters = [
            ...(pathParam ? [pathParam] : []),
            Converter.wsopParameter(wsop),
            ...parameters,
          ];
          if (requestBody) operation.requestBody = requestBody;
          operation.responses = {
            "200": Converter.okResponse(this.responseRef(method)),
          };
          (paths[key] ??= {})[httpMethod] = operation;
        } else {
          const operation: OpenApiOperation = { tags: [rtId] };
          if (rtDoc) operation.summary = rtDoc.slice(0, 120);
          if (operationId) operation.operationId = operationId;
          if (pathParam) operation.parameters = [pathParam];
          const requestBody = this.requestBodyRef(method);
          if (requestBody) operation.requestBody = requestBody;
          if (httpMethod === "delete") {
            operation.responses = {
              "200": { description: "Resource deleted." },
            };
          } else {
            operation.responses = {
              "200": Converter.okResponse(this.responseRef(method)),
            };
          }
          (paths[base] ??= {})[httpMethod] = operation;
        }
      }
    }
    return paths;
  }

  // -- assembly -------------------------------------------------------------

  private info(): OpenApiSchema {
    const descriptionParts: string[] = [];
    for (const doc of asArray<XmlNode>(this.application.doc as XmlNode[])) {
      const title = attr(doc, "title");
      const out: string[] = [];
      collectText(doc, out);
      const body = collapse(out.join(" "));
      if (!body) continue;
      if (title === "About this service") {
        descriptionParts.unshift(body);
      } else if (title) {
        descriptionParts.push(`**${title}**\n\n${body}`);
      }
    }
    descriptionParts.push(
      "Generated from the Launchpad WADL description. Launchpad exposes a " +
        "hypermedia web service: resource URLs are discovered at runtime from " +
        "the service root and from links in other resources. Templated path " +
        "parameters (e.g. `/{branch}`) stand for the runtime URL path of a " +
        "resource of that type. Named operations are invoked by sending the " +
        "documented HTTP method to the resource URL with a `ws.op` query " +
        "argument; each is shown here as a sub-path for uniqueness.",
    );
    return {
      title: "Launchpad Web Service API",
      version: this.version,
      description: descriptionParts.join("\n\n"),
    };
  }

  private tags(paths: Record<string, OpenApiPathItem>): OpenApiSchema[] {
    const seen = new Set<string>();
    for (const item of Object.values(paths)) {
      for (const operation of Object.values(item)) {
        for (const tag of (operation.tags as string[]) ?? []) seen.add(tag);
      }
    }
    return [...seen].sort().map((name) => ({ name }));
  }

  build(): OpenApiSchema {
    const paths = this.buildPaths();
    const resources = first(this.application.resources) as XmlNode | undefined;
    const baseUrl = (attr(resources, "base") ?? "").replace(/\/$/, "");
    return {
      openapi: "3.0.3",
      info: this.info(),
      servers: [{ url: baseUrl }],
      tags: this.tags(paths),
      paths,
      components: { schemas: this.schemas },
    };
  }
}

// ---------------------------------------------------------------------------
// WADL parsing / fetching
// ---------------------------------------------------------------------------

function parseWadl(xml: string): XmlNode {
  // Strip the internal DTD subset (defines only `nbsp`) and neutralise the
  // one non-standard entity so a plain XML parser accepts the document.
  // Also flatten the xhtml markup inside every <wadl:doc> into ordered plain
  // text: fast-xml-parser does not preserve document order across mixed
  // content, so we collapse it here (on the raw string) where order is intact.
  const cleaned = xml
    .replace(/<!DOCTYPE[\s\S]*?\]>/, "")
    .replace(/&nbsp;/g, " ")
    .replace(
      /(<wadl:doc\b[^>]*>)([\s\S]*?)(<\/wadl:doc>)/g,
      (_match, open: string, inner: string, close: string) =>
        open + inner.replace(/<[^>]+>/g, " ") + close,
    );
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@_",
    removeNSPrefix: true,
    parseTagValue: false,
    parseAttributeValue: false,
    trimValues: true,
    processEntities: true,
    isArray: (name) =>
      [
        "param",
        "method",
        "option",
        "representation",
        "resource_type",
        "doc",
        "link",
        "resource",
        "response",
      ].includes(name),
  });
  const parsed = parser.parse(cleaned) as XmlNode;
  const application = parsed.application as XmlNode | undefined;
  if (!application) {
    throw new Error("not a WADL document: missing <application> root element");
  }
  return application;
}

function apiBaseUrl(options: CliOptions): string {
  if (options.apiUrl) {
    return options.apiUrl.endsWith("/") ? options.apiUrl : `${options.apiUrl}/`;
  }
  let host = options.instance;
  if (host.includes("://")) host = new URL(host).host;
  if (!host.startsWith("api.")) host = `api.${host}`;
  return `https://${host}/${options.version}/`;
}

async function fetchWadl(options: CliOptions): Promise<string> {
  const url = apiBaseUrl(options);
  const response = await fetch(url, {
    headers: { Accept: WADL_ACCEPT },
    redirect: "follow",
  });
  if (!response.ok) {
    throw new Error(`fetch ${url} failed: HTTP ${response.status}`);
  }
  return await response.text();
}

// ---------------------------------------------------------------------------
// CLI
// ---------------------------------------------------------------------------

interface CliOptions {
  instance: string;
  version: string;
  input?: string;
  output?: string;
  format: "yaml" | "json";
  apiUrl?: string;
}

const USAGE = `launchpad-wadl-to-openapi - convert a Launchpad WADL to OpenAPI 3.0

Usage:
  launchpad-wadl-to-openapi [options]

Options:
  --instance <host>     Launchpad instance (default: launchpad.net).
                        The API host "api.<host>" is derived automatically.
  --version <ver>       API version: 1.0 | beta | devel (default: devel).
  --api-url <url>       Full API root URL, overrides --instance/--version
                        (e.g. https://api.launchpad.net/devel/).
  --input <file>        Read WADL from a local file instead of fetching.
  --output <file>, -o   Write to a file (default: stdout).
  --format <fmt>        Output format: yaml | json (default: yaml).
  --help, -h            Show this help.

Examples:
  # Production devel API as OpenAPI YAML
  launchpad-wadl-to-openapi --instance launchpad.net --version devel -o launchpad-devel.openapi.yaml

  # Stable 1.0 API as JSON
  launchpad-wadl-to-openapi --version 1.0 --format json -o launchpad-1.0.openapi.json

  # Convert a WADL file you already have
  launchpad-wadl-to-openapi --input development.wadl -o out.yaml
`;

function parseArgs(argv: string[]): CliOptions {
  const options: CliOptions = {
    instance: "launchpad.net",
    version: "devel",
    format: "yaml",
  };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const next = () => {
      const value = argv[++i];
      if (value === undefined) throw new Error(`missing value for ${arg}`);
      return value;
    };
    switch (arg) {
      case "--instance":
        options.instance = next();
        break;
      case "--version":
        options.version = next();
        break;
      case "--api-url":
        options.apiUrl = next();
        break;
      case "--input":
        options.input = next();
        break;
      case "--output":
      case "-o":
        options.output = next();
        break;
      case "--format": {
        const value = next();
        if (value !== "yaml" && value !== "json") {
          throw new Error(`invalid --format: ${value} (use yaml or json)`);
        }
        options.format = value;
        break;
      }
      case "--help":
      case "-h":
        process.stdout.write(USAGE);
        process.exit(0);
      // eslint-disable-next-line no-fallthrough
      default:
        throw new Error(`unknown argument: ${arg}`);
    }
  }
  return options;
}

function render(spec: OpenApiSchema, format: "yaml" | "json"): string {
  if (format === "json") return `${JSON.stringify(spec, null, 2)}\n`;
  return stringifyYaml(spec, { lineWidth: 0 });
}

function resolveVersion(options: CliOptions, application: XmlNode): string {
  if (options.apiUrl || options.input) {
    const resources = first(application.resources) as XmlNode | undefined;
    const base = (attr(resources, "base") ?? "").replace(/\/$/, "");
    if (base) return base.split("/").pop() ?? options.version;
  }
  return options.version;
}

async function main(): Promise<void> {
  const options = parseArgs(process.argv.slice(2));
  const xml = options.input
    ? await readFile(options.input, "utf8")
    : await fetchWadl(options);
  const application = parseWadl(xml);
  const version = resolveVersion(options, application);
  const spec = new Converter(application, version).build();
  const text = render(spec, options.format);
  if (options.output) {
    writeFileSync(options.output, text);
    process.stderr.write(
      `Wrote ${options.format.toUpperCase()} for version ${version} to ${options.output}\n`,
    );
  } else {
    process.stdout.write(text);
  }
}

main().catch((error: unknown) => {
  process.stderr.write(
    `error: ${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exit(1);
});
