# wordcloud

A live word cloud for talks. It runs inside the election demo server, under `/wordcloud`. To reuse it for another presentation, change the question and restart.

- Results live in memory only. Restart the server and they are gone, which is also how you clear the cloud between talks.
- Nothing is logged and nothing is kept per visitor: no IPs, no user agents. The server only holds the word counts.
- Answers are anonymous. No account, cookie or tracking.
- The question is set ahead of time with `WORDCLOUD_QUESTION`. There is no admin page and no login.

This is why it is mounted in `src/server.js` **before** the `morgan` request logging and the voter-data middleware (IP, GeoIP): the election demo logs and collects exactly the things this page promises not to. Keep it above them.

## Pages

| Path | For |
|---|---|
| `/wordcloud/` | The audience: type a word or short phrase (2-40 characters), or tap an existing item to add a vote for it |
| `/wordcloud/screen.html` | Share this on screen: the live cloud, the question, a QR code and the join address |

## Run

It starts with the election demo, nothing extra:

```
docker compose up -d      # or: npm start
```

Then open `/wordcloud/screen.html` and share it.

| Variable | Default | |
|---|---|---|
| `WORDCLOUD_QUESTION` | "What are your wishes for AI in development? What are you missing?" | The question, shown on both pages |
| `WORDCLOUD_PUBLIC_URL` | derived from the request and `X-Forwarded-*` headers | What the QR code and join address show. Set to `https://election.hnygard.no/wordcloud/` if the derived one is wrong |

Set these in `docker-compose.yml` under the backend's `environment`.

## Test

```
node --test wordcloud/src/words.test.js                      # unit tests
node wordcloud/src/smoke.mjs http://localhost:3000/wordcloud # against a running server; adds test answers
```

## Notes

- Answers are shown with `textContent` only, never parsed as HTML.
- Identical answers are merged after trimming, lowercasing and collapsing whitespace. A phrase stays one item.
- A vote is just another submission of the same text, so the server needs nothing extra: the item gets bigger on the screen. The join page remembers on the device (session storage) what you already voted for, so a tap only counts once per device. Typing the same text again still adds.
- One talk at a time: one question, one cloud.
- Page URLs are relative, so it works under any mount path.
