import { ApifyClient } from "apify-client";

export interface ActorToolConfig {
  toolName: string;
  actorId: string;
  actorSlug: string;
  title: string;
  pricingSummary: string;
  defaultMaxTotalChargeUsd: number;
  defaultRunTimeoutSecs: number;
  defaultMemoryMbytes: number;
}

export const ACTORS: Record<string, ActorToolConfig> = {
  monitor_ats_jobs: {
    toolName: "monitor_ats_jobs",
    actorId: "wTnsXEptG3VL0Nsoc",
    actorSlug: "ats-job-change-monitor",
    title: "ATS Job Change Monitor (Greenhouse, Lever, Ashby, Recruitee)",
    pricingSummary: "$0.001/job row ($1/1k) + $0.002/company check in changes mode",
    defaultMaxTotalChargeUsd: 0.5,
    defaultRunTimeoutSecs: 240,
    defaultMemoryMbytes: 512,
  },
  capture_website_screenshot_pdf: {
    toolName: "capture_website_screenshot_pdf",
    actorId: "D6tvSS8BhKTMoTUBD",
    actorSlug: "website-screenshot-pdf-api",
    title: "Website Screenshot & HTML-to-PDF Capture API",
    pricingSummary: "$0.0015/capture ($1.50/1k)",
    defaultMaxTotalChargeUsd: 0.5,
    defaultRunTimeoutSecs: 240,
    defaultMemoryMbytes: 1024,
  },
  expand_keyword_autocomplete: {
    toolName: "expand_keyword_autocomplete",
    actorId: "pQMNJs3V2ooNpnFrD",
    actorSlug: "keyword-autocomplete-expander",
    title: "Google Autocomplete A-Z & Question Keyword Expander",
    pricingSummary: "$0.0008/expanded query ($0.80/1k)",
    defaultMaxTotalChargeUsd: 0.5,
    defaultRunTimeoutSecs: 240,
    defaultMemoryMbytes: 256,
  },
  transcribe_audio_podcast: {
    toolName: "transcribe_audio_podcast",
    actorId: "AE9bytsuCZR5kYa5s",
    actorSlug: "audio-podcast-transcriber",
    title: "Audio, Video & Podcast RSS Whisper Transcriber (SRT, VTT)",
    pricingSummary: "$0.005/started audio minute (silent clips free)",
    defaultMaxTotalChargeUsd: 1.0,
    defaultRunTimeoutSecs: 600,
    defaultMemoryMbytes: 1024,
  },
  monitor_rss_atom_feeds: {
    toolName: "monitor_rss_atom_feeds",
    actorId: "musbc0tQdZCOLooUC",
    actorSlug: "rss-atom-feed-monitor",
    title: "RSS & Atom Feed Change Monitor (New-Item Alerts)",
    pricingSummary: "$0.001/emitted item ($1/1k; quiet runs free)",
    defaultMaxTotalChargeUsd: 0.25,
    defaultRunTimeoutSecs: 180,
    defaultMemoryMbytes: 256,
  },
  analyze_website_tech_stack_dns: {
    toolName: "analyze_website_tech_stack_dns",
    actorId: "mmMZRJqTBgiFmo7Yy",
    actorSlug: "website-tech-stack-dns-intel",
    title: "Website Tech Stack, DNS, WHOIS & SSL Intelligence API",
    pricingSummary: "$0.001/domain ($1/1k)",
    defaultMaxTotalChargeUsd: 0.5,
    defaultRunTimeoutSecs: 240,
    defaultMemoryMbytes: 256,
  },
  bulk_download_files_images: {
    toolName: "bulk_download_files_images",
    actorId: "JsrLV8fOg3WPz33mm",
    actorSlug: "bulk-file-image-downloader",
    title: "Bulk File & Image Downloader (ZIP, WebP Resize & Dedupe)",
    pricingSummary: "$0.0015/file ($1.50/1k) + $0.004/10 MiB stored",
    defaultMaxTotalChargeUsd: 0.5,
    defaultRunTimeoutSecs: 300,
    defaultMemoryMbytes: 1024,
  },
  extract_pdf_to_markdown: {
    toolName: "extract_pdf_to_markdown",
    actorId: "dQAt3AgXyckD8gsDY",
    actorSlug: "pdf-to-markdown-text-extractor",
    title: "PDF to Markdown, Text & Tables Extractor (RAG & LLM Ready)",
    pricingSummary: "$0.002/PDF + $0.0005/non-empty page (blank/scans free)",
    defaultMaxTotalChargeUsd: 0.5,
    defaultRunTimeoutSecs: 360,
    defaultMemoryMbytes: 1024,
  },
  check_sitemap_broken_links: {
    toolName: "check_sitemap_broken_links",
    actorId: "oRd3WFTYugbvhLaF8",
    actorSlug: "sitemap-broken-link-redirect-checker",
    title: "Sitemap Extractor, Bulk URL Status & Broken Link Checker API",
    pricingSummary: "$0.0005/URL ($0.50/1k)",
    defaultMaxTotalChargeUsd: 0.5,
    defaultRunTimeoutSecs: 300,
    defaultMemoryMbytes: 256,
  },
  monitor_website_changes: {
    toolName: "monitor_website_changes",
    actorId: "bGrDYzJksKGCZBTf1",
    actorSlug: "website-change-diff-monitor",
    title: "Website Change Monitor — Pricing, Legal & Page Diff API",
    pricingSummary: "$0.001/page ($1.00/1k; failed/SSRF URLs free)",
    defaultMaxTotalChargeUsd: 0.5,
    defaultRunTimeoutSecs: 240,
    defaultMemoryMbytes: 256,
  },
  audit_wcag_accessibility: {
    toolName: "audit_wcag_accessibility",
    actorId: "x6IcMMfV7EeapvPiP",
    actorSlug: "wcag-accessibility-bulk-auditor",
    title: "WCAG 2.2, EAA & ADA Accessibility Bulk Auditor (axe-core)",
    pricingSummary: "$0.002/page ($2.00/1k; failed/SSRF URLs free)",
    defaultMaxTotalChargeUsd: 0.5,
    defaultRunTimeoutSecs: 300,
    defaultMemoryMbytes: 1024,
  },
};

const MAX_RESPONSE_CHARS = 180_000;

export interface ToolCallResult {
  [key: string]: unknown;
  isError?: boolean;
  content: Array<{ type: "text"; text: string }>;
}

function getApifyToken(): string | null {
  const token = process.env.APIFY_TOKEN?.trim();
  return token && token.length > 0 ? token : null;
}

function sanitizeErrorMessage(message: string, token: string | null): string {
  if (!token) {
    return message;
  }
  return message.split(token).join("[REDACTED_APIFY_TOKEN]");
}

function resolveMaxChargeUsd(
  explicitMax: number | undefined,
  actorDefault: number
): number {
  if (typeof explicitMax === "number" && Number.isFinite(explicitMax)) {
    return Math.min(Math.max(explicitMax, 0.01), 25);
  }
  const envRaw = process.env.MCP_DEFAULT_MAX_CHARGE_USD?.trim();
  if (envRaw) {
    const parsed = Number(envRaw);
    if (Number.isFinite(parsed) && parsed >= 0.01 && parsed <= 25) {
      return parsed;
    }
  }
  return actorDefault;
}

function serializeBoundedPayload(
  meta: Record<string, unknown>,
  items: unknown[]
): string {
  const full = JSON.stringify({ meta, items }, null, 2);
  if (full.length <= MAX_RESPONSE_CHARS) {
    return full;
  }

  // Binary search the largest prefix of items that fits safely in the context cap.
  let low = 0;
  let high = items.length;
  while (low < high) {
    const mid = Math.ceil((low + high) / 2);
    const candidate = JSON.stringify(
      {
        meta: {
          ...meta,
          returnedItems: mid,
          truncatedForContextSize: true,
          note: "Response trimmed to stay within MCP client context limits. Fetch full dataset via defaultDatasetId or download signed KVS URLs.",
        },
        items: items.slice(0, mid),
      },
      null,
      2
    );
    if (candidate.length <= MAX_RESPONSE_CHARS) {
      low = mid;
    } else {
      high = mid - 1;
    }
  }

  return JSON.stringify(
    {
      meta: {
        ...meta,
        returnedItems: low,
        truncatedForContextSize: true,
        note: "Response trimmed to stay within MCP client context limits. Fetch full dataset via defaultDatasetId or download signed KVS URLs.",
      },
      items: items.slice(0, low),
    },
    null,
    2
  );
}

export async function executeActorTool(
  actor: ActorToolConfig,
  rawArgs: Record<string, unknown>
): Promise<ToolCallResult> {
  const token = getApifyToken();
  if (!token) {
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: [
            `Missing APIFY_TOKEN environment variable for tool '${actor.toolName}' (${actor.actorSlug} / ${actor.actorId}).`,
            "",
            "How to fix:",
            "1. Create or copy your Apify personal API token at https://console.apify.com/settings/integrations",
            "2. Add APIFY_TOKEN to your MCP client server env configuration (Claude Desktop, Cursor, Windsurf, or Claude Code) and restart the MCP server.",
            "Note: APIFY_TOKEN is read only from the environment and is never logged.",
          ].join("\n"),
        },
      ],
    };
  }

  const {
    maxTotalChargeUsd: requestedMaxCharge,
    runTimeoutSecs: requestedTimeout,
    maxReturnedItems: requestedMaxItems,
    ...actorInput
  } = rawArgs;

  const maxTotalChargeUsd = resolveMaxChargeUsd(
    typeof requestedMaxCharge === "number" ? requestedMaxCharge : undefined,
    actor.defaultMaxTotalChargeUsd
  );
  const runTimeoutSecs =
    typeof requestedTimeout === "number"
      ? requestedTimeout
      : actor.defaultRunTimeoutSecs;
  const maxReturnedItems =
    typeof requestedMaxItems === "number" ? requestedMaxItems : 50;

  try {
    const client = new ApifyClient({ token });
    const run = await client.actor(actor.actorId).call(actorInput, {
      timeout: runTimeoutSecs,
      waitSecs: runTimeoutSecs,
      memory: actor.defaultMemoryMbytes,
      maxTotalChargeUsd,
      // Critical: disable Apify client log streaming so stdout stays pure JSON-RPC.
      log: null,
    });

    const datasetPage = run.defaultDatasetId
      ? await client
          .dataset(run.defaultDatasetId)
          .listItems({ limit: maxReturnedItems, clean: true })
      : { items: [], total: 0 };

    const meta = {
      tool: actor.toolName,
      actorId: actor.actorId,
      actorSlug: actor.actorSlug,
      pricing: actor.pricingSummary,
      runId: run.id,
      status: run.status,
      startedAt: run.startedAt,
      finishedAt: run.finishedAt,
      defaultDatasetId: run.defaultDatasetId,
      defaultKeyValueStoreId: run.defaultKeyValueStoreId,
      consoleRunUrl: `https://console.apify.com/actors/${actor.actorId}/runs/${run.id}`,
      appliedMaxTotalChargeUsd: maxTotalChargeUsd,
      appliedRunTimeoutSecs: runTimeoutSecs,
      totalItems: datasetPage.total,
      returnedItems: datasetPage.items.length,
      truncatedByItemLimit: datasetPage.total > datasetPage.items.length,
    };

    const isRunFailure =
      run.status !== "SUCCEEDED" &&
      run.status !== "RUNNING" &&
      run.status !== "READY";

    return {
      isError: isRunFailure || undefined,
      content: [
        {
          type: "text",
          text: serializeBoundedPayload(meta, datasetPage.items),
        },
      ],
    };
  } catch (err: unknown) {
    const rawMessage = err instanceof Error ? err.message : String(err);
    const safeMessage = sanitizeErrorMessage(rawMessage, token);
    return {
      isError: true,
      content: [
        {
          type: "text",
          text: `Apify Actor '${actor.actorSlug}' (${actor.actorId}) invocation failed: ${safeMessage}`,
        },
      ],
    };
  }
}
