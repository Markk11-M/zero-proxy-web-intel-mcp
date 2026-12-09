import { z } from "zod";

/**
 * Shared safety & execution guardrails exposed on every tool.
 * Keeping `runTimeoutSecs` separate from per-item `timeoutSecs` prevents
 * collisions with Actors that expose their own per-URL/per-PDF `timeoutSecs`.
 */
export const safetyControlsShape = {
  maxTotalChargeUsd: z
    .number()
    .min(0.01)
    .max(25)
    .optional()
    .describe(
      "Optional hard USD spending cap passed to Apify (maxTotalChargeUsd). Defaults to a safe per-tool cap ($0.25-$1.00) so agents cannot accidentally run away with spend."
    ),
  runTimeoutSecs: z
    .number()
    .int()
    .min(15)
    .max(1800)
    .optional()
    .describe(
      "Optional hard Apify Actor run timeout in seconds (separate from per-item timeoutSecs). Defaults to a safe per-tool timeout (120-300s)."
    ),
  maxReturnedItems: z
    .number()
    .int()
    .min(1)
    .max(500)
    .default(50)
    .describe(
      "Maximum dataset rows returned inline to the MCP client (1-500, default 50). Full results always remain available in the returned Apify dataset ID."
    ),
} as const;

export const monitorAtsJobsSchema = {
  companies: z
    .array(z.string().min(1))
    .min(1)
    .describe(
      "Public Greenhouse, Lever (US), Ashby, or Recruitee career page URLs, or explicit 'ats:slug' identifiers (e.g. 'ashby:linear', 'greenhouse:stripe', 'lever:palantir', 'recruitee:bunq'). Plain company names are rejected."
    ),
  mode: z
    .enum(["all", "changes"])
    .default("all")
    .describe(
      "'all' emits all currently open jobs; 'changes' emits only new and closed jobs since the previous run for this monitorId."
    ),
  monitorId: z
    .string()
    .regex(/^[a-z0-9-]{1,40}$/)
    .default("default")
    .describe(
      "State namespace for 'changes' mode (lowercase letters, digits, hyphens, 1-40 chars). Use distinct IDs for separate schedules."
    ),
  firstRun: z
    .enum(["emitAll", "baselineOnly"])
    .default("emitAll")
    .describe(
      "In 'changes' mode, choose whether the first run emits all current jobs as 'new' or saves the baseline silently (0 rows)."
    ),
  titleKeywords: z
    .array(z.string())
    .default([])
    .describe(
      "Optional case-insensitive substrings to filter emitted jobs by title (OR match). Full boards are still tracked in state."
    ),
  locationKeywords: z
    .array(z.string())
    .default([])
    .describe(
      "Optional case-insensitive substrings to filter emitted jobs by location or workplaceType (OR match)."
    ),
  includeDescription: z
    .boolean()
    .default(false)
    .describe(
      "Include plain-text job descriptions (emails/phones redacted). Off by default for smaller payloads and faster runs."
    ),
  maxJobsPerCompany: z
    .number()
    .int()
    .min(0)
    .default(0)
    .describe(
      "Maximum rows emitted per company per run (0 = no limit)."
    ),
  ...safetyControlsShape,
};

const screenshotCaptureItemSchema = z
  .object({
    url: z
      .string()
      .url()
      .optional()
      .describe("Public http(s) URL to render."),
    html: z
      .string()
      .min(1)
      .optional()
      .describe("Raw HTML document string to render directly."),
    filename: z.string().optional().describe("Optional output filename override."),
    format: z
      .enum(["png", "jpeg", "webp", "pdf"])
      .optional()
      .describe("Per-item output format override."),
    fullPage: z.boolean().optional().describe("Per-item full-page screenshot override."),
    selector: z.string().optional().describe("Per-item CSS element selector override."),
    viewportWidth: z.number().int().min(200).max(3840).optional(),
    viewportHeight: z.number().int().min(200).max(3840).optional(),
    waitForSelector: z.string().optional(),
    delayMs: z.number().int().min(0).max(15000).optional(),
    darkMode: z.boolean().optional(),
  })
  .refine((item) => Boolean(item.url || item.html), {
    message: "Each capture item must specify either 'url' or 'html'.",
  });

export const captureWebsiteScreenshotPdfSchema = {
  items: z
    .array(screenshotCaptureItemSchema)
    .min(1)
    .max(500)
    .describe(
      "List of capture targets (1-500). Each object must provide either 'url' (public http/https URL) or 'html' (raw HTML string), plus optional per-item overrides."
    ),
  format: z
    .enum(["png", "jpeg", "webp", "pdf"])
    .default("png")
    .describe("Default output format unless overridden per item."),
  quality: z
    .number()
    .int()
    .min(1)
    .max(100)
    .default(85)
    .describe("Compression quality (1-100) for JPEG and WebP outputs."),
  fullPage: z
    .boolean()
    .default(false)
    .describe("Capture the full scrollable page height for image formats when no CSS selector is set."),
  viewportPreset: z
    .enum(["desktop", "laptop", "tablet", "mobile", "custom"])
    .default("desktop")
    .describe("Standard viewport preset ('desktop' 1440x900, 'laptop' 1280x800, 'tablet' 768x1024, 'mobile' 390x844, or 'custom')."),
  viewportWidth: z
    .number()
    .int()
    .min(200)
    .max(3840)
    .default(1440)
    .describe("Custom viewport width in px (used when viewportPreset is 'custom')."),
  viewportHeight: z
    .number()
    .int()
    .min(200)
    .max(3840)
    .default(900)
    .describe("Custom viewport height in px (used when viewportPreset is 'custom')."),
  deviceScaleFactor: z
    .number()
    .int()
    .min(1)
    .max(3)
    .default(1)
    .describe("Pixel density multiplier (1 = standard, 2 = Retina/HiDPI, max 3)."),
  selector: z
    .string()
    .default("")
    .describe("Optional CSS selector to capture only the first matching DOM element (image formats only)."),
  waitUntil: z
    .enum(["domcontentloaded", "load", "networkidle"])
    .default("load")
    .describe("Page load condition before waiting for selectors or delayMs."),
  waitForSelector: z
    .string()
    .default("")
    .describe("Optional CSS selector to wait for visibility before capturing."),
  delayMs: z
    .number()
    .int()
    .min(0)
    .max(15000)
    .default(0)
    .describe("Additional settle delay in milliseconds (0-15000) after page load."),
  timeoutSecs: z
    .number()
    .int()
    .min(5)
    .max(90)
    .default(30)
    .describe("Per-item load and render timeout in seconds (5-90)."),
  darkMode: z
    .boolean()
    .default(false)
    .describe("Emulate prefers-color-scheme: dark."),
  hideCookieBanners: z
    .boolean()
    .default(true)
    .describe("Inject lightweight CSS to hide common cookie consent overlays."),
  blockExternalRequests: z
    .boolean()
    .default(false)
    .describe("In raw HTML mode, block all outbound HTTP(S)/WebSocket subresource requests (air-gapped rendering)."),
  pdfFormat: z
    .enum(["A4", "Letter", "Legal", "Tabloid"])
    .default("A4")
    .describe("Paper size when format is 'pdf'."),
  pdfLandscape: z
    .boolean()
    .default(false)
    .describe("Render PDF pages in landscape orientation."),
  pdfPrintBackground: z
    .boolean()
    .default(true)
    .describe("Include CSS background colors and images in generated PDFs."),
  returnBase64: z
    .boolean()
    .default(false)
    .describe("Include base64-encoded file bytes in dataset rows (files are always saved to KVS with signed fileUrl; keep false for LLM calls)."),
  maxConcurrency: z
    .number()
    .int()
    .min(1)
    .max(4)
    .default(2)
    .describe("Concurrent Chromium browser contexts (1-4; 2 recommended)."),
  ...safetyControlsShape,
};

export const expandKeywordAutocompleteSchema = {
  keywords: z
    .array(z.string().min(1))
    .min(1)
    .max(100)
    .describe("List of seed keywords to expand (1-100 per run)."),
  expandMode: z
    .enum(["basic", "az", "questions", "full"])
    .default("questions")
    .describe(
      "'basic' (seed only), 'az' (A-Z suffixes), 'questions' (localized question & commercial modifiers for en/de/fr/es/ro/it/pt/nl), or 'full' (all combined)."
    ),
  country: z
    .string()
    .length(2)
    .default("us")
    .describe("Two-letter ISO 3166-1 alpha-2 country hint passed as gl (e.g. 'us', 'gb', 'de', 'fr', 'ro')."),
  language: z
    .string()
    .min(2)
    .max(5)
    .default("en")
    .describe("ISO 639-1 language code passed as hl (e.g. 'en', 'de', 'fr', 'es', 'ro', 'it', 'pt', 'nl')."),
  includeAzPrefixes: z
    .boolean()
    .default(false)
    .describe("Include 26 A-Z prefix queries before each seed keyword."),
  includeNumbers: z
    .boolean()
    .default(false)
    .describe("Include 0-9 numeric suffix queries after each seed keyword."),
  customModifiers: z
    .array(z.string())
    .default([])
    .describe("Optional extra modifier words (e.g. ['pricing', 'alternatives']). Supports '{seed}' placement."),
  dedupeMode: z
    .enum(["per_seed", "global", "none"])
    .default("per_seed")
    .describe("Case-insensitive suggestion deduplication mode."),
  maxQueriesPerSeed: z
    .number()
    .int()
    .min(1)
    .max(50)
    .default(50)
    .describe("Hard cap on expanded Google Autocomplete queries sent per seed (1-50)."),
  requestDelayMs: z
    .number()
    .int()
    .min(250)
    .max(2000)
    .default(450)
    .describe("Polite delay between requests in milliseconds (250-2000)."),
  ...safetyControlsShape,
};

export const transcribeAudioPodcastSchema = {
  urls: z
    .array(z.string().url())
    .min(1)
    .max(100)
    .describe(
      "Public HTTP(S) direct media URLs (MP3, MP4, M4A, WAV, OGG, FLAC, WebM), public Google Drive/Dropbox links, or Podcast RSS/Atom feed URLs (1-100). Does not scrape YouTube/TikTok/Instagram."
    ),
  model: z
    .enum(["base", "tiny"])
    .default("base")
    .describe("Pre-bundled Whisper model size ('base' for higher accuracy, 'tiny' for fastest speed)."),
  language: z
    .string()
    .default("")
    .describe("Optional ISO 639-1 spoken language code (e.g. 'en', 'de', 'fr', 'ro'). Leave empty for automatic detection across 99 languages."),
  podcastMode: z
    .enum(["latest", "new_episodes"])
    .default("latest")
    .describe("For Podcast RSS feeds: 'latest' transcribes newest N episodes every run; 'new_episodes' tracks seen episodes in durable KVS state."),
  monitorId: z
    .string()
    .default("default")
    .describe("Alphanumeric state namespace used when podcastMode is 'new_episodes'."),
  maxEpisodesPerFeed: z
    .number()
    .int()
    .min(1)
    .max(20)
    .default(1)
    .describe("Maximum episodes to process per Podcast RSS feed in one run (1-20)."),
  maxDurationMinutes: z
    .number()
    .int()
    .min(1)
    .max(180)
    .default(60)
    .describe("Hard cap on transcribed duration per media file in minutes (1-180)."),
  vadFilter: z
    .boolean()
    .default(true)
    .describe("Use Silero VAD to filter silence and prevent hallucinations (silent files with zero speech are free)."),
  saveSubtitleFiles: z
    .boolean()
    .default(true)
    .describe("Save downloadable .srt, .vtt, and timestamped .md files in KVS with signed URLs."),
  includeSegments: z
    .boolean()
    .default(true)
    .describe("Include timestamped [{start, end, text}] segments array in each dataset row."),
  ...safetyControlsShape,
};

export const monitorRssAtomFeedsSchema = {
  feedUrls: z
    .array(z.string().url())
    .min(1)
    .max(100)
    .describe("List of public HTTP(S) RSS 2.0, Atom 1.0, or RDF feed URLs (1-100 per run)."),
  mode: z
    .enum(["all", "new_only"])
    .default("all")
    .describe("'all' returns current items every run; 'new_only' persists seen GUIDs in KVS and emits only brand-new items."),
  maxItemsPerFeed: z
    .number()
    .int()
    .min(1)
    .max(200)
    .default(25)
    .describe("Maximum newest items to emit per feed (1-200)."),
  dedupeAcrossFeeds: z
    .boolean()
    .default(true)
    .describe("Skip duplicate article URLs already emitted by an earlier feed in the same run."),
  monitorId: z
    .string()
    .min(1)
    .max(64)
    .default("default")
    .describe("Alphanumeric namespace (1-64 chars) so multiple schedules can share one state store."),
  stateStoreName: z
    .string()
    .min(1)
    .max(63)
    .default("rss-atom-feed-monitor-state")
    .describe("Named Apify Key-Value Store used to persist seen GUIDs in 'new_only' mode."),
  timeoutSecs: z
    .number()
    .int()
    .min(5)
    .max(60)
    .default(25)
    .describe("Per-feed fetch timeout in seconds (5-60)."),
  ...safetyControlsShape,
};

export const analyzeWebsiteTechStackDnsSchema = {
  targets: z
    .array(z.string().min(1))
    .min(1)
    .max(500)
    .describe("Bare domains (e.g. 'stripe.com', 'linear.app') or full public HTTP(S) URLs (1-500 per run)."),
  includeDns: z
    .boolean()
    .default(true)
    .describe("Query A, AAAA, MX, NS, TXT, SPF, and DMARC records and auto-detect email and DNS providers."),
  includeSsl: z
    .boolean()
    .default(true)
    .describe("Inspect live X.509 TLS/SSL certificate (issuer, CN, SAN count, expiry, days remaining, TLS version)."),
  includeRdap: z
    .boolean()
    .default(true)
    .describe("Query official IANA RDAP registries for registrar, domain age, expiry, and status flags."),
  checkAiReadiness: z
    .boolean()
    .default(false)
    .describe("Probe /robots.txt and /llms.txt on the resolved host to measure AI-crawler readiness."),
  timeoutSecs: z
    .number()
    .int()
    .min(5)
    .max(30)
    .default(15)
    .describe("Per-target HTTP fetch timeout in seconds (5-30)."),
  ...safetyControlsShape,
};

const bulkDownloadTargetSchema = z.union([
  z.string().url(),
  z.object({
    url: z.string().url().describe("Public http(s) file or image URL."),
    filename: z.string().optional().describe("Optional custom filename in KVS / ZIP."),
  }),
]);

export const bulkDownloadFilesImagesSchema = {
  urls: z
    .array(bulkDownloadTargetSchema)
    .min(1)
    .max(1000)
    .describe(
      "Public http(s) file/image URLs or {url, filename} objects (1-1000). Public Google Drive and Dropbox links are auto-normalized."
    ),
  concurrency: z
    .number()
    .int()
    .min(1)
    .max(10)
    .default(5)
    .describe("Simultaneous downloads (1-10)."),
  maxFileSizeMb: z
    .number()
    .int()
    .min(1)
    .max(100)
    .default(50)
    .describe("Max allowed size per file in MB (1-100)."),
  maxTotalMb: z
    .number()
    .int()
    .min(10)
    .max(2000)
    .default(500)
    .describe("Max cumulative downloaded bytes across the run in MB (10-2000)."),
  timeoutSecs: z
    .number()
    .int()
    .min(5)
    .max(120)
    .default(30)
    .describe("Per-file download timeout in seconds (5-120)."),
  allowedMimePrefixes: z
    .array(z.string())
    .default([])
    .describe("Optional magic-byte MIME allowlist prefixes (e.g. ['image/'] or ['image/', 'application/pdf']). Empty allows all non-HTML files."),
  rejectHtmlPages: z
    .boolean()
    .default(true)
    .describe("Skip URLs returning HTML pages (Cloudflare walls, login pages, soft-404s) with 0 charges."),
  imageFormat: z
    .enum(["original", "webp", "png", "jpeg"])
    .default("original")
    .describe("Optionally convert downloaded raster images to WebP, PNG, or JPEG."),
  maxWidth: z
    .number()
    .int()
    .min(64)
    .max(4096)
    .optional()
    .describe("Optional proportional max image width in pixels (64-4096)."),
  maxHeight: z
    .number()
    .int()
    .min(64)
    .max(4096)
    .optional()
    .describe("Optional proportional max image height in pixels (64-4096)."),
  imageQuality: z
    .number()
    .int()
    .min(40)
    .max(100)
    .default(85)
    .describe("Compression quality when converting/resizing to WebP or JPEG (40-100)."),
  deduplicateByHash: z
    .boolean()
    .default(true)
    .describe("Detect byte-identical files via SHA-256 and reuse the stored KVS record without re-charging transfer bytes."),
  createZipArchive: z
    .boolean()
    .default(false)
    .describe("Bundle all unique downloaded files (up to 120 MB) into a single downloadable archive.zip in KVS."),
  ...safetyControlsShape,
};

export const extractPdfToMarkdownSchema = {
  urls: z
    .array(z.string().url())
    .min(1)
    .max(100)
    .describe(
      "Public http(s) PDF URLs to extract (1-100). Public Google Drive and Dropbox share links are auto-rewritten to direct downloads."
    ),
  extractTables: z
    .boolean()
    .default(true)
    .describe("Detect and extract structured tables into Markdown tables and JSON arrays."),
  maxPagesPerPdf: z
    .number()
    .int()
    .min(1)
    .max(500)
    .default(100)
    .describe("Maximum number of pages to extract per PDF (1-500)."),
  maxFileSizeMb: z
    .number()
    .int()
    .min(1)
    .max(100)
    .default(50)
    .describe("Maximum allowed PDF download size in MB (1-100)."),
  includePages: z
    .boolean()
    .default(true)
    .describe("Include per-page text, markdown, and tables array in each dataset item."),
  chunkSizeChars: z
    .number()
    .int()
    .min(500)
    .max(16000)
    .optional()
    .describe("Optional character chunk size (500-16000) to emit RAG-ready overlapping chunks with startPage/endPage."),
  chunkOverlapChars: z
    .number()
    .int()
    .min(0)
    .max(2000)
    .default(200)
    .describe("Character overlap between consecutive RAG chunks (0-2000, used when chunkSizeChars is set)."),
  saveMarkdownFiles: z
    .boolean()
    .default(true)
    .describe("Save each extracted PDF as a downloadable .md file in KVS with a signed public URL."),
  timeoutSecs: z
    .number()
    .int()
    .min(10)
    .max(900)
    .default(360)
    .describe("Per-PDF download and parse worker timeout in seconds (10-900)."),
  ...safetyControlsShape,
};

export const checkSitemapBrokenLinksSchema = {
  urls: z
    .array(z.string().min(1))
    .min(1)
    .max(2000)
    .describe(
      "Public URLs to check (in 'url_status' mode, up to 2,000) OR domain/sitemap URLs to discover & crawl (in 'sitemap' mode, e.g. 'https://stripe.com' or 'https://stripe.com/sitemap.xml')."
    ),
  mode: z
    .enum(["url_status", "sitemap"])
    .default("url_status")
    .describe(
      "'url_status' checks every input URL directly for HTTP status, redirect chains, and SEO tags; 'sitemap' discovers & parses XML sitemaps (including nested indexes and .xml.gz) and optionally checks each URL."
    ),
  checkSitemapUrls: z
    .boolean()
    .default(true)
    .describe("In 'sitemap' mode: true checks HTTP status & redirects for each discovered URL; false outputs sitemap URLs & metadata only."),
  maxUrls: z
    .number()
    .int()
    .min(1)
    .max(2000)
    .default(200)
    .describe("Maximum total URLs to check or extract per run (1-2000)."),
  extractPageSeo: z
    .boolean()
    .default(true)
    .describe("Read first 64 KB of HTML on 2xx responses for <title>, canonical link/match, and robots noindex/nofollow tags."),
  onlyBroken: z
    .boolean()
    .default(false)
    .describe("Output only broken URLs (4xx/5xx/timeout/SSL/DNS/redirect loops) to the dataset while summarizing healthy URLs."),
  concurrency: z
    .number()
    .int()
    .min(1)
    .max(20)
    .default(10)
    .describe("Simultaneous URL checks (1-20)."),
  timeoutSecs: z
    .number()
    .int()
    .min(5)
    .max(30)
    .default(15)
    .describe("Per-URL or sitemap fetch timeout in seconds (5-30)."),
  ...safetyControlsShape,
};


export const monitorWebsiteChangesSchema = {
  urls: z
    .array(z.string().url())
    .min(1)
    .max(500)
    .describe("Public http(s) URLs to monitor for text, pricing, policy, or changelog changes (1-500)."),
  monitorId: z
    .string()
    .default("default")
    .describe("Namespace for persistent snapshots in Key-Value Store (1-64 alphanumeric, dash, or underscore characters)."),
  includeSelector: z
    .string()
    .default("")
    .describe("Optional CSS selector to restrict monitoring to specific elements (e.g. 'main', '#pricing')."),
  excludeSelectors: z
    .array(z.string())
    .default([])
    .describe("Optional CSS selectors to strip before diffing (e.g. ['nav', 'footer', '.cookie-banner'])."),
  ignoreRegexPatterns: z
    .array(z.string())
    .default([])
    .describe("Optional regex patterns stripped from extracted text before diffing (e.g. timestamps or build hashes)."),
  minChangePercent: z
    .number()
    .min(0)
    .max(100)
    .default(0)
    .describe("Minimum change percentage (0-100) required to classify a page as 'changed'."),
  onlyEmitChanges: z
    .boolean()
    .default(false)
    .describe("Emit only changed pages to the dataset when true."),
  resetBaseline: z
    .boolean()
    .default(false)
    .describe("Overwrite stored snapshots with the current fetch."),
  includeUnifiedDiff: z
    .boolean()
    .default(true)
    .describe("Include unified line diff and added/removed lines in output items."),
  maxUrls: z
    .number()
    .int()
    .min(1)
    .max(500)
    .default(100)
    .describe("Maximum unique URLs to check in a single run (1-500)."),
  ...safetyControlsShape,
};


export const auditWcagAccessibilitySchema = {
  urls: z
    .array(z.string().url())
    .min(1)
    .max(200)
    .describe("Public http(s) page URLs (mode='urls') or domain/sitemap seeds (mode='sitemap'), up to 200."),
  mode: z
    .enum(["urls", "sitemap"])
    .default("urls")
    .describe("'urls' audits exact URLs; 'sitemap' discovers robots.txt / XML sitemaps first."),
  standards: z
    .array(z.string())
    .default(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .describe("axe-core WCAG / EAA / ADA rule tags to evaluate."),
  viewport: z
    .enum(["desktop", "mobile"])
    .default("desktop")
    .describe("Browser viewport preset ('desktop' 1440x900 or 'mobile' 390x844)."),
  onlyEmitViolations: z
    .boolean()
    .default(false)
    .describe("When true, omit clean pages with zero violations."),
  maxUrls: z
    .number()
    .int()
    .min(1)
    .max(200)
    .default(50)
    .describe("Maximum unique pages to audit in a single run (1-200)."),
  ...safetyControlsShape,
};
