import j2s from "joi-to-swagger";
import ApiRegistry from "./api-registry.js";

function generateOpenAPI() {
  const paths = {};
  const routes = ApiRegistry.getRoutes();

  for (const route of routes) {
    const { method, path, summary, schema, tag, auth } = route;

    const swaggerPath = path.replace(/:([a-zA-Z0-9_]+)/g, "{$1}");

    if (!paths[swaggerPath]) {
      paths[swaggerPath] = {};
    }

    const operation = {
      tags: [tag || "General"],
      summary: summary || `${method.toUpperCase()} ${path}`,
      description: "",
      responses: {},
    };

    if (auth) {
      operation.security = [
        {
          bearerAuth: [],
        },
      ];
    }

    if (schema && ["post", "put", "patch"].includes(method.toLowerCase())) {
      try {
        const { swagger } = j2s(schema);
        operation.requestBody = {
          required: true,
          content: {
            "application/json": {
              schema: swagger,
            },
          },
        };
      } catch (e) {
        // Fallback if schema conversion fails
      }
    }

    const parameters = [];
    const pathParamMatches = [...path.matchAll(/:([a-zA-Z0-9_]+)/g)];
    for (const match of pathParamMatches) {
      parameters.push({
        name: match[1],
        in: "path",
        required: true,
        schema: {
          type: "string",
        },
      });
    }
    if (parameters.length > 0) {
      operation.parameters = parameters;
    }

    operation.responses["200"] = {
      description: "Success",
      content: {
        "application/json": {},
      },
    };

    paths[swaggerPath][method.toLowerCase()] = operation;
  }

  return {
    openapi: "3.0.3",
    info: {
      title: "KMS Digital API",
      version: "1.0.0",
      description: "REST API Documentation for KMS Digital Cibabat",
    },
    servers: [
      {
        url: `https://${process.env.IP}:${process.env.PORT_DOCS || 3000}/api`,
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
    paths,
  };
}

export default generateOpenAPI;
