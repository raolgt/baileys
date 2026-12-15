# AIRich - Rich responses in Baileys Env

A rich response is a single WhatsApp message that can carry markdown text, highlighted code,
tables, LaTeX, inline images and carousel items - the same message family Meta AI uses.

In Baileys Env this is built by `prepareRichResponseMessage` and sent through the normal
`sendMessage` API.

## Requirements

- Node.js 20 or newer
- An ESM project

## Sending

```js
await sock.sendMessage(jid, {
  richResponse: {
    title: 'Daily report',
    headerText: 'Yuunoa',
    contentText: 'Servers checked: **3**',
    footerText: 'Generated automatically'
  }
}, { quoted: m })
```

The library wraps the result in a forwarded AI message
(`botForwardedMessage.message.richResponseMessage`) together with bot metadata and a
unified response payload. Recipient clients decide how much of it they render.

## Field form

When `richResponse` is an object (not an array), every field is turned into a submessage in a
fixed order - the order you write the object in does not matter.

| Field | Type | Submessage |
|---|---|---|
| `headerText` | string | text block first |
| `contentText` | string | text |
| `code` | string | code block, tokenized automatically |
| `language` | string | code language (default `javascript`) |
| `items` | array | carousel content items |
| `inlineImage` | string (URL) | inline image |
| `imageText`, `alignment`, `tapLinkUrl` | | inline image options |
| `inlineVideo` | string (URL) | GIF (URL ending in `.gif`) becomes a dynamic image; other videos become placeholder text |
| `latex` | array | LaTeX expressions |
| `text` | string | LaTeX caption |
| `links` | array | citation text with one inline entity per link |
| `posts` | object or array | reel carousel (`reelItem` content items) |
| `products` | | placeholder text `PRODUCTS` |
| `suggested` | | placeholder text `SUGGESTED_PROMPT` |
| `table` | string[][] | table, first row is a heading unless `noHeading` |
| `noHeading` | boolean | disable the table heading |
| `title` | string | table title |
| `footerText` | string | text block last |
| `disclaimerText` | string | written to `botMetadata.messageDisclaimerText` |

Example with a table and a code block:

```js
await sock.sendMessage(jid, {
  richResponse: {
    headerText: 'Build report',
    contentText: 'Everything that changed today:',
    table: [
      ['Module', 'Status'],
      ['Store', 'ok'],
      ['A2UI', 'ok']
    ],
    title: 'Modules',
    code: 'const ok = modules.every(m => m.status === "ok")',
    language: 'javascript',
    footerText: 'bailenv'
  }
})
```

## `richResponse` array form

If `richResponse` is an array, each item becomes one submessage, in the order you write them.
This gives you full control over order and lets you mix text and media.

```js
import { tokenizeCode } from 'bailenv'

await sock.sendMessage(jid, {
  richResponse: [
    { text: 'Hello from **Baileys Env**' },
    { text: 'Some code:', },
    { code: tokenizeCode('console.log(1)', 'javascript'), language: 'javascript' },
    { table: [['A', 'B'], ['1', '2']], title: 'Demo' }
  ]
})
```

Supported item shapes:

| Item | Shape | Result |
|---|---|---|
| Text | `{ text, inlineEntities? }` | text block |
| Code | `{ code: [{ codeContent, highlightType }], language }` | highlighted code block |
| Content items | `{ items }` | carousel |
| Inline image | `{ inlineImage, imageText?, alignment?, tapLinkUrl? }` | image |
| Inline video | `{ inlineVideo }` | GIF (URL ending in `.gif`) as dynamic image, other videos as placeholder text |
| LaTeX | `{ latex, text }` | LaTeX expressions |
| Post | `{ posts }` | reel carousel |
| Product | `{ products }` | placeholder text `PRODUCTS` |
| Suggested reply | `{ suggested }` | placeholder text `SUGGESTED_PROMPT` |
| Table | `{ table, title? }` | table |

## Code highlighting

In the field form, `code` is a string and is tokenized for you with `tokenizeCode(code, language)`.

In the array form, `code` must already be a token block array. `tokenizeCode` is exported from
the package, so you can build it yourself:

```js
import { tokenizeCode } from 'bailenv'

const blocks = tokenizeCode('const total = 120 + 98', 'javascript')
// [{ highlightType, codeContent }, ...]
```

Highlight types follow the `CodeHighlightType` enum: `DEFAULT` (0), `KEYWORD` (1), `METHOD` (2),
`STRING` (3), `NUMBER` (4), `COMMENT` (5).

## Links and citations

The `links` field builds a text block with a numbered citation entity for each entry:

```js
await sock.sendMessage(jid, {
  richResponse: {
    contentText: 'Sources below',
    links: [
      {
        text: 'PocketMine-MP',
        url: 'https://github.com/pmmp/PocketMine-MP',
        title: 'Server software',
        sources: [
          { displayName: 'GitHub', subtitle: 'pmmp', url: 'https://github.com/pmmp' }
        ]
      }
    ]
  }
})
```

## Inline images

```js
await sock.sendMessage(jid, {
  richResponse: {
    contentText: 'Screenshot:',
    inlineImage: 'https://example.com/banner.png',
    imageText: 'Baileys Env banner',
    tapLinkUrl: 'https://github.com/raolgt/baileys'
  }
})
```

The image URL must be reachable by the recipient.

## Posts and reels

`posts` is encoded as a carousel of reel items and can be one object or an array:

```js
await sock.sendMessage(jid, {
  richResponse: {
    contentText: 'Latest posts',
    posts: [
      {
        title: 'First post',
        profile: 'https://example.com/avatar.png',
        thumbnail: 'https://example.com/thumb.jpg',
        url: 'https://example.com/video.mp4'
      }
    ]
  }
})
```

Aliases accepted per post: `profileIconUrl` for `profile`, `thumbnailUrl` for `thumbnail`,
`videoUrl` for `url`.

## Inline video

The protocol only carries a video as dynamic metadata when it is a GIF, detected from the URL
ending in `.gif`:

```js
await sock.sendMessage(jid, {
  richResponse: [{ inlineVideo: 'https://example.com/animation.gif' }]
})
```

Non-GIF video URLs fall back to the placeholder text `INLINE_VIDEO`.

## Limitations

- `products` and `suggested` currently render as placeholder text; the protobuf has no
  field for them.
- Non-GIF `inlineVideo` renders as placeholder text.
- Table cells must be strings.
- Rendering depends on the recipient's WhatsApp client version; always include meaningful
  text so the message still reads well when a client ignores the rich parts.
- Rich messages are sent as forwarded bot messages. Verification metadata is omitted by
  default; passing `verification: 'placeholder'` adds generated placeholder proofs, which
  clients may treat as unverified and mask.
