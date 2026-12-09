# fake-vendor-mcp

A tiny MCP server that plays the role of an upstream vendor in the release tracking POC.
Releases of this repo are consumed by `mcp-d`, so we can publish versions on demand,
including versions that break the downstream image on purpose.

- Serves MCP over streamable HTTP at `/mcp`, on `$PORT` (default `8000`)
- Listens on `$HOST` (default `127.0.0.1`); set `HOST=0.0.0.0` to accept outside connections, e.g. in a container
- Tools: `ping`, which answers `pong`, and `delete_note`, a write tool
- `--read-only`: hides the write tools (only `ping` is listed)

```sh
npm ci
npm run compile
npm start
```
