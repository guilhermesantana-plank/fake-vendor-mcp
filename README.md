# fake-vendor-mcp

A tiny MCP server that plays the role of an upstream vendor in the release tracking POC.
Releases of this repo are consumed by `mcp-d`, so we can publish versions on demand,
including versions that break the downstream image on purpose.

- Serves MCP over streamable HTTP at `/mcp`, on `$PORT` (default `8000`)
- One tool: `ping`, which answers `pong`

```sh
npm ci
npm run compile
npm start
```
