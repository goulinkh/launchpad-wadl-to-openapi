### Initial Project Setup

Source: https://github.com/scalar/scalar/blob/main/CLAUDE.md

Run these commands to install dependencies and build all packages for the first time.

```bash
pnpm install
pnpm build:packages
```

--------------------------------

### Run Development Server

Source: https://github.com/scalar/scalar/blob/main/examples/nextjs-api-reference/README.md

Commands to start the Next.js development server.

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

--------------------------------

### Provide Custom SDK Installation Instructions with x-scalar-sdk-installation

Source: https://github.com/scalar/scalar/blob/main/documentation/openapi.md

Use `x-scalar-sdk-installation` to specify custom SDK installation instructions for different languages. This replaces generic HTTP client examples in the introduction.

```yaml
openapi: 3.1.0
info:
  title: Example
  version: 1.0
  x-scalar-sdk-installation:
  - lang: TypeScript
    description: |-
      Install our **Custom SDK** from npm:

      ```sh
      npm install @your-awesome-company/sdk
      ```
  - lang: Java
    description: |-
      Add the dependency with Maven:

      ```xml
      <dependency>
        <groupId>com.your-awesome-company</groupId>
        <artifactId>sdk</artifactId>
        <version>1.0.0</version>
      </dependency>
      ```

      …or with Gradle:

      ```groovy
      implementation 'com.your-awesome-company:sdk:1.0.0'
      ```
```

--------------------------------

### Install dependencies

Source: https://github.com/scalar/scalar/blob/main/integrations/django-ninja/playground/README.md

Command to install the required Python packages for the project.

```bash
pip install -r requirements.txt
```

--------------------------------

### Run the application

Source: https://github.com/scalar/scalar/blob/main/integrations/django-ninja/playground/README.md

Command to start the Django development server.

```bash
python manage.py runserver
```

--------------------------------

### Fastify Server Example

Source: https://github.com/scalar/scalar/blob/main/documentation/integrations/fastify.md

Example JavaScript file (`index.js`) demonstrating a basic Fastify server setup with a root route.

```javascript
// index.js
import Fastify from 'fastify'

// Instantiate the framework
const fastify = Fastify({
  logger: true,
})

// Declare a route
fastify.get('/', function (request, reply) {
  reply.send({ hello: 'world' })
})

// Run the server
fastify.listen({ port: 3000 }, function (err, address) {
  if (err) {
    fastify.log.error(err)
    process.exit(1)
  }

  console.log(`Fastify is now listening on ${address}`)
})
```

--------------------------------

### Scalar Config File Example

Source: https://github.com/scalar/scalar/blob/main/documentation/migration/stoplight.md

Example of a `scalar.config.json` file to define OpenAPI documents and guides for a Scalar project.

```json
{  "$schema": "https://registry.scalar.com/@scalar/schemas/config",  "scalar": "2.0.0",  "siteConfig": {    "subdomain": "name-of-your-api"  },  "navigation": {    "routes": {      "/": {        "type": "group",        "title": "Train Travel API",        "children": {          "/guides": {            "type": "group",            "title": "Guides",            "children": {              "getting-started": {                "type": "page",                "filepath": "docs/getting-started.md",                "title": "Getting Started"              }            }          },          "/api": {            "type": "openapi",            "url": "openapi.yaml",            "title": "API Reference"          }        }      }    }  }}
```

--------------------------------

### Installation

Source: https://github.com/scalar/scalar/blob/main/examples/nestjs/nestjs-api-reference-fastify/README.md

Install project dependencies.

```bash
$ npm install
```

--------------------------------

### Setup

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/agent/sdk.md

Initialize the Scalar Agent SDK with your personal token and create an installation reference.

```python
from scalar_agent import agent_scalar

scalar = agent_scalar(token="your-personal-token")
installation = scalar.installation("your-installation-id")
```

--------------------------------

### Install a published Go module

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/sdks/publishing/go.md

Consumers can install the module using the standard go get command referencing the specific version tag.

```bash
go get github.com/acme/acme-go@v1.2.3
```

--------------------------------

### Create a new React project (optional)

Source: https://github.com/scalar/scalar/blob/main/documentation/integrations/react.md

Commands to navigate into the new project directory, install dependencies, and start the development server.

```bash
cd my-awesome-app
pnpm install
pnpm run dev
```

--------------------------------

### Installation

Source: https://github.com/scalar/scalar/blob/main/integrations/docusaurus/playground/README.md

Install project dependencies.

```bash
$ yarn
```

--------------------------------

### Installation

Source: https://github.com/scalar/scalar/blob/main/packages/galaxy/README.md

Install the @scalar/galaxy package using npm.

```bash
npm install @scalar/galaxy
```

--------------------------------

### Example

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/docs/content/html-css-js.md

Example configuration for adding a custom CSS file to the documentation site.

```json
// scalar.config.json
{
  "$schema": "https://registry.scalar.com/@scalar/schemas/config",
  "scalar": "2.0.0",
  "siteConfig": {
    "head": {
      "styles": [
        {
          "path": "documentation/assets/styles.css"
        }
      ]
    }
  }
}
```

--------------------------------

### Python Project Setup

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/agent/examples/revenue-dashboard.md

Commands to initialize a Python virtual environment and install necessary dependencies for the Python agent.

```bash
mkdir revenue-dashboard && cd revenue-dashboard
python3 -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install "scalar-agent[openai]" python-dotenv
```

--------------------------------

### Setup

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/agent/sdk.md

Initialize the Scalar Agent SDK with your personal token and create an installation reference.

```ts
import { agentScalar } from '@scalar/agent'

const scalar = agentScalar({
  token: 'your-personal-token',
})

const installation = await scalar.installation('your-installation-id')
```

--------------------------------

### TypeScript Project Setup

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/agent/examples/revenue-dashboard.md

Commands to initialize a Node.js project and install necessary dependencies for the TypeScript agent.

```bash
mkdir revenue-dashboard && cd revenue-dashboard
npm init -y
npm install @scalar/agent ai @ai-sdk/openai dotenv tsx
```

--------------------------------

### Example

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/docs/content/html-css-js.md

Example configuration for adding a custom JavaScript file to the documentation site.

```json
// scalar.config.json
{
  "$schema": "https://registry.scalar.com/@scalar/schemas/config",
  "scalar": "2.0.0",
  "siteConfig": {
    "head": {
      "scripts": [
        {
          "path": "documentation/assets/analytics.js",
          "tagPosition": "bodyClose"
        }
      ]
    }
  }
}
```

--------------------------------

### Quick start

Source: https://github.com/scalar/scalar/blob/main/packages/json-magic/README.md

Example demonstrating how to use `createMagicProxy` and `getRaw` to resolve internal references in an object.

```ts
import { createMagicProxy, getRaw } from '@scalar/json-magic/magic-proxy'

const result = createMagicProxy({
  a: 'hello',
  b: {
    $ref: '#/a'
  }
})

/**
 * Output:
 * {
 *  a: 'hello',
 *  b: {
 *    $ref: '#/a',
 *    '$ref-value': 'hello'
 *  }
 * }
 */
console.log(result)

const rawObject = getRaw(result)
/**
 * {
 *  a: 'hello',
 *  b: {
 *    $ref: '#/a'
 *  }
 * }
 */
console.log(rawObject)
```

--------------------------------

### Run the application

Source: https://github.com/scalar/scalar/blob/main/integrations/fastapi/playground/README.md

Command to start the FastAPI application using uvicorn with auto-reload enabled.

```bash
uvicorn main:app --reload
```

--------------------------------

### Installation

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/docs/deployment/cli.md

Install the Scalar CLI globally

```bash
npm install -g @scalar/cli
```

--------------------------------

### Install Void Server

Source: https://github.com/scalar/scalar/blob/main/packages/void-server/README.md

Install the Void Server package using npm.

```bash
npm add @scalar/void-server
```

--------------------------------

### Example scalar.config.json

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/docs/content/html-css-js.md

An example `scalar.config.json` showing how to configure head elements with links.

```json
// scalar.config.json
{
  "$schema": "https://registry.scalar.com/@scalar/schemas/config",
  "scalar": "2.0.0",
  "siteConfig": {
    "head": {
      "links": [
        {
          "rel": "icon",
          "type": "image/png",
          "href": "/favicon.png"
        },
        {
          "rel": "preconnect",
          "href": "https://fonts.googleapis.com"
        }
      ]
    }
  }
}
```

--------------------------------

### Installation

Source: https://github.com/scalar/scalar/blob/main/documentation/server-side-rendering.md

Install the server-side rendering package.

```bash
npm install @scalar/server-side-rendering
```

--------------------------------

### Start your site

Source: https://github.com/scalar/scalar/blob/main/integrations/docusaurus/playground/docs/intro.md

Commands to navigate into the new site directory and start the development server.

```bash
cd my-website
npm run start
```

--------------------------------

### Page Configuration with All Options

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/docs/configuration/navigation.md

An example demonstrating a page with a title, filepath, description, icon, and layout configuration.

```json
/pricing": {
  "type": "page",
  "title": "Pricing",
  "filepath": "documentation/guides/pricing.md",
  "description": "Explore our pricing plans",
  "icon": "phosphor/regular/coin-vertical",
  "layout": {
    "toc": false
  }
}
```

--------------------------------

### Start your localized site

Source: https://github.com/scalar/scalar/blob/main/integrations/docusaurus/playground/docs/tutorial-extras/translate-your-site.md

Start your site on the French locale.

```bash
npm run start -- --locale fr
```

--------------------------------

### Install to specific agents

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/docs/configuration/agent-skills.md

Example command to install the Scalar Docs skill for specific agents like Cursor and Codex.

```bash
npx skills add scalar/scalar \
  --skill scalar-docs \
  --agent cursor \
  --agent codex
```

--------------------------------

### Scalar Configuration for Markdown Guides

Source: https://github.com/scalar/scalar/blob/main/documentation/migration/zuplo.md

Example `scalar.config.json` showing how to reference Markdown guides in Scalar's navigation.

```json
{
  "navigation": {
    "routes": {
      "/": {
        "type": "group",
        "title": "Your API",
        "children": {
          "/guides": {
            "type": "group",
            "title": "Guides",
            "children": {
              "getting-started": {
                "type": "page",
                "filepath": "docs/getting-started.md",
                "title": "Getting Started"
              }
            }
          },
          "/api": {
            "type": "openapi",
            "url": "openapi.yaml",
            "title": "API Reference"
          }
        }
      }
    }
  }
}
```

--------------------------------

### Select Example with Prefer Header

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/mock-server/getting-started.md

Use the 'Prefer' header with 'example=<name>' to pick a named example from the response.

```bash
curl http://localhost:3000/users -H 'Prefer: example=bob'
```

--------------------------------

### Create and Mount a Code Example Block

Source: https://github.com/scalar/scalar/blob/main/packages/blocks/README.md

Demonstrates how to initialize a workspace store, load an OpenAPI document, and mount a code example block with specific operation and configuration details.

```typescript
import { createWorkspaceStore } from '@scalar/workspace-store/client'
import { createCodeExample } from '@scalar/blocks/code-example'
import '@scalar/blocks/style.css'

// Load OpenAPI documents
const store = createWorkspaceStore()

await store.addDocument({
  name: 'default',
  url: '/openapi.json'
})

// Mount a block
createCodeExample('#block', {
  // Data Source
  store,
  // Operation
  path: '/hello',
  method: 'post',
  // Configuration
  selectedClient: 'node/undici',
  selectedServer: {
    url: 'https://api.example.com',
  },
})
```

--------------------------------

### Preview Documentation Locally

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/docs/starter-kit.md

Run this command to start a local development server for live previewing your documentation changes. The preview is available at http://localhost:7970.

```bash
npx @scalar/cli project preview
```

--------------------------------

### Local Development

Source: https://github.com/scalar/scalar/blob/main/integrations/docusaurus/playground/README.md

Start a local development server.

```bash
$ yarn start
```

--------------------------------

### Usage

Source: https://github.com/scalar/scalar/blob/main/packages/react-renderer/README.md

Example of how to use the ReactRenderer component in a Vue setup script.

```vue
<script setup lang="ts">
import { ReactRenderer } from '@scalar/react-renderer'
import { MyReactComponent } from './components/MyReactComponent'
</script>

<template>
  <ReactRenderer :component="MyReactComponent" my-custom-prop="foobar" />
</template>
```

--------------------------------

### Initialize and Mount a Code Example Block

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/blocks/getting-started.md

Configure the workspace store with an OpenAPI document and mount the code example block to a specific DOM element.

```ts
import { createWorkspaceStore } from '@scalar/workspace-store/client'
import { createCodeExample } from '@scalar/blocks/code-example'
import '@scalar/blocks/style.css'

// Load your OpenAPI document(s) into a store
const store = createWorkspaceStore()

await store.addDocument({
  name: 'default',
  url: '/openapi.json',
})

// Mount a block into a DOM element
createCodeExample('#block', {
  store,
  path: '/hello',
  method: 'post',
  selectedClient: 'node/undici',
  selectedServer: {
    url: 'https://api.example.com',
  },
})
```

--------------------------------

### Create and Serve Mock Server

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/mock-server/getting-started.md

Create a mock server instance with an OpenAPI document and custom request logging, then start the server.

```typescript
import { serve } from '@hono/node-server'
import { createMockServer } from '@scalar/mock-server'

// Your OpenAPI document
const document = {
  openapi: '3.1.1',
  info: {
    title: 'Hello World',
    version: '1.0.0',
  },
  paths: {
    '/foobar': {
      get: {
        responses: {
          '200': {
            description: 'OK',
            content: {
              'application/json': {
                example: {
                  foo: 'bar',
                },
              },
            },
          },
        },
      },
    },
  },
}

// Create the mocked routes
const app = await createMockServer({
  document,
  // Custom logging
  onRequest({ context, operation }) {
    console.log(context.req.method, context.req.path)
  },
})

// Start the server
serve(
  {
    fetch: app.fetch,
    port: 3000,
  },
  (info) => {
    console.log(`Listening on http://localhost:${info.port}`)
  },
)
```

--------------------------------

### Start development servers

Source: https://github.com/scalar/scalar/blob/main/CLAUDE.md

Commands to launch specific package development servers after building the workspace.

```bash
pnpm --filter @scalar/api-reference dev
```

```bash
pnpm --filter @scalar/api-client dev
```

--------------------------------

### App.vue Setup

Source: https://github.com/scalar/scalar/blob/main/packages/use-toasts/README.md

Example of importing and using the `ScalarToasts` component in a Vue application's root file.

```vue
// App.vue
<script setup>
import { ScalarToasts } from '@scalar/use-toasts'
</script>
<template>
  <ScalarToasts />
</template>
```

--------------------------------

### Defining a Path Parameter

Source: https://github.com/scalar/scalar/blob/main/documentation/blog/2025-04-23-an-introduction-to-openapi-variables.md

Example of a basic path parameter to get a specific user by ID.

```yaml
/users/{id}:
  get:
    parameters:
      - name: id
        in: path
        required: true
        schema:
          type: integer
          minimum: 5
        description: The ID for the user
```

--------------------------------

### Show All HTTP Clients

Source: https://github.com/scalar/scalar/blob/main/documentation/configuration.md

Configure which HTTP client examples are shown. Pass an empty array to display all available clients.

```javascript
{
  hiddenClients: []
}
```

--------------------------------

### Initialize a Scalar project

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/docs/getting-started.md

Use the CLI to preview a project from a directory containing a scalar.config.json file.

```bash
npx @scalar/cli project preview
```

--------------------------------

### Diff - Quickstart

Source: https://github.com/scalar/scalar/blob/main/packages/json-magic/README.md

Example demonstrating how to use diff, merge, and apply functions to compare and merge JSON objects.

```ts
import { apply, diff, merge } from '@scalar/json-magic/diff'

const baseObject = {
  openapi: '3.0.0',
  info: {
    title: 'Simple API',
    description: 'A small OpenAPI specification example',
    version: '1.0.0',
  },
}

const objectV1 = {
  openapi: '3.0.0',
  info: {
    title: 'Simple API',
    description: 'A small OpenAPI specification example',
    version: '1.0.0',
  },
  change: 'This is a new property',
}

const objectV2 = {
  openapi: '3.0.0',
  info: {
    title: 'Simple API',
    description: 'A small OpenAPI specification example',
    version: '1.0.1',
  },
}

// Merge the changes of both versions with the same parent object
const { diffs, conflicts } = merge(
  diff(baseObject, objectV1),
  diff(baseObject, objectV2),
)

// Apply changes from v1 and v2 to the parent object to get the final object
const finalDocument = apply(baseObject, diffs)
```

--------------------------------

### Initialize Code Example Block

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/blocks/code-example.md

Mounts the code example block into a DOM element using a workspace store and specific operation details.

```ts
import { createWorkspaceStore } from '@scalar/workspace-store/client'
import { createCodeExample } from '@scalar/blocks/code-example'
import '@scalar/blocks/style.css'

const store = createWorkspaceStore()

await store.addDocument({
  name: 'default',
  url: '/openapi.json',
})

const block = createCodeExample('#block', {
  store,
  path: '/users/{id}',
  method: 'get',
})

// Later, when the block is no longer needed
block.destroy()
```

--------------------------------

### Steps Container Example (Markdown)

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/docs/components/steps.mdx

Illustrates the usage of the Steps container with multiple steps in Markdown. This is ideal for multi-part tutorials or guides.

```markdown
<scalar-steps>
  <scalar-step title="Set up the project">
Initialize a new project:

```bash
mkdir my-project
cd my-project
pnpm init
```
  </scalar-step>
  <scalar-step title="Install dependencies">
```bash
pnpm add react react-dom
```
  </scalar-step>
  <scalar-step title="Start development">
```bash
pnpm dev
```
  </scalar-step>
</scalar-steps>
```

--------------------------------

### Quick Start

Source: https://github.com/scalar/scalar/blob/main/documentation/integrations/docker.md

Run the Docker container with your OpenAPI configuration.

```bash
docker run \
  -p 8080:8080 \
  -e API_REFERENCE_CONFIG='{"sources":[{"url": "https://registry.scalar.com/@scalar/apis/galaxy?format=json"}],"theme": "purple"}' \
  scalarapi/api-reference:latest
```

--------------------------------

### Create Project

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/docs/deployment/cli.md

Create a new project on the Scalar platform

```bash
scalar project create --name "My Documentation" --slug your-docs
```

--------------------------------

### Run Automated Smoke Tests

Source: https://github.com/scalar/scalar/blob/main/projects/scalar-app/RELEASE.md

Command to execute automated smoke tests to confirm the app can be started after the build.

```bash
pnpm todesktop:test
```

--------------------------------

### Example with shared and version-specific content

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/docs/configuration/versions.md

Configuration example demonstrating how to organize documentation to share common pages across versions while keeping version-specific API references separate, ensuring the top-level group is inside each version's `routes`.

```json
{
  "$schema": "https://registry.scalar.com/@scalar/schemas/config",
  "scalar": "2.0.0",
  "info": {
    "title": "Acme API"
  },
  "siteConfig": {
    "subdomain": "acme-api",
    "theme": "default"
  },
  "versions": {
    "default": {
      "title": "Version 2.0 (Latest)",
      "tabs": [
        {
          "title": "API Reference",
          "path": "/api",
          "icon": "phosphor/regular/plug"
        }
      ],
      "routes": {
        "/": {
          "type": "group",
          "title": "Getting Started",
          "mode": "flat",
          "children": {
            "": {
              "type": "page",
              "title": "Introduction",
              "filepath": "docs/introduction.md"
            },
            "/quickstart": {
              "type": "page",
              "title": "Quickstart",
              "filepath": "docs/quickstart.md"
            },
            "/authentication": {
              "type": "page",
              "title": "Authentication",
              "filepath": "docs/v2/authentication.md"
            }
          }
        },
        "/api": {
          "type": "openapi",
          "title": "API Reference",
          "filepath": "docs/v2/openapi.yaml",
          "mode": "nested"
        }
      }
    },
    "v1": {
      "title": "Version 1.0 (Legacy)",
      "tabs": [
        {
          "title": "API Reference",
          "path": "/api",
          "icon": "phosphor/regular/plug"
        }
      ],
      "routes": {
        "/": {
          "type": "group",
          "title": "Getting Started",
          "mode": "flat",
          "children": {
            "": {
              "type": "page",
              "title": "Introduction",
              "filepath": "docs/introduction.md"
            },
            "/quickstart": {
              "type": "page",
              "title": "Quickstart",
              "filepath": "docs/v1/quickstart.md"
            },
            "/authentication": {
              "type": "page",
              "title": "Authentication",
              "filepath": "docs/v1/authentication.md"
            }
          }
        },
        "/api": {
          "type": "openapi",
          "title": "API Reference",
          "filepath": "docs/v1/openapi.yaml",
          "mode": "nested"
        }
      }
    }
  }
}
```

--------------------------------

### Run the example

Source: https://github.com/scalar/scalar/blob/main/documentation/integrations/docusaurus.md

Command to run the Docusaurus integration example playground.

```bash
npm run playground
```

--------------------------------

### Example Request

Source: https://github.com/scalar/scalar/blob/main/projects/proxy-scalar-com/README.md

Demonstrates how to make a GET request to the proxy server, forwarding to a Scalar API endpoint and receiving a JSON response.

```bash
curl --request GET \
     --url 'localhost:1337?scalar_url=https%3A%2F%2Fgalaxy.scalar.com%2Fplanets'
```

```json
{
  "data": [
    {
      "id": 1,
      "name": "Mars",
      "description": "The red planet",
      "image": "https://cdn.scalar.com/photos/mars.jpg",
      "creator": {
        "id": 1,
        "name": "Marc",
        "email": "marc@scalar.com"
      }
    }
  ],
  "meta": {
    "limit": 10,
    "offset": 0,
    "total": 100,
    "next": "/planets?limit=10&offset=10"
  }
}
```

--------------------------------

### Single Step Example (MDX)

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/docs/components/steps.mdx

Shows how to implement a single step component within an MDX file. This allows for dynamic content and component composition.

```mdx
<Step title="Install Dependencies">
  First, install the required dependencies:

  ```bash
  pnpm add @scalar/guide-elements
  ```
</Step>
```

--------------------------------

### Variable Operations

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/app/testing.md

Examples demonstrating how to read and write variables using `get(name)` and `set(name, value)` across different scopes.

```js
// Read a variable
const token = pm.environment.get('auth_token')

// Write a variable
pm.environment.set('auth_token', 'new-value')
```

--------------------------------

### Quick Start Development Scripts

Source: https://github.com/scalar/scalar/blob/main/CONTRIBUTING.md

Commands to build all packages and then run the development server for a specific package.

```bash
pnpm build:packages

cd packages/$PACKAGE_NAME
pnpm dev
```

--------------------------------

### Adding Scripts to OpenAPI Documents

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/app/testing.md

Example of embedding a post-response script directly into an OpenAPI document using the `x-post-response` extension for a GET operation.

```yaml
openapi: 3.1.0
info:
  title: Example
  version: 1.0
paths:
  '/planets':
    get:
      summary: Get all planets
      x-post-response: |-
        pm.test("Status code is 200", () => {
          pm.response.to.have.status(200)
        })
```

--------------------------------

### Initialize Configuration

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/docs/deployment/cli.md

Create a scalar.config.json file in your project root

```bash
scalar project init
```

--------------------------------

### Applying BasicAuth globally with description

Source: https://github.com/scalar/scalar/blob/main/documentation/blog/2025-03-26-a-guide-to-openapi-security-and-how.md

Example of applying `BasicAuth` globally in an OpenAPI document, including a description for the scheme.

```yaml
security:
  - BasicAuth: []

components:
  securitySchemes:
    BasicAuth:
      type: http
      scheme: basic
      description: Basic Authentication using username and password
# ... rest of your OpenAPI file
```

--------------------------------

### Defining securitySchemes

Source: https://github.com/scalar/scalar/blob/main/documentation/blog/2025-03-26-a-guide-to-openapi-security-and-how.md

Example of defining `BasicAuth` and `ApiKeyAuth` as `securitySchemes` in an OpenAPI document, specifying their types, schemes, and locations.

```yaml
components:
  securitySchemes:
    BasicAuth:
      type: http
      scheme: basic
    ApiKeyAuth:
      type: apiKey
      in: header
      name: X-API-Key
```

--------------------------------

### Project setup - Python

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/agent/examples/stakeholder-digest.md

Commands to set up a new Python project for the stakeholder digest agent, including virtual environment creation and package installation.

```bash
mkdir stakeholder-digest && cd stakeholder-digest
python3 -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install "scalar-agent[openai]" python-dotenv
```

--------------------------------

### Manual testing with the playground

Source: https://github.com/scalar/scalar/blob/main/integrations/fastapi/tests/README.md

Steps to navigate to the playground directory, install its dependencies, and start the Uvicorn server for manual testing of the Scalar interface.

```bash
cd playground
pip install -r requirements.txt
uvicorn main:app --reload
```

--------------------------------

### Applying security globally

Source: https://github.com/scalar/scalar/blob/main/documentation/blog/2025-03-26-a-guide-to-openapi-security-and-how.md

Example of applying previously defined `ApiKeyAuth` and `BasicAuth` security schemes at the global level in an OpenAPI document.

```yaml
security:
  - ApiKeyAuth: []
  - BasicAuth: []

components:
  securitySchemes:
# ... rest of your OpenAPI doc
```

--------------------------------

### Preview Scalar Project

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/cli/commands.md

Use this command to preview your Scalar guides locally. It allows specifying the configuration file, port, host, log level, and log formatting.

```bash
Usage: scalar project preview [options] [config]

Preview scalar guides

Arguments:
  config                             Path to the Scalar configuration file
                                     (usually `scalar.config.json5` or
                                     `scalar.config.json`)

Options:
  -p, --port [port]                  port to run the server on. If the port is
                                     not available, it will select another one.
                                     (default: "7970")
  -h, --host [host]                  Specify which IP addresses the server
                                     should listen on.
  -L, --log-level <level>            Set the log level (debug, info, warn,
                                     error, trace) (default: "info")
  -F, --log-formatting <formatting>  Set the log formatting (pretty|none). 
                                     Defaults to pretty formatting outside of
                                     CI. (default: "pretty")
  -N, --no-open                      Do not open the browser automatically
  --help                             display help for command
```

--------------------------------

### Defining Bearer Security in Hono

Source: https://github.com/scalar/scalar/blob/main/documentation/blog/2025-03-26-a-guide-to-openapi-security-and-how.md

Example of registering a Bearer security scheme in Hono's OpenAPI registry and applying it to a protected route.

```javascript
// Register the security scheme in your OpenAPI docs
app.openAPIRegistry.registerComponent('securitySchemes', 'Bearer', {
  type: 'http',
  scheme: 'bearer',
  description: 'Enter your JWT token in the format: Bearer <token>',
})

// Apply the security to your routes
const route = createRoute({
  method: 'get',
  path: '/protected-resource',
  security: [{ Bearer: [] }],
  handler: async (c) => {
    const token = c.req.header('Authorization')
    // Token validation logic here
    return c.json({ message: 'Protected data' })
  },
})
```

--------------------------------

### Applying security per-operation

Source: https://github.com/scalar/scalar/blob/main/documentation/blog/2025-03-26-a-guide-to-openapi-security-and-how.md

Example of applying `ApiKeyAuth` to a specific POST operation on the `/orders` path in an OpenAPI document, demonstrating per-operation security.

```yaml
components:
  securitySchemes:
    ApiKeyAuth:
      type: apiKey
      in: header
      name: X-API-Key
      description: API key for protected endpoints

paths:
  /orders:
    post:
      summary: Create new order
      description: Protected endpoint - requires API key
      security:
        - ApiKeyAuth: [] # This operation requires API key
      responses:
        '201':
          description: Order created successfully
          content:
            application/json:
              schema:
                type: object
                properties:
                  orderId:
                    type: integer
                  status:
                    type: string
        '401':
          description: Unauthorized - invalid or missing API key
  # ... rest of your OpenAPI file
```

--------------------------------

### Securing a FastAPI with HTTP Basic Auth

Source: https://github.com/scalar/scalar/blob/main/documentation/blog/2025-03-26-a-guide-to-openapi-security-and-how.md

Example of implementing HTTP Basic Authentication in FastAPI, including credential verification and applying security to an endpoint.

```python
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.security import HTTPBasic, HTTPBasicCredentials
import secrets

app = FastAPI(
    title="Protected API",
    description="API secured with HTTP Basic Auth"
)

security = HTTPBasic()

def verify_credentials(credentials: HTTPBasicCredentials = Depends(security)):
    # In production, use secure password comparison
    correct_username = secrets.compare_digest(credentials.username, "admin")
    correct_password = secrets.compare_digest(credentials.password, "secret")

    if not (correct_username and correct_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
            headers={"WWW-Authenticate": "Basic"},
        )
    return credentials.username

@app.get("/secure-data/",
    summary="Get protected data",
    responses={
        401: {"description": "Invalid credentials"},
        200: {"description": "Successfully authenticated"}
    })
def secure_data(username: str = Depends(verify_credentials)):
    return {"message": f"Hello, {username}"}
```

--------------------------------

### Basic structure

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/docs/configuration/versions.md

Example `scalar.config.json` showing how to configure multiple documentation versions, including a default version and an additional version, each with its own navigation routes.

```json
{  "$schema": "https://registry.scalar.com/@scalar/schemas/config",  "scalar": "2.0.0",  "info": {    "title": "My API Documentation"  },  "versions": {    "default": {      "title": "Version 2.0",      "routes": {        "/": {          "type": "group",          "title": "Documentation",          "children": {            "/": {              "type": "page",              "title": "Introduction",              "filepath": "docs/v2/introduction.md"            },            "/api": {              "type": "openapi",              "title": "API Reference",              "filepath": "docs/v2/openapi.yaml"            }          }        }      }    },    "v1": {      "title": "Version 1.0",      "routes": {        "/": {          "type": "group",          "title": "Documentation",          "children": {            "/": {              "type": "page",              "title": "Introduction",              "filepath": "docs/v1/introduction.md"            },            "/api": {              "type": "openapi",              "title": "API Reference",              "filepath": "docs/v1/openapi.yaml"            }          }        }      }    }  }}
```

--------------------------------

### Generate a new site

Source: https://github.com/scalar/scalar/blob/main/integrations/docusaurus/playground/docs/intro.md

Command to generate a new Docusaurus site using the classic template.

```bash
npm init docusaurus@latest my-website classic
```

--------------------------------

### Adding JWT Authorization to a .NET API

Source: https://github.com/scalar/scalar/blob/main/documentation/blog/2025-03-26-a-guide-to-openapi-security-and-how.md

Example of configuring JWT Bearer authentication in a .NET API using AddSwaggerGen and applying [Authorize] to an endpoint.

```csharp
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options => {
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme {
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        Description = "JWT Authorization header using the Bearer scheme. Example: 'Bearer {token}'"
    });

    options.AddSecurityRequirement(new OpenApiSecurityRequirement {{
        new OpenApiSecurityScheme {
            Reference = new OpenApiReference {
                Type = ReferenceType.SecurityScheme,
                Id = "Bearer"
            }
        },
        Array.Empty<string>()
    }});
});

// Apply authentication to your endpoints
app.MapGet("/protected", [Authorize] () => "This endpoint requires authentication")
   .WithOpenApi();
```

--------------------------------

### Build with toDesktop

Source: https://github.com/scalar/scalar/blob/main/projects/scalar-app/RELEASE.md

Command to perform a fresh build using toDesktop before initiating the release.

```bash
pnpm todesktop:build
```

--------------------------------

### Fastify Swagger Boilerplate Setup

Source: https://github.com/scalar/scalar/blob/main/documentation/integrations/fastify.md

Replace the content of `index.js` with this code to set up Fastify Swagger, define an example route with OpenAPI schema, and serve the OpenAPI file.

```javascript
import FastifySwagger from '@fastify/swagger'
import Fastify from 'fastify'

// Instantiate the framework
const fastify = Fastify({
  logger: true,
})

// Set up @fastify/swagger
await fastify.register(FastifySwagger, {
  openapi: {
    info: {
      title: 'My Fastify App',
      version: '1.0.0',
    },
    components: {
      securitySchemes: {
        apiKey: {
          type: 'apiKey',
          name: 'apiKey',
          in: 'header',
        },
      },
    },
  },
})

fastify.put(
  '/example-route/:id',
  {
    schema: {
      description: 'post some data',
      tags: ['user', 'code'],
      summary: 'qwerty',
      security: [{ apiKey: [] }],
      params: {
        type: 'object',
        properties: {
          id: {
            type: 'string',
            description: 'user id',
          },
        },
      },
      body: {
        type: 'object',
        properties: {
          hello: { type: 'string' },
          obj: {
            type: 'object',
            properties: {
              some: { type: 'string' },
            },
          },
        },
      },
      response: {
        201: {
          description: 'Successful response',
          type: 'object',
          properties: {
            hello: { type: 'string' },
          },
        },
        default: {
          description: 'Default response',
          type: 'object',
          properties: {
            foo: { type: 'string' },
          },
        },
      },
    },
  },
  (req, reply) => {
    reply.code(201).send({ hello: `Hello ${req.body.hello}` })
  },
)

// Serve an OpenAPI file
fastify.get('/openapi.json', async (request, reply) => {
  return fastify.swagger()
})

// Wait for Fastify
await fastify.ready()

// Run the server
fastify.listen({ port: 3000 }, function (err, address) {
  if (err) {
    fastify.log.error(err)
    process.exit(1)
  }

  console.log(`Fastify is now listening on ${address}`)
})
```

--------------------------------

### Create a new store in SSR mode

Source: https://github.com/scalar/scalar/blob/main/packages/workspace-store/README.md

Example of creating a server-side workspace store in SSR mode, adding a document, getting the workspace, and retrieving chunks using JSON pointers.

```ts
// Create the store
const store = await createServerWorkspaceStore({
  baseUrl: 'example.com',
  mode: 'ssr',
  meta: { 'x-scalar-active-document': 'document-name' },
  documents: [
    {
      name: 'document-name',
      meta: {},
      document: {
        openapi: '3.1.1',
        info: {
          title: 'Hello World',
          version: '1.0.0',
        },
        components: {
          schemas: {
            Person: {
              type: 'object',
              properties: {
                name: { type: 'string' },
              },
            },
            User: {
              $ref: '#/components/schemas/Person',
            },
          },
        },
      },
    },
  ],
})

// Add a new document to the store
await store.addDocument(
  {
    openapi: '3.1.1',
    info: {
      title: 'Hello World',
      version: '1.0.0',
    },
    components: {
      schemas: {
        Person: {
          type: 'object',
          properties: {
            name: { type: 'string' },
          },
        },
        User: {
          $ref: '#/components/schemas/Person',
        },
      },
    },
  },
  {
    'name': 'document-2',
    'x-scalar-selected-server': 'server1',
  },
)

// Get the workspace
// Workspace is going to keep all the sparse documents
const workspace = store.getWorkspace()

// Get chucks using json pointers
const chunk = store.get('#/document-name/components/schemas/Person')
```

--------------------------------

### Combined Configuration Example

Source: https://github.com/scalar/scalar/blob/main/integrations/dotnet/aspnetcore/docs/subpath-deployment.md

A complete example showing how to combine multiple document configuration with dynamic base server URL.

```csharp
var builder = WebApplication.CreateBuilder(args);

builder.Services.AddOpenApi();

var app = builder.Build();

app.MapScalarApiReference(options => {
    options
      .AddDocuments("v1", "v2")
      .WithDynamicBaseServerUrl();
});
```

--------------------------------

### Minimal API setup for OpenAPI generation

Source: https://github.com/scalar/scalar/blob/main/documentation/blog/2025-03-05-how-net-9-and-scalar-solve-the-problem.md

Example Program.cs file showing how to add AddOpenApi() and MapOpenApi() to enable OpenAPI document generation in a .NET 9 application.

```C#
var builder = WebApplication.CreateBuilder();

builder.Services.AddOpenApi();

var app = builder.Build();

app.MapOpenApi();

app.MapGet("/", () => "Hello world!");

app.Run();
```

--------------------------------

### Example scalar.config.json for GitHub Sync

Source: https://github.com/scalar/scalar/blob/main/documentation/migration/api-hub.md

This JSON configuration file is used with Scalar's GitHub Sync feature to define the site's subdomain and navigation structure, including guides and API references.

```json
{
  "$schema": "https://registry.scalar.com/@scalar/schemas/config",
  "scalar": "2.0.0",
  "siteConfig": {
    "subdomain": "name-of-your-api"
  },
  "navigation": {
    "routes": {
      "/": {
        "type": "group",
        "title": "Your API",
        "children": {
          "/guides": {
            "type": "group",
            "title": "Guides",
            "children": {
              "getting-started": {
                "type": "page",
                "filepath": "docs/getting-started.md",
                "title": "Getting Started"
              }
            }
          },
          "/api": {
            "type": "openapi",
            "url": "openapi.yaml",
            "title": "API Reference"
          }
        }
      }
    }
  }
}
```

--------------------------------

### 404 Response with Example Body

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/mock-server/custom-request-handler.md

This example shows how to define a custom `404` response with an example body. When `store.get()` returns `null`, the response will be `404` with the specified example body.

```yaml
get:
  summary: Get a post
  x-handler: |
    return store.get('Post', req.params.id)
  responses:
    '200':
      description: Post found
      content:
        application/json:
          schema:
            $ref: '#/components/schemas/Post'
    '404':
      description: Post not found
      content:
        application/json:
          example:
            error: 'not_found'
            message: 'The requested post does not exist'
```

--------------------------------

### Download Laravel installer

Source: https://github.com/scalar/scalar/blob/main/documentation/integrations/laravel-scribe.md

Command to globally install the Laravel installer using Composer.

```bash
composer global require "laravel/installer=~1.1"
```

--------------------------------

### Define Multiple Examples in OpenAPI

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/mock-server/getting-started.md

Define multiple examples for a response using the 'examples' map on the response media type in the OpenAPI document.

```typescript
const document = {
  openapi: '3.1.1',
  info: {
    title: 'Hello World',
    version: '1.0.0',
  },
  paths: {
    '/users': {
      get: {
        responses: {
          '200': {
            description: 'OK',
            content: {
              'application/json': {
                examples: {
                  alice: {
                    value: { name: 'Alice' },
                  },
                  bob: {
                    value: { name: 'Bob' },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
}
```

--------------------------------

### Steps Container Example (MDX)

Source: https://github.com/scalar/scalar/blob/main/documentation/guides/docs/components/steps.mdx

Demonstrates how to use the Steps container with multiple Step components in an MDX environment. This enables interactive and structured sequential content.

```mdx
<Steps>
  <Step title="Set up the project">
    Initialize a new project:

    ```bash
    mkdir my-project
    cd my-project
    pnpm init
    ```
  </Step>
  <Step title="Install dependencies">
    ```bash
    pnpm add react react-dom
    ```
  </Step>
  <Step title="Start development">
    ```bash
    pnpm dev
    ```
  </Step>
</Steps>
```