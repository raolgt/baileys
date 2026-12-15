# Native flow buttons

Interactive messages can carry native flow buttons - quick replies, links, calls,
copy actions, selection lists and location requests - optionally with a bottom sheet,
an offer banner and an A2UI card.

## Sending

```js
await sock.sendMessage(jid, {
  interactive: {
    header: { image: { url: 'https://example.com/banner.png' } },
    body: 'Choose an option',
    footer: 'Yuunoa',
    nativeFlow: {
      buttons: [
        { type: 'quick_reply', text: 'Menu', id: '.menu' },
        { type: 'quick_reply', text: 'Ping', id: '.ping' }
      ],
      messageVersion: 1
    }
  }
})
```

Use exactly one of `interactive.nativeFlow` or `interactive.carousel`.

## Button types

| `type` | Fields | Button sent |
|---|---|---|
| `quick_reply` | `text`, `id` | Quick reply |
| `cta_url` | `text`, `url`, optional `merchantUrl` | Open link |
| `cta_call` | `text`, `phoneNumber` | Call |
| `cta_copy` | `text`, `code` | Copy text |
| `single_select` | `title`, `sections` | Selection list |
| `send_location` | optional `text` | Location request |
| raw | `name`, `buttonParamsJson` (or `params`) | Passed through untouched |

Required fields are validated while the message is built: `quick_reply` needs `text` and `id`,
`cta_url` needs `text` and `url`, `cta_call` needs `text` and `phoneNumber`, `cta_copy` needs
`text` and `code`. An unknown `type` throws. Raw buttons skip this validation.

`single_select` section shape:

```js
{
  type: 'single_select',
  title: 'Services',
  sections: [{
    title: 'Categories',
    highlightLabel: 'New',
    rows: [
      { title: 'Downloader', description: 'YouTube, TikTok', id: '.menu downloader' },
      { title: 'Sticker', description: 'Make stickers', id: '.menu sticker' }
    ]
  }]
}
```

A `single_select` needs at least one row in at least one section, otherwise the
library throws.

## Grouping rules

WhatsApp Web only draws buttons that follow these rules:

- every button in one message must be the same kind as the first one (quick reply, or one of
  the call-to-action kinds),
- at most 10 quick reply buttons, or 3 buttons of the other kinds.

The library logs a warning (through the socket logger) when a message breaks the rules;
the message is still sent, but some clients may render it as unsupported.

## Bottom sheet

Set `optionText` (the main button label) and, optionally, `optionTitle` (the sheet title,
default `Select Options`) and all buttons collapse into one button that opens a bottom sheet:

```js
nativeFlow: {
  buttons: [
    { type: 'quick_reply', text: 'All menus', id: '.allmenu' },
    { type: 'quick_reply', text: 'Downloader', id: '.menu downloader' },
    { type: 'quick_reply', text: 'Sticker', id: '.menu sticker' }
  ],
  optionText: 'Select category',
  optionTitle: 'Categories'
}
```

This writes `bottom_sheet` (with `list_title`, `button_title`, `in_thread_buttons_limit`
and one divider index per button) into `nativeFlowMessage.messageParamsJson`.

## Offer banner

```js
nativeFlow: {
  buttons: [{ type: 'cta_url', text: 'Open shop', url: 'https://example.com' }],
  offerText: '50% off today',
  offerUrl: 'https://example.com/promo',
  offerCode: 'PROMO50',
  offerExpiration: 1767225600
}
```

This adds `limited_time_offer` to `messageParamsJson`. `offerText` triggers it; `offerUrl`,
`offerCode` and `offerExpiration` are added to the offer only when present (an `offerCode`
without `offerText` does nothing).

## A2UI card

Attach a bloks/A2UI widget next to the buttons:

```js
import { MB } from 'bailenv'

const text = 'Server status'

await sock.sendMessage(jid, {
  interactive: {
    body: text,
    nativeFlow: {
      buttons: [{ type: 'quick_reply', text: 'Stats', id: '.stats' }],
      optionText: 'More',
      optionTitle: 'Options'
    },
    bloksWidget: MB.a2uiWidget([
      MB.a2uiColumn('root', ['title']),
      MB.a2uiText('title', 'All systems operational', { variant: 'h1' })
    ], { fallback: text })
  }
})
```

See [a2ui.md](a2ui.md) for all card components and the `MB.sendA2UI` helper.

## Media header

`interactive.header` accepts at most one of `image`, `video`, `document` or `location`
(same media input as normal messages), plus optional `title` and `subtitle`. A document
header also needs `mimetype` and can take `fileName`. Put the visible text in `body`.

## Notes

- `nativeFlow.messageParamsJson` defaults to `'{}'` and `messageVersion` defaults to `1`.
- Full rendering depends on the recipient's WhatsApp client; always send a meaningful
  `body` or widget `fallback`.
- Button replies arrive as interactive responses, not plain text.
- Keep messages light and human-paced to reduce the risk of rate limits or bans.
