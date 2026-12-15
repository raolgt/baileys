# Custom presence

`sock.sendCustomPresence(jid, options)` holds a presence state for a duration, with sequences,
repeat, auto-refresh and cancellation. `sock.stopPresence(jid)` stops it early.

## Quick use

```js
await sock.sendCustomPresence(jid, { type: 'recording', duration: 3000 })

await sock.sendCustomPresence(jid, {
  steps: [
    { type: 'recording', duration: 2000 },
    { type: 'composing', text: 'hello, one moment please' }
  ]
})

const handle = await sock.sendCustomPresence(jid, {
  type: 'composing',
  duration: 30000,
  wait: false
})
await handle.stop()
```

## Options

| Option | Default | Meaning |
|---|---|---|
| `type` | `composing` | `composing`, `recording` or `paused` |
| `duration` | `2000` | How long the state is held (ms) |
| `text` | - | When `duration` is missing, typing time is computed from text length |
| `steps` | - | Array of `{ type, duration, text }`, replaces the single-state options |
| `repeat` | `1` | Repeat all steps N times |
| `finish` | `paused` | `paused` or `none` after the sequence |
| `wait` | `true` | `false` returns immediately with `{ stop }` |
| `signal` | - | `AbortSignal` to cancel |

## `sendPresenceUpdate(type, jid, options)`

The normal `sock.sendPresenceUpdate(type, jid)` keeps working. When you pass a third argument
(and the type is not `available`/`unavailable`) it is routed through the custom presence
engine:

```js
await sock.sendPresenceUpdate('recording', jid, { duration: 3000 })
```

## Configuration

```js
const sock = makeWASocket({
  customPresence: {
    duration: 2000,
    refreshEvery: 7000,
    perCharMs: 60,
    minTyping: 800,
    maxTyping: 10000,
    finish: 'paused'
  }
})
```

## Notes

- WhatsApp only knows `composing`, `recording` and `paused`. The "typing…" label is drawn by
  the recipient's app; `text` is only used to estimate a natural typing duration.
- Long holds are refreshed every `refreshEvery` ms because clients drop the indicator
  when it is not renewed.
- A new session for the same chat replaces the old one without sending `paused` first.
