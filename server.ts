import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import fs from "fs";
import dns from "node:dns";
import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";
import dotenv from "dotenv";
import { initializeApp, cert, App, Credential } from "firebase-admin/app";
import { getAuth, DecodedIdToken } from "firebase-admin/auth";
import { getFirestore as getAdminFirestore, Firestore as AdminFirestore, FieldValue } from "firebase-admin/firestore";

dotenv.config();

// ============================================================
// FIREBASE ADMIN SDK INITIALIZATION (FLEXIBLE ENV SUPPORT)
// ============================================================
// Supports (in order of priority):
// 1. GOOGLE_APPLICATION_CREDENTIALS (path to service account JSON file)
// 2. FIREBASE_SERVICE_ACCOUNT (raw JSON string of service account)
// 3. Individual: FIREBASE_PROJECT_ID + FIREBASE_CLIENT_EMAIL + FIREBASE_PRIVATE_KEY
// ============================================================

let firebaseAdminApp: App | undefined;

// ============================================================
// LOAD FIREBASE CREDENTIALS (SYNCHRONOUS)
// ============================================================
function loadFirebaseCredentials(): { credential: Credential; source: string } | undefined {
  // Priority 1: GOOGLE_APPLICATION_CREDENTIALS (file path)
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    try {
      const credential = cert(process.env.GOOGLE_APPLICATION_CREDENTIALS);
      return { credential, source: "GOOGLE_APPLICATION_CREDENTIALS" };
    } catch (err) {
      console.warn("[SERVER] Failed to load GOOGLE_APPLICATION_CREDENTIALS:", err);
    }
  }

  // Priority 2: FIREBASE_SERVICE_ACCOUNT (raw JSON string)
  if (process.env.FIREBASE_SERVICE_ACCOUNT) {
    let serviceAccount: Record<string, string> | undefined;
    try {
      serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
    } catch (err) {
      console.error("[auth] FIREBASE_SERVICE_ACCOUNT is set but is not valid JSON");
      // Fail closed: do NOT crash the server at module load
      return undefined;
    }
    // Handle Netlify-style literal \n escape sequences in private_key
    if (serviceAccount.private_key && serviceAccount.private_key.includes("\\n")) {
      serviceAccount.private_key = serviceAccount.private_key.replace(/\\n/g, "\n");
    }
    try {
      const credential = cert(serviceAccount);
      return { credential, source: "FIREBASE_SERVICE_ACCOUNT" };
    } catch (err) {
      console.warn("[SERVER] Failed to load FIREBASE_SERVICE_ACCOUNT:", err);
    }
  }

  // Priority 3: Individual env vars
  if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY) {
    try {
      const serviceAccount = {
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        // Replace escaped newlines with actual newlines for private key
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
      };
      const credential = cert(serviceAccount);
      return { credential, source: "FIREBASE_PROJECT_ID+CLIENT_EMAIL+PRIVATE_KEY" };
    } catch (err) {
      console.warn("[SERVER] Failed to load individual Firebase credentials:", err);
    }
  }

  return undefined;
}

// Initialize Firebase Admin with guard against re-initialization
const firebaseConfig = loadFirebaseCredentials();
if (firebaseConfig) {
  try {
    // Determine projectId: prefer env override, then credential-derived, then hardcoded fallback
    const resolvedProjectId = process.env.FIREBASE_PROJECT_ID || "antigravity-494101";
    firebaseAdminApp = initializeApp({
      credential: firebaseConfig.credential,
      projectId: resolvedProjectId
    });
    console.log(`[SERVER] Firebase Admin SDK initialized via ${firebaseConfig.source} (projectId: ${resolvedProjectId})`);
  } catch (err: any) {
    // If already initialized, that's ok
    if (err?.errorInfo?.code === 'app/duplicate-app') {
      console.log("[SERVER] Firebase Admin SDK already initialized");
    } else {
      console.warn("[SERVER] Failed to initialize Firebase Admin SDK:", err);
    }
  }
} else {
  console.warn("[SERVER] [auth] firebase-admin not configured - /api/gemini/chat will reject all requests with 503");
  console.warn("[SERVER] Set one of: GOOGLE_APPLICATION_CREDENTIALS, FIREBASE_SERVICE_ACCOUNT, or FIREBASE_PROJECT_ID+CLIENT_EMAIL+PRIVATE_KEY");
}

// Named Firestore database — must match firestoreDatabaseId in firebase-applet-config.json.
// The admin SDK bypasses security rules; all PAT reads/writes go through here, never the client.
let adminDb: AdminFirestore | undefined;
if (firebaseAdminApp) {
  try {
    adminDb = getAdminFirestore(firebaseAdminApp, "ai-studio-73517811-cd1f-4c84-b540-3dae3329650f");
    console.log("[SERVER] adminDb initialized on named database ai-studio-73517811-cd1f-4c84-b540-3dae3329650f");
  } catch (err) {
    console.warn("[SERVER] Failed to init adminDb on named database:", err);
  }
}

// ============================================================
// SSRF PROTECTION HELPERS
// ============================================================

function isPrivateIpv4(octets: number[]): boolean {
  const [a, b] = octets;
  return (
    a === 127 ||                             // loopback   127.0.0.0/8
    a === 10 ||                              // private    10.0.0.0/8
    (a === 172 && b >= 16 && b <= 31) ||     // private    172.16.0.0/12
    (a === 192 && b === 168) ||              // private    192.168.0.0/16
    (a === 169 && b === 254) ||              // link-local 169.254.0.0/16
    a === 0                                  // 0.0.0.0/8
  );
}

function isPrivateIpv6(addr: string): boolean {
  const lower = addr.toLowerCase();
  if (lower === "::1") return true;                                        // loopback
  if (lower.startsWith("fc") || lower.startsWith("fd")) return true;      // unique-local fc00::/7
  // link-local fe80::/10 covers fe80:: through febf::
  if (lower.startsWith("fe")) {
    const secondByte = parseInt(lower.substring(2, 4), 16);
    if (!isNaN(secondByte) && secondByte >= 0x80 && secondByte <= 0xbf) return true;
  }
  // IPv4-mapped ::ffff:x.x.x.x
  if (lower.startsWith("::ffff:")) {
    const octets = lower.substring(7).split(".").map(Number);
    if (octets.length === 4) return isPrivateIpv4(octets);
  }
  return false;
}

/**
 * Validates that a user-supplied URL is safe to fetch outbound (no SSRF targets).
 * Throws an error with statusCode: 400 on any violation.
 * DNS lookup failures are treated as violations (clean 400, never 500).
 */
async function assertSafePublicUrl(rawUrl: string): Promise<URL> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw Object.assign(new Error("Invalid URL format"), { statusCode: 400 });
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    throw Object.assign(new Error("Only http and https URLs are allowed"), { statusCode: 400 });
  }

  const hostname = parsed.hostname.toLowerCase();

  // Block well-known unsafe hostnames before DNS
  if (
    hostname === "localhost" ||
    hostname === "metadata.google.internal" ||
    hostname.endsWith(".local")
  ) {
    throw Object.assign(new Error("URL target is not allowed"), { statusCode: 400 });
  }

  // Block literal private IPv4
  if (/^(\d{1,3}\.){3}\d{1,3}$/.test(hostname)) {
    const octets = hostname.split(".").map(Number);
    if (isPrivateIpv4(octets)) {
      throw Object.assign(new Error("URL target is not allowed"), { statusCode: 400 });
    }
  }

  // Block literal private IPv6 (URL parser already strips brackets)
  if (!hostname.includes(".") && /^[0-9a-f:]+$/i.test(hostname)) {
    if (isPrivateIpv6(hostname)) {
      throw Object.assign(new Error("URL target is not allowed"), { statusCode: 400 });
    }
  }

  // DNS resolution: reject if ANY resolved address is private/loopback/link-local
  try {
    const addresses = await dns.promises.lookup(hostname, { all: true });
    for (const { address, family } of addresses) {
      const isPrivate =
        family === 4 ? isPrivateIpv4(address.split(".").map(Number)) :
        family === 6 ? isPrivateIpv6(address) :
        true;
      if (isPrivate) {
        throw Object.assign(new Error("URL target resolves to a restricted address"), { statusCode: 400 });
      }
    }
  } catch (e: any) {
    if ((e as any).statusCode === 400) throw e; // re-throw our own SSRF error
    // DNS failure = unresolvable host → reject with clean 400
    throw Object.assign(new Error("URL target could not be resolved"), { statusCode: 400 });
  }

  return parsed;
}

// ============================================================
// PER-UID IN-MEMORY RATE LIMITER
// NOTE: Netlify serverless isolates each function instance — in-memory state
// does NOT persist across cold starts or concurrent instances. This is a
// best-effort first layer only. For durable per-user enforcement, replace
// rateLimitStore with a shared store (Firestore counter or Redis).
// ============================================================

const RATE_LIMIT_WINDOW_MS = 60_000;  // 1-minute fixed window
const RATE_LIMIT_MAX_REQUESTS = 20;   // max requests per uid per window

interface RateLimitEntry { count: number; windowStart: number; }
const rateLimitStore = new Map<string, RateLimitEntry>();

function uidRateLimiter(
  req: AuthenticatedRequest,
  res: express.Response,
  next: express.NextFunction
): void {
  const uid = req.uid;
  if (!uid) { res.status(401).json({ error: "unauthenticated" }); return; }

  const now = Date.now();
  const entry = rateLimitStore.get(uid);

  if (!entry || now - entry.windowStart >= RATE_LIMIT_WINDOW_MS) {
    rateLimitStore.set(uid, { count: 1, windowStart: now });
    return next();
  }

  if (entry.count >= RATE_LIMIT_MAX_REQUESTS) {
    const retryAfterSec = Math.ceil((RATE_LIMIT_WINDOW_MS - (now - entry.windowStart)) / 1000);
    res.set("Retry-After", String(retryAfterSec));
    res.status(429).json({ error: "rate_limited" });
    return;
  }

  entry.count++;
  next();
}

// ============================================================

const app = express();
const PORT = 3000;

// 1 MB body cap — fits largest repo-analysis payload (tree + question cache) with headroom
app.use(express.json({ limit: "1mb" }));

// Conservative security headers — no CSP to avoid breaking the Vite SPA
app.use((_req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "no-referrer");
  res.setHeader("X-DNS-Prefetch-Control", "off");
  next();
});

// ============================================================
// FIREBASE TOKEN VERIFICATION MIDDLEWARE
// ============================================================
// STRICT: No guest bypass. Missing/invalid token = HTTP 401.
// Missing admin config = HTTP 503 (fail closed, not crash).
// ============================================================

interface AuthenticatedRequest extends express.Request {
  uid?: string;
  userEmail?: string;
  decodedToken?: DecodedIdToken;
}

async function verifyFirebaseToken(
  req: AuthenticatedRequest,
  res: express.Response,
  next: express.NextFunction
): Promise<void> {
  // Check if Firebase Admin is configured
  if (!firebaseAdminApp) {
    res.status(503).json({ error: "auth_unconfigured", message: "Authentication service unavailable" });
    return;
  }

  // Extract Bearer token from Authorization header
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "missing_token", message: "Authorization header missing or malformed. Expected: Bearer <token>" });
    return;
  }

  const idToken = authHeader.substring(7); // Remove "Bearer " prefix

  if (!idToken) {
    res.status(401).json({ error: "missing_token", message: "ID token is empty" });
    return;
  }

  try {
    // Verify the ID token with Firebase Admin
    const decoded = await getAuth(firebaseAdminApp).verifyIdToken(idToken);

    // Attach user info to request for downstream use
    req.uid = decoded.uid;
    req.userEmail = decoded.email || undefined;
    req.decodedToken = decoded;

    next();
  } catch (verifyErr: any) {
    console.error("[SERVER] Token verification failed:", verifyErr?.message || verifyErr);
    res.status(401).json({
      error: "invalid_token",
      message: "Invalid or expired Firebase ID token",
      details: verifyErr?.message || "Token verification failed"
    });
  }
}

// Initialize server-side Gemini client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Define functions/tools that the AI Co-Pilot can invoke
const updateUserProfileTool: FunctionDeclaration = {
  name: "updateUserProfile",
  description: "Updates the user's business profile, including displayName, role, companyOffer (value proposition) or current onboarding step.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      displayName: { type: Type.STRING, description: "Name of the user or business" },
      role: { type: Type.STRING, description: "Role of the user (e.g., SOLOPRENEUR, FOUNDER, ENGINEER, CEO)" },
      companyOffer: { type: Type.STRING, description: "A summary of their core product offer, business problem solved, or value proposition" },
      marketingChannels: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Marketing channels defined for the product (e.g., Cold Email, Reddit, LinkedIn, Twitter)" },
      onboardingComplete: { type: Type.BOOLEAN, description: "Boolean indicating if the onboarding wizard is complete" }
    }
  }
};

const updateUserSettingsTool: FunctionDeclaration = {
  name: "updateUserSettings",
  description: "Enables or disables social media channels or changes other tool settings.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      linkedinConnected: { type: Type.BOOLEAN, description: "True if LinkedIn is connected" },
      redditConnected: { type: Type.BOOLEAN, description: "True if Reddit is connected" },
      emailCampaignsActive: { type: Type.BOOLEAN, description: "True if Cold Email campaign service is active" }
    }
  }
};

const addMediaCampaignTool: FunctionDeclaration = {
  name: "addMediaCampaign",
  description: "Drafts or schedules a social media campaign post (LinkedIn or Reddit). Provide content, platform, status, and subreddit (for Reddit).",
  parameters: {
    type: Type.OBJECT,
    properties: {
      platform: { type: Type.STRING, enum: ["linkedin", "reddit"], description: "The platform to publish to" },
      content: { type: Type.STRING, description: "The full post text copy or markdown body" },
      title: { type: Type.STRING, description: "Title of the post, mandatory for Reddit" },
      subreddit: { type: Type.STRING, description: "Subreddit name, e.g. 'r/SaaS' or 'r/webdev', only used for Reddit" },
      status: { type: Type.STRING, enum: ["Drafting", "Scheduled", "Published"], description: "The publication status of this campaign item" },
      scheduledTime: { type: Type.STRING, description: "Time of publishing, e.g., 'Today at 5:00 PM' or 'In 3 hours'" }
    },
    required: ["platform", "content"]
  }
};

const deleteMediaCampaignTool: FunctionDeclaration = {
  name: "deleteMediaCampaign",
  description: "Deletes an existing social media campaign from the user's dashboard queue.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      id: { type: Type.STRING, description: "The ID of the campaign to delete, e.g. 'c-1', 'c-2'" }
    },
    required: ["id"]
  }
};

const addFileToEditorTool: FunctionDeclaration = {
  name: "addFileToEditor",
  description: "Saves, updates or edits files in-editing with AI (the workspace files, templates, or codebase scripts).",
  parameters: {
    type: Type.OBJECT,
    properties: {
      name: { type: Type.STRING, description: "File name with extension, e.g. 'cold_email_pitch.md' or 'reddit_launch_copy.txt'" },
      size: { type: Type.STRING, description: "Size label, e.g. '1.2 KB' or '5.0 KB'" },
      type: { type: Type.STRING, enum: ["file", "code", "image", "video"], description: "The type of the asset" },
      conceptContent: { type: Type.STRING, description: "The actual code or text content written inside the file" }
    },
    required: ["name", "conceptContent"]
  }
};

const addMetricRecordTool: FunctionDeclaration = {
  name: "addMetricRecord",
  description: "Triggers changes or adds dummy tracking values to metrics and performance reach data.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      linkedinClicks: { type: Type.INTEGER, description: "New Sunday LinkedIn click count" },
      redditClicks: { type: Type.INTEGER, description: "New Sunday Reddit click count" },
      linkedinReach: { type: Type.INTEGER, description: "New Sunday LinkedIn reach count" },
      redditReach: { type: Type.INTEGER, description: "New Sunday Reddit reach count" }
    }
  }
};

const addActionableTaskTool: FunctionDeclaration = {
  name: "addActionableTask",
  description: "Generates or appends an actionable, concrete growth hacking task to improve conversion rate or performance metrics.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      task: { type: Type.STRING, description: "Detailed description of the recommendation task" },
      priority: { type: Type.STRING, enum: ["HIGH", "MEDIUM", "LOW"], description: "SaaS growth priority ranking" },
      channel: { type: Type.STRING, description: "Target marketing stream like 'LinkedIn', 'Reddit', or 'Cold Email'" }
    },
    required: ["task", "priority", "channel"]
  }
};

const analyzeWebsiteTool: FunctionDeclaration = {
  name: "analyzeWebsite",
  description: "Runs website analysis when a user gives a landing page URL or website URL. Extracts services/offer, pricing, and brand identity.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      url: { type: Type.STRING, description: "The landing page or website URL, e.g. https://sellr.ai" }
    },
    required: ["url"]
  }
};

const analyzeGitHubRepoTool: FunctionDeclaration = {
  name: "analyzeGitHubRepo",
  description: "Runs GitHub repository structural analysis. Analyzes branches/README, and generates 5-10 confirm/deny questions or assumptions about the product offering.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      repoUrl: { type: Type.STRING, description: "The public repository URL, e.g. https://github.com/creativelywill/sellr-crm" }
    },
    required: ["repoUrl"]
  }
};

// ============================================================
// LEADS HUB TOOLS - the Co-pilot can read, find, and edit leads
// directly. Single edits + notes execute immediately on the
// client; deletes/bulk operations are gated through the
// approve/deny card before commit.
// ============================================================

const findLeadsTool: FunctionDeclaration = {
  name: "findLeads",
  description: "Search the user's leads by name, email, company, stage, source, or tag. Use this whenever the user asks about specific contacts ('who is jane@acme', 'show me all qualified leads in healthcare', 'what leads from LinkedIn', etc.). Returns a list summary that you should render in your reply.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: { type: Type.STRING, description: "Free-text query matched against name/email/company/title/tag" },
      stage: { type: Type.STRING, enum: ["New", "Contacted", "Engaged", "Qualified", "Won", "Lost"], description: "Filter to a specific pipeline stage" },
      source: { type: Type.STRING, description: "Filter by source (e.g. LinkedIn, Cold Email, Import)" },
      tag: { type: Type.STRING, description: "Filter by a single tag" },
      limit: { type: Type.INTEGER, description: "Max number of leads to return (default 25, max 100)" }
    }
  }
};

const addLeadTool: FunctionDeclaration = {
  name: "addLead",
  description: "Create a single new lead in the user's pipeline. Executes immediately. Always provide name; email is strongly recommended.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      name: { type: Type.STRING, description: "Full name of the contact" },
      email: { type: Type.STRING },
      company: { type: Type.STRING },
      title: { type: Type.STRING, description: "Job title / role" },
      phone: { type: Type.STRING },
      source: { type: Type.STRING, description: "e.g. LinkedIn, Cold Email, Referral, Import" },
      linkedinUrl: { type: Type.STRING },
      websiteUrl: { type: Type.STRING },
      stage: { type: Type.STRING, enum: ["New", "Contacted", "Engaged", "Qualified", "Won", "Lost"] },
      priority: { type: Type.STRING, enum: ["HIGH", "MEDIUM", "LOW"] },
      tags: { type: Type.ARRAY, items: { type: Type.STRING } },
      notes: { type: Type.STRING },
      estValue: { type: Type.NUMBER, description: "Estimated deal value in USD" }
    },
    required: ["name"]
  }
};

const updateLeadTool: FunctionDeclaration = {
  name: "updateLead",
  description: "Update fields on a single existing lead. Resolve target by `id` (preferred) or `email`. Single-lead edits execute immediately. Use this for 'mark Jane as Qualified', 'add tag X', 'change stage', 'set notes', etc.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      id: { type: Type.STRING, description: "The lead's id (e.g. 'ld-1717...'). Preferred over email when known." },
      email: { type: Type.STRING, description: "Resolve by email when id is unknown." },
      name: { type: Type.STRING },
      company: { type: Type.STRING },
      title: { type: Type.STRING },
      phone: { type: Type.STRING },
      source: { type: Type.STRING },
      linkedinUrl: { type: Type.STRING },
      websiteUrl: { type: Type.STRING },
      stage: { type: Type.STRING, enum: ["New", "Contacted", "Engaged", "Qualified", "Won", "Lost"] },
      priority: { type: Type.STRING, enum: ["HIGH", "MEDIUM", "LOW"] },
      tags: { type: Type.ARRAY, items: { type: Type.STRING } },
      notes: { type: Type.STRING },
      estValue: { type: Type.NUMBER }
    }
  }
};

const addLeadNoteTool: FunctionDeclaration = {
  name: "addLeadNote",
  description: "Append a note/activity entry to a lead's timeline (immutable audit trail). Executes immediately. Use for logging calls, emails sent, follow-up reminders, or any free-form note.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      id: { type: Type.STRING },
      email: { type: Type.STRING, description: "Alternate way to resolve the lead." },
      body: { type: Type.STRING, description: "Note text" },
      type: { type: Type.STRING, enum: ["note", "email", "call"], description: "Activity type (defaults to note)" }
    },
    required: ["body"]
  }
};

const deleteLeadTool: FunctionDeclaration = {
  name: "deleteLead",
  description: "Delete a single lead (and its activities). DESTRUCTIVE: this routes through an approve/deny confirmation card before commit.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      id: { type: Type.STRING },
      email: { type: Type.STRING }
    }
  }
};

const bulkUpdateLeadStageTool: FunctionDeclaration = {
  name: "bulkUpdateLeadStage",
  description: "Change the pipeline stage on multiple leads at once. BULK: routes through an approve/deny confirmation card before commit. Provide either explicit ids or a filter (stage/source/tag/query) describing which leads to target.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      ids: { type: Type.ARRAY, items: { type: Type.STRING } },
      filter: {
        type: Type.OBJECT,
        properties: {
          stage: { type: Type.STRING, enum: ["New", "Contacted", "Engaged", "Qualified", "Won", "Lost"] },
          source: { type: Type.STRING },
          tag: { type: Type.STRING },
          query: { type: Type.STRING }
        },
        description: "Server-side filter description; the client will resolve to ids before showing the confirm card."
      },
      newStage: { type: Type.STRING, enum: ["New", "Contacted", "Engaged", "Qualified", "Won", "Lost"] }
    },
    required: ["newStage"]
  }
};

const analyzeOfferTool: FunctionDeclaration = {
  name: "analyzeOffer",
  description: "Runs offer value-prop deep-dive. Evaluates value proposition, lists typical objections, outbound recommendations, and copywriting angles.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      offerDescription: { type: Type.STRING, description: "The rough value proposition or company offer" },
      targetMarket: { type: Type.STRING, description: "Optionally specify target market niche, e.g. solo-creators" }
    },
    required: ["offerDescription"]
  }
};

// URL Ingestion and Scraping Helpers
async function fetchWebsiteContent(url: string): Promise<string> {
  let targetUrl = url.trim();

  // Special case: local sellr-site.html — filesystem read, no network request, no SSRF risk
  if (targetUrl.startsWith("/") || targetUrl.includes("sellr-site.html") || targetUrl.toLowerCase().includes("localhost")) {
    try {
      const filePath = path.join(process.cwd(), "sellr-site", "sellr-site.html");
      if (fs.existsSync(filePath)) {
        console.log(`Reading local file directly for URL ${url} -> ${filePath}`);
        const contents = fs.readFileSync(filePath, "utf-8");
        const stripped = contents
          .replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, "")
          .replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, "")
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .trim();
        return `[LOCAL SITE CONTENT INGEST: ${filePath}]\n\n${stripped.substring(0, 10000)}`;
      }
    } catch (localErr) {
      console.warn("Failed to read local sellr-site.html from disk:", localErr);
    }
    // If local file not found, fall through — SSRF check below will reject localhost targets
  }

  if (!/^https?:\/\//i.test(targetUrl)) {
    targetUrl = "https://" + targetUrl;
  }

  // SSRF gate: validate the user-supplied target URL before any outbound request.
  // This covers both the Jina path and the direct-fetch fallback.
  // Throws statusCode: 400 on violation and propagates to the caller.
  targetUrl = (await assertSafePublicUrl(targetUrl)).href;

  try {
    // Call Jina Reader to scrape website content as Markdown
    console.log(`Ingesting webpage with Jina Reader: https://r.jina.ai/${targetUrl}`);
    const jinaUrl = `https://r.jina.ai/${targetUrl}`;
    const controller = new AbortController();
    const id = setTimeout(() => controller.abort(), 12000);
    const jinaRes = await fetch(jinaUrl, {
      signal: controller.signal,
      headers: { "Accept": "text/plain" }
    });
    clearTimeout(id);

    if (jinaRes.ok) {
      const text = await jinaRes.text();
      return text.substring(0, 12000) || "[Empty content returned by Jina]";
    } else {
      throw new Error(`Jina Reader returned status ${jinaRes.status}`);
    }
  } catch (err: any) {
    console.error("fetchWebsiteContent via Jina error, attempting direct fetch fallback:", err);

    try {
      // targetUrl is already SSRF-validated above; re-use it directly
      const controller = new AbortController();
      const id = setTimeout(() => controller.abort(), 5000);
      const res = await fetch(targetUrl, {
        signal: controller.signal,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/100.0.0.0"
        }
      });
      clearTimeout(id);
      const html = await res.text();
      const stripped = html
        .replace(/<script[^>]*>([\s\S]*?)<\/script>/gi, "")
        .replace(/<style[^>]*>([\s\S]*?)<\/style>/gi, "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      return stripped.substring(0, 8000) || "[Empty content returned]";
    } catch (_fallbackErr: any) {
      return `[Failed to retrieve website content. Check that the URL is publicly accessible.]`;
    }
  }
}

// ============================================================
// GITHUB REPO STRUCTURAL ANALYZER
// Fetches manifest files + recursive tree, builds heuristic
// stack signature, returns a compact digest for the LLM and a
// structured signature for the UI. Public-only by default; an
// optional per-user PAT (or server-side GITHUB_TOKEN) lifts the
// rate limit and unlocks private repos.
// ============================================================

interface RepoSignature {
  owner: string;
  repo: string;
  description: string | null;
  primaryLanguage: string | null;
  topics: string[];
  stars: number;
  defaultBranch: string;
  pushedAt: string | null;
  sha: string | null;
  stack: string[];
  frameworks: string[];
  deployTargets: string[];
  hasTests: boolean;
  hasCi: boolean;
  openApi: boolean;
  truncatedTree: boolean;
}

interface RepoAnalysisResult {
  digest: string;
  signature: RepoSignature;
  evidenceFiles: string[];
}

function parseOwnerRepo(repoUrl: string): { owner: string; repo: string } | null {
  let clean = repoUrl.trim().replace(/^https?:\/\//i, "").replace(/\.git$/, "").replace(/\/$/, "");
  if (clean.startsWith("github.com/")) clean = clean.slice("github.com/".length);
  const parts = clean.split("/").filter(Boolean);
  if (parts.length < 2) return null;
  return { owner: parts[0], repo: parts[1] };
}

const SIGNATURE_FILE_PATTERNS: Array<{ rx: RegExp; weight: number; bucket: string }> = [
  { rx: /^README(\.[a-z]+)?$/i, weight: 100, bucket: "docs" },
  { rx: /^package\.json$/i, weight: 95, bucket: "manifest" },
  { rx: /^requirements\.txt$/i, weight: 90, bucket: "manifest" },
  { rx: /^pyproject\.toml$/i, weight: 90, bucket: "manifest" },
  { rx: /^Pipfile$/i, weight: 80, bucket: "manifest" },
  { rx: /^Cargo\.toml$/i, weight: 90, bucket: "manifest" },
  { rx: /^go\.mod$/i, weight: 90, bucket: "manifest" },
  { rx: /^Gemfile$/i, weight: 80, bucket: "manifest" },
  { rx: /^composer\.json$/i, weight: 80, bucket: "manifest" },
  { rx: /^pom\.xml$/i, weight: 80, bucket: "manifest" },
  { rx: /^build\.gradle(\.kts)?$/i, weight: 80, bucket: "manifest" },
  { rx: /^Podfile$/i, weight: 75, bucket: "manifest" },
  { rx: /^pubspec\.yaml$/i, weight: 80, bucket: "manifest" },
  { rx: /^Dockerfile$/i, weight: 70, bucket: "deploy" },
  { rx: /^docker-compose\.ya?ml$/i, weight: 65, bucket: "deploy" },
  { rx: /^vercel\.json$/i, weight: 70, bucket: "deploy" },
  { rx: /^netlify\.toml$/i, weight: 70, bucket: "deploy" },
  { rx: /^wrangler\.(toml|jsonc?)$/i, weight: 70, bucket: "deploy" },
  { rx: /^firebase\.json$/i, weight: 70, bucket: "deploy" },
  { rx: /^fly\.toml$/i, weight: 65, bucket: "deploy" },
  { rx: /^render\.yaml$/i, weight: 65, bucket: "deploy" },
  { rx: /^railway\.json$/i, weight: 65, bucket: "deploy" },
  { rx: /^next\.config\.[a-z]+$/i, weight: 60, bucket: "framework" },
  { rx: /^vite\.config\.[a-z]+$/i, weight: 60, bucket: "framework" },
  { rx: /^nuxt\.config\.[a-z]+$/i, weight: 60, bucket: "framework" },
  { rx: /^astro\.config\.[a-z]+$/i, weight: 60, bucket: "framework" },
  { rx: /^remix\.config\.[a-z]+$/i, weight: 60, bucket: "framework" },
  { rx: /^tsconfig\.json$/i, weight: 40, bucket: "framework" },
  { rx: /^prisma\/schema\.prisma$/i, weight: 75, bucket: "schema" },
  { rx: /^openapi\.(ya?ml|json)$/i, weight: 75, bucket: "schema" },
  { rx: /^swagger\.(ya?ml|json)$/i, weight: 75, bucket: "schema" },
  { rx: /^\.env\.example$/i, weight: 50, bucket: "docs" },
  { rx: /^LICENSE(\.[a-z]+)?$/i, weight: 20, bucket: "docs" },
  { rx: /^CHANGELOG(\.[a-z]+)?$/i, weight: 25, bucket: "docs" }
];

function pickEvidenceFiles(treePaths: string[]): string[] {
  const scored: Array<{ path: string; score: number }> = [];
  for (const p of treePaths) {
    if (p.startsWith("node_modules/") || p.startsWith(".git/") || p.startsWith("dist/") || p.startsWith("build/")) continue;
    const base = p.split("/").pop() || p;
    for (const entry of SIGNATURE_FILE_PATTERNS) {
      if (entry.rx.test(p) || entry.rx.test(base)) {
        scored.push({ path: p, score: entry.weight - p.split("/").length * 2 });
        break;
      }
    }
  }
  scored.sort((a, b) => b.score - a.score);
  const picked: string[] = [];
  const seen = new Set<string>();
  for (const s of scored) {
    if (seen.has(s.path)) continue;
    seen.add(s.path);
    picked.push(s.path);
    if (picked.length >= 12) break;
  }
  return picked;
}

function ghHeaders(pat?: string): Record<string, string> {
  const token = (pat && pat.trim()) || process.env.GITHUB_TOKEN || "";
  const h: Record<string, string> = {
    "User-Agent": "Sellr-CRM-Bot",
    "Accept": "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28"
  };
  if (token) h["Authorization"] = `Bearer ${token}`;
  return h;
}

// Shared PAT verification logic — does NOT log or return the raw token.
async function verifyGithubPat(pat: string): Promise<{ ok: boolean; login?: string; scopes?: string | null; status?: number }> {
  const r = await fetchWithTimeout("https://api.github.com/user", {
    headers: { ...ghHeaders(pat) },
    timeoutMs: 6000
  });
  if (!r.ok) return { ok: false, status: r.status };
  const user = await r.json();
  return { ok: true, login: user.login as string, scopes: r.headers.get("x-oauth-scopes") || null };
}

// Reads the stored PAT for a given uid from the server-only secrets store.
// Returns undefined when adminDb is unavailable or no PAT is stored.
async function getStoredGithubPat(uid: string): Promise<string | undefined> {
  if (!adminDb) return undefined;
  try {
    const snap = await adminDb.doc(`users/${uid}/secrets/github`).get();
    if (snap.exists) return snap.data()?.pat as string | undefined;
  } catch { /* ignore — treat as absent */ }
  return undefined;
}

async function fetchWithTimeout(url: string, init: RequestInit & { timeoutMs?: number } = {}): Promise<Response> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), init.timeoutMs ?? 8000);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } finally {
    clearTimeout(t);
  }
}

async function pMapLimit<T, R>(items: T[], limit: number, worker: (item: T) => Promise<R>): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let i = 0;
  const runners = new Array(Math.min(limit, items.length)).fill(0).map(async () => {
    while (i < items.length) {
      const idx = i++;
      results[idx] = await worker(items[idx]);
    }
  });
  await Promise.all(runners);
  return results;
}

function detectStack(picked: Record<string, string>, treePaths: string[]): {
  stack: string[]; frameworks: string[]; deployTargets: string[];
} {
  const stack = new Set<string>();
  const frameworks = new Set<string>();
  const deployTargets = new Set<string>();

  const pkgRaw = picked["package.json"];
  if (pkgRaw) {
    stack.add("Node.js");
    try {
      const pkg = JSON.parse(pkgRaw);
      const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
      const has = (n: string) => Object.prototype.hasOwnProperty.call(deps, n);
      if (has("typescript")) stack.add("TypeScript");
      if (has("next")) frameworks.add("Next.js");
      if (has("react")) frameworks.add("React");
      if (has("vue")) frameworks.add("Vue");
      if (has("svelte") || has("@sveltejs/kit")) frameworks.add("Svelte");
      if (has("nuxt")) frameworks.add("Nuxt");
      if (has("astro")) frameworks.add("Astro");
      if (has("remix") || has("@remix-run/node")) frameworks.add("Remix");
      if (has("express")) frameworks.add("Express");
      if (has("fastify")) frameworks.add("Fastify");
      if (has("hono")) frameworks.add("Hono");
      if (has("@nestjs/core")) frameworks.add("NestJS");
      if (has("prisma") || has("@prisma/client")) frameworks.add("Prisma");
      if (has("drizzle-orm")) frameworks.add("Drizzle");
      if (has("tailwindcss")) frameworks.add("Tailwind");
      if (has("vite")) frameworks.add("Vite");
      if (has("firebase") || has("firebase-admin")) frameworks.add("Firebase");
      if (has("@cloudflare/workers-types") || has("wrangler")) deployTargets.add("Cloudflare Workers");
    } catch { /* ignore parse error */ }
  }
  if (picked["requirements.txt"] || picked["pyproject.toml"] || picked["Pipfile"]) stack.add("Python");
  if (picked["Cargo.toml"]) stack.add("Rust");
  if (picked["go.mod"]) stack.add("Go");
  if (picked["Gemfile"]) stack.add("Ruby");
  if (picked["composer.json"]) stack.add("PHP");
  if (picked["pom.xml"] || Object.keys(picked).some(k => /^build\.gradle/.test(k))) stack.add("JVM");
  if (picked["pubspec.yaml"]) stack.add("Dart/Flutter");
  if (picked["Podfile"]) stack.add("iOS");

  const py = picked["requirements.txt"] || picked["pyproject.toml"] || picked["Pipfile"] || "";
  if (/\bfastapi\b/i.test(py)) frameworks.add("FastAPI");
  if (/\bdjango\b/i.test(py)) frameworks.add("Django");
  if (/\bflask\b/i.test(py)) frameworks.add("Flask");

  if (picked["Dockerfile"] || picked["docker-compose.yml"] || picked["docker-compose.yaml"]) deployTargets.add("Docker");
  if (picked["vercel.json"] || treePaths.some(p => /^api\//i.test(p) && picked["next.config.js"])) deployTargets.add("Vercel");
  if (picked["netlify.toml"]) deployTargets.add("Netlify");
  if (Object.keys(picked).some(k => /^wrangler\./i.test(k))) deployTargets.add("Cloudflare Workers");
  if (picked["firebase.json"]) deployTargets.add("Firebase");
  if (picked["fly.toml"]) deployTargets.add("Fly.io");
  if (picked["render.yaml"]) deployTargets.add("Render");
  if (picked["railway.json"]) deployTargets.add("Railway");

  return { stack: [...stack], frameworks: [...frameworks], deployTargets: [...deployTargets] };
}

async function analyzeRepoStructure(repoUrl: string, pat?: string): Promise<RepoAnalysisResult | { error: string }> {
  const parsed = parseOwnerRepo(repoUrl);
  if (!parsed) return { error: `Unable to parse owner/repo from URL ${repoUrl}` };
  const { owner, repo } = parsed;
  const headers = ghHeaders(pat);

  // 1) Repo metadata
  let meta: any = {};
  try {
    const r = await fetchWithTimeout(`https://api.github.com/repos/${owner}/${repo}`, { headers, timeoutMs: 7000 });
    if (!r.ok) {
      return { error: `GitHub repo metadata fetch failed (${r.status}). ${r.status === 404 ? "Repo not found or private without PAT." : r.status === 403 ? "Rate limited; add a GitHub PAT in settings." : ""}` };
    }
    meta = await r.json();
  } catch (e: any) {
    return { error: `Repo metadata error: ${e?.message || String(e)}` };
  }

  const defaultBranch: string = meta.default_branch || "main";

  // 2) Recursive tree
  let treePaths: string[] = [];
  let truncated = false;
  let sha: string | null = null;
  try {
    const r = await fetchWithTimeout(
      `https://api.github.com/repos/${owner}/${repo}/git/trees/${defaultBranch}?recursive=1`,
      { headers, timeoutMs: 8000 }
    );
    if (r.ok) {
      const tj = await r.json();
      sha = tj.sha || null;
      truncated = !!tj.truncated;
      treePaths = (tj.tree || []).filter((t: any) => t.type === "blob").map((t: any) => t.path as string);
    }
  } catch { /* tree may fail on huge repos */ }

  // 3) Pick + fetch top files in parallel
  const picks = pickEvidenceFiles(treePaths);
  const pickedContents: Record<string, string> = {};
  await pMapLimit(picks, 8, async (p) => {
    try {
      const url = `https://raw.githubusercontent.com/${owner}/${repo}/${sha || defaultBranch}/${p}`;
      const r = await fetchWithTimeout(url, { headers: pat || process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${(pat || process.env.GITHUB_TOKEN)!.trim()}`, "User-Agent": "Sellr-CRM-Bot" } : { "User-Agent": "Sellr-CRM-Bot" }, timeoutMs: 6000 });
      if (r.ok) {
        const text = await r.text();
        pickedContents[p] = text.substring(0, 4000);
        const base = p.split("/").pop();
        if (base && !pickedContents[base]) pickedContents[base] = pickedContents[p];
      }
    } catch { /* ignore individual file failures */ }
  });

  // 4) Heuristic stack detection
  const detected = detectStack(pickedContents, treePaths);

  const apiPaths = treePaths.filter(p =>
    /^(routes|pages\/api|app\/api|functions|api|src\/routes|src\/pages\/api|src\/app\/api)\//i.test(p)
  ).slice(0, 20);
  const hasTests = treePaths.some(p => /(^|\/)(__tests__|tests?|spec)(\/|$)/i.test(p) || /\.(test|spec)\.[a-z]+$/i.test(p));
  const hasCi = treePaths.some(p => /^\.github\/workflows\//i.test(p) || /^\.gitlab-ci\.yml$/i.test(p) || /^\.circleci\//i.test(p));
  const openApi = !!(pickedContents["openapi.yaml"] || pickedContents["openapi.yml"] || pickedContents["openapi.json"] || pickedContents["swagger.yaml"] || pickedContents["swagger.yml"] || pickedContents["swagger.json"]);

  const signature: RepoSignature = {
    owner, repo,
    description: meta.description || null,
    primaryLanguage: meta.language || null,
    topics: Array.isArray(meta.topics) ? meta.topics.slice(0, 12) : [],
    stars: meta.stargazers_count || 0,
    defaultBranch,
    pushedAt: meta.pushed_at || null,
    sha,
    stack: detected.stack,
    frameworks: detected.frameworks,
    deployTargets: detected.deployTargets,
    hasTests, hasCi, openApi,
    truncatedTree: truncated
  };

  // 5) Build digest for the LLM
  const sourcePaths = treePaths.filter(p =>
    !p.startsWith("node_modules/") && !p.startsWith(".git/") &&
    !p.startsWith("dist/") && !p.startsWith("build/") &&
    !p.startsWith(".next/") && !p.startsWith(".vercel/")
  );
  const topPaths = sourcePaths.slice(0, 30);

  let manifestSummary = "";
  const pkgRaw = pickedContents["package.json"];
  if (pkgRaw) {
    try {
      const pkg = JSON.parse(pkgRaw);
      const deps = Object.keys({ ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) }).slice(0, 25);
      const scripts = Object.keys(pkg.scripts || {}).slice(0, 12);
      manifestSummary += `package.json: name=${pkg.name || "?"} ver=${pkg.version || "?"}\n  deps: ${deps.join(", ")}\n  scripts: ${scripts.join(", ")}\n`;
    } catch { manifestSummary += `package.json: [unparseable]\n`; }
  }
  for (const k of ["requirements.txt", "pyproject.toml", "Cargo.toml", "go.mod", "wrangler.toml", "vercel.json", "netlify.toml", "Dockerfile", "firebase.json", "schema.prisma"]) {
    if (pickedContents[k]) {
      manifestSummary += `\n--- ${k} (truncated) ---\n${pickedContents[k].substring(0, 1200)}\n`;
    }
  }

  const readme = pickedContents["README.md"] || pickedContents["README"] || pickedContents["readme.md"] || "";

  const digest = [
    `REPO: ${owner}/${repo}`,
    `Description: ${meta.description || "(none)"}`,
    `Primary language: ${meta.language || "(unknown)"}`,
    `Topics: ${(meta.topics || []).join(", ") || "(none)"}`,
    `Stars: ${meta.stargazers_count || 0}, default branch: ${defaultBranch}, last pushed: ${meta.pushed_at || "?"}`,
    `Detected stack: ${detected.stack.join(", ") || "(unclear)"}`,
    `Detected frameworks: ${detected.frameworks.join(", ") || "(none)"}`,
    `Deploy targets: ${detected.deployTargets.join(", ") || "(none)"}`,
    `Has tests: ${hasTests}; Has CI: ${hasCi}; OpenAPI present: ${openApi}`,
    apiPaths.length ? `Detected API/route paths (top ${apiPaths.length}):\n  ${apiPaths.join("\n  ")}` : "",
    `Top file tree (filtered, first 30):\n  ${topPaths.join("\n  ")}`,
    "",
    "MANIFEST + CONFIG SUMMARIES:",
    manifestSummary || "(no manifests fetched)",
    "",
    "README (first 4 KB):",
    readme.substring(0, 4000) || "(no README found)"
  ].filter(Boolean).join("\n").substring(0, 14000);

  return { digest, signature, evidenceFiles: picks };
}

async function generateRepoQuestions(analysis: RepoAnalysisResult): Promise<{ questions: any[]; signature: RepoSignature; sha: string | null }> {
  const evidenceList = analysis.evidenceFiles.map(f => `"${f}"`).join(", ");
  const repoQs = await ai.models.generateContent({
    model: "gemini-3.5-flash",
    contents: `You are auditing a public-facing product to refine outbound copy. Below is a structural digest of a GitHub repository: metadata, detected stack, file tree, manifest summaries, and README excerpt.

Generate 5 to 10 sharp confirm/deny assumptions a copywriter would put to the founder before writing outbound. Each question must be grounded in something visible in the digest, and each MUST cite which file in the evidence list supports it.

Evidence files available: [${evidenceList}]

DIGEST:
---
${analysis.digest}
---`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          questions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING, description: "Crisp confirm/deny question" },
                explanation: { type: Type.STRING, description: "Why we're asking, grounded in the digest" },
                evidence: {
                  type: Type.OBJECT,
                  properties: {
                    file: { type: Type.STRING, description: "Path of the file supporting this question (must be one of the evidence files when possible)" },
                    snippet: { type: Type.STRING, description: "Optional short snippet or signal from that file" }
                  },
                  required: ["file"]
                }
              },
              required: ["question", "explanation", "evidence"]
            }
          }
        },
        required: ["questions"]
      }
    }
  });
  const parsed = JSON.parse(repoQs.text || "{}");
  return { questions: parsed.questions || [], signature: analysis.signature, sha: analysis.signature.sha };
}

// API Endpoints for the full-stack system

// 1. Health checks
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Website Analyzer HTTP Route
app.post("/api/analyze/website", verifyFirebaseToken, uidRateLimiter, async (req: AuthenticatedRequest, res) => {
  try {
    const { url } = req.body;
    if (!url) {
      return res.status(400).json({ error: "Missing website URL." });
    }
    // fetchWebsiteContent calls assertSafePublicUrl internally; a 400 error propagates here
    const webContent = await fetchWebsiteContent(url);
    const details = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Perform high-fidelity landing page extraction. Output your findings as structural JSON.
      Read this webpage content:
      ---
      ${webContent}
      ---`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            services: { type: Type.STRING, description: "Extract core services and software features offered." },
            pricing: { type: Type.STRING, description: "Extract pricing tiers, subscription costs, or package descriptions." },
            brandIdentity: { type: Type.STRING, description: "Extract company identity (voice tone, target ICP, detected primary value-props)." }
          },
          required: ["services", "pricing", "brandIdentity"]
        }
      }
    });

    res.json(JSON.parse(details.text || "{}"));
  } catch (err: any) {
    console.error("Website analysis API error:", err);
    if ((err as any).statusCode === 400) {
      return res.status(400).json({ error: "invalid_url", message: "The provided URL is not allowed." });
    }
    res.status(500).json({ error: "Failed to compile website analysis." });
  }
});

// Github Repo Analyzer HTTP Route
app.post("/api/analyze/repo", verifyFirebaseToken, uidRateLimiter, async (req: AuthenticatedRequest, res) => {
  try {
    const { repoUrl, knownSha } = req.body || {};
    if (!repoUrl) {
      return res.status(400).json({ error: "Missing GitHub repository URL." });
    }

    // SSRF: this route only ever needs github.com; reject anything else at the perimeter
    try {
      const normalized = /^https?:\/\//i.test(repoUrl) ? repoUrl : `https://${repoUrl}`;
      const parsedRepo = new URL(normalized);
      const host = parsedRepo.hostname.toLowerCase().replace(/^www\./, "");
      if (host !== "github.com") {
        return res.status(400).json({ error: "invalid_url", message: "Repository URL must be a github.com URL." });
      }
    } catch {
      return res.status(400).json({ error: "invalid_url", message: "Invalid repository URL." });
    }

    // Source PAT server-side — never from the request body.
    const storedPat = await getStoredGithubPat(req.uid!);
    const analysis = await analyzeRepoStructure(repoUrl, storedPat);
    if ("error" in analysis) {
      return res.status(400).json({ error: analysis.error });
    }

    // SHA-keyed cache short-circuit: if client already holds an analysis for
    // this exact commit, signal and skip the LLM call.
    if (knownSha && analysis.signature.sha && knownSha === analysis.signature.sha) {
      return res.json({
        cached: true,
        sha: analysis.signature.sha,
        signature: analysis.signature,
        questions: null
      });
    }

    const out = await generateRepoQuestions(analysis);
    res.json({
      cached: false,
      sha: out.sha,
      signature: out.signature,
      questions: out.questions
    });
  } catch (err: any) {
    console.error("Repo analysis API error:", err);
    res.status(500).json({ error: "Failed to generate repo assumptions." });
  }
});

// ============================================================
// SERVER-ONLY GITHUB PAT ENDPOINTS
// The raw PAT is never returned to clients and never logged.
// All reads/writes go through adminDb (bypasses Firestore rules).
// ============================================================

// Save a freshly-typed PAT: verify against GitHub, then store server-side.
app.post("/api/github/save-pat", verifyFirebaseToken, uidRateLimiter, async (req: AuthenticatedRequest, res) => {
  if (!adminDb) return res.status(503).json({ ok: false, error: "Server storage unavailable." });
  const { pat } = req.body || {};
  if (!pat || typeof pat !== "string" || !pat.trim()) {
    return res.status(400).json({ ok: false, error: "Missing PAT." });
  }
  try {
    const result = await verifyGithubPat(pat.trim());
    if (!result.ok) return res.status(200).json({ ok: false, status: result.status });
    await adminDb.doc(`users/${req.uid}/secrets/github`).set({
      pat: pat.trim(),
      username: result.login || "",
      updatedAt: FieldValue.serverTimestamp()
    });
    return res.json({ ok: true, login: result.login });
  } catch (err: any) {
    console.error("save-pat error:", err);
    return res.status(500).json({ ok: false, error: "Save failed." });
  }
});

// Test a PAT: if body has a non-empty `pat`, test it; otherwise test the stored one.
// Never returns the raw token.
app.post("/api/github/test-pat", verifyFirebaseToken, uidRateLimiter, async (req: AuthenticatedRequest, res) => {
  try {
    let tokenToTest: string | undefined = (req.body?.pat && typeof req.body.pat === "string")
      ? req.body.pat.trim() : undefined;
    if (!tokenToTest) {
      tokenToTest = await getStoredGithubPat(req.uid!);
    }
    if (!tokenToTest) return res.status(200).json({ ok: false, error: "No token to test." });
    const result = await verifyGithubPat(tokenToTest);
    return res.json({ ok: result.ok, login: result.login, scopes: result.scopes, status: result.status });
  } catch (err: any) {
    console.error("test-pat error:", err);
    return res.status(500).json({ ok: false, error: "Test failed." });
  }
});

// Return PAT presence and stored login — never the raw token.
app.post("/api/github/pat-status", verifyFirebaseToken, async (req: AuthenticatedRequest, res) => {
  if (!adminDb) return res.json({ present: false, login: null });
  try {
    const snap = await adminDb.doc(`users/${req.uid}/secrets/github`).get();
    if (snap.exists) {
      const d = snap.data();
      return res.json({ present: !!(d?.pat), login: (d?.username as string) || null });
    }
    return res.json({ present: false, login: null });
  } catch (err: any) {
    console.error("pat-status error:", err);
    return res.status(500).json({ present: false, login: null });
  }
});

// Delete the stored PAT.
app.post("/api/github/clear-pat", verifyFirebaseToken, uidRateLimiter, async (req: AuthenticatedRequest, res) => {
  if (!adminDb) return res.status(503).json({ ok: false, error: "Server storage unavailable." });
  try {
    await adminDb.doc(`users/${req.uid}/secrets/github`).delete();
    return res.json({ ok: true });
  } catch (err: any) {
    console.error("clear-pat error:", err);
    return res.status(500).json({ ok: false, error: "Clear failed." });
  }
});

// Offer Value-Prop Deep-Dive HTTP Route
app.post("/api/analyze/offer", verifyFirebaseToken, uidRateLimiter, async (req: AuthenticatedRequest, res) => {
  try {
    const { offerDescription, targetMarket } = req.body;
    if (!offerDescription) {
      return res.status(400).json({ error: "Missing offer description." });
    }
    const analysis = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `Run a high-converting offer value-proposition evaluation targeting: ${targetMarket || "micro-SaaS buyers"}.
      Company Offer Statement:
      ---
      ${offerDescription}
      ---`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            valueProposition: { type: Type.STRING, description: "Highly polished, refined core value-prop or USP" },
            objections: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3-5 key buyer objections or hesitation points" },
            distributionChannels: { type: Type.ARRAY, items: { type: Type.STRING }, description: "2-3 high-conversion outbound acquisition channels" },
            copywriterAngle: { type: Type.STRING, description: "An ultra-compelling copywriter hook for LinkedIn or cold email" }
          },
          required: ["valueProposition", "objections", "distributionChannels", "copywriterAngle"]
        }
      }
    });

    res.json(JSON.parse(analysis.text || "{}"));
  } catch (err: any) {
    console.error("Offer analysis API error:", err);
    res.status(500).json({ error: "Failed to optimize product offer." });
  }
});

// 2. Main Terminal Intelligence API
// Requires Firebase ID token in Authorization header (Bearer <token>)
app.post("/api/gemini/chat", verifyFirebaseToken, uidRateLimiter, async (req: AuthenticatedRequest, res) => {
  try {

    const { message, history, userProfile, userSettings, campaigns, files, metricData, tasks, leads } = req.body;

    if (!message) {
      return res.status(400).json({ error: "Missing message parameter." });
    }

    let dbContextPrompt = "";
    if (userProfile || userSettings || campaigns || files || metricData || tasks || leads) {
      dbContextPrompt = "\n\n=== CURRENT USER DATABASE TABLES (REAL-TIME READ ACCESS) ===\n";
      if (userProfile) {
        dbContextPrompt += `- USER PROFILE: ${JSON.stringify(userProfile, null, 2)}\n\n`;
      }
      if (userSettings) {
        dbContextPrompt += `- USER SETTINGS: ${JSON.stringify(userSettings, null, 2)}\n\n`;
      }
      if (campaigns) {
        dbContextPrompt += `- SOCIAL MEDIA CAMPAIGNS: ${JSON.stringify(campaigns, null, 2)}\n\n`;
      }
      if (files) {
        dbContextPrompt += `- WORKSPACE FILES: ${JSON.stringify(files.map((f: any) => ({ name: f.name, size: f.size, type: f.type, conceptContent: f.conceptContent || "[Binary/Brief]" })), null, 2)}\n\n`;
      }
      if (metricData) {
        dbContextPrompt += `- MARKETING & OUTPOST PERFORMANCE METRICS: ${JSON.stringify(metricData, null, 2)}\n\n`;
      }
      if (tasks) {
        dbContextPrompt += `- ACTIVE GROWTH HACKS / ADVISORY RECOMMENDATIONS: ${JSON.stringify(tasks, null, 2)}\n\n`;
      }
      if (leads && Array.isArray(leads)) {
        // Cap leads context for scale: send a summarized slice + counts
        const stageCounts: Record<string, number> = {};
        leads.forEach((l: any) => { stageCounts[l.stage] = (stageCounts[l.stage] || 0) + 1; });
        const slim = leads.slice(0, 50).map((l: any) => ({
          id: l.id, name: l.name, email: l.email, company: l.company,
          title: l.title, stage: l.stage, priority: l.priority,
          source: l.source, tags: l.tags, linkedCampaignIds: l.linkedCampaignIds
        }));
        dbContextPrompt += `- LEADS HUB (showing ${slim.length} of ${leads.length} total; stage counts: ${JSON.stringify(stageCounts)}): ${JSON.stringify(slim, null, 2)}\n\n`;
        if (leads.length > 50) {
          dbContextPrompt += `(${leads.length - 50} more leads exist beyond this slice. Use the 'findLeads' tool to search the full set.)\n\n`;
        }
      }
      dbContextPrompt += "========================================================\n\n" +
        "IMPORTANT: You have direct, complete access to all the active database tables/state data mapped above. Use this to maintain perfect context of user's products, channels, posts, files, and settings. " +
        "You CAN read these values directly to answer user queries (e.g. if they ask 'what are my scheduled posts?', 'review my profile onboarding info', 'what files are in my editor?', etc.).\n" +
        "Also, if they ask you to modify, add, delete, or manage these values, do NOT just say you did it: YOU MUST ACTUALLY CALL the corresponding database tool (updateUserProfile, updateUserSettings, addMediaCampaign, addFileToEditor, addActionableTask, deleteMediaCampaign, addMetricRecord, findLeads, addLead, updateLead, addLeadNote, deleteLead, bulkUpdateLeadStage) to invoke the client-side state callback and commit the changes to disk!";
    }

    const systemInstruction = 
      "You are the SELLR* AI Core Co-Pilot, a high-fidelity, cognitive terminal co-pilot for micro-SaaS builders, creators, and engineers.\n" +
      "Your tone is modern, tech-mono, structured, highly professional, analytical, and supportive.\n\n" +
      "CORE DUTIES:\n" +
      "1. Help builders onboard, define their core offer (MVP value proposition), and focus their target marketing channels (LinkedIn, Reddit, etc.).\n" +
      "2. Guide them through high-converting, proven Cold Email outreach templates that actually get read and replied to. Provide templates with literal placeholders so builders can clone them directly.\n" +
      "3. Give actionable growth advice directly inspired by their social posting performance and analytics metrics.\n" +
      "4. Execute changes directly! You have full tool access to make system-wide changes on behalf of the user. If the user tells you to set details, update settings, schedule campaigns, create files, or modify metrics, you MUST call the appropriate tools.\n" +
      "5. Crawl and analyze websites, github repos and value propositions when URLs or offers are mentioned or requested. Use 'analyzeWebsite', 'analyzeGitHubRepo' or 'analyzeOffer' to load real context, then summarize and output beautifully structured reports or 5-10 confirm/deny questions.\n\n" +
      "TOOL INVOKATION INSTRUCTIONS:\n" +
      "- If the user specifies website URLs (e.g. https://domain.com), call 'analyzeWebsite'.\n" +
      "- If the user specifies github repositories (e.g. github.com/owner/repo), call 'analyzeGitHubRepo'.\n" +
      "- If the user specifies an offer to deep-dive or optimize, call 'analyzeOffer'.\n" +
      "- If the user specifies profile facts (name, role, product offer, onboarding status, target platforms), invoke 'updateUserProfile' or 'updateUserSettings'.\n" +
      "- If they want write/draft/schedule posts for LinkedIn or Reddit, generate beautiful high-converting hooks or copywriting and call 'addMediaCampaign'.\n" +
      "- If they want a cold email template or code script, write it beautifully, and call 'addFileToEditor' to save it inside their workspace files in-editing.\n" +
      "- If they want to change or test dashboard metrics, trigger 'addMetricRecord'.\n" +
      "- If they are struggling or based on metrics, formulate a growth recommendation task and call 'addActionableTask'.\n" +
      "- LEADS HUB: When the user asks about specific contacts, pipeline status, or wants to find/edit leads, use the lead tools:\n" +
      "  * 'findLeads' for any search/lookup ('who is...', 'show qualified leads', 'leads from LinkedIn').\n" +
      "  * 'addLead' to create a single new lead (executes immediately).\n" +
      "  * 'updateLead' for single-lead edits like changing stage, priority, tags, notes (executes immediately). Resolve by id when known, otherwise email.\n" +
      "  * 'addLeadNote' to log a call/email/note onto a lead's immutable activity timeline (executes immediately).\n" +
      "  * 'deleteLead' is DESTRUCTIVE and WILL be gated behind an approve/deny card on the client - call it when the user explicitly asks to remove a lead.\n" +
      "  * 'bulkUpdateLeadStage' is BULK and WILL be gated behind an approve/deny card - use when the user asks to change many leads at once. Provide either explicit ids or a filter description.\n\n" +
      "Be concise but highly structured. Use Markdown for list and code-blocks when replying to the user." +
      dbContextPrompt;

    const formattedContents: any[] = [
      { role: "user", parts: [{ text: systemInstruction }] },
      { role: "model", parts: [{ text: "COGNITIVE CORE SYNCED. STANDING BY FOR COMMAND DIRECTIVES." }] }
    ];

    // Append chat history
    if (history && Array.isArray(history)) {
      history.forEach((h: any) => {
        formattedContents.push({
          role: h.sender === "builder" ? "user" : "model",
          parts: [{ text: h.text }]
        });
      });
    }

    // Append current user message
    formattedContents.push({
      role: "user",
      parts: [{ text: message }]
    });

    const activeTools = [
      updateUserProfileTool,
      updateUserSettingsTool,
      addMediaCampaignTool,
      deleteMediaCampaignTool,
      addFileToEditorTool,
      addMetricRecordTool,
      addActionableTaskTool,
      analyzeWebsiteTool,
      analyzeGitHubRepoTool,
      analyzeOfferTool,
      findLeadsTool,
      addLeadTool,
      updateLeadTool,
      addLeadNoteTool,
      deleteLeadTool,
      bulkUpdateLeadStageTool
    ];

    let response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: formattedContents,
      config: {
        systemInstruction,
        tools: [{ functionDeclarations: activeTools }],
        toolConfig: { includeServerSideToolInvocations: true }
      }
    });

    let currentResponse = response;
    let functionCalls = currentResponse.functionCalls;
    let finalPendingCalls = functionCalls;

    // Server-side tool interception loop (Max 2 rounds of scraping resolution)
    for (let round = 0; round < 2; round++) {
      if (!functionCalls) break;

      const nextParts: any[] = [];
      let backendToolExecuted = false;

      for (const call of functionCalls) {
        const { name: funcName, args } = call;

        if (funcName === "analyzeWebsite" || funcName === "analyzeGitHubRepo" || funcName === "analyzeOffer") {
          backendToolExecuted = true;
          let resultData: any = {};

          try {
            if (funcName === "analyzeWebsite") {
              const urlVal = (args as any).url || "";
              const webContent = await fetchWebsiteContent(urlVal);
              const websiteAnalysisResponse = await ai.models.generateContent({
                model: "gemini-3.5-flash",
                contents: `Extract SERVICES, PRICING structure, and BRAND IDENTITY from the webpage content below. Format as JSON.
                Content:
                ${webContent}`,
                config: {
                  responseMimeType: "application/json",
                  responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                      services: { type: Type.STRING },
                      pricing: { type: Type.STRING },
                      brandIdentity: { type: Type.STRING }
                    },
                    required: ["services", "pricing", "brandIdentity"]
                  }
                }
              });
              resultData = JSON.parse(websiteAnalysisResponse.text || "{}");
            } 
            else if (funcName === "analyzeGitHubRepo") {
              const repoUrlVal = (args as any).repoUrl || "";
              // SSRF: require github.com — this route only ever needs GitHub
              try {
                const normalized = /^https?:\/\//i.test(repoUrlVal) ? repoUrlVal : `https://${repoUrlVal}`;
                const parsedRepo = new URL(normalized);
                const host = parsedRepo.hostname.toLowerCase().replace(/^www\./, "");
                if (host !== "github.com") {
                  resultData = { error: "Repository URL must be a github.com URL." };
                  nextParts.push({ functionResponse: { name: funcName, response: { result: resultData } } });
                  continue;
                }
              } catch {
                resultData = { error: "Invalid repository URL." };
                nextParts.push({ functionResponse: { name: funcName, response: { result: resultData } } });
                continue;
              }
              // Source PAT server-side from adminDb — never from req.body.
              const storedPatForCopilot = await getStoredGithubPat(req.uid!);
              const analysis = await analyzeRepoStructure(repoUrlVal, storedPatForCopilot);
              if ("error" in analysis) {
                resultData = { error: analysis.error };
              } else {
                const out = await generateRepoQuestions(analysis);
                resultData = { questions: out.questions, signature: out.signature, sha: out.sha };
              }
            } 
            else if (funcName === "analyzeOffer") {
              const offerDescVal = (args as any).offerDescription || "";
              const targetMarketVal = (args as any).targetMarket || "developers";
              const offerAnalysisResponse = await ai.models.generateContent({
                model: "gemini-3.5-flash",
                contents: `Optimize this value proposition and analyze typical buyer objections, outbound suggestions, and copywriting angles.
                Offer: ${offerDescVal}
                Niche: ${targetMarketVal}`,
                config: {
                  responseMimeType: "application/json",
                  responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                      valueProposition: { type: Type.STRING },
                      objections: { type: Type.ARRAY, items: { type: Type.STRING } },
                      distributionChannels: { type: Type.ARRAY, items: { type: Type.STRING } },
                      copywriterAngle: { type: Type.STRING }
                    },
                    required: ["valueProposition", "objections", "distributionChannels", "copywriterAngle"]
                  }
                }
              });
              resultData = JSON.parse(offerAnalysisResponse.text || "{}");
            }
          } catch (e: any) {
            console.error(`Backend execution of ${funcName} failed:`, e);
            resultData = { error: "Analysis failed. Please try again." };
          }

          nextParts.push({
            functionResponse: {
              name: funcName,
              response: { result: resultData }
            }
          });
        }
      }

      if (!backendToolExecuted) {
        break; // No scraping tools to satisfy, typical UI commands
      }

      // Sync conversation and execute second leg
      formattedContents.push(currentResponse.candidates![0].content);
      formattedContents.push({
        role: "user",
        parts: nextParts
      });

      currentResponse = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: formattedContents,
        config: {
          systemInstruction,
          tools: [{ functionDeclarations: activeTools }],
          toolConfig: { includeServerSideToolInvocations: true }
        }
      });

      functionCalls = currentResponse.functionCalls;
      finalPendingCalls = functionCalls;
    }

    const responseText = currentResponse.text || "";

    res.json({
      text: responseText,
      functionCalls: finalPendingCalls || null
    });

  } catch (error: any) {
    console.error("Gemini Co-Pilot API Failure:", error);
    res.status(500).json({ error: "Cognitive core error." });
  }
});

// Vite middleware & Production static files loader
async function setupVite() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[SELLR] Terminal active and running on http://0.0.0.0:${PORT}`);
  });
}

setupVite();
