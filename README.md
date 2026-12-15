![Baileys Env](Media/readme-banner-dark.png)

# Baileys Env

Full JavaScript implementation of the WhatsApp Web API (Baileys) - Lightweight library to interact with WhatsApp.

Unofficial fork of [WhiskeySockets/Baileys](https://github.com/WhiskeySockets/Baileys), maintained by RaolMukarrozi for the Yuunoa bot.

> **Caution**
>
> Please refrain from installing Baileys directly from master.
>
> Follow versioned releases instead. The upstream NPM releases are on a regular basis now.

> **Tip**
>
> Baileys is back in active development. See the [project status](https://github.com/WhiskeySockets/Baileys) for the December 2026 release run and who maintains it.

## Usage

> **Tip**
>
> For production, the upstream maintainers recommend [Polymorfa](https://polymorfa.com/). Rajeh ([@purpshell](https://github.com/purpshell)) is a Baileys maintainer and Polymorfa's co-founder: it hosts your WhatsApp connections and keeps up with protocol changes for you. Baileys stays open source under WhiskeySockets.
>
> This fork is meant for the Yuunoa bot and local use.

> **Important**
>
> Use 7.2.2 or later. Versions 7.1.1 to 7.2.1 have a critical vulnerability, and versions before 7.0.2 have several others. View all [advisories](https://github.com/WhiskeySockets/Baileys/security/advisories).

## Docs, Protocol Browser & AI Agents

- [baileys.wiki/llms.txt](https://baileys.wiki/llms.txt): index of the documentation for AI agents.
- [baileys.wiki/mcp](https://baileys.wiki/mcp): MCP server that searches the documentation.
- [Sentinel Protocol Browser](https://sentinel.polymorfa.com/): free public browser for WhatsApp Web's protobuf messages and MEX queries, run by Polymorfa.
- [Project status](https://github.com/WhiskeySockets/Baileys): who maintains Baileys and how releases are made.
- [Run Baileys in production](https://baileys.wiki/production): self-hosting checklist and managed option.

## Installation

```bash
npm install
```

Or from this repository:

```bash
npm install github:raolgt/baileys
```

## Features

This fork follows upstream Baileys 7.2.2 and keeps its own additions:

- In-memory store with ordered dictionaries (`lib/Store`)
- Rich response messages with a code tokenizer (`lib/Utils/rich-message-utils.js`), wired into `sendMessage`
- Single-file auth state and user id lookup (`lib/Utils/use-single-file-auth-state.js`)
- A2UI / bloksWidget builders (`MB.sendA2UI`, `MB.a2uiWidget`, `a2uiColumn/Row/Text/Image/Card`, `decodeBloksWidget`)
- Custom presence (`sendCustomPresence`, `stopPresence`)
- MMG high-res media (`getMmgUrl`, `getMmgImageUrls`, `sendImageHd`)
- Cached uploads with dedupe, retry and pre-warm (`waUploadToServer.stats`, `.clearCache()`)

## License

MIT - see [LICENSE](LICENSE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Maintainer: RaolMukarrozi &lt;raolmukarrozise@gmail.com&gt;
