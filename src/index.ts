#!/usr/bin/env node

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { ACTORS, executeActorTool } from "./runner.js";
import {
  analyzeWebsiteTechStackDnsSchema,
  auditWcagAccessibilitySchema,
  bulkDownloadFilesImagesSchema,
  captureWebsiteScreenshotPdfSchema,
  checkSitemapBrokenLinksSchema,
  expandKeywordAutocompleteSchema,
  extractPdfToMarkdownSchema,
  monitorAtsJobsSchema,
  monitorRssAtomFeedsSchema,
  monitorWebsiteChangesSchema,
  transcribeAudioPodcastSchema,
} from "./schemas.js";

const SERVER_NAME = "zero-proxy-web-intel-mcp";
const SERVER_VERSION = "1.0.0";

function createServer(): McpServer {
  const server = new McpServer({
    name: SERVER_NAME,
    version: SERVER_VERSION,
  });

  server.registerTool(
    "monitor_ats_jobs",
    {
      title: ACTORS.monitor_ats_jobs.title,
      description:
        "Monitor public Greenhouse, Lever (US), Ashby, and Recruitee career pages for open, newly opened, or closed job postings with durable state tracking and zero proxies. Ideal for hiring-signal alerts, competitive intel, and recruiting workflows.",
      inputSchema: monitorAtsJobsSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
    async (args) =>
      executeActorTool(
        ACTORS.monitor_ats_jobs,
        args as unknown as Record<string, unknown>
      )
  );

  server.registerTool(
    "capture_website_screenshot_pdf",
    {
      title: ACTORS.capture_website_screenshot_pdf.title,
      description:
        "Capture full-page, viewport, mobile, dark-mode, or CSS-element screenshots (PNG/JPEG/WebP) and print-ready PDFs from public URLs or raw HTML (with optional air-gapped HTML rendering and SSRF isolation). Returns signed Key-Value Store file URLs and metadata.",
      inputSchema: captureWebsiteScreenshotPdfSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async (args) =>
      executeActorTool(
        ACTORS.capture_website_screenshot_pdf,
        args as unknown as Record<string, unknown>
      )
  );

  server.registerTool(
    "expand_keyword_autocomplete",
    {
      title: ACTORS.expand_keyword_autocomplete.title,
      description:
        "Expand 1-100 seed keywords into deduplicated long-tail Google Autocomplete suggestions across A-Z suffixes/prefixes, numeric suffixes, localized question & commercial modifiers (en/de/fr/es/ro/it/pt/nl), and custom modifiers without proxies.",
      inputSchema: expandKeywordAutocompleteSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async (args) =>
      executeActorTool(
        ACTORS.expand_keyword_autocomplete,
        args as unknown as Record<string, unknown>
      )
  );

  server.registerTool(
    "transcribe_audio_podcast",
    {
      title: ACTORS.transcribe_audio_podcast.title,
      description:
        "Transcribe public direct audio/video URLs (MP3, MP4, M4A, WAV, OGG, FLAC, WebM), public Google Drive/Dropbox links, or Podcast RSS feeds using pre-bundled Whisper (99 languages) into timestamped JSON, SRT, VTT, and Markdown with durable new-episode tracking.",
      inputSchema: transcribeAudioPodcastSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
    async (args) =>
      executeActorTool(
        ACTORS.transcribe_audio_podcast,
        args as unknown as Record<string, unknown>
      )
  );

  server.registerTool(
    "monitor_rss_atom_feeds",
    {
      title: ACTORS.monitor_rss_atom_feeds.title,
      description:
        "Monitor up to 100 public RSS 2.0, Atom 1.0, or RDF feeds (blogs, changelogs, HN, Substack, PR wires, podcasts) and return all current items or only brand-new items since the last run using durable Key-Value Store state.",
      inputSchema: monitorRssAtomFeedsSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
    async (args) =>
      executeActorTool(
        ACTORS.monitor_rss_atom_feeds,
        args as unknown as Record<string, unknown>
      )
  );

  server.registerTool(
    "analyze_website_tech_stack_dns",
    {
      title: ACTORS.analyze_website_tech_stack_dns.title,
      description:
        "Analyze up to 500 domains or URLs for 120+ website technologies (CMS, frameworks, analytics, CDNs, payments), DNS/MX/SPF/DMARC & email provider detection, live TLS/SSL certificates, IANA RDAP/WHOIS domain age, and optional robots.txt/llms.txt AI readiness.",
      inputSchema: analyzeWebsiteTechStackDnsSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async (args) =>
      executeActorTool(
        ACTORS.analyze_website_tech_stack_dns,
        args as unknown as Record<string, unknown>
      )
  );

  server.registerTool(
    "bulk_download_files_images",
    {
      title: ACTORS.bulk_download_files_images.title,
      description:
        "Download up to 1,000 public files or images (including Google Drive/Dropbox links) to Apify Key-Value Store with signed URLs, magic-byte MIME validation, optional WebP/PNG/JPEG conversion & resizing, SHA-256 deduplication, and optional archive.zip export.",
      inputSchema: bulkDownloadFilesImagesSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async (args) =>
      executeActorTool(
        ACTORS.bulk_download_files_images,
        args as unknown as Record<string, unknown>
      )
  );

  server.registerTool(
    "extract_pdf_to_markdown",
    {
      title: ACTORS.extract_pdf_to_markdown.title,
      description:
        "Extract page-delimited Markdown, plain text, structured Markdown/JSON tables, metadata, optional RAG chunks with page numbers, and downloadable signed .md URLs from up to 100 public PDF URLs (text-layer PDFs; blank pages & scans are free).",
      inputSchema: extractPdfToMarkdownSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async (args) =>
      executeActorTool(
        ACTORS.extract_pdf_to_markdown,
        args as unknown as Record<string, unknown>
      )
  );

  server.registerTool(
    "check_sitemap_broken_links",
    {
      title: ACTORS.check_sitemap_broken_links.title,
      description:
        "Discover & parse XML sitemaps (including nested indexes, .xml.gz, and robots.txt) or bulk-check up to 2,000 URLs for HTTP status codes, redirect chains, redirect loops, broken links, canonicals, and robots noindex/nofollow tags.",
      inputSchema: checkSitemapBrokenLinksSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async (args) =>
      executeActorTool(
        ACTORS.check_sitemap_broken_links,
        args as unknown as Record<string, unknown>
      )
  );

  server.registerTool(
    "monitor_website_changes",
    {
      title: ACTORS.monitor_website_changes.title,
      description:
        "Monitor up to 500 public web pages for text, pricing, Terms of Service, Privacy Policy, and changelog updates using persistent snapshots, CSS selector targeting, regex noise stripping, and structured line-by-line unified diffs with zero proxies.",
      inputSchema: monitorWebsiteChangesSchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: false,
        openWorldHint: true,
      },
    },
    async (args) =>
      executeActorTool(
        ACTORS.monitor_website_changes,
        args as unknown as Record<string, unknown>
      )
  );

  server.registerTool(
    "audit_wcag_accessibility",
    {
      title: ACTORS.audit_wcag_accessibility.title,
      description:
        "Bulk-audit up to 200 public URLs or XML sitemaps for WCAG 2.2 (A/AA/AAA), EU Accessibility Act (EAA), and US ADA compliance using real headless Chromium and vendored axe-core 4.14 with flat per-page pricing.",
      inputSchema: auditWcagAccessibilitySchema,
      annotations: {
        readOnlyHint: true,
        destructiveHint: false,
        idempotentHint: true,
        openWorldHint: true,
      },
    },
    async (args) =>
      executeActorTool(
        ACTORS.audit_wcag_accessibility,
        args as unknown as Record<string, unknown>
      )
  );

  return server;
}

async function main(): Promise<void> {
  const server = createServer();
  const transport = new StdioServerTransport();

  const shutdown = async () => {
    try {
      await server.close();
    } finally {
      process.exit(0);
    }
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);

  await server.connect(transport);
  process.stderr.write(
    `[${SERVER_NAME}] v${SERVER_VERSION} ready on stdio (11 tools registered)\n`
  );
}

main().catch((err: unknown) => {
  const message = err instanceof Error ? err.message : String(err);
  process.stderr.write(`[${SERVER_NAME}] Fatal startup error: ${message}\n`);
  process.exit(1);
});
