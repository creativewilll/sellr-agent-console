// Single-field-at-a-time onboarding script. Each entry is one screen in the
// wizard. `key` maps directly to a field on UserProfile.onboardingData and is
// committed to Firestore the moment the operator advances (Enter / Next).
export type OnboardingFieldType = "text" | "url" | "select" | "textarea";

export interface OnboardingFieldOption {
  value: string;
  label: string;
}

export interface OnboardingFieldDef {
  key:
    | "fullName"
    | "businessName"
    | "isRegistered"
    | "operatingHours"
    | "websiteUrl"
    | "githubRepoUrl"
    | "landingPageUrl"
    | "servicesOffer";
  type: OnboardingFieldType;
  // lucide-react icon name, resolved to a component in the wizard.
  icon: "User" | "Building" | "CheckCircle2" | "Clock" | "Globe" | "GitBranch" | "Radio" | "Terminal";
  badge: string;
  prompt: string;
  helper: string;
  placeholder?: string;
  required?: boolean;
  options?: OnboardingFieldOption[];
  // When true, the value is also written to UserProfile.companyOffer.
  alsoSetCompanyOffer?: boolean;
}

export const ONBOARDING_FIELDS: OnboardingFieldDef[] = [
  {
    key: "fullName",
    type: "text",
    icon: "User",
    badge: "IDENTIFIER GRID",
    prompt: "What should we call you?",
    helper: "Your name or solopreneur alias. The co-pilot uses this to personalize outbound copy.",
    placeholder: "e.g. Will Creative",
    required: true,
  },
  {
    key: "businessName",
    type: "text",
    icon: "Building",
    badge: "BRAND NODE",
    prompt: "What's your business or product called?",
    helper: "The name we'll reference across campaigns and pitches.",
    placeholder: "e.g. Sellr CRM",
  },
  {
    key: "isRegistered",
    type: "select",
    icon: "CheckCircle2",
    badge: "LEGAL STANDING",
    prompt: "How is the operation structured?",
    helper: "Helps the co-pilot calibrate tone and compliance framing.",
    options: [
      { value: "", label: "-- CHOOSE --" },
      { value: "registered", label: "REGISTERED LLC / CORP" },
      { value: "unregistered", label: "UNREGISTERED / BOOTSTRAPPED" },
      { value: "not_sure", label: "HOBBYIST / SOLOPRENEUR" },
    ],
  },
  {
    key: "operatingHours",
    type: "text",
    icon: "Clock",
    badge: "OPS WINDOW",
    prompt: "When are you operating?",
    helper: "Used to schedule outreach and set reply expectations.",
    placeholder: "e.g. 9 AM - 6 PM EST, Mon - Fri",
  },
  {
    key: "websiteUrl",
    type: "url",
    icon: "Globe",
    badge: "NODE CONNECTOR",
    prompt: "Your main website URL?",
    helper: "We ingest this in the Brand & Offer console to extract services, pricing, and voice.",
    placeholder: "https://sellr.ai",
  },
  {
    key: "githubRepoUrl",
    type: "text",
    icon: "GitBranch",
    badge: "CODE SOURCE",
    prompt: "Your GitHub repository?",
    helper: "Powers the deep repo analyzer (stack detection + confirm/deny pitch questions) in Brand & Offer.",
    placeholder: "github.com/creativelywill/sellr-crm",
  },
  {
    key: "landingPageUrl",
    type: "url",
    icon: "Radio",
    badge: "OFFER PAGE",
    prompt: "Offer landing page URL? (optional)",
    helper: "If you run a dedicated pitch/pricing page, drop it here.",
    placeholder: "https://sellr.ai/pricing",
  },
  {
    key: "servicesOffer",
    type: "textarea",
    icon: "Terminal",
    badge: "OFFER REFLECT",
    prompt: "Describe your core offer.",
    helper:
      "Who you serve and how your product solves their problem. You can refine this later in Brand & Offer, where the AI extracts a polished value prop from your real site + repo.",
    placeholder: "We help indie developers automate outbound by reading their codebase directly...",
    alsoSetCompanyOffer: true,
  },
];
