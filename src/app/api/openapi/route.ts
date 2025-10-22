import { NextResponse } from "next/server";

export async function GET() {
  const spec = {
    openapi: "3.0.3",
    info: {
      title: "MCP Hub API",
      version: "0.1.0",
      description: "Publish and discover MCP manifests; call capabilities via aggregator.",
    },
    servers: [{ url: "/" }],
    paths: {
      "/api/manifests": {
        get: {
          summary: "List/search manifests",
          parameters: [
            {
              name: "q",
              in: "query",
              required: false,
              schema: { type: "string" },
              description: "Search by name or tags",
            },
          ],
          responses: {
            200: {
              description: "OK",
            },
          },
        },
        post: {
          summary: "Publish or update a manifest",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: { type: "object" },
              },
            },
          },
          responses: {
            201: { description: "Created" },
            400: { description: "Validation failed or invalid JSON" },
          },
        },
      },
      "/api/manifests/{name}": {
        get: {
          summary: "Fetch a manifest by name",
          parameters: [
            {
              name: "name",
              in: "path",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            200: { description: "OK" },
            404: { description: "Not found" },
          },
        },
      },
      "/api/call-mcp": {
        post: {
          summary: "Call a capability (aggregator mock)",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    method: { type: "string" },
                    args: { type: "object" },
                    entrypoint: { type: "string", nullable: true },
                  },
                  required: ["method"],
                },
              },
            },
          },
          responses: {
            200: { description: "OK" },
            400: { description: "Invalid request" },
          },
        },
      },
    },
  };
  return NextResponse.json(spec);
}
