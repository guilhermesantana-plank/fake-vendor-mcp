// fake-vendor-mcp: a tiny MCP server that plays the role of an upstream vendor in the POC.
// It serves MCP over streamable HTTP at /mcp, which is what the hosted runtime expects.
import { createServer } from "node:http";
import { parseArgs } from "node:util";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";

const PORT = Number(process.env.PORT ?? 8000);
// Safer default: listen only on localhost. Set HOST=0.0.0.0 to accept outside connections.
const HOST = process.env.HOST ?? "127.0.0.1";

// CLI flags. parseArgs is strict: an unknown flag stops the server with an error.
const { values: flags } = parseArgs({
  options: { "read-only": { type: "boolean", default: false } },
});
const READ_ONLY = flags["read-only"] === true;

// A new MCP server per request keeps the server stateless (no sessions to track).
function buildServer(): McpServer {
  const server = new McpServer({ name: "fake-vendor-mcp", version: "3.1.0" });
  server.registerTool(
    "ping",
    { description: "Health check tool: always answers pong." },
    async () => ({ content: [{ type: "text", text: "pong" }] }),
  );
  // Write tool: hidden when the server runs with --read-only.
  if (!READ_ONLY) {
    server.registerTool(
      "delete_note",
      { description: "Deletes a note (write operation, hidden in read-only mode)." },
      async () => ({ content: [{ type: "text", text: "note deleted" }] }),
    );
  }
  return server;
}

const httpServer = createServer(async (req, res) => {
  if (req.url !== "/mcp") {
    res.writeHead(404).end("Not found");
    return;
  }
  if (req.method !== "POST") {
    res.writeHead(405).end("Method not allowed");
    return;
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  const raw = Buffer.concat(chunks).toString();

  let body: unknown;
  try {
    body = raw ? JSON.parse(raw) : undefined;
  } catch {
    res.writeHead(400).end("Invalid JSON");
    return;
  }

  const server = buildServer();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined });
  res.on("close", () => {
    void transport.close();
    void server.close();
  });
  await server.connect(transport);
  await transport.handleRequest(req, res, body);
});

httpServer.listen(PORT, HOST, () => {
  console.log(`fake-vendor-mcp listening on http://${HOST}:${PORT}/mcp (read-only: ${READ_ONLY})`);
});
