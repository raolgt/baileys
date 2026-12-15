# Message options

Everything you can send through `sock.sendMessage(jid, content, options)` in
Baileys Env, plus the known gaps.

## Text and link previews

```js
await sock.sendMessage(jid, { text: 'Hello *world*' })
```

Pass `linkPreview` to control the preview, otherwise it is generated automatically when a
URL is present:

```js
await sock.sendMessage(jid, {
  text: 'https://example.com check this',
  linkPreview: {
    'matched-text': 'https://example.com',
    title: 'Example',
    description: 'Description',
    previewType: 0,
    jpegThumbnail: fs.readFileSync('./thumb.jpg'),
    highQualityThumbnail: imageMessage,
    linkPreviewMetadata: { linkMediaDuration: 0, socialMediaPostType: 1 }
  },
  favicon: fs.readFileSync('./favicon.png')
})
```

| Field | Meaning |
|---|---|
| `matched-text` | URL the preview belongs to |
| `title`, `description` | Preview text |
| `previewType` | `0` image, `1` video playback |
| `jpegThumbnail` | Small thumbnail Buffer |
| `highQualityThumbnail` | Prepared `imageMessage` for the large thumbnail |
| `linkPreviewMetadata` | Extra metadata: `linkMediaDuration`, `socialMediaPostType` (`0` NONE, `1` REEL, `2` LIVE_VIDEO, `3` LONG_VIDEO, `4` SINGLE_IMAGE, `5` CAROUSEL) |
| `favicon` (top level) | Favicon image, uploaded with the socket uploader |

## Replies

```js
await sock.sendMessage(jid, { text: 'Reply' }, { quoted: m })
```

## Mentions

```js
await sock.sendMessage(jid, {
  text: 'Hi @628123456789',
  mentions: ['628123456789@s.whatsapp.net']
})
```

In groups, `mentionAll: true` mentions every participant without listing JIDs.

## Media

```js
await sock.sendMessage(jid, { image: { url: './banner.png' }, caption: 'Hi' })
await sock.sendMessage(jid, { video: buffer, caption: 'Clip' })
await sock.sendMessage(jid, { audio: buffer, mimetype: 'audio/mp4' })
await sock.sendMessage(jid, { document: buffer, mimetype: 'application/pdf', fileName: 'a.pdf' })
await sock.sendMessage(jid, { sticker: buffer })
```

Media input accepts a Buffer, a local path or `{ url }`.

## View once

```js
await sock.sendMessage(jid, { image: buffer, caption: 'Secret', viewOnce: true })
await sock.sendMessage(jid, { image: buffer, caption: 'Secret', viewOnceV2: true })
await sock.sendMessage(jid, { image: buffer, caption: 'Secret', viewOnceV2Extension: true })
```

The three variants wrap the message as `viewOnceMessage`, `viewOnceMessageV2` or
`viewOnceMessageV2Extension` and mark the inner media as view-once.

## Ephemeral wrapper

```js
await sock.sendMessage(jid, { image: buffer, caption: 'Hi', ephemeral: true })
```

Wraps the message in `ephemeralMessage`. Chat-level disappearing messages are still
controlled by the chat settings.

## Lottie sticker

```js
await sock.sendMessage(jid, { sticker: buffer, isLottie: true })
```

Wraps the message in `lottieStickerMessage`.

## Group status

Send a status into a group by passing `groupStatus` as an option (the jid must be a group):

```js
await sock.sendMessage(groupJid, { image: buffer, caption: 'Group status' }, {
  groupStatus: true
})
```

## Status mentions

When publishing a status (`status@broadcast`), mention users or groups with
`statusMentions`:

```js
await sock.sendMessage('status@broadcast', { text: 'Hello' }, {
  statusJidList: ['628123456789@s.whatsapp.net'],
  statusMentions: ['628123456789@s.whatsapp.net', '123456789-123456@g.us']
})
```

Mentions must be user or group JIDs and are limited by the server.

## Edit a message

```js
await sock.sendMessage(jid, { text: 'Corrected text', edit: sent.key })
```

## Delete a message

```js
await sock.sendMessage(jid, { delete: sent.key })
```

## Albums

An album parent carries the expected media counts:

```js
await sock.sendMessage(jid, { album: { expectedImageCount: 2, expectedVideoCount: 0 } })
```

## Events

`event` sends a WhatsApp calendar event (WAProto `EventMessage`). `startDate` must be a
`Date`.

```js
await sock.sendMessage(jid, {
  event: {
    name: 'Launch party',
    description: 'We ship it',
    startDate: new Date('2026-12-20T10:00:00Z'),
    endDate: new Date('2026-12-20T12:00:00Z'),
    location: { name: 'Jakarta', degreesLatitude: -6.2, degreesLongitude: 106.8 },
    extraGuestsAllowed: true,
    isScheduleCall: false
  }
})
```

| Field | Meaning |
|---|---|
| `name`, `description` | Event text |
| `startDate` | Required `Date` |
| `endDate` | Optional `Date` |
| `location` | Location message object |
| `call` | `audio` or `video`; needs `getCallLink` option |
| `isCancelled` | Marks a cancelled event |
| `extraGuestsAllowed` | Allow guests to bring others |
| `isScheduleCall` | Event is a scheduled call |
| `messageSecret` | Optional 32-byte secret (random otherwise) |

For a call event, pass a link resolver as send option:

```js
await sock.sendMessage(jid, {
  event: { name: 'Voice room', startDate: new Date(), call: 'audio' }
}, {
  getCallLink: async (kind, { startTime }) => 'some-call-token'
})
```

## Buttons

Reply buttons are sent as a `buttonsMessage`. Top-level shorthand:

```js
await sock.sendMessage(jid, {
  text: 'Pick one',
  footer: 'Yuunoa',
  buttons: [
    { text: 'Sign up', id: '#SignUp' },
    {
      text: 'Select',
      sections: [{
        title: 'Section 1',
        highlight_label: 'Popular',
        rows: [{ title: 'Coupon', description: '', id: '#Coupon' }]
      }]
    }
  ]
})
```

Or with the full object:

```js
await sock.sendMessage(jid, {
  replyButtons: {
    body: 'Pick one',
    footer: 'Yuunoa',
    header: { title: 'Hello' },
    buttons: [{ text: 'Sign up', id: '#SignUp' }]
  }
})
```

- `{ text, id }` becomes a `RESPONSE` button.
- `{ text, sections }` becomes a `NATIVE_FLOW` `single_select` button; a select needs at
  least one row.
- `header` can carry one media item (image, video, document, location) or a title.

## External ad reply

Attaches an ad-style card with thumbnail to a text or media message.

```js
await sock.sendMessage(jid, {
  text: 'Did you know?',
  externalAdReply: {
    title: 'PocketMine news',
    body: 'One line of body text',
    thumbnail: fs.readFileSync('./banner.png'),
    largeThumbnail: true,
    url: 'https://github.com/raolgt/baileys'
  }
})
```

| Field | Meaning |
|---|---|
| `title` | Card title (default `Baileys Env`) |
| `body` | Card body text |
| `thumbnail` | Image, **must be a Buffer** |
| `largeThumbnail` | `true` renders a larger thumbnail |
| `url` | Media/source URL |
| `mediaType` | Image type, default `1` |

## Payment messages

### Payment invite

```js
await sock.sendMessage(jid, { paymentInviteServiceType: 3 })
```

### Order

The thumbnail must be a Buffer:

```js
await sock.sendMessage(jid, {
  orderText: 'My order',
  thumbnail: fs.readFileSync('./banner.png'),
  orderTitle: 'Baileys Env',
  totalAmount1000: 1000,
  currencyCode: 'IDR'
})
```

### Request payment

```js
await sock.sendMessage(jid, {
  text: 'Please pay',
  requestPaymentFrom: '0@s.whatsapp.net'
})
```

> [!NOTE]
> Invoice messages are not wired in this fork.

### Payment details / bank account info

WAProto has **no bank-account field**. The closest type is `PaymentDetailsMessage`
(`payeeName`, `payerName`, `amount`, `transactionId`, `transactionTimestampMs`, `status`,
`serviceType`), which WhatsApp Business uses for payment receipts. It is received from the
server; this fork does not send it.

If you want a business profile to show bank details, that is done in the WhatsApp Business
app settings, not through a message this library can send.

## Interactive as template

Wrap an interactive message into a template message:

```js
await sock.sendMessage(jid, {
  interactive: {
    body: 'Pick one',
    nativeFlow: { buttons: [{ type: 'quick_reply', text: 'Menu', id: '.menu' }] }
  },
  interactiveAsTemplate: true,
  id: 'my-template'
})
```

`id` becomes the `templateId` (a timestamp-based one is used otherwise). Without an
`interactive` message this throws a Boom 400.

## Secure Meta service label

Shows the "This business uses a secure service from Meta to manage this chat" label:

```js
await sock.sendMessage(jid, {
  text: 'Hello',
  secureMetaServiceLabel: true
})
```

It adds a `<biz>` node to the stanza (not a protobuf field). It is skipped for delete,
edit and pin messages, newsletters, and messages that already carry a biz node.

## Rich responses and interactive messages

- Rich responses: [AIRich.md](AIRich.md)
- Native flow buttons, bottom sheet and offers: [nativeflow.md](nativeflow.md)
- A2UI cards: [a2ui.md](a2ui.md)

## Not supported (yet)

These options exist in some other Baileys forks but have no implementation here:

| Option | Purpose |
|---|---|
| `ai: true` | AI icon on a message (no matching protobuf field found in WAProto) |
| `raw` | Build the message object manually |

## Cross-references

- Custom presence before sending: [presence.md](presence.md)
- HD images and media URLs: [media.md](media.md)
