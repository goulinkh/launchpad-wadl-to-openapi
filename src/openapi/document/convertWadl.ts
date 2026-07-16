import { Result } from "better-result";
import type { WadlApplication, WadlNode } from "#wadl";
import { OPENAPI_VERSION } from "../constants.ts";
import { ConversionError } from "../errors.ts";
import buildPaths from "../paths/buildPaths.ts";
import type { OpenApiDocument } from "../types.ts";
import firstChild from "../xml/firstChild.ts";
import readAttr from "../xml/readAttr.ts";
import buildContext from "./buildContext.ts";
import buildInfo from "./buildInfo.ts";
import buildTags from "./buildTags.ts";

/**
 * Convert a parsed WADL application into an OpenAPI 3.0 document.
 *
 * Indexes the WADL tree, builds component schemas and paths, and assembles the
 * document. `servers[0].url` comes from the WADL `resources/@base`; `version`
 * overrides `info.version`, otherwise the last path segment of the base is
 * used. `serviceRootLinks` (the runtime service-root JSON link map) lets
 * top-level collections resolve to their real, often irregular, URLs. Returns
 * a `ConversionError` when the tree contains no resource types (i.e. it is not
 * a Launchpad web service description).
 */
export default function convertWadl(
  application: WadlApplication,
  version?: string,
  serviceRootLinks?: Record<string, string>,
): Result<OpenApiDocument, ConversionError> {
  const resources = firstChild(application.resources as WadlNode | WadlNode[]);
  const base = (readAttr(resources, "base") ?? "").replace(/\/$/, "");
  const context = buildContext(application, serviceRootLinks, base);
  if (Object.keys(context.resourceTypes).length === 0) {
    return Result.err(
      new ConversionError({
        message:
          "WADL contains no resource types; not a Launchpad web service description",
      }),
    );
  }
  const resolvedVersion =
    /* v8 ignore next -- split() always yields a non-empty array, so at(-1) is defined */
    version ?? (base.split("/").at(-1) ?? "");
  const paths = buildPaths(context);
  return Result.ok({
    openapi: OPENAPI_VERSION,
    info: buildInfo(application, resolvedVersion),
    servers: [{ url: base }],
    tags: buildTags(paths),
    paths,
    components: { schemas: context.schemas },
  });
}
