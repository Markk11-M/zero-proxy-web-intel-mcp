# Zero-Proxy Web Intel MCP Server

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Node.js >= 18](https://img.shields.io/badge/Node.js-%3E%3D18-brightgreen.svg)](https://nodejs.org)
[![MCP Compatible](https://img.shields.io/badge/MCP-stdio-purple.svg)](https://modelcontextprotocol.io)

An open-source, MIT-licensed **Model Context Protocol (MCP)** server that gives Claude Desktop, Cursor, Windsurf, Claude Code, and any MCP client **9 zero-proxy web intelligence, SEO, RAG document, media transcription, and change-monitoring tools** — powered by flat pay-per-event Apify Actors with **built-in USD spend caps** and **run timeouts**.

- **Zero residential proxies & zero monthly SaaS subscriptions:** Pay only per event on Apify's free or pay-as-you-go tier (every Actor has zero custom start surcharge — only Apify's standard `$0.00005` platform start event).
- **Agent-safe guardrails out of the box:** Every tool enforces a default `maxTotalChargeUsd` cap (`$0.25`–`$1.00`) and hard `runTimeoutSecs`, plus response size bounding so large PDFs or datasets never overflow an LLM context window.
- **Secret-safe:** Reads `APIFY_TOKEN` strictly from environment variables, fails cleanly with an actionable message if unset, and redacts the token from any error output.

---

## Live Apify Actor Status

| Tool | Actor Slug | Live Status |
|---|---|---|
| `monitor_ats_jobs` | `ats-job-change-monitor` (`wTnsXEptG3VL0Nsoc`) | [![Apify Actor Status](https://apify.com/actor-badge?actor=wTnsXEptG3VL0Nsoc)](https://console.apify.com/actors/wTnsXEptG3VL0Nsoc) |
| `capture_website_screenshot_pdf` | `website-screenshot-pdf-api` (`D6tvSS8BhKTMoTUBD`) | [![Apify Actor Status](https://apify.com/actor-badge?actor=D6tvSS8BhKTMoTUBD)](https://console.apify.com/actors/D6tvSS8BhKTMoTUBD) |
| `expand_keyword_autocomplete` | `keyword-autocomplete-expander` (`pQMNJs3V2ooNpnFrD`) | [![Apify Actor Status](https://apify.com/actor-badge?actor=pQMNJs3V2ooNpnFrD)](https://console.apify.com/actors/pQMNJs3V2ooNpnFrD) |
| `transcribe_audio_podcast` | `audio-podcast-transcriber` (`AE9bytsuCZR5kYa5s`) | [![Apify Actor Status](https://apify.com/actor-badge?actor=AE9bytsuCZR5kYa5s)](https://console.apify.com/actors/AE9bytsuCZR5kYa5s) |
| `monitor_rss_atom_feeds` | `rss-atom-feed-monitor` (`musbc0tQdZCOLooUC`) | [![Apify Actor Status](https://apify.com/actor-badge?actor=musbc0tQdZCOLooUC)](https://console.apify.com/actors/musbc0tQdZCOLooUC) |
| `analyze_website_tech_stack_dns` | `website-tech-stack-dns-intel` (`mmMZRJqTBgiFmo7Yy`) | [![Apify Actor Status](https://apify.com/actor-badge?actor=mmMZRJqTBgiFmo7Yy)](https://console.apify.com/actors/mmMZRJqTBgiFmo7Yy) |
| `bulk_download_files_images` | `bulk-file-image-downloader` (`JsrLV8fOg3WPz33mm`) | [![Apify Actor Status](https://apify.com/actor-badge?actor=JsrLV8fOg3WPz33mm)](https://console.apify.com/actors/JsrLV8fOg3WPz33mm) |
| `extract_pdf_to_markdown` | `pdf-to-markdown-text-extractor` (`dQAt3AgXyckD8gsDY`) | [![Apify Actor Status](https://apify.com/actor-badge?actor=dQAt3AgXyckD8gsDY)](https://console.apify.com/actors/dQAt3AgXyckD8gsDY) |
| `check_sitemap_broken_links` | `sitemap-broken-link-redirect-checker` (`oRd3WFTYugbvhLaF8`) | [![Apify Actor Status](https://apify.com/actor-badge?actor=oRd3WFTYugbvhLaF8)](https://console.apify.com/actors/oRd3WFTYugbvhLaF8) |

---

## Quick Install

Get a free Apify API token at [console.apify.com/settings/integrations](https://console.apify.com/settings/integrations) (Apify includes \$5/month free platform credit).

### Claude Desktop

Add to `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS) or `%APPDATA%\Claude\claude_desktop_config.json` (Windows):

```json
{
  "mcpServers": {
    "zero-proxy-web-intel": {
      "command": "npx",
      "args": ["-y", "zero-proxy-web-intel-mcp"],
      "env": {
        "APIFY_TOKEN": "apify_api_REPLACE_WITH_YOUR_TOKEN"
      }
    }
  }
}
```

### Cursor

Add to `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global):

```json
{
  "mcpServers": {
    "zero-proxy-web-intel": {
      "command": "npx",
      "args": ["-y", "zero-proxy-web-intel-mcp"],
      "env": {
        "APIFY_TOKEN": "apify_api_REPLACE_WITH_YOUR_TOKEN"
      }
    }
  }
}
```

### Windsurf

Add to `~/.codeium/windsurf/mcp_config.json`:

```json
{
  "mcpServers": {
    "zero-proxy-web-intel": {
      "command": "npx",
      "args": ["-y", "zero-proxy-web-intel-mcp"],
      "env": {
        "APIFY_TOKEN": "apify_api_REPLACE_WITH_YOUR_TOKEN"
      }
    }
  }
}
```

### Claude Code (CLI)

```bash
claude mcp add zero-proxy-web-intel \
  -e APIFY_TOKEN=apify_api_REPLACE_WITH_YOUR_TOKEN \
  -- npx -y zero-proxy-web-intel-mcp
```

### Local Development / From Source

```bash
git clone https://github.com/Markk11-M/zero-proxy-web-intel-mcp.git
cd zero-proxy-web-intel-mcp
npm install
npm run build
APIFY_TOKEN=apify_api_... node build/index.js
```

---

## Tool Reference (9 Tools)

All tools accept optional safety overrides: `maxTotalChargeUsd` (USD cap), `runTimeoutSecs` (Apify run deadline in seconds), and `maxReturnedItems` (inline row cap, default `50`).

| MCP Tool | Actor ID | What It Does | Flat Pay-Per-Event Pricing | Default Spend Cap |
|---|---|---|---|---|
| `monitor_ats_jobs` | `wTnsXEptG3VL0Nsoc` | Monitor Greenhouse, Lever (US), Ashby & Recruitee career boards (`all` or durable `changes` mode for new/closed jobs). | `$0.001`/job row (`$1`/1k) + `$0.002`/company in `changes` mode | `$0.50` |
| `capture_website_screenshot_pdf` | `D6tvSS8BhKTMoTUBD` | Render public URLs or raw HTML into PNG/JPEG/WebP screenshots or print-ready PDFs (desktop/mobile/dark-mode/CSS selector/air-gapped HTML). | `$0.0015`/capture (`$1.50`/1k) | `$0.50` |
| `expand_keyword_autocomplete` | `pQMNJs3V2ooNpnFrD` | Expand 1–100 seed keywords via Google Autocomplete across A–Z, numbers, localized questions (8 languages), and custom modifiers. | `$0.0008`/charged query (`$0.80`/1k) | `$0.50` |
| `transcribe_audio_podcast` | `AE9bytsuCZR5kYa5s` | Transcribe direct audio/video URLs, Drive/Dropbox links, or Podcast RSS feeds with bundled Whisper (99 langs) into JSON, SRT, VTT & Markdown. | `$0.005`/started audio minute (silent clips free) | `$1.00` |
| `monitor_rss_atom_feeds` | `musbc0tQdZCOLooUC` | Monitor up to 100 RSS 2.0, Atom 1.0, or RDF feeds with durable `new_only` GUID tracking and cross-feed deduplication. | `$0.001`/item (`$1`/1k; quiet runs free) | `$0.25` |
| `analyze_website_tech_stack_dns` | `mmMZRJqTBgiFmo7Yy` | Detect 120+ web technologies, DNS/MX/SPF/DMARC & email/DNS providers, live TLS/SSL certs, IANA RDAP WHOIS age, and `llms.txt` readiness. | `$0.001`/domain (`$1`/1k) | `$0.50` |
| `bulk_download_files_images` | `JsrLV8fOg3WPz33mm` | Parallel download of up to 1,000 files/images with magic-byte MIME validation, WebP/PNG/JPEG resize, SHA-256 dedupe, signed KVS URLs & optional ZIP. | `$0.0015`/file + `$0.004`/10 MiB stored | `$0.50` |
| `extract_pdf_to_markdown` | `dQAt3AgXyckD8gsDY` | Extract page-delimited Markdown, plain text, Markdown/JSON tables, metadata, optional RAG chunks, and signed `.md` URLs from up to 100 PDFs. | `$0.002`/PDF + `$0.0005`/non-empty page (scans/blanks free) | `$0.50` |
| `check_sitemap_broken_links` | `oRd3WFTYugbvhLaF8` | Discover & parse XML sitemaps (including nested indexes & `.xml.gz`) or bulk-check up to 2,000 URLs for HTTP status, redirect chains/loops, canonicals & `noindex`. | `$0.0005`/URL (`$0.50`/1k) | `$0.50` |

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `APIFY_TOKEN` | Yes (for tool execution) | Apify personal API token. Not needed for `initialize` or `tools/list`. |
| `MCP_DEFAULT_MAX_CHARGE_USD` | No | Optional global USD cap override (`0.01`–`25.00`) applied when a tool call does not pass `maxTotalChargeUsd`. |

---

## Directory & Registry Submission Checklist

Source lives at https://github.com/Markk11-M/zero-proxy-web-intel-mcp. To publish a release to npm, run `npm publish --access public`.

- [ ] **npm**: Run `npm run build && npm publish --access public` so `npx -y zero-proxy-web-intel-mcp` resolves globally.
- [ ] **Official MCP Registry (`registry.modelcontextprotocol.io`)**:
  - Update `name` (`io.github.<YOUR_GITHUB_USER>/zero-proxy-web-intel-mcp`) and `repository.url` in [`server.json`](./server.json).
  - Install `mcp-publisher` and run `mcp-publisher login github && mcp-publisher publish`.
- [ ] **Glama (`glama.ai/mcp/servers`)**: Submit your public GitHub repository URL; verify the auto-detected `package.json` + `README.md` license/security score.
- [ ] **Smithery (`smithery.ai`)**: Submit via GitHub repo import and verify `npx -y zero-proxy-web-intel-mcp` stdio config and `APIFY_TOKEN` secret parameter.
- [ ] **PulseMCP (`pulsemcp.com/servers`)**: Submit the GitHub URL + concise description highlighting 9 zero-proxy web intelligence & RAG tools.
- [ ] **MCP.so (`mcp.so`)**: Submit via the community server submission form with category tags `Web Intelligence`, `SEO`, `Documents`, `Automation`.
- [ ] **Awesome-MCP Lists (`punkpeye/awesome-mcp-servers`, `wong2/awesome-mcp-servers`)**: Open a clean PR adding one single-line entry under *Web / Search / Data* following each repo's contribution format.

---

## License

MIT — see [LICENSE](./LICENSE).
