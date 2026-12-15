![Baileys Env](Media/readme-banner-dark.png)

# bailenv

Fork of [Baileys](https://github.com/WhiskeySockets/Baileys) for the
[Yuunoa](https://github.com/raolenv/baileys) WhatsApp bot, kept in sync with
the upstream JavaScript build.

## Versions

- Upstream core: `@whiskeysockets/baileys` 7.2.2
- Fork: `7.2.2-bailenv.1`

## Extra features on top of upstream

- In-memory store with ordered dictionaries (`lib/Store`)
- Rich response messages with a code tokenizer (`lib/Utils/rich-message-utils.js`)
- Single-file auth state and user id lookup (`lib/Utils/use-single-file-auth-state.js`)

## Usage

```bash
npm install
```

```js
import makeWASocket from 'bailenv'
```

## License

MIT, same as upstream Baileys.
