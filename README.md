# SELLR - The Developer Distribution Console

Sellr is a specialized distribution and outbound sales console built specifically for AI developers, engineers, and solopreneurs to sell anything they build. It automates the extraction of core product offers from code repositories or landing pages, generates and enriches targeted prospect lists, and compiles platform-optimized outbound social and cold email campaigns.

---

## Goal & Mission

The core mission of Sellr is to eliminate the distribution friction that developers face when launching products. Instead of spending hours playing part-time marketer, Sellr provides an automated pipeline that translates technical code structures and product configurations into high-converting copy, connects with targeted lead pipelines, and executes multi-channel campaigns.

Our goal is to make Sellr a high-performance outbound coprocessor. Point the system to a public GitHub repository or a landing page URL, specify a target lead niche, and the console will compile and manage your entire outreach funnel.

---

## Desired MVP Functional Specifications

### 1. Brand & Offer Ingestion Desk (GitHub & Website Parser)
*   **Web Scraper:** Ingest landing page or brand company website URLs, extracting services/software features, pricing tiers, and brand identity (target ICP, voice tone, core value props) dynamically using high-fidelity model processing.
*   **GitHub Codebase Mapper:** Crawl public GitHub repositories, parse code structures, and analyze documentation parameters (README, schemas, and main source directories). Generate a confirm/deny technical assumptions list to verify the exact product positioning.
*   **Offer Deep-Dive Evaluator:** Synthesize scraped inputs into a single, polished core value proposition, outlining typical buyer objections, outbound recommendations, and primary social copywriting angles.

### 2. Leads & Prospects Hub (Lead Generator)
*   **List Ingestion:** Upload existing lead list files (CSV, JSON, or TSV formats) to maintain centralized CRM databases.
*   **Automated Lead Scraper:** Execute search-operator queries (such as `"{Niche} \"site:linkedin.com\""`) using high-efficiency search APIs to identify, extract, and clean profiles and contact data (name, company, title, profile URL, email).
*   **Target Segment Management:** Save, tag, and assign lead lists to specific product offers to run targeted copy-generation runs.

### 3. Multi-Channel Campaign Engine (Social & Outbound Email)
*   **LinkedIn Post Composer:** Write professional posts structured for viral readability, using specific technical anchors and developer hooks.
*   **Reddit Narrative Writer:** Compile authentic, non-salesy project narratives suitable for specialized subreddits (e.g., `r/SaaS`, `r/webdev`) that highlight the struggle-to-solution story.
*   **X (Twitter) Thread Planner:** Output high-readability broadcasts and threads under the standard character limits.
*   **Cold Email Campaign Writer:** Generate personalized email copies with dynamic placeholders (e.g., `{first_name}`, `{company_name}`, `{repo_url}`) that align the product’s unique selling points directly with the recipient's background.
*   **Campaign Delivery Dashboard:** Monitor scheduling, edit drafts, view simulated metrics (reach, clicks, open-rates), and trigger manual or API-based outbound execution.

---

## Current Codebase State vs. Desired End Result

### Tech Stack In Use
*   **Frontend:** React 19, Vite, Tailwind CSS (Utility-first styling with neobrutalist tech-mono theme), Framer Motion (page animations), Lucide Icons.
*   **Backend:** Express (Node.js/TypeScript running via `tsx` compiler).
*   **Database & Auth:** Firebase Firestore (live synchronization of profiles, campaigns, files, and settings) and Firebase Auth (Google Sign-In integration).
*   **AI Processing:** Google Gemini SDK (`@google/genai` utilizing `gemini-3.5-flash` model) with server-side tool/function calling.

### Side-by-Side Comparison

| Module / Feature | What's Implemented in Codebase | What's Missing / Needs Implementation |
| :--- | :--- | :--- |
| **User Onboarding** | Interactive onboarding modal (`OnboardingWizard.tsx`) that collects profile details and saves them to LocalStorage/Firestore. | Complete. Ready to feed user context into AI pipelines. |
| **Co-Pilot Chat** | Chat interface (`HomeChat.tsx`) connected to server endpoint `/api/gemini/chat` with database read/write tool functions (modify settings, add campaign, create file, etc.). | The chat needs context about the Leads database (once implemented) to interactively search, filter, or compose sequences for specific prospect names. |
| **Website Scraping** | Crawls landing pages via `/api/analyze/website` utilizing Jina Reader (`https://r.jina.ai/`) as a markdown-friendly fallback and extracts services, pricing, and brand identity via Gemini. | Functional. Can be optimized to extract deeper contact data (such as emails or social profiles from footer links). |
| **GitHub Repo Analyzer** | Fetches the public repository README and metadata via raw GitHub content URLs (`https://raw.githubusercontent.com/...`) and compiles diagnostic assumptions. | Currently reads documentation files only. To build a robust offer parser, it must run code structural analysis (parsing type files, APIs, package JSONs) for a deeper technical signature. |
| **Offer Deep-Dive** | Evaluates a value proposition via `/api/analyze/offer` and returns polished USPs, buyer objections, acquisition channels, and social copy angles. | Functional. Outputs are saved to Firestore onboarding data structure. |
| **Campaign Editor** | Rich visual workspace (`CampaignEditor.tsx`) supporting separate editors and layout previews for LinkedIn, Reddit, X, and Cold Emails. Supports scheduling and database-backed drafts. | Fully styled and responsive. However, campaign generation is currently manual/Co-Pilot driven. Needs a "1-Click Auto-Write Campaign" button that takes an optimized offer and instantly populates all four editors. |
| **Leads Hub** | None. There is no lead view, database collection, or scraper tool in the entire codebase. | **Completely Missing.** Requires a new sidebar tab, a dedicated leads component, lead collection schemas in Firestore, CSV upload capability, and an automated lead scraper endpoint using a search provider (such as Firecrawl or Google Search API). |
| **Metrics & Analytics** | Chart view (`AnalyticsView.tsx`) with interactive click and reach trends mapped across LinkedIn and Reddit, populated by simulated metric changes. | Visuals are ready. Needs integration with actual social analytics APIs or email outreach webhooks to report real performance metrics. |

---

## Architectural Roadmap & Next Steps

Based on the gap analysis, the immediate priority is to transition Sellr from a content-only drafting tool into a full outbound pipeline by implementing the missing **Leads & Prospects Hub**.

### Priority 1: Inception of the Leads Hub (Frontend UI + Database)
*   **Sidebar Navigation:** Register a new "Leads & Prospects" view inside the sidebar (`DashboardLayout.tsx`).
*   **Leads UI Workspace:** Create a component `LeadsHub.tsx` featuring:
    *   A prospects table showcasing Name, Company, Title, Email, LinkedIn URL, Tag, and Status.
    *   An Upload CSV button to read client-side lists and commit them to a new Firestore collection `users/{uid}/leads`.
*   **Search Generator Interface:** Add input fields for search parameters (e.g., Niche: `AI SaaS`, Platform: `linkedin.com`) to formulate and show the query `"{Niche} "site:linkedin.com"`.

### Priority 2: Lead Scraping & Enrichment Backend
*   **Search Scraping Endpoint:** Establish `/api/leads/generate` in `server.ts` to accept a query string.
*   **Scraper Integration:** Connect the backend endpoint to a search service (such as Firecrawl Search, Google Custom Search API, or a proxy scraper) to execute the LinkedIn search query, extract profile URLs, and parse initial candidate details.
*   **AI Data Structuring:** Utilize Gemini on the scraped search results to clean the names, extract titles and companies, and format them into structured JSON schemas ready for Firestore ingestion.

### Priority 3: Deep-Diving GitHub Code Parsing
*   **Repository Scanner Upgrade:** Upgrade `/api/analyze/repo` to parse key repository components beyond the main `README.md` (such as reading `package.json` to identify exact stack frameworks, or reading routing folders to find public API endpoints).
*   **Automatic Campaign Generation Hook:** Create a unified pipeline that links the Inbound Offer and the Target Lead Niche to auto-compose custom, personalized cold email series for each lead in the list.
