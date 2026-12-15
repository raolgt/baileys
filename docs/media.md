# Media helpers: MMG high-res and cached upload

Extra media helpers attached to the socket in addition to the standard
`sendMessage` media handling.

## sendImageHd

```js
await sock.sendImageHd(jid, buffer, 'caption')

await sock.sendImageHd(jid, { url: 'https://example.com/foto.png' }, {
  caption: 'hello',
  viewOnce: true
}, { quoted: m })
```

- Input can be a `Buffer`, a file path, an `http(s)` URL, `data:` URL, base64 string,
  `{ url }` or `{ stream }`.
- Generates a sharper inline thumbnail (needs `sharp` or `jimp` installed), fills the real
  `width`/`height` and detects the image mime type.
- Content options: `thumbWidth` (default 256), `thumbQuality` (default 75), `mimetype`
  (override). The rest is passed through as normal message content.
- Returns the sent message.

Configure defaults with `makeWASocket({ imageHd: { thumbWidth: 256, thumbQuality: 75 } })`.

## MMG URL helpers

Media already on WhatsApp's CDN can be reused without uploading again:

```js
const url = await sock.getMmgUrl(buffer)

const { imagePreviewUrl, imageHighResUrl, sourceUrl } = await sock.getMmgImageUrls(buffer)

sock.toMmgUrl(messageOrUrl)   // synchronous normalization
await sock.clearMmgCache()
```

`getMmgUrl` accepts a Buffer, path, URL, base64, `{ url }`, `{ stream }`, a media message
or a direct path. Identical uploads are cached and de-duplicated.

Configure with `makeWASocket({ mmg: { cacheTtl: 1800000, cacheMax: 300 } })`.

## Cached upload (anti-delay)

`waUploadToServer` is wrapped automatically with:

1. a cache keyed by `mediaType` + encrypted file hash,
2. de-duplication of concurrent identical uploads,
3. retry with exponential backoff and jitter, refreshing `media_conn` between attempts,
4. a `media_conn` pre-warm as soon as the connection opens.

Inspect or reset it from the socket:

```js
sock.waUploadToServer.stats   // { hit, miss, deduped, retried, failed }
sock.waUploadToServer.clearCache()
```

Configuration:

```js
const sock = makeWASocket({
  uploadCache: {
    retries: 3,
    retryDelay: 400,
    retryMaxDelay: 4000,
    cacheTtl: 1800000,
    cacheMax: 500,
    prewarm: true
  }
})
```

Pass `uploadCache: false` to disable it.

## Notes

- Retries only apply to uploads from a file path; an already-read stream cannot be replayed.
- Permanent errors (`ENOENT`, `EACCES`, HTTP 4xx) are not retried.
- The cache helps most with repeated icon/thumbnail uploads, concurrent sends and retries.
