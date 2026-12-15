# A2UI and bloksWidget

A2UI cards ride along with a native-flow interactive message: WhatsApp draws a card from a
component tree, with optional buttons underneath.

```js
import { MB } from 'bailenv'
```

## Components

| Builder | Produces | Notes |
|---|---|---|
| `MB.a2uiColumn(id, children)` | `Column` | children: array of component ids |
| `MB.a2uiRow(id, children)` | `Row` | children laid out horizontally |
| `MB.a2uiCard(id, childId)` | `Card` | wraps exactly one child id |
| `MB.a2uiText(id, text, { variant })` | `Text` | `variant` defaults to `body`, e.g. `h1` |
| `MB.a2uiImage(id, url, { variant, fit })` | `Image` | `variant` defaults to `header`, `fit` to `cover` |

At least one component must have the id `root`.

```js
const components = [
  MB.a2uiColumn('root', ['title', 'row']),
  MB.a2uiText('title', 'Server status', { variant: 'h1' }),
  MB.a2uiRow('row', ['ping', 'uptime']),
  MB.a2uiText('ping', 'Ping: 42 ms'),
  MB.a2uiText('uptime', 'Uptime: 3 days')
]
```

## Sending the card

```js
await MB.sendA2UI(sock, jid, components, {
  buttons: [{
    name: 'quick_reply',
    buttonParamsJson: JSON.stringify({ display_text: 'Stats', id: '.stats' })
  }]
})
```

Options: `buttons`, `contextInfo`, `messageId`, `additionalNodes`, plus widget options
(`uuid`, `surfaceId`, `catalogId`, `sendDataModel`, `version`, `fallback`).

The widget object alone:

```js
const widget = MB.a2uiWidget(components, {
  fallback: 'Server status',
  surfaceId: 'card-1'
})
```

`MB.a2uiSurface(components, options)` builds the raw A2UI surface payload.

## bloksWidget inside a normal message

`bloksWidget` can be attached to an interactive message:

```js
await sock.sendMessage(jid, {
  text: 'Server status',
  interactive: {
    nativeFlow: {
      buttons: [{ type: 'quick_reply', id: '.stats', text: 'Stats' }]
    },
    bloksWidget: MB.a2uiWidget(components, { fallback: 'Server status' })
  }
})
```

Or with the helper:

```js
await MB.sendBloksWidget(sock, jid, {
  type: 'im_a2ui',
  data: JSON.stringify({ type: 'info_card', title: 'Status', body: 'All good' }),
  fallback: 'Status'
})
```

## Reading a widget back

```js
sock.ev.on('messages.upsert', ({ messages }) => {
  const widget = MB.decodeBloksWidget(messages[0])
  if (widget) console.log(widget)
})
```

## Errors

Builders throw `TypeError` for invalid input: a surface with no components or no `root`
component, an image without a url, a container whose children is not an array, an array passed
to `a2uiCard`, or bloks data that is not a JSON string or plain object.

## Notes

- Cards are rendered by the recipient's WhatsApp client; unsupported clients show the
  `fallback` text.
- A2UI goes through the same interactive message as the buttons, so keep a meaningful
  `text` for clients that ignore the card.
