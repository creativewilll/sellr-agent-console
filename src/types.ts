export interface OnboardingData {
  fullName: string;
  businessName: string;
  isRegistered: "registered" | "unregistered" | "not_sure" | "";
  operatingHours: string;
  websiteUrl: string;
  socialLinks: string;
  servicesOffer: string; // Combined overview
  offerWho?: string;      // WHO: Who do you serve? (ICP)
  offerWhat?: string;     // WHAT: What do you offer / serve?
  offerWhy?: string;      // WHY: Why did you start this?
  offerWhere?: string;    // WHERE: Where is the pain/touchpoint?
  offerHow?: string;      // HOW: How does your product solve the problem?
  workDemos: string; // demos of your work (website url, github repo, etc.)
  startChannels: string[]; // ["Cold email"] or ["Social Media"] or both, etc.
  githubRepoUrl?: string;
  landingPageUrl?: string;
  brandWebsiteUrl?: string;
  heftyDescription?: string;
  filesSummary?: string;
  
  // AI Ingestion analysis results
  extractedServices?: string;
  extractedPricing?: string;
  extractedBrandIdentity?: string;
  githubQuestions?: string; // Stored as raw markdown or JSON string representing confirm/deny questions
  optimizedOfferText?: string;
  lastAnalyzedAt?: string;

  // SHA-keyed analysis cache for the GitHub repo analyzer. Lets the server
  // short-circuit the LLM call when the repo's commit hasn't changed.
  githubAnalysisCache?: GithubAnalysisCache;
}

export interface RepoSignature {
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

export interface RepoQuestionEvidence {
  file: string;
  snippet?: string;
}

export interface RepoQuestion {
  question: string;
  explanation: string;
  evidence?: RepoQuestionEvidence;
  verified?: boolean | null;
}

export interface GithubAnalysisCache {
  key: string;        // `${owner}/${repo}`
  sha: string;
  analyzedAt: string;
  signature?: RepoSignature;
  // Stringified questions array; capped on write to ~30 KB for Firestore safety.
  questionsJson?: string;
}

export interface ProposedChanges {
  displayName?: string;
  role?: string;
  companyOffer?: string;
  onboardingComplete?: boolean;
  onboardingData?: Partial<OnboardingData>;
}

export interface UserProfile {
  displayName: string;
  email: string;
  role: string;
  companyOffer: string;
  marketingChannels: string[];
  onboardingComplete: boolean;
  onboardingData?: OnboardingData;
}

export interface UserSettings {
  linkedinConnected: boolean;
  redditConnected: boolean;
  emailCampaignsActive: boolean;
}

export interface CampaignItem {
  id: string;
  platform: "linkedin" | "reddit" | "x" | "email";
  title?: string;
  subreddit?: string;
  content: string;
  status: "Drafting" | "Scheduled" | "Published";
  scheduledTime?: string;
  engagementCode?: string;
}

export interface UploadedFileRef {
  id: string;
  name: string;
  size: string;
  type: "file" | "video" | "image" | "code";
  uploadedAt: string;
  conceptContent?: string;
}

export interface MetricDataPoint {
  day: string;
  linkedinClicks: number;
  redditClicks: number;
  linkedinReach: number;
  redditReach: number;
}

export interface ActionableTask {
  id: string;
  task: string;
  priority: "HIGH" | "MEDIUM" | "LOW";
  channel: string;
  status: "Pending" | "Completed";
}

export type LeadStage = "New" | "Contacted" | "Engaged" | "Qualified" | "Won" | "Lost";
export type LeadPriority = "HIGH" | "MEDIUM" | "LOW";

export interface Lead {
  id: string;
  ownerId: string;
  workspaceId: string;
  name: string;
  email: string;
  company?: string;
  title?: string;
  phone?: string;
  source?: string; // e.g. "LinkedIn", "Cold Email", "Import", "Referral"
  linkedinUrl?: string;
  websiteUrl?: string;
  stage: LeadStage;
  priority: LeadPriority;
  tags: string[];
  notes?: string;
  linkedCampaignIds: string[];
  estValue?: number;
  lastContactedAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type LeadActivityType =
  | "note"
  | "stage_change"
  | "email"
  | "call"
  | "import"
  | "ai_edit"
  | "create";

export interface LeadActivity {
  id: string;
  ownerId: string;
  type: LeadActivityType;
  body: string;
  actorId: string; // uid or "ai_copilot"
  createdAt?: string;
}

export type PendingActionType =
  | "update_profile"
  | "update_onboarding"
  | "update_settings"
  | "lead_delete"
  | "lead_bulk";

export interface ChatMessage {
  id: string;
  sender: "agent" | "builder";
  text: string;
  timestamp: string;
  attachment?: string;
  threadId?: string;
  threadTitle?: string;
  pendingAction?: {
    id: string;
    type: PendingActionType;
    data: ProposedChanges | Record<string, any>;
    status: "pending" | "approved" | "denied";
  };
}
