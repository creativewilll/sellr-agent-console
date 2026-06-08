import React, { createContext, useContext, useState, useEffect } from "react";
import { 
  UserProfile, 
  UserSettings, 
  CampaignItem, 
  UploadedFileRef, 
  MetricDataPoint, 
  ActionableTask, 
  ChatMessage,
  Lead,
  LeadStage,
  LeadActivity,
  LeadActivityType
} from "../types";
import { auth, db } from "../lib/firebase";
import { 
  onAuthStateChanged,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  updateProfile,
  User
} from "firebase/auth";
import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  updateDoc,
  onSnapshot,
  serverTimestamp,
  getDocs,
  writeBatch,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  getDoc,
  Timestamp,
  QueryDocumentSnapshot
} from "firebase/firestore";

interface ServerStatusLog {
  timestamp: string;
  subsystem: string;
  message: string;
  type: "info" | "success" | "warning";
}

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

interface AppContextType {
  user: User | null;
  isAuthenticated: boolean;
  isEmailVerified: boolean;
  isLoadingAuth: boolean;
  userProfile: UserProfile;
  userSettings: UserSettings;
  campaigns: CampaignItem[];
  files: UploadedFileRef[];
  metricData: MetricDataPoint[];
  tasks: ActionableTask[];
  chatHistory: ChatMessage[];
  statusLogs: ServerStatusLog[];
  leads: Lead[];
  leadsHasMore: boolean;
  leadsLoading: boolean;
  
  // Auth operations
  signInWithGoogle: () => Promise<void>;
  signUpWithEmail: (email: string, password: string, displayName?: string) => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  refreshUser: () => Promise<boolean>;
  signOut: () => Promise<void>;
  
  // State modifiers
  updateUserProfile: (profile: Partial<UserProfile>) => Promise<void> | void;
  updateUserSettings: (settings: Partial<UserSettings>) => Promise<void> | void;
  addCampaign: (campaign: Omit<CampaignItem, "id">) => Promise<void> | void;
  deleteCampaign: (id: string) => Promise<void> | void;
  addFile: (file: Omit<UploadedFileRef, "id" | "uploadedAt">) => Promise<void> | void;
  deleteFile: (id: string) => Promise<void> | void;
  updateSundayMetrics: (metrics: { linkedinClicks?: number; redditClicks?: number; linkedinReach?: number; redditReach?: number }) => Promise<void> | void;
  addTask: (task: Omit<ActionableTask, "id" | "status">) => Promise<void> | void;
  toggleTaskStatus: (id: string) => Promise<void> | void;
  addChatMessage: (msg: ChatMessage) => Promise<void> | void;
  clearChatHistory: () => Promise<void> | void;
  deleteThread: (threadId: string) => Promise<void> | void;
  updateChatMessageStatus: (msgId: string, status: "approved" | "denied") => Promise<void> | void;
  addStatusLog: (subsystem: string, message: string, type?: "info" | "success" | "warning") => void;

  // Leads Hub operations
  addLead: (lead: Partial<Lead> & { name: string; email: string }, actor?: string) => Promise<string>;
  updateLead: (id: string, patch: Partial<Lead>, actor?: string) => Promise<void>;
  deleteLead: (id: string) => Promise<void>;
  bulkAddLeads: (rows: Array<Partial<Lead> & { name: string; email: string }>, actor?: string) => Promise<{ added: number; skipped: number }>;
  bulkUpdateLeadStage: (ids: string[], stage: LeadStage, actor?: string) => Promise<void>;
  bulkDeleteLeads: (ids: string[]) => Promise<void>;
  addLeadActivity: (leadId: string, type: LeadActivityType, body: string, actor?: string) => Promise<void>;
  subscribeLeadActivities: (leadId: string, cb: (acts: LeadActivity[]) => void) => () => void;
  loadMoreLeads: () => Promise<void>;
  findLeadByEmail: (email: string) => Lead | undefined;
}

const defaultOnboardingData = {
  fullName: "",
  businessName: "",
  isRegistered: "" as const,
  operatingHours: "",
  websiteUrl: "",
  socialLinks: "",
  servicesOffer: "",
  offerWho: "",
  offerWhat: "",
  offerWhy: "",
  offerWhere: "",
  offerHow: "",
  workDemos: "",
  startChannels: [],
  githubRepoUrl: "",
  landingPageUrl: "",
  brandWebsiteUrl: "",
  heftyDescription: "",
  filesSummary: "",
  extractedServices: "",
  extractedPricing: "",
  extractedBrandIdentity: "",
  githubQuestions: "",
  optimizedOfferText: "",
  lastAnalyzedAt: "",
};

const defaultProfile: UserProfile = {
  displayName: "developer@sellr.ai",
  email: "developer@sellr.ai",
  role: "SOLOPRENEUR",
  companyOffer: "Sellr CRM - Automating developer outreach by reading code repositories directly.",
  marketingChannels: ["LinkedIn", "Reddit"],
  onboardingComplete: false,
  onboardingData: defaultOnboardingData,
};

const defaultSettings: UserSettings = {
  linkedinConnected: true,
  redditConnected: true,
  emailCampaignsActive: false,
};

const defaultCampaigns: CampaignItem[] = [
  {
    id: "c-1",
    platform: "linkedin",
    content: "Stop wasting 15+ hours coding beautiful APIs only to end up sending manual cold-emails. 🤦‍♂️\n\nI built Sellr because I was sick of playing part-time marketer. Sellr connects deep into your repository codebase, evaluates structural hooks, and spits out clean platform-centric campaigns in actual human prose.\n\n0 configuration. Absolute developer growth. Check out our open-source agent pipeline in biocodes! 👇\n\n#DeveloperTools #SaaSLaunch #AutomatedGrowth #IndieHackers",
    status: "Scheduled",
    scheduledTime: "Today at 5:00 PM",
    engagementCode: "Likes: 142 • Comments: 18"
  },
  {
    id: "c-2",
    platform: "reddit",
    subreddit: "r/SaaS",
    title: "I was tired of cold-emailing leads, so I wrote an AI that extracts sales hooks directly from my GitHub repository",
    content: "Hey folks,\n\nLike many of you here, I'm an engineer. I enjoy writing elegant code, optimization, and system design. What I absolutely despise is marketing. Writing cold outreach, drafting LinkedIn hooks, guessing what subreddits want to read.\n\nSo I spent the last three weeks building Sellr. It's a completely autonomous agent console. Point it to your repository, it parses your types, code comments, and annotations to formulate highly targeted, zero-boilerplate social entries.\n\nI'm opening beta access to 50 builders today. Let me know what you think of this approach. Roast it, check it, or use it.",
    status: "Drafting",
    scheduledTime: "Tomorrow at 9:00 AM",
    engagementCode: "Upvotes: 75 • Comments: 24"
  },
  {
    id: "c-3",
    platform: "x",
    content: "If you're still manually cold-emailing SaaS leads, you are burning dev hours. 📉\n\nPoint Sellr to your GitHub repo, parse your types/hooks, and auto-generate elite platform content.\n\nDevelopers code. Cognitive agents market. 👇\n#buildinpublic #SaaS #Vite #React",
    status: "Published",
    scheduledTime: "Published 2 hours ago",
    engagementCode: "Views: 1,840 • Likes: 95 • Comments: 12"
  },
  {
    id: "c-4",
    platform: "email",
    title: "Roast my open-source dev tool?",
    content: "Hey developer,\n\nI saw your GitHub repositories and wanted to connect.\n\nWe spend months building beautiful SaaS products only to fail on distribution because writing clean outbound marketing hooks feels unnatural.\n\nI built Sellr to read code directly and automate this process completely. It writes Reddit stories, LinkedIn posts, and X threads in actual developer parlance.\n\nLet me know your thoughts or if you want to try the beta.\n\nWarmly,\nWill @ Sellr.ai",
    status: "Scheduled",
    scheduledTime: "In 1 day",
    engagementCode: "Sent: 120 • Opened: 95 • Replied: 16"
  }
];

const defaultFiles: UploadedFileRef[] = [
  { id: "f-1", name: "sellr_core_engine.ts", size: "14.2 KB", type: "code", uploadedAt: "10:14 AM", conceptContent: "export function evaluateRepo(repoUrl: string) {\n  console.log('Evaluating code patterns...');\n  return {\n    hooks: ['zero-config', 'typescript-native', 'automated-cold-outreach']\n  };\n}" },
  { id: "f-2", name: "linkedin_promo_card.png", size: "2.4 MB", type: "image", uploadedAt: "09:30 AM" },
  { id: "f-3", name: "platform_pitch_draft.md", size: "4.8 KB", type: "file", uploadedAt: "Yesterday", conceptContent: "# Pitch Blueprint\nFocus strongly on the friction of standard micro-SaaS marketing vs writing code." },
];

const defaultMetrics: MetricDataPoint[] = [
  { day: "Mon", linkedinClicks: 120, redditClicks: 90, linkedinReach: 1200, redditReach: 800 },
  { day: "Tue", linkedinClicks: 180, redditClicks: 140, linkedinReach: 1900, redditReach: 1200 },
  { day: "Wed", linkedinClicks: 310, redditClicks: 210, linkedinReach: 3200, redditReach: 1900 },
  { day: "Thu", linkedinClicks: 280, redditClicks: 320, linkedinReach: 2800, redditReach: 2900 },
  { day: "Fri", linkedinClicks: 420, redditClicks: 410, linkedinReach: 4600, redditReach: 3800 },
  { day: "Sat", linkedinClicks: 490, redditClicks: 230, linkedinReach: 5200, redditReach: 2100 },
  { day: "Sun", linkedinClicks: 560, redditClicks: 390, linkedinReach: 6100, redditReach: 3400 },
];

const defaultTasks: ActionableTask[] = [
  { id: "t-1", task: "Perform onboarding to define your core product offer and marketing channels.", priority: "HIGH", channel: "Onboarding", status: "Pending" },
  { id: "t-2", task: "Add a new Reddit campaign to promote your open source repository in r/webdev.", priority: "MEDIUM", channel: "Reddit", status: "Pending" },
  { id: "t-3", task: "Check click metrics on Sunday and optimize target outbound audience.", priority: "LOW", channel: "Metrics", status: "Completed" }
];

const defaultChatHistory: ChatMessage[] = [];

const defaultLogs: ServerStatusLog[] = [
  { timestamp: "10:14 AM", subsystem: "SYSTEM", message: "Initial repository observation and controller synchronization successful.", type: "info" },
  { timestamp: "10:30 AM", subsystem: "COGNITIVE_CORE", message: "Sellr Agent matched with AI Co-Pilot Console on port 3000.", type: "success" }
];

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);

  const [userProfile, setUserProfileState] = useState<UserProfile>(defaultProfile);
  const [userSettings, setUserSettingsState] = useState<UserSettings>(defaultSettings);
  const [campaigns, setCampaignsState] = useState<CampaignItem[]>(defaultCampaigns);
  const [files, setFilesState] = useState<UploadedFileRef[]>(defaultFiles);
  const [metricData, setMetricDataState] = useState<MetricDataPoint[]>(defaultMetrics);
  const [tasks, setTasksState] = useState<ActionableTask[]>(defaultTasks);
  const [chatHistory, setChatHistoryState] = useState<ChatMessage[]>(defaultChatHistory);
  const [statusLogs, setStatusLogs] = useState<ServerStatusLog[]>(defaultLogs);
  const [leads, setLeadsState] = useState<Lead[]>([]);
  const [leadsHasMore, setLeadsHasMore] = useState(false);
  const [leadsLoading, setLeadsLoading] = useState(false);
  const [leadsCursor, setLeadsCursor] = useState<QueryDocumentSnapshot | null>(null);

  const LEADS_PAGE_SIZE = 200;

  // Expose authentication actions
  const signInWithGoogle = async () => {
    const provider = new GoogleAuthProvider();
    await signInWithPopup(auth, provider);
  };

  // Real email/password signup. Creates the account, stamps the displayName,
  // and fires a verification email. The account stays gated out of the
  // dashboard until auth.currentUser.emailVerified === true (firestore.rules
  // require a verified email for every read/write).
  const signUpWithEmail = async (email: string, password: string, displayName?: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    if (displayName && displayName.trim()) {
      try {
        await updateProfile(cred.user, { displayName: displayName.trim() });
      } catch (e) {
        console.warn("Failed to set displayName on signup:", e);
      }
    }
    await sendEmailVerification(cred.user);
    addStatusLog("AUTH_SERVICE", `Verification dispatch sent to ${email}. Awaiting confirmation.`, "info");
  };

  const signInWithEmail = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email.trim(), password);
  };

  const resendVerificationEmail = async () => {
    if (auth.currentUser) {
      await sendEmailVerification(auth.currentUser);
      addStatusLog("AUTH_SERVICE", "Re-issued email verification dispatch.", "info");
    }
  };

  // Force-refresh the current user (used after the operator clicks the
  // verification link, since emailVerified does not auto-propagate to the
  // open session). Returns the freshest emailVerified value.
  const refreshUser = async (): Promise<boolean> => {
    if (!auth.currentUser) return false;
    await auth.currentUser.reload();
    const refreshed = auth.currentUser;
    setUser(refreshed ? { ...refreshed } as User : null);
    return !!refreshed?.emailVerified;
  };

  const signOut = async () => {
    await firebaseSignOut(auth);
  };

  const addStatusLog = (subsystem: string, message: string, type: "info" | "success" | "warning" = "info") => {
    const timeStr = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    setStatusLogs((prev) => [
      { timestamp: timeStr, subsystem, message, type },
      ...prev.slice(0, 24)
    ]);
  };

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsLoadingAuth(false);
      if (currentUser) {
        addStatusLog("AUTH_SERVICE", `Infiltrated as user: ${currentUser.email}`, "success");
      } else {
        addStatusLog("AUTH_SERVICE", "Authentication handshake reset. Sign in required.", "info");
      }
    });
    return unsubscribe;
  }, []);

  // Sync to database when authenticated. No guest fallback - authentication required.
  useEffect(() => {
    if (!user) {
      // No user - no data. Reset to defaults (authentication required).
      return;
    }

    // Email/password accounts that have not yet verified their email are
    // locked out of Firestore by the security rules (every collection gates
    // on isEmailVerified()). Subscribing here would only produce
    // permission-denied errors and a failed seed write, so we hold default
    // in-memory state until the verification gate clears.
    if (!user.emailVerified) {
      return;
    }

    const { uid } = user;

    // 1. Subscribe to profile document
    const unsubProfile = onSnapshot(doc(db, "users", uid), async (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setUserProfileState({
          displayName: data.displayName || "",
          email: data.email || "",
          role: data.role || "SOLOPRENEUR",
          companyOffer: data.companyOffer || "",
          marketingChannels: data.marketingChannels || [],
          onboardingComplete: !!data.onboardingComplete,
          onboardingData: data.onboardingData || defaultOnboardingData
        });
      } else {
        // Document does not exist yet. Perform seed upload to Firestore
        const profileData = {
          displayName: user.displayName || user.email || defaultProfile.displayName,
          email: user.email || defaultProfile.email,
          role: defaultProfile.role,
          companyOffer: defaultProfile.companyOffer,
          marketingChannels: defaultProfile.marketingChannels,
          onboardingComplete: defaultProfile.onboardingComplete,
          onboardingData: defaultProfile.onboardingData || defaultOnboardingData,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        };
        try {
          await setDoc(doc(db, "users", uid), profileData);
          
          await setDoc(doc(db, "users", uid, "settings", "main"), {
            ...defaultSettings,
            updatedAt: serverTimestamp()
          });

          await setDoc(doc(db, "users", uid, "metrics", "main"), {
            points: defaultMetrics,
            updatedAt: serverTimestamp()
          });

          // Upload default campaigns
          for (const camp of defaultCampaigns) {
            await setDoc(doc(db, "users", uid, "campaigns", camp.id), {
              platform: camp.platform,
              title: camp.title || "",
              subreddit: camp.subreddit || "",
              content: camp.content,
              status: camp.status,
              scheduledTime: camp.scheduledTime || "",
              engagementCode: camp.engagementCode || "",
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp()
            });
          }

          // Upload default files
          for (const f of defaultFiles) {
            await setDoc(doc(db, "users", uid, "files", f.id), {
              name: f.name,
              size: f.size,
              type: f.type,
              uploadedAt: f.uploadedAt,
              conceptContent: f.conceptContent || "",
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp()
            });
          }

          // Upload default tasks
          for (const t of defaultTasks) {
            await setDoc(doc(db, "users", uid, "tasks", t.id), {
              task: t.task,
              priority: t.priority,
              channel: t.channel,
              status: t.status,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp()
            });
          }

          // Upload primary chat message
          for (const m of defaultChatHistory) {
            await setDoc(doc(db, "users", uid, "chats", m.id), {
              sender: m.sender,
              text: m.text,
              timestamp: m.timestamp,
              createdAt: serverTimestamp()
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, `users/${uid}`);
        }
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, `users/${uid}`);
    });

    // 2. Subscribe to Settings doc
    const unsubSettings = onSnapshot(doc(db, "users", uid, "settings", "main"), (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        setUserSettingsState({
          linkedinConnected: !!data.linkedinConnected,
          redditConnected: !!data.redditConnected,
          emailCampaignsActive: !!data.emailCampaignsActive
        });
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, `users/${uid}/settings/main`);
    });

    // 3. Subscribe to Campaigns
    const unsubCampaigns = onSnapshot(collection(db, "users", uid, "campaigns"), (snap) => {
      const camps: CampaignItem[] = [];
      snap.forEach((doc) => {
        const data = doc.data();
        camps.push({
          id: doc.id,
          platform: data.platform,
          title: data.title,
          subreddit: data.subreddit,
          content: data.content,
          status: data.status,
          scheduledTime: data.scheduledTime,
          engagementCode: data.engagementCode
        } as CampaignItem);
      });
      setCampaignsState(camps);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, `users/${uid}/campaigns`);
    });

    // 4. Subscribe to Files
    const unsubFiles = onSnapshot(collection(db, "users", uid, "files"), (snap) => {
      const fls: UploadedFileRef[] = [];
      snap.forEach((doc) => {
        const data = doc.data();
        fls.push({
          id: doc.id,
          name: data.name,
          size: data.size,
          type: data.type,
          uploadedAt: data.uploadedAt,
          conceptContent: data.conceptContent
        } as UploadedFileRef);
      });
      setFilesState(fls);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, `users/${uid}/files`);
    });

    // 5. Subscribe to Metrics
    const unsubMetrics = onSnapshot(doc(db, "users", uid, "metrics", "main"), (snap) => {
      if (snap.exists()) {
        const data = snap.data();
        if (data && Array.isArray(data.points)) {
          setMetricDataState(data.points);
        }
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, `users/${uid}/metrics/main`);
    });

    // 6. Subscribe to Tasks
    const unsubTasks = onSnapshot(collection(db, "users", uid, "tasks"), (snap) => {
      const tks: ActionableTask[] = [];
      snap.forEach((doc) => {
        const data = doc.data();
        tks.push({
          id: doc.id,
          task: data.task,
          priority: data.priority,
          channel: data.channel,
          status: data.status
        } as ActionableTask);
      });
      setTasksState(tks);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, `users/${uid}/tasks`);
    });

    // 7. Subscribe to Chat history
    const unsubChats = onSnapshot(collection(db, "users", uid, "chats"), (snap) => {
      const msgs: ChatMessage[] = [];
      snap.forEach((doc) => {
        const data = doc.data();
        msgs.push({
          id: doc.id,
          sender: data.sender,
          text: data.text,
          timestamp: data.timestamp,
          attachment: data.attachment,
          threadId: data.threadId || "default",
          threadTitle: data.threadTitle || "Initial Consultation",
          pendingAction: data.pendingAction
        } as ChatMessage);
      });
      
      // Sort chronologically using document IDs or timestamps
      msgs.sort((a, b) => a.id.localeCompare(b.id));
      setChatHistoryState(msgs.length > 0 ? msgs : defaultChatHistory);
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, `users/${uid}/chats`);
    });

    // 8. Subscribe to Leads (bounded query for scale)
    setLeadsLoading(true);
    const leadsQuery = query(
      collection(db, "leads"),
      where("ownerId", "==", uid),
      orderBy("updatedAt", "desc"),
      limit(LEADS_PAGE_SIZE)
    );
    const unsubLeads = onSnapshot(leadsQuery, (snap) => {
      const list: Lead[] = [];
      snap.forEach((d) => {
        const data = d.data();
        list.push({
          id: d.id,
          ownerId: data.ownerId,
          workspaceId: data.workspaceId,
          name: data.name,
          email: data.email,
          company: data.company,
          title: data.title,
          phone: data.phone,
          source: data.source,
          linkedinUrl: data.linkedinUrl,
          websiteUrl: data.websiteUrl,
          stage: data.stage,
          priority: data.priority,
          tags: data.tags || [],
          notes: data.notes,
          linkedCampaignIds: data.linkedCampaignIds || [],
          estValue: data.estValue,
          lastContactedAt: data.lastContactedAt,
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : data.createdAt,
          updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate().toISOString() : data.updatedAt
        });
      });
      setLeadsState(list);
      const lastDoc = snap.docs[snap.docs.length - 1] || null;
      setLeadsCursor(lastDoc);
      setLeadsHasMore(snap.docs.length >= LEADS_PAGE_SIZE);
      setLeadsLoading(false);
    }, (err) => {
      setLeadsLoading(false);
      handleFirestoreError(err, OperationType.LIST, `leads?ownerId=${uid}`);
    });

    return () => {
      unsubProfile();
      unsubSettings();
      unsubCampaigns();
      unsubFiles();
      unsubMetrics();
      unsubTasks();
      unsubChats();
      unsubLeads();
    };
  }, [user]);

  const updateUserProfile = async (profile: Partial<UserProfile>) => {
    let finalProfile = { ...profile };
    
    if (profile.onboardingData) {
      // Intelligently merge nested onboardingData
      const prevOnboarding = userProfile.onboardingData || defaultOnboardingData;
      finalProfile.onboardingData = {
        ...prevOnboarding,
        ...profile.onboardingData
      } as any;
    }

    if (!user) throw new Error("Authentication required");
    try {
      await updateDoc(doc(db, "users", user.uid), {
        ...finalProfile,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
    }
    addStatusLog("USER_PROFILE", `Updated values: ${Object.keys(profile).join(", ")}`, "success");
  };

  const updateUserSettings = async (settings: Partial<UserSettings>) => {
    if (!user) throw new Error("Authentication required");
    try {
      await updateDoc(doc(db, "users", user.uid, "settings", "main"), {
        ...settings,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/settings/main`);
    }
    addStatusLog("USER_SETTINGS", `Updated channels/connections: ${Object.keys(settings).join(", ")}`, "success");
  };

  const addCampaign = async (campaign: Omit<CampaignItem, "id">) => {
    if (!user) throw new Error("Authentication required");
    const defaultEngagement = campaign.engagementCode || (campaign.platform === "linkedin" ? "Likes: 0 • Comments: 0" : "Upvotes: 1 • Comments: 0");
    const campaignId = "c-" + Date.now();

    try {
      await setDoc(doc(db, "users", user.uid, "campaigns", campaignId), {
        ...campaign,
        engagementCode: defaultEngagement,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/campaigns/${campaignId}`);
    }
    addStatusLog("CAMPAIGNS", `New ${campaign.platform.toUpperCase()} campaign added and registered.`, "success");
  };

  const deleteCampaign = async (id: string) => {
    if (!user) throw new Error("Authentication required");
    try {
      await deleteDoc(doc(db, "users", user.uid, "campaigns", id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/campaigns/${id}`);
    }
    addStatusLog("CAMPAIGNS", `Removed campaign element reference ${id}.`, "warning");
  };

  const addFile = async (file: Omit<UploadedFileRef, "id" | "uploadedAt">) => {
    if (!user) throw new Error("Authentication required");
    const sizeStr = file.size || "1.2 KB";
    const fileId = "f-" + Date.now();

    try {
      await setDoc(doc(db, "users", user.uid, "files", fileId), {
        name: file.name,
        size: sizeStr,
        type: file.type,
        uploadedAt: "Just now",
        conceptContent: file.conceptContent || "",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/files/${fileId}`);
    }
    addStatusLog("DATA_INGESTION", `File saved inside AI workspace editing: ${file.name}`, "success");
  };

  const deleteFile = async (id: string) => {
    if (!user) throw new Error("Authentication required");
    try {
      await deleteDoc(doc(db, "users", user.uid, "files", id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/files/${id}`);
    }
    addStatusLog("DATA_INGESTION", `Deleted or discarded file identifier ${id}.`, "warning");
  };

  const updateSundayMetrics = async (metrics: { linkedinClicks?: number; redditClicks?: number; linkedinReach?: number; redditReach?: number }) => {
    if (!user) throw new Error("Authentication required");
    const newPoints = metricData.map((item) => {
      if (item.day === "Sun") {
        return {
          ...item,
          linkedinClicks: metrics.linkedinClicks !== undefined ? metrics.linkedinClicks : item.linkedinClicks,
          redditClicks: metrics.redditClicks !== undefined ? metrics.redditClicks : item.redditClicks,
          linkedinReach: metrics.linkedinReach !== undefined ? metrics.linkedinReach : item.linkedinReach,
          redditReach: metrics.redditReach !== undefined ? metrics.redditReach : item.redditReach,
        };
      }
      return item;
    });

    try {
      await updateDoc(doc(db, "users", user.uid, "metrics", "main"), {
        points: newPoints,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/metrics/main`);
    }
    addStatusLog("ANALYTICS", "Received new traffic and click metrics telemetry.", "success");
  };

  const addTask = async (task: Omit<ActionableTask, "id" | "status">) => {
    if (!user) throw new Error("Authentication required");
    const taskId = "t-" + Date.now();

    try {
      await setDoc(doc(db, "users", user.uid, "tasks", taskId), {
        ...task,
        status: "Pending",
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/tasks/${taskId}`);
    }
    addStatusLog("ADVISORY_CORE", `Growth hack recommendation added for ${task.channel}`, "info");
  };

  const toggleTaskStatus = async (id: string) => {
    if (!user) throw new Error("Authentication required");
    const task = tasks.find((t) => t.id === id);
    if (!task) return;

    try {
      await updateDoc(doc(db, "users", user.uid, "tasks", id), {
        status: task.status === "Completed" ? "Pending" : "Completed",
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/tasks/${id}`);
    }
    addStatusLog("ADVISORY_CORE", `Flipped status tag of task ${id}`, "info");
  };

  const addChatMessage = async (msg: ChatMessage) => {
    if (!user) throw new Error("Authentication required");
    const chatId = msg.id || "m-msg-" + Date.now();

    try {
      await setDoc(doc(db, "users", user.uid, "chats", chatId), {
        sender: msg.sender,
        text: msg.text,
        timestamp: msg.timestamp,
        attachment: msg.attachment || "",
        threadId: msg.threadId || "default",
        threadTitle: msg.threadTitle || "Initial Consultation",
        pendingAction: msg.pendingAction || null,
        createdAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `users/${user.uid}/chats/${chatId}`);
    }
  };

  const updateChatMessageStatus = async (msgId: string, status: "approved" | "denied") => {
    if (!user) throw new Error("Authentication required");
    try {
      await updateDoc(doc(db, "users", user.uid, "chats", msgId), {
        "pendingAction.status": status,
        updatedAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}/chats/${msgId}`);
    }
  };

  const deleteThread = async (threadId: string) => {
    if (!user) throw new Error("Authentication required");
    try {
      const listSnap = await getDocs(collection(db, "users", user.uid, "chats"));
      const batch = writeBatch(db);
      let count = 0;
      listSnap.forEach((doc) => {
        const data = doc.data();
        if (data.threadId === threadId || (threadId === "default" && !data.threadId)) {
          batch.delete(doc.ref);
          count++;
        }
      });
      if (count > 0) {
        await batch.commit();
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/chats?threadId=${threadId}`);
    }
    addStatusLog("CHAT_SHELL", `Purged chat thread [${threadId}] from memory buffer.`, "warning");
  };

  const clearChatHistory = async () => {
    if (!user) throw new Error("Authentication required");
    try {
      const listSnap = await getDocs(collection(db, "users", user.uid, "chats"));
      const batch = writeBatch(db);
      listSnap.forEach((doc) => batch.delete(doc.ref));
      await batch.commit();

      const defaultChatId = "m-msg-default";
      await setDoc(doc(db, "users", user.uid, "chats", defaultChatId), {
        sender: defaultChatHistory[0].sender,
        text: defaultChatHistory[0].text,
        timestamp: defaultChatHistory[0].timestamp,
        createdAt: serverTimestamp()
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/chats`);
    }
    addStatusLog("CHAT_SHELL", "Cleared conversational buffer cache memory.", "warning");
  };

  // ============================================================
  // LEADS HUB - CRUD + bulk + activity
  // ============================================================

  const sanitizeId = (raw: string) => raw.replace(/[^a-zA-Z0-9_\-]/g, "").substring(0, 96);

  const buildLeadDoc = (uid: string, lead: Partial<Lead> & { name: string; email: string }) => {
    const doc: any = {
      ownerId: uid,
      workspaceId: uid,
      name: lead.name,
      email: lead.email || "",
      stage: lead.stage || "New",
      priority: lead.priority || "MEDIUM",
      tags: lead.tags || [],
      linkedCampaignIds: lead.linkedCampaignIds || [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    if (lead.company !== undefined) doc.company = lead.company;
    if (lead.title !== undefined) doc.title = lead.title;
    if (lead.phone !== undefined) doc.phone = lead.phone;
    if (lead.source !== undefined) doc.source = lead.source;
    if (lead.linkedinUrl !== undefined) doc.linkedinUrl = lead.linkedinUrl;
    if (lead.websiteUrl !== undefined) doc.websiteUrl = lead.websiteUrl;
    if (lead.notes !== undefined) doc.notes = lead.notes;
    if (lead.estValue !== undefined) doc.estValue = lead.estValue;
    if (lead.lastContactedAt !== undefined) doc.lastContactedAt = lead.lastContactedAt;
    return doc;
  };

  const writeLeadActivity = async (
    uid: string,
    leadId: string,
    type: LeadActivityType,
    body: string,
    actor: string
  ) => {
    const activityId = "act-" + Date.now() + "-" + Math.random().toString(36).substring(2, 8);
    try {
      await setDoc(doc(db, "leads", leadId, "activities", activityId), {
        ownerId: uid,
        type,
        body: body.substring(0, 5000),
        actorId: actor.substring(0, 128),
        createdAt: serverTimestamp()
      });
    } catch (err) {
      console.warn("Failed to log lead activity:", err);
    }
  };

  const addLead = async (
    lead: Partial<Lead> & { name: string; email: string },
    actor: string = "user"
  ): Promise<string> => {
    if (!user) throw new Error("Authentication required");
    const leadId = "ld-" + Date.now() + "-" + Math.random().toString(36).substring(2, 8);
    const actorId = actor === "user" ? user.uid : actor;

    try {
      await setDoc(doc(db, "leads", leadId), buildLeadDoc(user.uid, lead));
      await writeLeadActivity(user.uid, leadId, "create", `Lead created: ${lead.name}`, actorId);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `leads/${leadId}`);
    }
    addStatusLog("LEADS_HUB", `New lead added: ${lead.name}`, "success");
    return leadId;
  };

  const updateLead = async (id: string, patch: Partial<Lead>, actor: string = "user") => {
    if (!user) throw new Error("Authentication required");
    const actorId = actor === "user" ? user.uid : actor;
    const allowed: (keyof Lead)[] = [
      "name", "email", "company", "title", "phone", "source",
      "linkedinUrl", "websiteUrl", "stage", "priority", "tags",
      "notes", "linkedCampaignIds", "estValue", "lastContactedAt"
    ];
    const cleanPatch: any = {};
    for (const k of allowed) {
      if (patch[k] !== undefined) cleanPatch[k] = patch[k];
    }

    const prevLead = leads.find((l) => l.id === id);

    try {
      await updateDoc(doc(db, "leads", id), {
        ...cleanPatch,
        updatedAt: serverTimestamp()
      });

      // Auto-log meaningful activity
      if (cleanPatch.stage && prevLead && prevLead.stage !== cleanPatch.stage) {
        await writeLeadActivity(user.uid, id, "stage_change",
          `Stage: ${prevLead.stage} → ${cleanPatch.stage}`, actorId);
      } else {
        const fields = Object.keys(cleanPatch).join(", ");
        await writeLeadActivity(user.uid, id,
          actor === "ai_copilot" ? "ai_edit" : "note",
          `Updated: ${fields}`, actorId);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `leads/${id}`);
    }
    addStatusLog("LEADS_HUB", `Lead ${id} updated (${Object.keys(cleanPatch).join(", ")})`, "success");
  };

  const deleteLead = async (id: string) => {
    if (!user) throw new Error("Authentication required");
    try {
      // Cascade-delete activities
      const acts = await getDocs(collection(db, "leads", id, "activities"));
      const batch = writeBatch(db);
      acts.forEach((a) => batch.delete(a.ref));
      batch.delete(doc(db, "leads", id));
      await batch.commit();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `leads/${id}`);
    }
    addStatusLog("LEADS_HUB", `Deleted lead ${id}`, "warning");
  };

  const findLeadByEmail = (email: string): Lead | undefined => {
    const target = email.trim().toLowerCase();
    return leads.find((l) => (l.email || "").trim().toLowerCase() === target);
  };

  const bulkAddLeads = async (
    rows: Array<Partial<Lead> & { name: string; email: string }>,
    actor: string = "user"
  ): Promise<{ added: number; skipped: number }> => {
    if (!user) throw new Error("Authentication required");
    let added = 0;
    let skipped = 0;
    const existingEmails = new Set(leads.map((l) => (l.email || "").trim().toLowerCase()).filter(Boolean));
    const actorId = actor === "user" ? user.uid : actor;

    // Chunk batches at ~225 ops (lead + activity = 2 ops per row, cap of 500)
    const CHUNK = 225;
    for (let i = 0; i < rows.length; i += CHUNK) {
      const slice = rows.slice(i, i + CHUNK);
      const batch = writeBatch(db);
      for (const row of slice) {
        const emailKey = (row.email || "").trim().toLowerCase();
        if (emailKey && existingEmails.has(emailKey)) {
          skipped++;
          continue;
        }
        if (emailKey) existingEmails.add(emailKey);
        const leadId = "ld-" + Date.now() + "-" + Math.random().toString(36).substring(2, 8);
        batch.set(doc(db, "leads", leadId), buildLeadDoc(user.uid, { ...row, source: row.source || "Import" }));
        const actId = "act-" + Date.now() + "-" + Math.random().toString(36).substring(2, 8);
        batch.set(doc(db, "leads", leadId, "activities", actId), {
          ownerId: user.uid,
          type: "import",
          body: `Imported via CSV: ${row.name}`,
          actorId,
          createdAt: serverTimestamp()
        });
        added++;
      }
      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `leads (bulk import chunk ${i})`);
      }
    }
    addStatusLog("LEADS_HUB", `Bulk import: +${added} added, ${skipped} skipped (duplicates)`, "success");
    return { added, skipped };
  };

  const bulkUpdateLeadStage = async (ids: string[], stage: LeadStage, actor: string = "user") => {
    if (!user) throw new Error("Authentication required");
    const actorId = actor === "user" ? user.uid : actor;
    const CHUNK = 200;
    for (let i = 0; i < ids.length; i += CHUNK) {
      const slice = ids.slice(i, i + CHUNK);
      const batch = writeBatch(db);
      for (const id of slice) {
        const prev = leads.find((l) => l.id === id);
        batch.update(doc(db, "leads", id), { stage, updatedAt: serverTimestamp() });
        const actId = "act-" + Date.now() + "-" + Math.random().toString(36).substring(2, 8);
        batch.set(doc(db, "leads", id, "activities", actId), {
          ownerId: user.uid,
          type: "stage_change",
          body: `Stage: ${prev?.stage || "?"} → ${stage}`,
          actorId,
          createdAt: serverTimestamp()
        });
      }
      try {
        await batch.commit();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `leads (bulk stage)`);
      }
    }
    addStatusLog("LEADS_HUB", `Bulk stage → ${stage} on ${ids.length} leads`, "success");
  };

  const bulkDeleteLeads = async (ids: string[]) => {
    if (!user) throw new Error("Authentication required");
    for (const id of ids) {
      try {
        const acts = await getDocs(collection(db, "leads", id, "activities"));
        const batch = writeBatch(db);
        acts.forEach((a) => batch.delete(a.ref));
        batch.delete(doc(db, "leads", id));
        await batch.commit();
      } catch (err) {
        console.warn(`Failed to delete lead ${id}:`, err);
      }
    }
    addStatusLog("LEADS_HUB", `Bulk deleted ${ids.length} leads`, "warning");
  };

  const addLeadActivity = async (
    leadId: string,
    type: LeadActivityType,
    body: string,
    actor: string = "user"
  ) => {
    if (!user) throw new Error("Authentication required");
    const actorId = actor === "user" ? user.uid : actor;
    await writeLeadActivity(user.uid, leadId, type, body, actorId);
    try {
      await updateDoc(doc(db, "leads", leadId), { updatedAt: serverTimestamp() });
    } catch (err) {
      console.warn("Failed to bump lead updatedAt:", err);
    }
    addStatusLog("LEADS_HUB", `Activity logged on ${leadId}: ${type}`, "info");
  };

  const subscribeLeadActivities = (leadId: string, cb: (acts: LeadActivity[]) => void): (() => void) => {
    if (!user) {
      cb([]);
      return () => {};
    }
    const q = query(
      collection(db, "leads", leadId, "activities"),
      orderBy("createdAt", "desc"),
      limit(50)
    );
    return onSnapshot(q, (snap) => {
      const acts: LeadActivity[] = [];
      snap.forEach((d) => {
        const data = d.data();
        acts.push({
          id: d.id,
          ownerId: data.ownerId,
          type: data.type,
          body: data.body,
          actorId: data.actorId,
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : data.createdAt
        });
      });
      cb(acts);
    }, (err) => {
      console.warn("Lead activities subscription error:", err);
      cb([]);
    });
  };

  const loadMoreLeads = async () => {
    if (!user || !leadsCursor || !leadsHasMore) return;
    setLeadsLoading(true);
    try {
      const more = await getDocs(query(
        collection(db, "leads"),
        where("ownerId", "==", user.uid),
        orderBy("updatedAt", "desc"),
        startAfter(leadsCursor),
        limit(LEADS_PAGE_SIZE)
      ));
      const additions: Lead[] = [];
      more.forEach((d) => {
        const data = d.data();
        additions.push({
          id: d.id,
          ownerId: data.ownerId,
          workspaceId: data.workspaceId,
          name: data.name,
          email: data.email,
          company: data.company,
          title: data.title,
          phone: data.phone,
          source: data.source,
          linkedinUrl: data.linkedinUrl,
          websiteUrl: data.websiteUrl,
          stage: data.stage,
          priority: data.priority,
          tags: data.tags || [],
          notes: data.notes,
          linkedCampaignIds: data.linkedCampaignIds || [],
          estValue: data.estValue,
          lastContactedAt: data.lastContactedAt,
          createdAt: data.createdAt instanceof Timestamp ? data.createdAt.toDate().toISOString() : data.createdAt,
          updatedAt: data.updatedAt instanceof Timestamp ? data.updatedAt.toDate().toISOString() : data.updatedAt
        });
      });
      setLeadsState((prev) => [...prev, ...additions]);
      const last = more.docs[more.docs.length - 1] || null;
      if (last) setLeadsCursor(last);
      setLeadsHasMore(more.docs.length >= LEADS_PAGE_SIZE);
    } catch (err) {
      console.warn("loadMoreLeads error:", err);
    } finally {
      setLeadsLoading(false);
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isEmailVerified: !!user?.emailVerified,
        isLoadingAuth,
        userProfile,
        userSettings,
        campaigns,
        files,
        metricData,
        tasks,
        chatHistory,
        statusLogs,
        signInWithGoogle,
        signUpWithEmail,
        signInWithEmail,
        resendVerificationEmail,
        refreshUser,
        signOut,
        updateUserProfile,
        updateUserSettings,
        addCampaign,
        deleteCampaign,
        addFile,
        deleteFile,
        updateSundayMetrics,
        addTask,
        toggleTaskStatus,
        addChatMessage,
        clearChatHistory,
        deleteThread,
        updateChatMessageStatus,
        addStatusLog,
        leads,
        leadsHasMore,
        leadsLoading,
        addLead,
        updateLead,
        deleteLead,
        bulkAddLeads,
        bulkUpdateLeadStage,
        bulkDeleteLeads,
        addLeadActivity,
        subscribeLeadActivities,
        loadMoreLeads,
        findLeadByEmail
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used inside an AppProvider");
  }
  return context;
}
