# PagePulse

[![CI](https://github.com/AbhayPratap01/PagePulse/actions/workflows/ci.yml/badge.svg)](https://github.com/AbhayPratap01/PagePulse/actions/workflows/ci.yml)

Enter a web address. PagePulse checks the page for common SEO and accessibility problems and tells you how to fix each one.

**[Try the live demo](https://page-pulse-blond-nine.vercel.app/)**. The server is on a free plan, so the first check can take about a minute.

![PagePulse report for react.dev](docs/report.png)

## What it checks

| Check | Passes when |
|---|---|
| HTTPS | The final page, after redirects, uses HTTPS |
| Search visibility | No robots meta tag hides the page |
| Page title | It has 15 to 60 characters |
| Meta description | It has 50 to 160 characters |
| Main heading | There is exactly one H1 |
| Image descriptions | Every image has an `alt` attribute |
| Mobile viewport | A viewport tag is set |
| Page language | The `<html>` tag has a `lang` attribute |

The report also shows the HTTP status, response time, word count and image count. The text lengths are common guidelines, not search engine rules.

## How it works

```mermaid
flowchart LR
    UI[React client] -->|POST /api/audit| API[Express API]
    API --> F[fetchPage<br/>download safely]
    F --> P[parsePage<br/>read the facts]
    P --> C[runChecks<br/>judge the facts]
    C --> UI
```

Each step is one file in [`server/services`](server/services). Only `fetchPage` uses the network, so the other two are plain functions that are easy to test. To add a check, add one entry to the list in `runChecks.js`; the client displays it with no changes.

## Security

A server that opens any address a visitor types can be tricked into opening private ones, such as `http://169.254.169.254`, where cloud providers keep credentials. This attack is called server-side request forgery (SSRF). PagePulse defends against it in [`networkPolicy.js`](server/utils/networkPolicy.js):

1. **The typed address** must be `http` or `https`, on a standard port, and not local or private.
2. **Every redirect** gets the same check, because a public page can redirect to a private one.
3. **The real IP address** is checked at the moment of connecting, because a public name can point to a private address.

Each download is also limited to 5 redirects, 10 seconds and 5 MB, and each visitor to 15 audits a minute. Pages nested more than 1,000 tags deep are refused, because parsing them could freeze the server.

## Run it

You need Node.js 22.12 or later.

```bash
git clone https://github.com/AbhayPratap01/PagePulse.git
cd PagePulse
npm run setup
cp client/.env.example client/.env
```

Start the server and the client in two terminals:

```bash
npm --prefix server run dev   # http://localhost:5000
npm --prefix client run dev   # http://localhost:5173
```

Without `client/.env`, the client uses the live server.

## API

`POST /api/audit` with `{ "url": "https://example.com" }` returns:

```json
{
  "success": true,
  "url": "https://example.com",
  "finalUrl": "https://example.com/",
  "status": 200,
  "responseTime": 125,
  "title": "Example Domain",
  "metaDescription": null,
  "language": "en",
  "hasViewport": true,
  "noindex": false,
  "h1Count": 1,
  "totalImages": 0,
  "missingAltImages": 0,
  "wordCount": 25,
  "checks": [
    {
      "name": "Meta description",
      "status": "fail",
      "message": "The page has no meta description.",
      "fix": "Add a meta description that says what the page offers."
    }
  ]
}
```

The example shows one of the eight checks. A check's status is `pass`, `warn` or `fail`. Errors return `{ "success": false, "message": "..." }`:

| Status | Meaning |
|---|---|
| 400 | The address is missing, invalid or private |
| 422 | The page could not be audited: not found, too slow, too large, nested too deeply or not HTML |
| 429 | Too many audits |

## Tests

```bash
npm run check   # tests, lint and build
```

There are 26 tests. They cover parsing, every kind of check, the API, the SSRF rules (including disguised addresses such as `http://2130706433`), and real downloads from a local test server: redirects, timeouts and oversized pages. CI runs them on every push.

## Limits

- PagePulse reads the HTML that the server sends. It does not run JavaScript, so pages built in the browser can look almost empty.
- Some websites block automated requests.
- Response time is measured once, from the PagePulse server. It is not a performance score.

## Background

I built the first version in July 2026 as a training task for Digital Heroes. In December 2026, I extended it with an AI coding assistant, which wrote most of the checks, tests and interface changes in that update.

## License

[MIT](LICENSE)
