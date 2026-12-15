# tools

Small read-only utilities that ship with Baileys Env. They never connect to WhatsApp.

| File | Purpose | Run |
|---|---|---|
| `mcp-server.js` | MCP (Model Context Protocol) server over stdio for AI agents: `search_docs`, `browse_proto`, `list_exports` | `npm run mcp` |
| `proto-browser.js` | CLI browser for the WhatsApp protobuf schema | `npm run proto -- AIRichResponseMessage` |
| `proto-schema.js` | Shared schema reader used by both, built from `protococktail`'s type declarations | imported |

Full documentation: [../docs/tools.md](../docs/tools.md).
