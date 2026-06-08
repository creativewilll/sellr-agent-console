import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Send, 
  Paperclip, 
  TerminalSquare, 
  FileText, 
  Video, 
  FileImage, 
  Trash2, 
  Bot, 
  User, 
  UploadCloud, 
  FileCode,
  Sparkles,
  Terminal,
  Eraser,
  RefreshCcw,
  Sliders,
  Plus,
  MessageSquare,
  Search,
  Check,
  X,
  HardDrive,
  Globe,
  Github,
  Award,
  HelpCircle,
  CheckSquare,
  AlertCircle
} from "lucide-react";
import { useApp } from "../../contexts/AppContext";
import { ChatMessage } from "../../types";
import { auth } from "../../lib/firebase";

export function HomeChat() {
  const { 
    userProfile, 
    userSettings, 
    campaigns, 
    files, 
    metricData, 
    tasks, 
    chatHistory, 
    statusLogs,
    leads,
    updateUserProfile, 
    updateUserSettings, 
    addCampaign, 
    deleteCampaign, 
    addFile, 
    deleteFile, 
    updateSundayMetrics, 
    addTask,
    addChatMessage,
    clearChatHistory,
    deleteThread,
    updateChatMessageStatus,
    addStatusLog,
    addLead,
    updateLead,
    deleteLead,
    bulkUpdateLeadStage,
    addLeadActivity,
    findLeadByEmail
  } = useApp();

  // Active channel/thread state variables
  const [activeThreadId, setActiveThreadId] = useState<string>("default");
  const [activeThreadTitle, setActiveThreadTitle] = useState<string>("Initial Consultation");
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  // Left sidebar tabs structure: "threads" | "analysis"
  const [sidebarTab, setSidebarTab] = useState<"threads" | "analysis">("threads");
  
  // File cabinet right panel toggle
  const [showFilesCabinet, setShowFilesCabinet] = useState(false);
  const [fileSearch, setFileSearch] = useState("");
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [fileProgress, setFileProgress] = useState(0);

  // Analysis Hub States
  const [webUrl, setWebUrl] = useState("");
  const [isAnalyzingWeb, setIsAnalyzingWeb] = useState(false);
  const [webResult, setWebResult] = useState<{ services: string; pricing: string; brandIdentity: string } | null>(null);

  const [repoUrlInput, setRepoUrlInput] = useState("");
  const [isAnalyzingRepo, setIsAnalyzingRepo] = useState(false);
  const [repoResult, setRepoResult] = useState<{ questions: Array<{ question: string; explanation: string; verified?: boolean | null }> } | null>(null);

  const [rawOffer, setRawOffer] = useState("");
  const [offerNiche, setOfferNiche] = useState("");
  const [isOptimizingOffer, setIsOptimizingOffer] = useState(false);
  const [offerResult, setOfferResult] = useState<{ valueProposition: string; objections: string[]; distributionChannels: string[]; copywriterAngle: string } | null>(null);

  // Drag and Drop Area State
  const [dragActive, setDragActive] = useState(false);
  
  // Terminal Logs
  const [terminalAlerts, setTerminalAlerts] = useState<string[]>([]);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const triggerTerminalAlert = (msg: string) => {
    setTerminalAlerts((prev) => [...prev, `[COGNITIVE CORE]: ${msg}`]);
    addStatusLog("COGNITIVE_CORE", msg, "success");
  };

  // Switch threads
  const switchThread = (id: string, title: string) => {
    setActiveThreadId(id);
    setActiveThreadTitle(title);
    triggerTerminalAlert(`MOUNTED CHANNEL PIPELINE: "${title}"`);
  };

  // Create a brand new ChatGPT-like thread
  const startNewThread = () => {
    const newId = "t-" + Date.now();
    const tempTitle = `Conversation #${getUniqueThreads().length + 1}`;
    
    // Set states
    setActiveThreadId(newId);
    setActiveThreadTitle(tempTitle);
    
    setSidebarTab("threads");
    triggerTerminalAlert(`SPAWNED COPROCESSOR CHANNEL: ${tempTitle}`);
  };

  // Extract previous unique thread groupings from master chat history
  const getUniqueThreads = () => {
    const threadsMap = new Map<string, { id: string; title: string; latestTime: string }>();
    
    // Establish base consultation thread
    threadsMap.set("default", {
      id: "default",
      title: "Initial Consultation",
      latestTime: "10:30 AM"
    });

    chatHistory.forEach((msg) => {
      const tId = msg.threadId || "default";
      const tTitle = msg.threadTitle || "Initial Consultation";
      threadsMap.set(tId, {
        id: tId,
        title: tTitle,
        latestTime: msg.timestamp || "Active"
      });
    });

    // Make sure current active thread is present in the list even if it has no messages yet
    if (!threadsMap.has(activeThreadId)) {
      threadsMap.set(activeThreadId, {
        id: activeThreadId,
        title: activeThreadTitle,
        latestTime: "Now"
      });
    }

    return Array.from(threadsMap.values());
  };

  // Filters messages based on the current active thread channel
  const filteredMessages = () => {
    return chatHistory.filter((msg) => (msg.threadId || "default") === activeThreadId);
  };

  // Immediate sexy automatic file ingestion
  const handleImmediateUpload = async (file: File) => {
    try {
      setIsUploadingFile(true);
      setFileProgress(15);
      
      const sizeStr = file.size > 1024 * 1024 
        ? (file.size / (1024 * 1024)).toFixed(1) + " MB" 
        : (file.size / 1024).toFixed(1) + " KB";
      
      let fileType: "file" | "video" | "image" | "code" = "file";
      if (file.type.startsWith("image/")) fileType = "image";
      else if (file.type.startsWith("video/")) fileType = "video";
      else if (
        file.name.endsWith(".ts") || 
        file.name.endsWith(".js") || 
        file.name.endsWith(".tsx") || 
        file.name.endsWith(".json") ||
        file.name.endsWith(".html") ||
        file.name.endsWith(".md") ||
        file.name.endsWith(".xml")
      ) fileType = "code";

      setFileProgress(45);
      
      let fileContent = `// Binary asset or uploaded resource: ${file.name}\n// Size: ${sizeStr}`;
      if (file.type.startsWith("text/") || file.name.endsWith(".json") || fileType === "code") {
        try {
          fileContent = await new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target?.result as string || "");
            reader.readAsText(file);
          });
        } catch (e) {
          console.warn("Failed to read file contents:", e);
        }
      }

      setFileProgress(80);
      await addFile({
        name: file.name,
        size: sizeStr,
        type: fileType,
        conceptContent: fileContent
      });

      setFileProgress(100);
      triggerTerminalAlert(`INGESTED SOURCE RESOURCE: ${file.name}`);
      
      // Post systemic notification to chat so model knows instantly there is a new file!
      const systemMessageId = "m-sys-" + Date.now();
      const sysMsg: ChatMessage = {
        id: systemMessageId,
        sender: "builder",
        text: `[SYSTEM RESOURCE INGEST]: I have uploaded the workspace file "${file.name}" (${sizeStr}, type: ${fileType}) into memory stack. Please parse its content and reference it in our copy generation.`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        threadId: activeThreadId,
        threadTitle: activeThreadTitle,
        attachment: file.name
      };
      await addChatMessage(sysMsg);
      
      // Trigger AI automated reply to acknowledge file
      setIsLoading(true);
      const token = await auth.currentUser?.getIdToken();
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": token ? `Bearer ${token}` : ""
        },
        body: JSON.stringify({
          message: `The user has just uploaded a file: ${file.name}. Parse its contents and provide a concise summary of what you discovered!`,
          history: [...filteredMessages(), sysMsg],
          userProfile,
          userSettings,
          campaigns,
          files,
          metricData,
          tasks,
          leads
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        const assistantMsg: ChatMessage = {
          id: "m-a-" + Date.now(),
          sender: "agent",
          text: data.text || "I have received and ingested this file.",
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          threadId: activeThreadId,
          threadTitle: activeThreadTitle
        };
        await addChatMessage(assistantMsg);
      }
    } catch (err) {
      console.error("File upload error:", err);
      triggerTerminalAlert(`UPLOAD ERROR: Ingestion handshake failed.`);
    } finally {
      setIsUploadingFile(false);
      setFileProgress(0);
      setIsLoading(false);
    }
  };

  const handleApproveAction = async (msgId: string, action: any) => {
    const { type, data } = action;
    try {
      if (type === "update_profile") {
        await updateUserProfile(data);
        triggerTerminalAlert(`VERIFICATION APPROVED: User Profile changes committed.`);
      } else if (type === "update_onboarding") {
        await updateUserProfile({ onboardingData: data });
        triggerTerminalAlert(`VERIFICATION APPROVED: Onboarding answers committed.`);
      } else if (type === "update_settings") {
        await updateUserSettings(data);
        triggerTerminalAlert(`VERIFICATION APPROVED: User Settings changes committed.`);
      } else if (type === "lead_delete") {
        const ids: string[] = data?.ids || [];
        for (const id of ids) {
          await deleteLead(id);
        }
        triggerTerminalAlert(`VERIFICATION APPROVED: Deleted ${ids.length} lead(s).`);
      } else if (type === "lead_bulk") {
        const ids: string[] = data?.ids || [];
        const newStage = data?.newStage;
        if (newStage && ids.length > 0) {
          await bulkUpdateLeadStage(ids, newStage, "ai_copilot");
          triggerTerminalAlert(`VERIFICATION APPROVED: Stage → ${newStage} on ${ids.length} leads.`);
        }
      }
      await updateChatMessageStatus(msgId, "approved");
    } catch (err) {
      console.error(err);
      triggerTerminalAlert(`Error executing verification: Failed to commit change.`);
    }
  };

  // Resolve lead-targeting filter args to concrete ids using current loaded leads
  const resolveLeadIds = (args: any): string[] => {
    if (Array.isArray(args?.ids) && args.ids.length > 0) return args.ids;
    if (args?.id) return [args.id];
    if (args?.email) {
      const found = findLeadByEmail(args.email);
      return found ? [found.id] : [];
    }
    const filter = args?.filter || {};
    const q = (filter.query || "").toString().toLowerCase().trim();
    return leads.filter((l) => {
      if (filter.stage && l.stage !== filter.stage) return false;
      if (filter.source && l.source !== filter.source) return false;
      if (filter.tag && !(l.tags || []).includes(filter.tag)) return false;
      if (q) {
        const hay = `${l.name} ${l.email} ${l.company || ""} ${l.title || ""} ${(l.tags || []).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    }).map((l) => l.id);
  };

  const resolveLeadId = (args: any): string | null => {
    if (args?.id) return args.id;
    if (args?.email) {
      const found = findLeadByEmail(args.email);
      return found ? found.id : null;
    }
    return null;
  };

  const handleDenyAction = async (msgId: string) => {
    triggerTerminalAlert(`VERIFICATION DENIED: AI parameter proposals rejected.`);
    await updateChatMessageStatus(msgId, "denied");
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const currentTime = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const userMessageId = "m-u-" + Date.now();
    const messageToSend = inputText;
    
    // Auto-name thread based on the first real message if it is currently generic
    let newTitle = activeThreadTitle;
    if (activeThreadId !== "default" && activeThreadTitle.startsWith("Conversation #")) {
      newTitle = messageToSend.length > 28 ? messageToSend.substring(0, 25) + "..." : messageToSend;
      setActiveThreadTitle(newTitle);
    }

    const userMsg: ChatMessage = {
      id: userMessageId,
      sender: "builder",
      text: messageToSend,
      timestamp: currentTime,
      threadId: activeThreadId,
      threadTitle: newTitle
    };

    addChatMessage(userMsg);
    setInputText("");
    setIsLoading(true);

    try {
      const token = await auth.currentUser?.getIdToken();
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": token ? `Bearer ${token}` : ""
        },
        body: JSON.stringify({
          message: messageToSend,
          history: filteredMessages(),
          userProfile,
          userSettings,
          campaigns,
          files,
          metricData,
          tasks,
          leads
        })
      });

      if (!response.ok) {
        throw new Error("Target core returned non-nominal handshake.");
      }

      const data = await response.json();
      const responseText = data.text || "Directives mapped. System parameters intact.";
      
      let pendingCall: any = undefined;

      // Handle function calls
      if (data.functionCalls && Array.isArray(data.functionCalls)) {
        data.functionCalls.forEach((call: any) => {
          const { name: funcName, args } = call;
          
          if (funcName === "updateUserProfile" || funcName === "updateUserSettings") {
            pendingCall = {
              id: "act-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
              type: funcName === "updateUserProfile" ? "update_profile" : "update_settings",
              data: args,
              status: "pending"
            };
            triggerTerminalAlert(`AI proposed database synchronization. Verification gate engaged.`);
          } else if (funcName === "deleteLead") {
            const ids = resolveLeadIds(args);
            if (ids.length === 0) {
              triggerTerminalAlert(`deleteLead: no matching lead found.`);
            } else {
              const targets = leads.filter((l) => ids.includes(l.id));
              pendingCall = {
                id: "act-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
                type: "lead_delete",
                data: { ids, summary: targets.map((t) => `${t.name} <${t.email || "no-email"}>`) },
                status: "pending"
              };
              triggerTerminalAlert(`AI proposed lead deletion (${ids.length}). Verification gate engaged.`);
            }
          } else if (funcName === "bulkUpdateLeadStage") {
            const ids = resolveLeadIds(args);
            if (ids.length === 0 || !args.newStage) {
              triggerTerminalAlert(`bulkUpdateLeadStage: no matching leads or missing newStage.`);
            } else {
              pendingCall = {
                id: "act-" + Date.now() + "-" + Math.random().toString(36).substring(2, 6),
                type: "lead_bulk",
                data: { ids, newStage: args.newStage, summary: `Set stage → ${args.newStage} on ${ids.length} lead(s)` },
                status: "pending"
              };
              triggerTerminalAlert(`AI proposed bulk stage update (${ids.length} → ${args.newStage}). Verification gate engaged.`);
            }
          } else {
            triggerTerminalAlert(`EXECUTING AI WORKSPACE DISPATCH - ${funcName}()`);

            switch (funcName) {
              case "addMediaCampaign":
                addCampaign({
                  platform: args.platform,
                  title: args.title,
                  subreddit: args.subreddit,
                  content: args.content,
                  status: args.status || "Scheduled",
                  scheduledTime: args.scheduledTime || "Scheduled in 4 hours"
                });
                triggerTerminalAlert(`Success: Scheduled new ${args.platform.toUpperCase()} campaign.`);
                break;
              case "deleteMediaCampaign":
                deleteCampaign(args.id);
                triggerTerminalAlert(`Success: Excised campaign item ${args.id}.`);
                break;
              case "addFileToEditor":
                addFile({
                  name: args.name,
                  size: args.size || "1.5 KB",
                  type: args.type || "code",
                  conceptContent: args.conceptContent
                });
                triggerTerminalAlert(`Success: Placed file ${args.name} in edit memory.`);
                break;
              case "addMetricRecord":
                updateSundayMetrics(args);
                triggerTerminalAlert(`Success: Synced sunday performance analytics values.`);
                break;
              case "addActionableTask":
                addTask({
                  task: args.task,
                  priority: args.priority || "HIGH",
                  channel: args.channel || "Metrics"
                });
                triggerTerminalAlert(`Success: Logged growth alert task.`);
                break;
              case "findLeads": {
                const filter = args || {};
                const q = (filter.query || "").toString().toLowerCase().trim();
                const cap = Math.min(Number(filter.limit) || 25, 100);
                const matches = leads.filter((l) => {
                  if (filter.stage && l.stage !== filter.stage) return false;
                  if (filter.source && l.source !== filter.source) return false;
                  if (filter.tag && !(l.tags || []).includes(filter.tag)) return false;
                  if (q) {
                    const hay = `${l.name} ${l.email} ${l.company || ""} ${l.title || ""} ${(l.tags || []).join(" ")}`.toLowerCase();
                    if (!hay.includes(q)) return false;
                  }
                  return true;
                }).slice(0, cap);
                triggerTerminalAlert(`findLeads: ${matches.length} match(es).`);
                break;
              }
              case "addLead":
                addLead({
                  name: args.name,
                  email: args.email || "",
                  company: args.company,
                  title: args.title,
                  phone: args.phone,
                  source: args.source || "AI Co-Pilot",
                  linkedinUrl: args.linkedinUrl,
                  websiteUrl: args.websiteUrl,
                  stage: args.stage || "New",
                  priority: args.priority || "MEDIUM",
                  tags: args.tags || [],
                  notes: args.notes,
                  estValue: args.estValue
                }, "ai_copilot");
                triggerTerminalAlert(`Success: AI created lead "${args.name}".`);
                break;
              case "updateLead": {
                const targetId = resolveLeadId(args);
                if (!targetId) {
                  triggerTerminalAlert(`updateLead: lead not found (id/email).`);
                  break;
                }
                const patch: any = {};
                ["name","email","company","title","phone","source","linkedinUrl","websiteUrl","stage","priority","tags","notes","estValue"].forEach((k) => {
                  if (args[k] !== undefined) patch[k] = args[k];
                });
                updateLead(targetId, patch, "ai_copilot");
                triggerTerminalAlert(`Success: AI updated lead ${targetId}.`);
                break;
              }
              case "addLeadNote": {
                const targetId = resolveLeadId(args);
                if (!targetId) {
                  triggerTerminalAlert(`addLeadNote: lead not found (id/email).`);
                  break;
                }
                addLeadActivity(targetId, args.type || "note", args.body || "", "ai_copilot");
                triggerTerminalAlert(`Success: Note logged on lead ${targetId}.`);
                break;
              }
              default:
                console.warn("Unknown dispatch instruction:", funcName);
            }
          }
        });
      }

      const assistantMsg: ChatMessage = {
        id: "m-a-" + Date.now(),
        sender: "agent",
        text: responseText,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        threadId: activeThreadId,
        threadTitle: newTitle,
        pendingAction: pendingCall
      };

      addChatMessage(assistantMsg);

    } catch (err: any) {
      console.error(err);
      addChatMessage({
        id: "m-e-" + Date.now(),
        sender: "agent",
        text: "🚨 [CORRESPONDENCE CRASH]: Handshake degraded. Codebase synchronization is intact, but the cognitive server returned an error. Ensure GEMINI_API_KEY is configured inside your workspace environment panel.",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        threadId: activeThreadId,
        threadTitle: newTitle
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Run Website Extraction
  const handleWebsiteAnalysis = async () => {
    if (!webUrl.trim()) return;
    setIsAnalyzingWeb(true);
    setWebResult(null);
    triggerTerminalAlert(`Initiating Website crawler context: ${webUrl}`);

    try {
      const token = await auth.currentUser?.getIdToken();
      const res = await fetch("/api/analyze/website", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : ""
        },
        body: JSON.stringify({ url: webUrl })
      });
      if (!res.ok) throw new Error("Scraping core failed.");
      const data = await res.json();
      setWebResult(data);
      triggerTerminalAlert(`Scraping complete. Brand identity extracted.`);

      // Post systemic report to active channel
      const reportMsg: ChatMessage = {
        id: "m-webanal-" + Date.now(),
        sender: "agent",
        text: `### 🌐 LIVE LANDING PAGE ANALYSIS REPORT\nURL analyzed: \`${webUrl}\`\n\n**SERVICES & FEATURE VALUES**\n${data.services}\n\n**PRICING STRUCTURE**\n${data.pricing}\n\n**BRAND IDENTITY & VOICE**\n${data.brandIdentity}`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        threadId: activeThreadId,
        threadTitle: activeThreadTitle
      };
      addChatMessage(reportMsg);

    } catch (e) {
      console.error(e);
      triggerTerminalAlert(`ERROR: Scraping failed. Host unreachable.`);
    } finally {
      setIsAnalyzingWeb(false);
    }
  };

  // Run Repo Diagnostic Analysis
  const handleRepoAnalysis = async () => {
    if (!repoUrlInput.trim()) return;
    setIsAnalyzingRepo(true);
    setRepoResult(null);
    triggerTerminalAlert(`Syncing github structural payload: ${repoUrlInput}`);

    try {
      const token = await auth.currentUser?.getIdToken();
      const res = await fetch("/api/analyze/repo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : ""
        },
        body: JSON.stringify({ repoUrl: repoUrlInput })
      });
      if (!res.ok) throw new Error("Repo mapping failed.");
      const data = await res.json();
      
      const questionsWithVerify = data.questions.map((q: any) => ({
        ...q,
        verified: null // null/true/false for interactive checkbox!
      }));
      
      setRepoResult({ questions: questionsWithVerify });
      triggerTerminalAlert(`Analyzed readme. Created outbound pitch assumptions questions.`);

      // Post systemic report to active channel
      const reportMsg: ChatMessage = {
        id: "m-repoanal-" + Date.now(),
        sender: "agent",
        text: `### 📂 REPOSITORY DISCOVERY DIGEST\nAnalyzed: \`${repoUrlInput}\`\n\nI have parsed the codebase README text and drafted **${questionsWithVerify.length} core pitch assumptions** inside your Left Sidebar Diagnostics Suite. Answer these to sharpen our copywriting focus!`,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        threadId: activeThreadId,
        threadTitle: activeThreadTitle
      };
      addChatMessage(reportMsg);

    } catch (e) {
      console.error(e);
      triggerTerminalAlert(`ERROR: Git index resolution aborted.`);
    } finally {
      setIsAnalyzingRepo(false);
    }
  };

  // Run Value Offer Optimization
  const handleOfferAnalysis = async () => {
    if (!rawOffer.trim()) return;
    setIsOptimizingOffer(true);
    setOfferResult(null);
    triggerTerminalAlert(`Refining value prop targeting: ${offerNiche || 'micro-SaaS creators'}`);

    try {
      const token = await auth.currentUser?.getIdToken();
      const res = await fetch("/api/analyze/offer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : ""
        },
        body: JSON.stringify({ offerDescription: rawOffer, targetMarket: offerNiche })
      });
      if (!res.ok) throw new Error("Offer generation failed.");
      const data = await res.json();
      setOfferResult(data);
      triggerTerminalAlert(`Compelling angle engineered.`);

      // Post systemic report to active channel
      const reportMsg: ChatMessage = {
        id: "m-offeranal-" + Date.now(),
        sender: "agent",
        text: `### 🎯 THE COGNITIVE OFFER TRANSFORMATION\n\n**REFINED VALUE PROPOSITION**\n> ${data.valueProposition}\n\n**KEY BUYER HESITATIONS & OBJECTIONS**\n${data.objections.map((o: string) => `- _${o}_`).join("\n")}\n\n**OUTBOUND CHANNELS MAP**\n${data.distributionChannels.map((c: string) => `&bull; ${c}`).join("\n")}\n\n**HIGH-CONVERTING HOOK ANGLE**\n\`\`\`text\n${data.copywriterAngle}\n\`\`\``,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        threadId: activeThreadId,
        threadTitle: activeThreadTitle
      };
      addChatMessage(reportMsg);

    } catch (e) {
      console.error(e);
      triggerTerminalAlert(`ERROR: Offer evaluation engine failure.`);
    } finally {
      setIsOptimizingOffer(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleImmediateUpload(e.dataTransfer.files[0]);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleImmediateUpload(e.target.files[0]);
    }
  };

  const toggleConfirmDeny = (index: number, status: boolean) => {
    if (!repoResult) return;
    const updated = [...repoResult.questions];
    updated[index].verified = status;
    setRepoResult({ questions: updated });
    triggerTerminalAlert(`Assumption #${index + 1} marked ${status ? 'CONFIRMED' : 'REJECTED'}`);
  };

  const getRepoMatchScore = () => {
    if (!repoResult) return 0;
    const answers = repoResult.questions.filter(q => q.verified !== null);
    if (answers.length === 0) return 0;
    const confirmed = answers.filter(q => q.verified === true);
    return Math.round((confirmed.length / answers.length) * 100);
  };

  useEffect(() => {
    const container = messagesContainerRef.current;
    if (container) {
      container.scrollTo({
        top: container.scrollHeight,
        behavior: "smooth"
      });
    }
  }, [chatHistory, isLoading]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 h-full items-stretch relative overflow-hidden min-h-0">

      {/* LEFT SIDEBAR PANEL: CONVERSATIONS OR ANALYSIS SUITE */}
      <div className="lg:col-span-1 flex flex-col gap-6 min-h-0 overflow-hidden">
        <div className="bg-canvas border-2 border-ink p-4 shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] h-full flex flex-col min-h-0 overflow-hidden">
          
          {/* Dual Toggle Pills */}
          <div className="grid grid-cols-2 gap-2 p-1.5 bg-surface border-2 border-ink mb-4 shadow-[2px_2px_0px_0px_rgba(7,7,7,1)]">
            <button
              onClick={() => setSidebarTab("threads")}
              className={`py-1.5 font-display text-[11px] font-bold uppercase transition-all tracking-tight cursor-pointer ${
                sidebarTab === "threads"
                  ? "bg-hyper-lime text-ink border-2 border-ink shadow-[2px_2px_0px_0px_rgba(7,7,7,1)]"
                  : "bg-transparent text-ink-muted border-none hover:text-ink"
              }`}
            >
              Conversations
            </button>
            <button
              onClick={() => setSidebarTab("analysis")}
              className={`py-1.5 font-display text-[11px] font-bold uppercase transition-all tracking-tight cursor-pointer ${
                sidebarTab === "analysis"
                  ? "bg-hyper-lime text-ink border-2 border-ink shadow-[2px_2px_0px_0px_rgba(7,7,7,1)]"
                  : "bg-transparent text-ink-muted border-none hover:text-ink"
              }`}
            >
              Analysis Hub
            </button>
          </div>

          {/* TAB 1: CONVERSATIONS (CHATGPT STYLE) */}
          {sidebarTab === "threads" && (
            <div className="flex-1 flex flex-col justify-between">
              <div>
                {/* Seed Conversation Button */}
                <button
                  type="button"
                  onClick={startNewThread}
                  className="w-full mb-4 py-2.5 bg-canvas border-2 border-ink text-ink hover:bg-hyper-lime hover:translate-x-[1px] hover:translate-y-[1px] font-display font-black text-xs uppercase shadow-[3px_3px_0px_0px_rgba(7,7,7,1)] hover:shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] active:shadow-none transition-all cursor-pointer flex items-center justify-center gap-2"
                >
                  <Plus size={14} strokeWidth={3} />
                  <span>New Conversation</span>
                </button>

                <h4 className="font-mono text-[9px] uppercase font-bold text-ink-muted text-left mb-2">Previous Chats ({getUniqueThreads().length}):</h4>
                
                {/* Threads list container */}
                <div className="space-y-2.5 overflow-y-auto max-h-[310px] pr-1.5 scrollbar-none text-left">
                  {getUniqueThreads().map((t) => {
                    const isActive = t.id === activeThreadId;
                    return (
                      <div
                        key={t.id}
                        onClick={() => switchThread(t.id, t.title)}
                        className={`group flex items-center justify-between border-2 border-ink p-2.5 cursor-pointer hover:translate-x-[1px] hover:translate-y-[1px] transition-all ${
                          isActive 
                            ? "bg-hyper-pink/15 text-ink shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] border-hyper-pink" 
                            : "bg-surface text-ink-muted hover:text-ink hover:bg-canvas"
                        }`}
                      >
                        <div className="flex items-center gap-2 overflow-hidden mr-2">
                          <MessageSquare size={13} className={isActive ? "text-hyper-pink" : "text-ink-muted"} />
                          <div>
                            <p className="font-sans text-[11px] font-bold truncate tracking-tight">{t.title}</p>
                            <span className="font-mono text-[8px] opacity-75 block">{t.latestTime}</span>
                          </div>
                        </div>

                        {/* Delete individual thread */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteThread(t.id);
                            if (activeThreadId === t.id) {
                              setActiveThreadId("default");
                              setActiveThreadTitle("Initial Consultation");
                            }
                          }}
                          className="opacity-0 group-hover:opacity-100 p-1 hover:bg-hyper-pink/20 hover:text-hyper-pink text-ink-muted transition-all rounded"
                          title="Purge convo"
                        >
                          <Trash2 size={11} />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* COGNITIVE ACTIVITY LOG FOOTER */}
              <div className="mt-4">
                <div className="bg-ink text-hyper-lime p-2.5 font-mono text-[9px] border-2 border-ink max-h-[110px] overflow-y-auto text-left space-y-1 scrollbar-none">
                  <span className="text-canvas border-b border-canvas/20 pb-0.5 uppercase tracking-widest block font-bold mb-1">[ COGNITIVE NETWORK ]</span>
                  {terminalAlerts.length === 0 ? (
                    <p className="text-hyper-lime/60 italic">&gt;_ Safe stack state locked and synchronized.</p>
                  ) : (
                    terminalAlerts.slice(-3).map((al, idx) => (
                      <p key={idx} className="leading-tight truncate">&gt; {al}</p>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: ANALYSIS HUB */}
          {sidebarTab === "analysis" && (
            <div className="flex-1 flex flex-col gap-5 overflow-y-auto max-h-[500px] pr-1.5 scrollbar-none text-left">
              
              {/* 1. Website Analyzer Form */}
              <div className="border-2 border-ink bg-surface p-3 shadow-[2px_2px_0px_0px_rgba(7,7,7,1)]">
                <h5 className="font-display font-extrabold text-xs uppercase mb-1.5 flex items-center gap-1.5">
                  <Globe size={13} className="text-hyper-pink animate-pulse" />
                  Website Ingestion
                </h5>
                <p className="font-sans text-[10px] text-ink-muted mb-2 leading-relaxed">
                  Extract feature services, pricing tiers, and brand identity programmatically.
                </p>
                <div className="space-y-2">
                  <input
                    type="url"
                    placeholder="https://sellr.ai"
                    value={webUrl}
                    onChange={(e) => setWebUrl(e.target.value)}
                    className="w-full p-2 bg-canvas border border-ink font-mono text-[10px] focus:outline-none"
                  />
                  <button
                    onClick={handleWebsiteAnalysis}
                    disabled={isAnalyzingWeb || !webUrl}
                    className="w-full py-1.5 bg-ink text-canvas hover:bg-hyper-pink font-mono text-[10px] font-bold uppercase transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isAnalyzingWeb ? <RefreshCcw size={10} className="animate-spin text-canvas" /> : <Sparkles size={10} />}
                    <span>{isAnalyzingWeb ? "Fetching Site..." : "Analyze Landing Page"}</span>
                  </button>
                </div>
              </div>

              {/* 2. GitHub Repo Diagnostic Questions Checklist */}
              <div className="border-2 border-ink bg-surface p-3 shadow-[2px_2px_0px_0px_rgba(7,7,7,1)]">
                <h5 className="font-display font-extrabold text-xs uppercase mb-1.5 flex items-center gap-1.5">
                  <Github size={13} className="text-hyper-blue" />
                  GitHub Diagnostics
                </h5>
                <p className="font-sans text-[10px] text-ink-muted mb-2 leading-relaxed">
                  Map README branches &amp; generate custom confirm/deny questions.
                </p>
                <div className="space-y-2 mb-3">
                  <input
                    type="text"
                    placeholder="creativelywill/sellr-crm"
                    value={repoUrlInput}
                    onChange={(e) => setRepoUrlInput(e.target.value)}
                    className="w-full p-2 bg-canvas border border-ink font-mono text-[10px] focus:outline-none"
                  />
                  <button
                    onClick={handleRepoAnalysis}
                    disabled={isAnalyzingRepo || !repoUrlInput}
                    className="w-full py-1.5 bg-ink text-canvas hover:bg-hyper-blue font-mono text-[10px] font-bold uppercase transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isAnalyzingRepo ? <RefreshCcw size={10} className="animate-spin text-canvas" /> : <Terminal size={10} />}
                    <span>{isAnalyzingRepo ? "Parsing Repo..." : "Map Code Pitch"}</span>
                  </button>
                </div>

                {/* If Repo Questions available, render real confirm/deny interactive form! */}
                {repoResult && (
                  <div className="mt-3.5 border-t border-ink/20 pt-3 space-y-3">
                    <div className="flex justify-between items-center bg-canvas p-1.5 border border-ink font-mono text-[9px]">
                      <span className="font-bold flex items-center gap-1"><Award size={10} /> Pitch Accuracy:</span>
                      <span className="text-hyper-pink font-extrabold">{getRepoMatchScore()}%</span>
                    </div>

                    <div className="space-y-2 max-h-48 overflow-y-auto scrollbar-none pr-1">
                      {repoResult.questions.map((q, idx) => (
                        <div key={idx} className="bg-canvas p-2 border border-ink text-left space-y-1">
                          <p className="font-sans text-[10px] font-bold text-ink leading-tight">{q.question}</p>
                          <p className="font-sans text-[8px] text-ink-muted leading-tight">{q.explanation}</p>
                          <div className="grid grid-cols-2 gap-1.5 pt-1">
                            <button
                              onClick={() => toggleConfirmDeny(idx, false)}
                              className={`py-0.5 font-mono text-[8.5px] font-bold uppercase border cursor-pointer transition-colors ${
                                q.verified === false 
                                  ? "bg-ink text-canvas border-ink" 
                                  : "bg-surface hover:bg-ink hover:text-canvas border-ink/40"
                              }`}
                            >
                              Deny
                            </button>
                            <button
                              onClick={() => toggleConfirmDeny(idx, true)}
                              className={`py-0.5 font-mono text-[8.5px] font-bold uppercase border cursor-pointer transition-colors ${
                                q.verified === true 
                                  ? "bg-hyper-lime text-ink border-ink" 
                                  : "bg-surface hover:bg-hyper-lime border-ink/40"
                              }`}
                            >
                              Confirm
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Offer Optimizer Form */}
              <div className="border-2 border-ink bg-surface p-3 shadow-[2px_2px_0px_0px_rgba(7,7,7,1)]">
                <h5 className="font-display font-extrabold text-xs uppercase mb-1.5 flex items-center gap-1.5">
                  <Sliders size={13} className="text-hyper-lime" />
                  Offer Optimizer
                </h5>
                <p className="font-sans text-[10px] text-ink-muted mb-2 leading-relaxed">
                  Submit a rough pitch value-prop description to optimize outreach.
                </p>
                <div className="space-y-2">
                  <textarea
                    placeholder="We build cold outbound bots with automatic calendar slots."
                    rows={2}
                    value={rawOffer}
                    onChange={(e) => setRawOffer(e.target.value)}
                    className="w-full p-2 bg-canvas border border-ink font-sans text-[10px] focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Target niche (e.g. Sales directors)"
                    value={offerNiche}
                    onChange={(e) => setOfferNiche(e.target.value)}
                    className="w-full p-2 bg-canvas border border-ink font-mono text-[10px] focus:outline-none"
                  />
                  <button
                    onClick={handleOfferAnalysis}
                    disabled={isOptimizingOffer || !rawOffer}
                    className="w-full py-1.5 bg-hyper-lime text-ink hover:bg-ink hover:text-canvas border-2 border-ink font-mono text-[10px] font-bold uppercase transition-all shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] active:shadow-none cursor-pointer disabled:opacity-50"
                  >
                    {isOptimizingOffer ? "Re-Evaluating Offer..." : "Optimize Outreach Hook"}
                  </button>
                </div>
              </div>

            </div>
          )}

        </div>
      </div>

      {/* MAIN TERMINAL CHAT INTERFACE */}
      <div className="lg:col-span-3 flex flex-col h-full justify-between items-stretch relative min-h-0">
        <div className="bg-canvas border-2 border-ink shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] flex-1 flex flex-col overflow-hidden relative min-h-0">
          
          {/* Top workspace action controls bar */}
          <div className="bg-ink text-canvas px-4 py-3 font-mono text-xs flex justify-between items-center flex-shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-hyper-lime rounded-full animate-pulse" />
              <span className="font-bold tracking-widest uppercase">SELLR* AI CO-PILOT CHAT CHANNEL</span>
            </div>
            
            {/* Action Buttons */}
            <div className="flex gap-2.5 items-center">
              
              {/* Sexy Inbound Active Ingesting Notice */}
              {isUploadingFile && (
                <div className="hidden sm:flex items-center gap-1.5 bg-hyper-pink text-canvas px-2.5 py-0.5 border border-canvas/20 font-mono text-[9px] font-black animate-pulse uppercase">
                  <RefreshCcw size={10} className="animate-spin" />
                  <span>Ingesting File {fileProgress}%</span>
                </div>
              )}

              {/* Glowing Files Button (ChatGPT-like Cabinet, like Abacus) */}
              <button 
                onClick={() => setShowFilesCabinet(!showFilesCabinet)}
                className="hover:text-hyper-lime font-mono text-[10px] flex items-center gap-1.5 bg-surface/25 hover:bg-surface/50 px-3 py-1 border border-canvas/25 cursor-pointer transition-colors"
                title="Open Abacus File Library"
              >
                <HardDrive size={11} className="text-hyper-pink" />
                <span className="font-extrabold uppercase">FILES ({files.length})</span>
              </button>

              <button 
                onClick={clearChatHistory}
                className="hover:text-hyper-pink font-mono text-[10px] flex items-center gap-1 bg-surface/20 hover:bg-surface/40 px-2 py-0.5 border border-canvas/20 cursor-pointer transition-colors text-ink-muted"
                title="Flush conversant buffer"
              >
                <Eraser size={11} />
                <span>FLUSH CHAT</span>
              </button>
            </div>
          </div>

          {/* Messages Flow Area */}
          <div 
            ref={messagesContainerRef}
            className="flex-1 overflow-y-auto p-6 space-y-6 bg-surface/30 relative"
          >
            
            {/* Visual File Drag and Drop Overlay Indicator */}
            <div 
              onDragEnter={handleDrag}
              onDragOver={handleDrag}
              onDragLeave={handleDrag}
              onDrop={handleDrop}
              className={`absolute inset-0 z-20 flex flex-col items-center justify-center bg-slate-950/70 border-4 border-dashed border-hyper-pink transition-all pointer-events-auto h-full w-full ${
                dragActive ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"
              }`}
            >
              <div className="bg-canvas border-4 border-ink p-8 shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] max-w-sm text-center">
                <UploadCloud size={48} className="mx-auto text-hyper-pink animate-bounce mb-3" />
                <h4 className="font-display font-extrabold text-lg uppercase mb-1">CATCH COGNITIVE FILE</h4>
                <p className="font-sans text-xs text-ink-muted leading-relaxed">
                  Drop files to immediately read its inner specifications and inject it into the AI model's context stream!
                </p>
              </div>
            </div>

            {filteredMessages().map((msg) => {
              const isUser = msg.sender === "builder";
              return (
                <div
                  key={msg.id}
                  className={`flex gap-3 max-w-[85%] ${
                    isUser ? "mr-auto" : "ml-auto flex-row-reverse"
                  }`}
                >
                  {/* Avatar Icon */}
                  <div className={`w-8 h-8 flex-shrink-0 border-2 border-ink flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] ${
                    isUser ? "bg-hyper-lime text-ink" : "bg-hyper-pink text-canvas"
                  }`}>
                    {isUser ? <User size={16} /> : <Bot size={16} />}
                  </div>

                  {/* Message Body inside Neo-Brutalist Frame */}
                  <div className="flex flex-col">
                    <div className="border-2 border-ink p-4 shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] text-left bg-canvas text-ink">
                      <p className="font-sans text-sm font-medium whitespace-pre-wrap break-words text-left leading-relaxed">
                        {msg.text}
                      </p>

                      {/* Attached file mock banner */}
                      {msg.attachment && (
                        <div className="mt-3 py-1.5 px-3 bg-surface border-2 border-ink flex items-center gap-2 inline-flex">
                          <Paperclip size={12} className="text-hyper-pink" />
                          <span className="font-mono text-[10px] font-bold text-ink uppercase">
                            Source Ref: {msg.attachment}
                          </span>
                        </div>
                      )}

                      {/* Validation Approve/Deny Component */}
                      {msg.pendingAction && (
                        msg.pendingAction.status === "pending" ? (
                          <div className="mt-4 border-2 border-dashed border-ink p-4 bg-surface/50 space-y-3">
                            <div className="flex justify-between items-center pb-2 border-b border-ink/20">
                              <span className="font-mono text-[9px] font-extrabold uppercase text-hyper-pink flex items-center gap-1">
                                <Sliders size={10} className="text-hyper-pink animate-pulse" />
                                [ AI DISPATCH REQUEST ]
                              </span>
                              <span className="font-mono text-[9px] font-bold uppercase px-1.5 py-0.5 border bg-hyper-pink text-canvas border-ink animate-pulse">
                                PENDING
                              </span>
                            </div>

                            <div className="text-left space-y-1.5 font-mono text-[11px] leading-relaxed">
                              <p className="font-sans text-xs text-ink-muted">
                                The AI Co-Pilot wants to write these parameters to your client onboarding &amp; configuration tables:
                              </p>
                              <div className="bg-canvas border border-ink p-2 space-y-1 text-ink overflow-x-auto select-all max-h-48">
                                {Object.entries(msg.pendingAction.data || {}).map(([key, val]: any) => {
                                  if (typeof val === "object" && val !== null) {
                                    return (
                                      <div key={key} className="pl-2 border-l border-ink/20">
                                        <span className="text-hyper-blue font-bold">{key}:</span>
                                        <pre className="text-[10px] whitespace-pre-wrap mt-0.5">{JSON.stringify(val, null, 2)}</pre>
                                      </div>
                                    );
                                  }
                                  return (
                                    <div key={key}>
                                      <span className="text-hyper-blue font-bold">{key}:</span> <span className="text-ink">{String(val)}</span>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 pt-1">
                              <button
                                type="button"
                                onClick={() => handleDenyAction(msg.id)}
                                className="py-1.5 bg-ink text-canvas hover:bg-hyper-pink border border-ink font-mono text-[10px] font-bold uppercase transition-colors cursor-pointer"
                              >
                                Deny Request
                              </button>
                              <button
                                type="button"
                                onClick={() => handleApproveAction(msg.id, msg.pendingAction)}
                                className="py-1.5 bg-hyper-lime text-ink hover:bg-ink hover:text-canvas border border-ink font-mono text-[10px] font-bold uppercase shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] active:shadow-none active:translate-x-0.5 active:translate-y-0.5 transition-colors cursor-pointer"
                              >
                                Approve &amp; Write
                              </button>
                            </div>
                          </div>
                        ) : msg.pendingAction.status === "approved" ? (
                          <div className="mt-3 bg-hyper-lime border-2 border-ink py-2 px-3 flex items-center justify-between text-ink shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] max-w-sm">
                            <span className="font-mono text-xs font-bold uppercase tracking-tight flex items-center gap-1.5">
                              <Check size={14} strokeWidth={3} className="text-ink" />
                              Action Confirmed
                            </span>
                            <span className="font-mono text-[9px] uppercase opacity-75">COMMITTED</span>
                          </div>
                        ) : (
                          <div className="mt-3 bg-surface border-2 border-ink py-2 px-3 flex items-center justify-between text-ink max-w-sm">
                            <span className="font-mono text-xs font-bold uppercase tracking-tight text-ink-muted flex items-center gap-1.5">
                              <X size={14} strokeWidth={3} className="text-ink-muted" />
                              Action Denied
                            </span>
                            <span className="font-mono text-[9px] uppercase opacity-75">DISCARDED</span>
                          </div>
                        )
                      )}
                    </div>
                    <span className={`font-mono text-[8px] text-ink-muted uppercase mt-1.5 ${
                      isUser ? "text-left" : "text-right"
                    }`}>
                      {isUser ? "BUILDER OPERATOR" : "CO-PILOT DISPATCH ENGINE"} &bull; {msg.timestamp}
                    </span>
                  </div>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex gap-3 mr-auto max-w-[80%] items-center animate-pulse">
                <div className="w-8 h-8 border-2 border-ink bg-hyper-pink text-canvas flex items-center justify-center shadow-[2px_2px_0px_0px_rgba(7,7,7,1)]">
                  <Bot size={16} />
                </div>
                <div className="border-2 border-ink bg-ink p-3 shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] text-hyper-lime text-left font-mono text-xs flex items-center gap-3">
                  <RefreshCcw size={12} className="animate-spin text-hyper-lime" />
                  <span>Cognitive Core executing pipeline... Scraping target data...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Abacus Shared File Cabinet Right Drawer panel */}
          <AnimatePresence>
            {showFilesCabinet && (
              <>
                {/* Backdrop overlay */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0.3 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setShowFilesCabinet(false)}
                  className="absolute inset-0 bg-ink z-30"
                />
                
                {/* File drawer slider */}
                <motion.div
                  initial={{ x: "100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "100%" }}
                  transition={{ type: "spring", damping: 25, stiffness: 220 }}
                  className="absolute top-0 bottom-0 right-0 w-80 bg-canvas border-l-4 border-ink p-5 z-40 shadow-[4px_4px_16px_rgba(0,0,0,0.25)] flex flex-col justify-between"
                  onDragEnter={handleDrag}
                  onDragOver={handleDrag}
                  onDragLeave={handleDrag}
                  onDrop={handleDrop}
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-center border-b-2 border-ink pb-2.5">
                      <h4 className="font-display font-extrabold uppercase text-sm flex items-center gap-1.5 text-left">
                        <HardDrive size={16} className="text-hyper-pink" />
                        File Cabinet ({files.length})
                      </h4>
                      <button 
                        onClick={() => setShowFilesCabinet(false)}
                        className="p-1 border border-ink bg-surface hover:bg-hyper-pink hover:text-canvas transition-colors cursor-pointer"
                      >
                        <X size={12} />
                      </button>
                    </div>

                    <p className="font-sans text-[10px] text-ink-muted text-left leading-snug">
                      These are the system-wide files active in your workspace cache. You can drag and drop here to instantly append more.
                    </p>

                    {/* Filter / Search files */}
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Search files..."
                        value={fileSearch}
                        onChange={(e) => setFileSearch(e.target.value)}
                        className="w-full p-2 pl-8 bg-surface border-2 border-ink font-sans text-xs focus:outline-none"
                      />
                      <Search size={14} className="absolute left-2.5 top-3 text-ink-muted" />
                    </div>

                    {/* Files list */}
                    <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 scrollbar-none text-left">
                      {files
                        .filter(f => f.name.toLowerCase().includes(fileSearch.toLowerCase()))
                        .map((file) => (
                          <div
                            key={file.id}
                            className="flex items-center justify-between border-2 border-ink bg-canvas p-2 shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] hover:shadow-none hover:translate-x-[1px] hover:translate-y-[1px] transition-all"
                          >
                            <div className="flex items-center gap-2 overflow-hidden mr-2">
                              <div className="p-1 bg-surface border border-ink text-ink flex-shrink-0">
                                {file.type === "image" && <FileImage size={13} />}
                                {file.type === "video" && <Video size={13} />}
                                {file.type === "code" && <FileCode size={13} />}
                                {file.type === "file" && <FileText size={13} />}
                              </div>
                              <div className="text-left overflow-hidden">
                                <p className="font-mono text-[10px] font-bold truncate text-ink tracking-tight whitespace-nowrap">
                                  {file.name}
                                </p>
                                <span className="font-mono text-[8.5px] text-ink-muted block0.5">
                                  {file.size} &bull; {file.uploadedAt}
                                </span>
                              </div>
                            </div>
                            <button 
                              type="button"
                              onClick={() => deleteFile(file.id)}
                              className="p-1 hover:bg-hyper-pink/15 hover:text-hyper-pink text-ink-muted transition-colors rounded cursor-pointer"
                              title="Delete File"
                            >
                              <Trash2 size={11} />
                            </button>
                          </div>
                      ))}

                      {files.filter(f => f.name.toLowerCase().includes(fileSearch.toLowerCase())).length === 0 && (
                        <div className="text-center py-6 font-mono text-[9px] text-ink-muted border-2 border-dashed border-border p-2">
                          No matching workspace resources.
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Immediate Drag Area indicator index inside sidebar */}
                  <div className="border-2 border-dashed border-ink p-4 text-center bg-surface cursor-pointer relative"
                       onClick={() => fileInputRef.current?.click()}
                  >
                    <input 
                      ref={fileInputRef}
                      type="file" 
                      onChange={handleFileSelect}
                      className="hidden" 
                    />
                    <UploadCloud size={24} className="mx-auto text-ink mb-1" />
                    <h5 className="font-display font-bold text-[10px] uppercase">Browse Files</h5>
                    <p className="font-sans text-[8px] text-ink-muted uppercase">Upload instantly</p>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Input control footer */}
          <div className="p-4 border-t-2 border-ink bg-canvas flex-shrink-0">
            <form onSubmit={handleSendMessage} className="space-y-3">
              <div className="relative flex items-stretch">
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyDown={(e) => {
                    // Send when Enter is pressed without Shift (WhatsApp style)
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      handleSendMessage(e);
                    }
                  }}
                  disabled={isLoading}
                  rows={4}
                  placeholder={`Ask questions, analyze, or draft posts in "${activeThreadTitle}"...`}
                  className="w-full pl-4 pr-28 py-3 bg-surface border-2 border-ink text-ink font-mono text-sm rounded-none focus:outline-none focus:bg-canvas transition-all disabled:opacity-50 resize-none leading-relaxed"
                />
                
                <div className="absolute bottom-3 right-3 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 hover:bg-surface border-2 border-transparent hover:border-ink transition-colors flex items-center justify-center text-ink-muted hover:text-ink disabled:opacity-50 cursor-pointer"
                    title="Ingest local resource file instantly"
                  >
                    <Paperclip size={18} />
                  </button>

                  {/* Send Button */}
                  <button
                    type="submit"
                    disabled={isLoading}
                    className="p-3 bg-ink text-canvas hover:bg-hyper-lime hover:text-ink border-2 border-ink font-display font-bold transition-all shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] flex items-center justify-center active:translate-x-[1px] active:translate-y-[1px] active:shadow-none disabled:opacity-50 cursor-pointer"
                  >
                    <Send size={16} />
                  </button>
                </div>
              </div>

              {/* Chat Hint Tags */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[9px] text-ink-muted uppercase">TOP TRICK GATES:</span>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => setInputText("analyze my landing page https://sellr-site.html or help me define my SaaS product")}
                  className="font-mono text-[9px] font-bold px-2 py-0.5 bg-surface border border-ink hover:bg-hyper-lime transition-all cursor-pointer disabled:opacity-50"
                >
                  Analyze Website URL
                </button>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => setInputText("analyze my repository https://github.com/creativelywill/sellr-crm and create assumptions!")}
                  className="font-mono text-[9px] font-bold px-2 py-0.5 bg-surface border border-ink hover:bg-hyper-pink hover:text-canvas transition-all cursor-pointer disabled:opacity-50"
                >
                  Analyze GitHub Repo
                </button>
                <button
                  type="button"
                  disabled={isLoading}
                  onClick={() => setInputText("optimize my offer: Outbound prospecting email bot that takes 5 minutes to launch.")}
                  className="font-mono text-[9px] font-bold px-2 py-0.5 bg-surface border border-ink hover:bg-hyper-blue hover:text-canvas transition-all cursor-pointer disabled:opacity-50"
                >
                  Optimize Offer
                </button>
              </div>
            </form>
          </div>

        </div>
      </div>

    </div>
  );
}
