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
| `search_docs` | `query`, `limit?`, `scope?` | `file:line` hits. `scope`: `all` (default), `docs` (README + `docs/*.md`) or `code` (`lib/**/*.js`) |
| `browse_proto` | `query?` | An exact type name (case-insensitive) lists all its fields; otherwise fuzzy-matches type and field names |
| `list_exports` | `filter?`, `group?` | Public exports. `group: true` splits them into classes, functions and constants |
| `message_skeleton` | `feature` | Ready-to-edit `sock.sendMessage(jid, { ... })` snippet for `text`, `image`, `buttons`, `interactive`, `rich`, `event`, `payment`, `ad-reply`, `poll`, `reaction`, `edit`, `delete`, `album` or `sticker` |

Call example:

```json
{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"message_skeleton","arguments":{"feature":"poll"}}}
```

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

## Protocol browser modes

```bash
npm run proto -- pollCreation          # one-shot search
npm run proto -- --json pollCreation   # machine-readable [{ name, fields }]
npm run proto                          # interactive REPL on a TTY
printf 'show AIRichResponseMessage\nexit\n' | npm run proto -- --repl
```

REPL commands: `search <text>` (or bare text), `show <TypeName>`, `ls [prefix]`
(pages of 30, `more` for the next page), `enum <Name>`, `json <TypeName>`,
`help`, `exit`/`quit`. With no query and non-TTY stdin the browser keeps
printing the plain list, so pipes and scripts are unaffected; pass `--repl`
to force the command loop on piped input.

## Notes

- Both tools resolve `protococktail` and the library from the installed dependencies, so
  run them inside the project.
- The MCP server exits cleanly when its client closes the pipe.

## check-upstream.js

Checks whether a newer upstream Baileys release is published on npm and compares it with
the local version in `package.json`.

```bash
npm run check-upstream              # version check
npm run check-upstream -- --commits # also list commits since the local version
npm run check-upstream -- --help
```

Exit codes: `0` up to date, `1` update available, `2` error. `--commits` uses the GitHub
API (an optional `GITHUB_TOKEN` raises the rate limit) and highlights `feat`/`fix`
commits. Read-only: it never writes to the repository.
