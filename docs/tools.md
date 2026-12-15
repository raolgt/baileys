# Local tooling: MCP server and protocol browser

Two read-only tools ship with this fork for agents and humans. Neither connects to
WhatsApp.

## MCP server

`tools/mcp-server.js` is a Model Context Protocol server over stdio.

```bash
npm run mcp
```

Tools it exposes:

| Tool | Arguments | Returns |
|---|---|---|
| `search_docs` | `query`, `limit?` | Matching lines from the README and `lib/` sources |
| `browse_proto` | `query?` | WhatsApp protobuf message types and their fields |
| `list_exports` | `filter?` | Public exports of the library |

Example client configuration:

```json
{
  "mcpServers": {
    "bailenv": {
      "command": "node",
      "args": ["/path/to/baileys/tools/mcp-server.js"]
    }
  }
}
```

Protocol: JSON-RPC 2.0, one message per line, implementing `initialize`, `ping`,
`tools/list` and `tools/call`.

## Protocol browser

`tools/proto-browser.js` is a CLI for the WhatsApp protobuf schema.

```bash
npm run proto
npm run proto -- AIRichResponseMessage
npm run proto -- pollCreation
```

With no argument it lists the first types and the total count. With a query it matches
both type names and field names (case-insensitive), printing each matching type with its
fields.

The schema is read from the TypeScript declarations of `protococktail`
(`tools/proto-schema.js`), because the generated runtime classes carry no reflection
metadata.

## Notes

- Both tools resolve `protococktail` and the library from the installed dependencies, so
  run them inside the project.
- The MCP server exits cleanly when its client closes the pipe.
