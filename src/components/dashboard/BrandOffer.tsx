import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  Globe, 
  Github, 
  FileText, 
  Check, 
  X, 
  Sparkles, 
  RefreshCcw, 
  Save, 
  Terminal, 
  HardDrive, 
  FileCode, 
  BadgeAlert, 
  Info,
  ExternalLink,
  ChevronRight,
  TrendingUp,
  Sliders,
  DollarSign,
  Package,
  Activity,
  Lock,
  Unlock,
  Code2
} from "lucide-react";
import { useApp } from "../../contexts/AppContext";
import { auth } from "../../lib/firebase";
import type { RepoSignature } from "../../types";

interface RepoQuestion {
  question: string;
  explanation: string;
  evidence?: { file: string; snippet?: string };
  verified?: boolean | null;
}

export function BrandOffer() {
  const { userProfile, updateUserProfile, files } = useApp();
  const onboarding = userProfile.onboardingData || {};

  // Form Fields State
  const [landingPageUrl, setLandingPageUrl] = useState(onboarding.landingPageUrl || "");
  const [brandWebsiteUrl, setBrandWebsiteUrl] = useState(onboarding.brandWebsiteUrl || "");
  const [githubRepoUrl, setGithubRepoUrl] = useState(onboarding.githubRepoUrl || "");
  const [heftyDescription, setHeftyDescription] = useState(onboarding.heftyDescription || "");
  const [filesSummary, setFilesSummary] = useState(onboarding.filesSummary || "");

  // AI Extraction & Optimization Outputs
  const [extractedServices, setExtractedServices] = useState(onboarding.extractedServices || "");
  const [extractedPricing, setExtractedPricing] = useState(onboarding.extractedPricing || "");
  const [extractedBrandIdentity, setExtractedBrandIdentity] = useState(onboarding.extractedBrandIdentity || "");
  const [optimizedOfferText, setOptimizedOfferText] = useState(onboarding.optimizedOfferText || "");
  
  // Repo diagnostic questions state
  const [repoQuestions, setRepoQuestions] = useState<RepoQuestion[]>([]);
  const [repoSignature, setRepoSignature] = useState<RepoSignature | null>(
    onboarding.githubAnalysisCache?.signature || null
  );
  const [openEvidence, setOpenEvidence] = useState<Record<number, boolean>>({});

  // GitHub PAT presence (for the public/private indicator). Loaded once via server.
  const [hasGithubPat, setHasGithubPat] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const idToken = await auth.currentUser?.getIdToken();
        if (!idToken) return;
        const res = await fetch("/api/github/pat-status", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` }
        });
        if (!cancelled && res.ok) {
          const d = await res.json();
          if (d.present) setHasGithubPat(true);
        }
      } catch { /* ignore */ }
    })();
    return () => { cancelled = true; };
  }, []);

  // Status & Progress State
  const [isSaving, setIsSaving] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [activeAnalysisField, setActiveAnalysisField] = useState<"website" | "repo" | "offer" | "full" | null>(null);
  const [terminalLogs, setTerminalLogs] = useState<Array<{ time: string; msg: string; type: "info" | "success" | "warning" }>>([]);
  const [activeTab, setActiveTab] = useState<"brand" | "services" | "pricing" | "questions" | "optimization">("brand");

  // Load questions if they exist in DB
  useEffect(() => {
    if (onboarding.githubQuestions) {
      try {
        const parsed = JSON.parse(onboarding.githubQuestions);
        if (Array.isArray(parsed)) {
          setRepoQuestions(parsed);
        } else if (parsed.questions && Array.isArray(parsed.questions)) {
          setRepoQuestions(parsed.questions);
        }
      } catch (e) {
        // Fallback if not JSON
        setRepoQuestions([]);
      }
    }
  }, [onboarding.githubQuestions]);

  // Synchronize initial input loads when profile resolves optionally
  useEffect(() => {
    if (onboarding.landingPageUrl && !landingPageUrl) setLandingPageUrl(onboarding.landingPageUrl);
    if (onboarding.brandWebsiteUrl && !brandWebsiteUrl) setBrandWebsiteUrl(onboarding.brandWebsiteUrl);
    if (onboarding.githubRepoUrl && !githubRepoUrl) setGithubRepoUrl(onboarding.githubRepoUrl);
    if (onboarding.heftyDescription && !heftyDescription) setHeftyDescription(onboarding.heftyDescription);
    if (onboarding.filesSummary && !filesSummary) setFilesSummary(onboarding.filesSummary);
    if (onboarding.extractedServices && !extractedServices) setExtractedServices(onboarding.extractedServices);
    if (onboarding.extractedPricing && !extractedPricing) setExtractedPricing(onboarding.extractedPricing);
    if (onboarding.extractedBrandIdentity && !extractedBrandIdentity) setExtractedBrandIdentity(onboarding.extractedBrandIdentity);
    if (onboarding.optimizedOfferText && !optimizedOfferText) setOptimizedOfferText(onboarding.optimizedOfferText);
  }, [onboarding]);

  const addLog = (msg: string, type: "info" | "success" | "warning" = "info") => {
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    setTerminalLogs(prev => [{ time, msg, type }, ...prev].slice(0, 50));
  };

  // Helper: auto-generate summary of contextual files uploaded
  const handleAutoSummarizeFiles = () => {
    if (files.length === 0) {
      addLog("No uploaded files found in workspace library. Use Co-Pilot Chat to upload models.", "warning");
      return;
    }
    const summary = files.map(f => `- ${f.name} (${f.size} - type: ${f.type})`).join("\n");
    const autoSummaryText = `AUTODETAIL FROM LIBRARY:\n${summary}\n\nThis workspace is reinforced by the above source documents.`;
    setFilesSummary(autoSummaryText);
    addLog(`Auto-compiled summary of ${files.length} active workspace file(s).`, "success");
  };

  // 1. Trigger Landing Page & Brand Website ingestion
  const handleTriggerWebsiteAnalysis = async () => {
    const targetUrl = landingPageUrl || brandWebsiteUrl;
    if (!targetUrl) {
      addLog("Analysis aborted: Missing Landing Page or Brand Website URL.", "warning");
      return;
    }

    addLog(`Initiating HTTP stream crawler towards: ${targetUrl}`, "info");
    setIsAnalyzing(true);
    setActiveAnalysisField("website");

    try {
      const token = await auth.currentUser?.getIdToken();
      const response = await fetch("/api/analyze/website", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : ""
        },
        body: JSON.stringify({ url: targetUrl })
      });

      if (!response.ok) {
        throw new Error(`Scraper responded with code ${response.status}`);
      }

      const data = await response.json();
      setExtractedServices(data.services || "[No services identified]");
      setExtractedPricing(data.pricing || "[No pricing structure identified]");
      setExtractedBrandIdentity(data.brandIdentity || "[No identity markers identified]");
      
      addLog(`Crawl complete. Services, pricing, and brand models compiled successfully!`, "success");
      setActiveTab("services");
    } catch (err: any) {
      addLog(`Website crawl error: ${err.message || String(err)}`, "warning");
    } finally {
      setIsAnalyzing(false);
      setActiveAnalysisField(null);
    }
  };

  // 2. Trigger GitHub Ingestion assumptions and questions checklist
  const handleTriggerGithubAnalysis = async () => {
    if (!githubRepoUrl) {
      addLog("Analysis aborted: Missing GitHub codebase repository URL.", "warning");
      return;
    }

    addLog(`Mapping repo tree + manifests for: ${githubRepoUrl}`, "info");
    setIsAnalyzing(true);
    setActiveAnalysisField("repo");

    try {
      const knownSha = onboarding.githubAnalysisCache?.sha || null;

      const token = await auth.currentUser?.getIdToken();
      const response = await fetch("/api/analyze/repo", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : ""
        },
        body: JSON.stringify({ repoUrl: githubRepoUrl, knownSha })
      });

      if (!response.ok) {
        const errPayload = await response.json().catch(() => ({}));
        throw new Error(errPayload.error || `Repository crawler responded with code ${response.status}`);
      }

      const data = await response.json();

      if (data.signature) setRepoSignature(data.signature);

      if (data.cached) {
        addLog(`No commit change detected (sha ${String(data.sha).slice(0, 7)}). Reusing cached questions.`, "info");
        // Repaint cached questions if present
        if (onboarding.githubAnalysisCache?.questionsJson) {
          try {
            const parsed = JSON.parse(onboarding.githubAnalysisCache.questionsJson);
            if (Array.isArray(parsed)) setRepoQuestions(parsed);
          } catch { /* ignore */ }
        }
        setActiveTab("questions");
      } else if (data.questions && Array.isArray(data.questions)) {
        const questionsWithVerify: RepoQuestion[] = data.questions.map((q: any) => ({
          question: q.question,
          explanation: q.explanation,
          evidence: q.evidence,
          verified: null
        }));
        setRepoQuestions(questionsWithVerify);
        if (data.signature?.stack?.length || data.signature?.frameworks?.length) {
          addLog(`Detected stack: ${[...(data.signature.stack || []), ...(data.signature.frameworks || [])].join(", ")}`, "info");
        }
        addLog(`Codebase mapped! Extracted ${data.questions.length} critical assumptions backed by code evidence.`, "success");
        setActiveTab("questions");
      } else {
        addLog("No assumptions formatted in repo analysis payload.", "warning");
      }
    } catch (err: any) {
      addLog(`Repository analyze error: ${err.message || String(err)}`, "warning");
    } finally {
      setIsAnalyzing(false);
      setActiveAnalysisField(null);
    }
  };

  // 3. Trigger Offer Evaluation & Outbound Copy Optimization
  const handleTriggerOfferOptimization = async () => {
    const targetDesc = heftyDescription || userProfile.companyOffer;
    if (!targetDesc) {
      addLog("Analysis aborted: Missing Offer Description input.", "warning");
      return;
    }

    addLog("Evaluating value proposition against standard buyer friction thresholds...", "info");
    setIsAnalyzing(true);
    setActiveAnalysisField("offer");

    try {
      const token = await auth.currentUser?.getIdToken();
      const response = await fetch("/api/analyze/offer", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: token ? `Bearer ${token}` : ""
        },
        body: JSON.stringify({ offerDescription: targetDesc })
      });

      if (!response.ok) {
        throw new Error(`Offer optimizer responded with code ${response.status}`);
      }

      const data = await response.json();
      
      const formattedResult = `### AI OPTIMIZED VALUE PROPOSITION & USP\n${data.valueProposition}\n\n### OUTBOUND ACQUISITION CHANNELS\n${data.distributionChannels?.map((c: string) => `- ${c}`).join("\n") || ""}\n\n### CORE BUYER OBJECTIONS & ELIMINATION PATHWAYS\n${data.objections?.map((o: string) => `- ${o}`).join("\n") || ""}\n\n### PRIMARY SOCIAL WRITING ANGLE\n${data.copywriterAngle || ""}`;
      
      setOptimizedOfferText(formattedResult);
      addLog("Offer optimization compiled! Core social writing hooks mapped.", "success");
      setActiveTab("optimization");
    } catch (err: any) {
      addLog(`Offer optimizer error: ${err.message || String(err)}`, "warning");
    } finally {
      setIsAnalyzing(false);
      setActiveAnalysisField(null);
    }
  };

  // 4. Run cumulative analysis in parallel with auto-persist to onboardingData
  const handleFullIngestionPipeline = async () => {
    addLog("⚡ STARTING INTEGRATED MULTI-CHANNEL SERVICE EXTRACTION PIPELINE ⚡", "info");
    setIsAnalyzing(true);
    setActiveAnalysisField("full");

    // Local accumulators for analyzer outputs (do NOT read React state after setState)
    let localExtractedServices = "";
    let localExtractedPricing = "";
    let localExtractedBrandIdentity = "";
    let localOptimizedOfferText = "";
    let localRepoQuestions: RepoQuestion[] = [];
    let localRepoSignature: RepoSignature | null = null;

    try {
      const promises = [];

      if (landingPageUrl || brandWebsiteUrl) {
        const targetUrl = landingPageUrl || brandWebsiteUrl;
        promises.push(
          (async () => {
            const token = await auth.currentUser?.getIdToken();
            return fetch("/api/analyze/website", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: token ? `Bearer ${token}` : ""
              },
              body: JSON.stringify({ url: targetUrl })
            });
          })()
          .then(async r => {
            if (r.ok) {
              const d = await r.json();
              // Capture to local vars AND update UI state
              localExtractedServices = d.services || "";
              localExtractedPricing = d.pricing || "";
              localExtractedBrandIdentity = d.brandIdentity || "";
              setExtractedServices(localExtractedServices);
              setExtractedPricing(localExtractedPricing);
              setExtractedBrandIdentity(localExtractedBrandIdentity);
              addLog("Web scraping sub-thread resolved beautifully.", "success");
            }
          })
          .catch(e => addLog(`Web crawl thread failed: ${e.message}`, "warning"))
        );
      }

      if (githubRepoUrl) {
        promises.push((async () => {
          try {
            const token = await auth.currentUser?.getIdToken();
            const knownSha = onboarding.githubAnalysisCache?.sha || null;
            const r = await fetch("/api/analyze/repo", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: token ? `Bearer ${token}` : ""
              },
              body: JSON.stringify({ repoUrl: githubRepoUrl, knownSha })
            });
            if (!r.ok) {
              const errPayload = await r.json().catch(() => ({}));
              throw new Error(errPayload.error || `HTTP ${r.status}`);
            }
            const d = await r.json();
            if (d.signature) {
              localRepoSignature = d.signature;
              setRepoSignature(d.signature);
            }
            if (d.cached) {
              addLog(`Repo unchanged at sha ${String(d.sha).slice(0, 7)}; reusing cached questions.`, "info");
              if (onboarding.githubAnalysisCache?.questionsJson) {
                try {
                  const parsed = JSON.parse(onboarding.githubAnalysisCache.questionsJson);
                  if (Array.isArray(parsed)) {
                    localRepoQuestions = parsed;
                    setRepoQuestions(parsed);
                  }
                } catch { /* ignore */ }
              }
            } else if (d.questions && Array.isArray(d.questions)) {
              localRepoQuestions = d.questions.map((q: any) => ({
                question: q.question, explanation: q.explanation, evidence: q.evidence, verified: null
              }));
              setRepoQuestions(localRepoQuestions);
              addLog(`Repo sub-thread resolved. Mapped ${d.questions.length} code pitch questions.`, "success");
            }
          } catch (e: any) {
            addLog(`Repo map thread failed: ${e.message}`, "warning");
          }
        })());
      }

      if (heftyDescription || userProfile.companyOffer) {
        const desc = heftyDescription || userProfile.companyOffer;
        promises.push(
          (async () => {
            const token = await auth.currentUser?.getIdToken();
            return fetch("/api/analyze/offer", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: token ? `Bearer ${token}` : ""
              },
              body: JSON.stringify({ offerDescription: desc })
            });
          })()
          .then(async r => {
            if (r.ok) {
              const d = await r.json();
              localOptimizedOfferText = `### AI OPTIMIZED VALUE PROPOSITION & USP\n${d.valueProposition}\n\n### OUTBOUND ACQUISITION CHANNELS\n${d.distributionChannels?.map((c: string) => `- ${c}`).join("\n") || ""}\n\n### CORE BUYER OBJECTIONS & ELIMINATION PATHWAYS\n${d.objections?.map((o: string) => `- ${o}`).join("\n") || ""}\n\n### PRIMARY SOCIAL WRITING ANGLE\n${d.copywriterAngle || ""}`;
              setOptimizedOfferText(localOptimizedOfferText);
              addLog("Offer optimization sub-thread resolved successfully.", "success");
            }
          })
          .catch(e => addLog(`Offer optimization thread failed: ${e.message}`, "warning"))
        );
      }

      if (promises.length === 0) {
        addLog("No active URLs or descriptive text available to scan.", "warning");
      } else {
        await Promise.all(promises);
        addLog("✅ COMPLETE CRM INBOUND PIPELINE FINALIZED ✅", "success");
      }

      // AUTO-PERSIST: Build merged onboarding data from LOCAL vars (not React state)
      const analyzedAt = new Date().toISOString();
      let githubAnalysisCache = onboarding.githubAnalysisCache;
      if (localRepoSignature?.sha) {
        const questionsJson = JSON.stringify(localRepoQuestions).slice(0, 30000);
        githubAnalysisCache = {
          key: `${localRepoSignature.owner}/${localRepoSignature.repo}`,
          sha: localRepoSignature.sha,
          analyzedAt,
          signature: localRepoSignature,
          questionsJson
        };
      }

      const mergedOnboardingData = {
        ...onboarding,
        landingPageUrl,
        brandWebsiteUrl,
        githubRepoUrl,
        heftyDescription,
        filesSummary,
        extractedServices: localExtractedServices || extractedServices,
        extractedPricing: localExtractedPricing || extractedPricing,
        extractedBrandIdentity: localExtractedBrandIdentity || extractedBrandIdentity,
        githubQuestions: JSON.stringify(localRepoQuestions.length > 0 ? localRepoQuestions : repoQuestions),
        githubAnalysisCache,
        optimizedOfferText: localOptimizedOfferText || optimizedOfferText,
        lastAnalyzedAt: analyzedAt
      };

      // Auto-inject optimized text to companyOffer if available
      let companyOfferUpdate = userProfile.companyOffer;
      const offerTextToUse = localOptimizedOfferText || optimizedOfferText;
      if (offerTextToUse && offerTextToUse.includes("USP")) {
        const lines = offerTextToUse.split("\n");
        const uspLine = lines.find(l => l && !l.startsWith("#") && !l.startsWith("-") && l.length > 20);
        if (uspLine) companyOfferUpdate = uspLine;
      }

      await updateUserProfile({
        companyOffer: companyOfferUpdate,
        onboardingData: mergedOnboardingData as any
      });
      addLog("Auto-persisted analysis results to user profile.", "success");

    } catch (e: any) {
      addLog(`Pipeline aggregate crash: ${e.message}`, "warning");
    } finally {
      setIsAnalyzing(false);
      setActiveAnalysisField(null);
    }
  };

  // Toggle interactive questions block (verified, denied)
  const toggleConfirmDeny = (index: number, answer: boolean) => {
    const updated = [...repoQuestions];
    updated[index].verified = answer;
    setRepoQuestions(updated);
    addLog(`Verified assumption: "${updated[index].question.substring(0, 30)}..." as [${answer ? "CONFIRMED" : "REJECTED"}]`, "info");
  };

  // Hard Match Score for UI gamification
  const getRepoMatchScore = () => {
    if (repoQuestions.length === 0) return 0;
    const answeredCount = repoQuestions.filter(q => q.verified !== null).length;
    const confirmedCount = repoQuestions.filter(q => q.verified === true).length;
    if (answeredCount === 0) return 100; // Starting baseline
    return Math.round((confirmedCount / answeredCount) * 100);
  };

  // Save current values to global profile Firestore Database
  const saveToDatabase = async () => {
    setIsSaving(true);
    addLog("Packaging ingest payload for Firestore upload...", "info");

    try {
      // Build / refresh the SHA-keyed cache so the next analysis can short-circuit
      // when the repo's commit hasn't changed. Cap questionsJson to ~30 KB.
      let githubAnalysisCache = onboarding.githubAnalysisCache;
      if (repoSignature?.sha) {
        const questionsJson = JSON.stringify(repoQuestions).slice(0, 30000);
        githubAnalysisCache = {
          key: `${repoSignature.owner}/${repoSignature.repo}`,
          sha: repoSignature.sha,
          analyzedAt: new Date().toISOString(),
          signature: repoSignature,
          questionsJson
        };
      }

      const mergedOnboardingData = {
        ...onboarding,
        landingPageUrl,
        brandWebsiteUrl,
        githubRepoUrl,
        heftyDescription,
        filesSummary,
        extractedServices,
        extractedPricing,
        extractedBrandIdentity,
        githubQuestions: JSON.stringify(repoQuestions),
        githubAnalysisCache,
        optimizedOfferText,
        lastAnalyzedAt: new Date().toISOString()
      };

      // Also auto-inject optimized text to core display company offer if optimized prop is available
      let companyOfferUpdate = userProfile.companyOffer;
      if (optimizedOfferText && optimizedOfferText.includes("USP")) {
        const lines = optimizedOfferText.split("\n");
        const uspLine = lines.find(l => l && !l.startsWith("#") && !l.startsWith("-") && l.length > 20);
        if (uspLine) companyOfferUpdate = uspLine;
      }

      await updateUserProfile({
        companyOffer: companyOfferUpdate,
        onboardingData: mergedOnboardingData as any
      });

      addLog("Database write complete! AI ingest profiles successfully locked.", "success");
    } catch (err: any) {
      addLog(`Database write failed: ${err.message || String(err)}`, "warning");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 text-left max-w-full">
      <div className="lg:col-span-12 flex justify-between items-center bg-ink text-canvas border-4 border-ink p-4 shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] select-none">
        <div className="flex items-center gap-3">
          <Sliders className="text-hyper-lime" size={24} />
          <div>
            <h2 className="font-display font-black text-lg sm:text-xl uppercase tracking-wider">BRAND & OFFER CONSOLE</h2>
            <p className="font-sans text-[10px] text-canvas/75 uppercase font-medium">Extract values, optimize hooks, and synchronize outbound memory</p>
          </div>
        </div>

        <div className="flex gap-2">
          {files.length > 0 && (
            <button
              onClick={handleAutoSummarizeFiles}
              className="px-3 py-1.5 border border-canvas/25 bg-surface/10 hover:bg-surface/30 text-canvas font-mono text-[9px] font-bold uppercase transition-colors pointer-events-auto flex items-center gap-1.5"
              title="Summarize files"
            >
              <HardDrive size={12} className="text-hyper-pink" />
              <span>FILES ({files.length})</span>
            </button>
          )}

          <button
            onClick={saveToDatabase}
            disabled={isSaving}
            className="px-4 py-1.5 bg-hyper-lime text-ink hover:text-canvas hover:bg-hyper-pink font-display font-black text-xs uppercase tracking-wider transition-all border-2 border-canvas shadow-[2px_2px_0px_0px_rgba(255,255,255,0.15)] flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {isSaving ? <RefreshCcw size={12} className="animate-spin" /> : <Save size={12} />}
            <span>{isSaving ? "Uploading..." : "Save Config DB"}</span>
          </button>
        </div>
      </div>

      {/* LEFT COLUMN: Input Desks & Ingestion Sources */}
      <div className="lg:col-span-5 space-y-6">
        
        {/* Source Coordinates Panel */}
        <div className="border-4 border-ink bg-canvas p-5 shadow-[6px_6px_0px_0px_rgba(7,7,7,1)] text-left relative">
          <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-hyper-blue/15 text-hyper-blue border border-hyper-blue/30 font-mono text-[8px] font-black uppercase px-2 py-0.5">
            <Activity size={9} className="animate-pulse" />
            <span>Active Sources</span>
          </div>

          <h3 className="font-display font-black text-base uppercase border-b-2 border-ink pb-2 mb-4 tracking-tight text-ink">Inbound Sources</h3>
          
          <div className="space-y-4">
            {/* Landing page url */}
            <div className="space-y-1.5">
              <label className="font-mono text-[10px] font-extrabold uppercase text-ink-muted flex items-center gap-1.5">
                <Globe size={12} className="text-hyper-pink" />
                Landing Page Web URL
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="https://sellr-site.vercel.app"
                  value={landingPageUrl}
                  onChange={(e) => setLandingPageUrl(e.target.value)}
                  className="flex-1 p-2.5 bg-surface border-2 border-ink text-ink font-mono text-xs focus:outline-none focus:bg-canvas"
                />
                <button
                  onClick={handleTriggerWebsiteAnalysis}
                  disabled={isAnalyzing || !landingPageUrl}
                  className="px-3 bg-ink hover:bg-hyper-pink text-canvas hover:text-canvas transition-colors border-2 border-ink cursor-pointer disabled:opacity-50"
                  title="Test crawl Landing Page URL"
                >
                  {isAnalyzing && activeAnalysisField === "website" ? <RefreshCcw size={14} className="animate-spin" /> : <Sparkles size={14} />}
                </button>
              </div>
            </div>

            {/* Brand website url */}
            <div className="space-y-1.5">
              <label className="font-mono text-[10px] font-extrabold uppercase text-ink-muted flex items-center gap-1.5">
                <Globe size={12} className="text-hyper-pink" />
                Brand Company Website URL
              </label>
              <input
                type="url"
                placeholder="https://sellr.ai"
                value={brandWebsiteUrl}
                onChange={(e) => setBrandWebsiteUrl(e.target.value)}
                className="w-full p-2.5 bg-surface border-2 border-ink text-ink font-mono text-xs focus:outline-none focus:bg-canvas"
              />
            </div>

            {/* GitHub repo url */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <label className="font-mono text-[10px] font-extrabold uppercase text-ink-muted flex items-center gap-1.5">
                  <Github size={12} className="text-hyper-blue" />
                  GitHub Repository Base-path
                </label>
                <span
                  title={hasGithubPat ? "PAT linked - private repos + 5,000/hr rate limit" : "Public repos only - 60/hr rate limit. Add a PAT in Settings."}
                  className={`font-mono text-[8px] font-black uppercase border px-1.5 py-0.5 flex items-center gap-1 ${
                    hasGithubPat
                      ? "bg-hyper-lime/15 text-ink border-hyper-lime"
                      : "bg-surface text-ink-muted border-ink/30 border-dashed"
                  }`}
                >
                  {hasGithubPat ? <Unlock size={9} /> : <Lock size={9} />}
                  {hasGithubPat ? "PRIVATE READY" : "PUBLIC ONLY"}
                </span>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="github.com/creativelywill/sellr-crm"
                  value={githubRepoUrl}
                  onChange={(e) => setGithubRepoUrl(e.target.value)}
                  className="flex-1 p-2.5 bg-surface border-2 border-ink text-ink font-mono text-xs focus:outline-none focus:bg-canvas"
                />
                <button
                  onClick={handleTriggerGithubAnalysis}
                  disabled={isAnalyzing || !githubRepoUrl}
                  className="px-3 bg-ink hover:bg-hyper-blue text-canvas transition-colors border-2 border-ink cursor-pointer disabled:opacity-50"
                  title="Crawl codebase instructions"
                >
                  {isAnalyzing && activeAnalysisField === "repo" ? <RefreshCcw size={14} className="animate-spin" /> : <Terminal size={14} />}
                </button>
              </div>
            </div>

            {/* In-Context Workspace Files Ingest */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="font-mono text-[10px] font-extrabold uppercase text-ink-muted flex items-center gap-1.5">
                  <HardDrive size={12} className="text-hyper-lime" />
                  Files &amp; Media Context Summary
                </label>
                {files.length > 0 && (
                  <button
                    onClick={handleAutoSummarizeFiles}
                    className="font-mono text-[9px] text-hyper-pink hover:underline uppercase font-bold"
                  >
                    Auto-compile ({files.length} files)
                  </button>
                )}
              </div>
              <textarea
                placeholder="List descriptive briefs about uploaded documents/media folders used for outbound calibration..."
                rows={2}
                value={filesSummary}
                onChange={(e) => setFilesSummary(e.target.value)}
                className="w-full p-2.5 bg-surface border-2 border-ink text-ink font-sans text-xs focus:outline-none focus:bg-canvas scrollbar-none"
              />
            </div>

            {/* Hefty description */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="font-mono text-[10px] font-extrabold uppercase text-ink-muted flex items-center gap-1.5">
                  <FileText size={12} className="text-hyper-orange" />
                  Hefty Product Backstory (Highly Detailed)
                </label>
                <button
                  onClick={handleTriggerOfferOptimization}
                  disabled={isAnalyzing || !heftyDescription}
                  className="font-mono text-[9px] text-hyper-blue hover:underline uppercase font-bold"
                >
                  Optimize Outbound Hooks
                </button>
              </div>
              <textarea
                placeholder="Inject core business details, founder manifestos, deep specifications of the services, features list, or value hooks..."
                rows={4}
                value={heftyDescription}
                onChange={(e) => setHeftyDescription(e.target.value)}
                className="w-full p-2.5 bg-surface border-2 border-ink text-ink font-sans text-xs focus:outline-none focus:bg-canvas"
              />
            </div>

            {/* Pipeline Trigger Button */}
            <div className="pt-2">
              <button
                onClick={handleFullIngestionPipeline}
                disabled={isAnalyzing}
                className="w-full py-4.5 bg-hyper-lime hover:bg-hyper-pink text-ink hover:text-canvas font-display font-black text-xs uppercase tracking-wider border-2 border-ink shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] active:shadow-none hover:translate-x-[1px] hover:translate-y-[1px] transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isAnalyzing ? (
                  <RefreshCcw size={16} className="animate-spin text-ink" />
                ) : (
                  <Sparkles size={16} className="animate-pulse" />
                )}
                <span>
                  {isAnalyzing 
                    ? `PIPELINE EXECUTING [${activeAnalysisField?.toUpperCase()}]` 
                    : "EXECUTE FULL COG-INGESTION METRIC ANALYSIS"}
                </span>
              </button>
            </div>

          </div>
        </div>

        {/* Real-Time Terminal Activity Box */}
        <div className="border-4 border-ink bg-ink text-canvas p-4 shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] select-none">
          <div className="flex justify-between items-center pb-2 border-b border-canvas/10 mb-2">
            <span className="font-mono text-[10px] uppercase font-bold tracking-widest text-hyper-lime">INGEST COGNITION TERMINAL</span>
            <span className="w-2 h-2 rounded-full bg-hyper-lime animate-ping" />
          </div>

          <div className="h-32 overflow-y-auto font-mono text-[10px] space-y-1.5 scrollbar-none text-left">
            {terminalLogs.length === 0 ? (
              <p className="text-canvas/40 italic">&gt;_ Cognitive buffers safe and listening. Standing by for pipeline requests...</p>
            ) : (
              terminalLogs.map((log, idx) => (
                <div key={idx} className="flex gap-2 items-start leading-tight">
                  <span className="text-canvas/30">[{log.time}]</span>
                  <span className={
                    log.type === "success" ? "text-hyper-lime" :
                    log.type === "warning" ? "text-hyper-pink" : "text-hyper-blue"
                  }>
                    {log.type === "success" ? "✔" : log.type === "warning" ? "⚠" : "ℹ"} {log.msg}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* RIGHT COLUMN: Scraped & Extracted Core Insights Sub-panels */}
      <div className="lg:col-span-7">
        
        <div className="border-4 border-ink bg-canvas shadow-[6px_6px_0px_0px_rgba(7,7,7,1)] flex flex-col min-h-[580px]">
          
          {/* Dynamic Tab Switchers */}
          <div className="grid grid-cols-5 border-b-4 border-ink bg-surface select-none">
            <button
              onClick={() => setActiveTab("brand")}
              className={`py-3.5 border-r-2 border-ink font-display text-[9px] sm:text-[11px] font-black uppercase tracking-tight transition-all cursor-pointer ${
                activeTab === "brand" ? "bg-hyper-lime text-ink" : "bg-transparent text-ink-muted hover:text-ink"
              }`}
            >
              Identity
            </button>
            <button
              onClick={() => setActiveTab("services")}
              className={`py-3.5 border-r-2 border-ink font-display text-[9px] sm:text-[11px] font-black uppercase tracking-tight transition-all cursor-pointer ${
                activeTab === "services" ? "bg-hyper-lime text-ink" : "bg-transparent text-ink-muted hover:text-ink"
              }`}
            >
              Services
            </button>
            <button
              onClick={() => setActiveTab("pricing")}
              className={`py-3.5 border-r-2 border-ink font-display text-[9px] sm:text-[11px] font-black uppercase tracking-tight transition-all cursor-pointer ${
                activeTab === "pricing" ? "bg-hyper-lime text-ink" : "bg-transparent text-ink-muted hover:text-ink"
              }`}
            >
              Pricing
            </button>
            <button
              onClick={() => setActiveTab("questions")}
              className={`py-3.5 border-r-2 border-ink font-display text-[9px] sm:text-[11px] font-black uppercase tracking-tight transition-all cursor-pointer relative ${
                activeTab === "questions" ? "bg-hyper-lime text-ink" : "bg-transparent text-ink-muted hover:text-ink"
              }`}
            >
              Repo Qs
              {repoQuestions.length > 0 && (
                <span className="absolute top-1 right-1 w-3 h-3 bg-hyper-pink rounded-full text-[8px] flex items-center justify-center text-canvas font-bold">
                  {repoQuestions.filter(q => q.verified === null).length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("optimization")}
              className={`py-3.5 font-display text-[9px] sm:text-[11px] font-black uppercase tracking-tight transition-all cursor-pointer ${
                activeTab === "optimization" ? "bg-hyper-lime text-ink" : "bg-transparent text-ink-muted hover:text-ink"
              }`}
            >
              Optimized
            </button>
          </div>

          {/* Active Tab Elements Showcase */}
          <div className="flex-1 p-6 relative bg-surface/10 text-left">
            <div className="absolute top-2 right-3 font-mono text-[8px] bg-canvas px-2 py-0.5 border border-ink/40 text-ink-muted uppercase font-bold flex items-center gap-1">
              <Sparkles size={8} className="text-hyper-pink animate-pulse" />
              <span>Cognitive Extraction Core</span>
            </div>

            {/* TAB 1: IDENTITY */}
            {activeTab === "brand" && (
              <div className="h-full flex flex-col justify-between">
                <div>
                  <h4 className="font-display font-extrabold text-base uppercase text-ink flex items-center gap-2 mb-2">
                    <TrendingUp size={16} className="text-hyper-pink" />
                    BRAND SPECS &amp; ICP TARGETING
                  </h4>
                  <p className="font-sans text-[11px] text-ink-muted mb-4 leading-relaxed">
                    Extracted voice tone, detected target buyer profiles (ICP), and core positioning elements crawled from the website.
                  </p>

                  {extractedBrandIdentity ? (
                    <div className="bg-canvas border-2 border-ink p-4 font-sans text-xs text-ink leading-relaxed whitespace-pre-wrap max-h-96 overflow-y-auto">
                      {extractedBrandIdentity}
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-ink/30 p-12 text-center text-ink-muted bg-surface/5 flex flex-col items-center justify-center h-64">
                      <Globe size={40} className="stroke-1 text-ink-muted/50 mb-3" />
                      <p className="font-mono text-xs uppercase font-bold">No brand identity models compiled yet</p>
                      <p className="font-sans text-[10px] max-w-sm mt-1">Provide your landing page or brand website coordinate on the left desk and click Execute Pipeline.</p>
                    </div>
                  )}
                </div>

                {extractedBrandIdentity && (
                  <div className="mt-4 p-3 border-2 border-ink bg-hyper-blue/5 text-[11px] text-hyper-blue font-sans leading-relaxed flex gap-2">
                    <Info size={14} className="flex-shrink-0 mt-0.5" />
                    <span>This intelligence is stored persistently as outbound memory. Our copywriters use this to tune voice tone matching.</span>
                  </div>
                )}
              </div>
            )}

            {/* TAB 2: SERVICES */}
            {activeTab === "services" && (
              <div>
                <h4 className="font-display font-extrabold text-base uppercase text-ink flex items-center gap-2 mb-2">
                  <Package size={16} className="text-hyper-lime text-fill-ink" />
                  IDENTIFIED SERVICES, MVP FEATURES
                </h4>
                <p className="font-sans text-[11px] text-ink-muted mb-4 leading-relaxed">
                  Extracted list of software services, API capabilities, technical stack indicators, and feature items.
                </p>

                {extractedServices ? (
                  <div className="bg-canvas border-2 border-ink p-4 font-sans text-xs text-ink leading-relaxed whitespace-pre-wrap max-h-96 overflow-y-auto">
                    {extractedServices}
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-ink/30 p-12 text-center text-ink-muted bg-surface/5 flex flex-col items-center justify-center h-64">
                    <Package size={40} className="stroke-1 text-ink-muted/50 mb-3" />
                    <p className="font-mono text-xs uppercase font-bold">No offerings or services extracted yet</p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: PRICING */}
            {activeTab === "pricing" && (
              <div>
                <h4 className="font-display font-extrabold text-base uppercase text-ink flex items-center gap-2 mb-2">
                  <DollarSign size={16} className="text-hyper-orange" />
                  DETECTOR PRICING &amp; COST CHANNELS
                </h4>
                <p className="font-sans text-[11px] text-ink-muted mb-4 leading-relaxed">
                  Detection metrics regarding software packages, tier options, payment links, and pricing structures.
                </p>

                {extractedPricing ? (
                  <div className="bg-canvas border-2 border-ink p-4 font-sans text-xs text-ink leading-relaxed whitespace-pre-wrap max-h-96 overflow-y-auto font-mono">
                    {extractedPricing}
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-ink/30 p-12 text-center text-ink-muted bg-surface/5 flex flex-col items-center justify-center h-64">
                    <DollarSign size={40} className="stroke-1 text-ink-muted/50 mb-3" />
                    <p className="font-mono text-xs uppercase font-bold">No pricing matrices fetched yet</p>
                  </div>
                )}
              </div>
            )}

            {/* TAB 4: REPOSITORY ASSUMPTIONS & CONFIRM/DENY PIPELINE */}
            {activeTab === "questions" && (
              <div className="flex flex-col justify-between h-full">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <h4 className="font-display font-extrabold text-base uppercase text-ink flex items-center gap-2">
                      <Github size={16} className="text-hyper-blue" />
                      GITHUB CODEBASE ASSUMPTIONS CHECKLIST
                    </h4>
                    {repoQuestions.length > 0 && (
                      <div className="border-2 border-ink px-2 py-0.5 bg-canvas font-mono text-[9px] font-bold">
                        MATCHING INDEX: {getRepoMatchScore()}%
                      </div>
                    )}
                  </div>
                  <p className="font-sans text-[11px] text-ink-muted mb-3 leading-relaxed">
                    Interactive diagnostic questions generated from your repo's tree, manifests, and README. Each is grounded in a specific file. Verify them to refine outbound campaigns.
                  </p>

                  {/* Detected Stack chips */}
                  {repoSignature && (repoSignature.stack.length > 0 || repoSignature.frameworks.length > 0 || repoSignature.deployTargets.length > 0) && (
                    <div className="mb-4 p-3 border-2 border-ink bg-canvas space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-[9px] font-black uppercase text-hyper-blue flex items-center gap-1.5">
                          <Code2 size={11} />
                          Detected Signature
                        </span>
                        {repoSignature.sha && (
                          <span className="font-mono text-[9px] text-ink-muted">@ {repoSignature.sha.slice(0, 7)}</span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {repoSignature.stack.map(s => (
                          <span key={`s-${s}`} className="font-mono text-[9px] font-bold uppercase border border-ink bg-hyper-lime/20 px-1.5 py-0.5">{s}</span>
                        ))}
                        {repoSignature.frameworks.map(f => (
                          <span key={`f-${f}`} className="font-mono text-[9px] font-bold uppercase border border-ink bg-hyper-blue/15 px-1.5 py-0.5">{f}</span>
                        ))}
                        {repoSignature.deployTargets.map(d => (
                          <span key={`d-${d}`} className="font-mono text-[9px] font-bold uppercase border border-ink bg-hyper-pink/15 px-1.5 py-0.5">{d}</span>
                        ))}
                        {repoSignature.hasTests && <span className="font-mono text-[9px] font-bold uppercase border border-ink bg-surface px-1.5 py-0.5">tests</span>}
                        {repoSignature.hasCi && <span className="font-mono text-[9px] font-bold uppercase border border-ink bg-surface px-1.5 py-0.5">CI</span>}
                        {repoSignature.openApi && <span className="font-mono text-[9px] font-bold uppercase border border-ink bg-surface px-1.5 py-0.5">OpenAPI</span>}
                        {repoSignature.truncatedTree && <span className="font-mono text-[9px] font-bold uppercase border border-hyper-orange bg-hyper-orange/10 px-1.5 py-0.5">tree truncated</span>}
                      </div>
                    </div>
                  )}

                  {repoQuestions.length > 0 ? (
                    <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                      {repoQuestions.map((q, idx) => (
                        <div key={idx} className="bg-canvas border-2 border-ink p-3 text-left space-y-1.5 shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] relative">
                          <p className="font-sans text-xs font-black text-ink leading-snug">{q.question}</p>
                          <p className="font-sans text-[10px] text-ink-muted leading-tight">{q.explanation}</p>

                          {q.evidence?.file && (
                            <div className="pt-1">
                              <button
                                type="button"
                                onClick={() => setOpenEvidence(prev => ({ ...prev, [idx]: !prev[idx] }))}
                                className="font-mono text-[9px] font-bold uppercase text-hyper-blue hover:underline cursor-pointer flex items-center gap-1"
                              >
                                <FileCode size={10} />
                                {openEvidence[idx] ? "Hide evidence" : "View evidence"}
                                <span className="text-ink-muted ml-1">{q.evidence.file}</span>
                              </button>
                              {openEvidence[idx] && (
                                <div className="mt-1.5 p-2 border border-ink/50 bg-ink text-canvas font-mono text-[10px] leading-snug whitespace-pre-wrap break-words max-h-40 overflow-y-auto">
                                  <div className="text-hyper-lime mb-1">{q.evidence.file}</div>
                                  {q.evidence.snippet || "(no snippet captured)"}
                                </div>
                              )}
                            </div>
                          )}

                          <div className="grid grid-cols-2 gap-3 pt-1">
                            <button
                              onClick={() => toggleConfirmDeny(idx, false)}
                              className={`py-1 font-mono text-[9px] font-black uppercase border-2 cursor-pointer transition-colors ${
                                q.verified === false 
                                  ? "bg-hyper-pink text-canvas border-ink shadow-[2px_2px_0px_0px_rgba(7,7,7,1)]" 
                                  : "bg-surface hover:bg-hyper-pink/10 border-ink"
                              }`}
                            >
                              Deny / Incorrect
                            </button>
                            <button
                              onClick={() => toggleConfirmDeny(idx, true)}
                              className={`py-1 font-mono text-[9px] font-black uppercase border-2 cursor-pointer transition-colors ${
                                q.verified === true 
                                  ? "bg-hyper-lime text-ink border-ink shadow-[2px_2px_0px_0px_rgba(7,7,7,1)]" 
                                  : "bg-surface hover:bg-hyper-lime/10 border-ink"
                              }`}
                            >
                              Confirm / Correct
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-ink/30 p-12 text-center text-ink-muted bg-surface/5 flex flex-col items-center justify-center h-64">
                      <Github size={40} className="stroke-1 text-ink-muted/50 mb-3" />
                      <p className="font-mono text-xs uppercase font-bold">No repository diagnostic questions mapped</p>
                      <p className="font-sans text-[10px] max-w-sm mt-1">Point to a public GitHub repo URL on the left and click map codebase.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 5: OPTIMIZED COPYWRITING PITCH */}
            {activeTab === "optimization" && (
              <div>
                <h4 className="font-display font-extrabold text-base uppercase text-ink flex items-center gap-2 mb-2">
                  <Sparkles size={16} className="text-hyper-lime text-fill-ink" />
                  AI OPTIMIZED OUTBOUND PITCH &amp; HOOKS
                </h4>
                <p className="font-sans text-[11px] text-ink-muted mb-4 leading-relaxed">
                  Refined value statements, objection resolution strategies, and platform-centric copywriting angles for Reddit &amp; LinkedIn.
                </p>

                {optimizedOfferText ? (
                  <div className="bg-canvas border-2 border-ink p-4 font-sans text-xs text-ink leading-relaxed whitespace-pre-wrap max-h-96 overflow-y-auto markdown-body">
                    {/* Basic Markdown simulation for refined readability */}
                    {optimizedOfferText.split("\n").map((line, i) => {
                      if (line.startsWith("#")) {
                        return <h5 key={i} className="font-display font-black text-xs uppercase tracking-wider text-hyper-blue mt-4 mb-2">{line.replace(/#/g, "").trim()}</h5>;
                      }
                      if (line.startsWith("-")) {
                        return <p key={i} className="pl-3 py-0.5 border-l-2 border-hyper-pink/50 my-1 font-sans text-[11px] font-medium">&gt; {line.substring(2)}</p>;
                      }
                      return <p key={i} className="font-sans my-1 leading-relaxed text-[11px]">{line}</p>;
                    })}
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-ink/30 p-12 text-center text-ink-muted bg-surface/5 flex flex-col items-center justify-center h-64">
                    <Sparkles size={40} className="stroke-1 text-ink-muted/50 mb-3 animate-pulse" />
                    <p className="font-mono text-xs uppercase font-bold">No outbound optimization map calculated</p>
                  </div>
                )}
              </div>
            )}

          </div>

          <div className="bg-ink p-3 font-mono text-[9px] text-canvas/50 border-t-2 border-ink flex justify-between items-center sm:px-6">
            <span>LAST SYNC ANALYSIS: {onboarding.lastAnalyzedAt ? new Date(onboarding.lastAnalyzedAt).toLocaleString() : "NEVER OUTBOUNDED"}</span>
            <span className="text-hyper-lime">SELLR* AUTOMATION SUITE</span>
          </div>

        </div>

      </div>
    </div>
  );
}
