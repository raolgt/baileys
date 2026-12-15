![Baileys Env](Media/readme-banner-dark.png)

# Baileys Env

Full JavaScript implementation of the WhatsApp Web API (Baileys) - Lightweight library to interact with WhatsApp.

> [!TIP]
> This build is plain JavaScript: nothing needs to be compiled before it runs. Your session lives in `auth/` - back it up, and never commit or share it.

## Usage

> [!TIP]
> Socket options are passed straight to `makeWASocket`. Media helpers such as `sendImageHd` work best with `jimp` or `sharp` installed; they fall back gracefully without them.

> [!IMPORTANT]
> Use 7.2.2 or later. Releases 7.1.1 through 7.2.1 carry a critical vulnerability, and anything before 7.0.2 has several more. Details and fixes are in the upstream security advisories.

## Docs, protocol browser & AI agents

This fork ships its own local tooling:

- `tools/mcp-server.js` - MCP server over stdio for AI agents. Tools: `search_docs`, `browse_proto`, `list_exports`. Start it with `npm run mcp` and point your MCP client at it.
- `tools/proto-browser.js` - CLI browser for the WhatsApp protobuf schema, e.g. `npm run proto -- AIRichResponseMessage` or `npm run proto -- pollCreation`.
- Upstream documentation: [baileys.wiki](https://baileys.wiki) and its [llms.txt](https://baileys.wiki/llms.txt) index for AI agents.
