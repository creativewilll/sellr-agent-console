import React, { useState, useEffect } from "react";
import { useApp } from "../../contexts/AppContext";
import { auth } from "../../lib/firebase";
import { 
  User, 
  MapPin, 
  Building, 
  Briefcase, 
  Settings, 
  CheckCircle2, 
  XCircle, 
  Sparkles, 
  Link, 
  ShieldCheck, 
  Mail, 
  Linkedin, 
  Award,
  Plus,
  Trash2,
  ListTodo,
  Github,
  Eye,
  EyeOff,
  RefreshCcw
} from "lucide-react";

interface ProfileSettingsProps {
  onOpenOnboarding?: () => void;
}

export function ProfileSettingsView({ onOpenOnboarding }: ProfileSettingsProps) {
  const { 
    userProfile, 
    userSettings, 
    tasks, 
    updateUserProfile, 
    updateUserSettings, 
    toggleTaskStatus, 
    addTask 
  } = useApp();

  const onboarding = userProfile.onboardingData || {
    fullName: "",
    businessName: "",
    isRegistered: "",
    operatingHours: "",
    websiteUrl: "",
    socialLinks: "",
    servicesOffer: "",
    workDemos: "",
    startChannels: [],
    githubRepoUrl: "",
    landingPageUrl: "",
  };

  const [name, setName] = useState(userProfile.displayName);
  const [role, setRole] = useState(userProfile.role);
  const [offer, setOffer] = useState(userProfile.companyOffer);

  // Onboarding detailed answers
  const [fullName, setFullName] = useState(onboarding.fullName || userProfile.displayName || "");
  const [businessName, setBusinessName] = useState(onboarding.businessName || "");
  const [isRegistered, setIsRegistered] = useState<"registered" | "unregistered" | "not_sure" | "">(onboarding.isRegistered || "");
  const [operatingHours, setOperatingHours] = useState(onboarding.operatingHours || "");
  const [websiteUrl, setWebsiteUrl] = useState(onboarding.websiteUrl || "");
  const [socialLinks, setSocialLinks] = useState(onboarding.socialLinks || "");
  const [offerWho, setOfferWho] = useState(onboarding.offerWho || "");
  const [offerWhat, setOfferWhat] = useState(onboarding.offerWhat || "");
  const [offerWhy, setOfferWhy] = useState(onboarding.offerWhy || "");
  const [offerWhere, setOfferWhere] = useState(onboarding.offerWhere || "");
  const [offerHow, setOfferHow] = useState(onboarding.offerHow || "");
  const [servicesOffer, setServicesOffer] = useState(onboarding.servicesOffer || "");
  const [workDemos, setWorkDemos] = useState(onboarding.workDemos || "");
  const [startChannels, setStartChannels] = useState<string[]>(onboarding.startChannels || []);
  const [githubRepoUrl, setGithubRepoUrl] = useState(onboarding.githubRepoUrl || onboarding.workDemos || "");
  const [landingPageUrl, setLandingPageUrl] = useState(onboarding.landingPageUrl || "");
  
  const [newTaskText, setNewTaskText] = useState("");
  const [newPriority, setNewPriority] = useState<"HIGH" | "MEDIUM" | "LOW">("HIGH");
  const [newTaskChannel, setNewTaskChannel] = useState("Manual");

  // GitHub PAT connection state
  const [ghPatInput, setGhPatInput] = useState("");
  const [ghPatPresent, setGhPatPresent] = useState(false);
  const [ghPatLogin, setGhPatLogin] = useState<string | null>(null);
  const [ghShowPat, setGhShowPat] = useState(false);
  const [ghBusy, setGhBusy] = useState<"" | "saving" | "testing" | "clearing" | "loading">("loading");
  const [ghStatus, setGhStatus] = useState<{ tone: "ok" | "warn" | "info"; msg: string } | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const idToken = await auth.currentUser?.getIdToken();
        if (!idToken) { setGhBusy(""); return; }
        const res = await fetch("/api/github/pat-status", {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` }
        });
        if (cancelled) return;
        if (res.ok) {
          const d = await res.json();
          setGhPatPresent(!!d.present);
          setGhPatLogin(d.login || null);
        }
      } catch {
        // ignore - treat as no PAT stored
      } finally {
        if (!cancelled) setGhBusy("");
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const handleSaveGhPat = async () => {
    if (!auth.currentUser) { setGhStatus({ tone: "warn", msg: "Sign in required." }); return; }
    if (!ghPatInput.trim()) { setGhStatus({ tone: "warn", msg: "Paste a GitHub PAT first." }); return; }

    setGhBusy("saving");
    setGhStatus({ tone: "info", msg: "Verifying token against GitHub..." });
    try {
      const idToken = await auth.currentUser.getIdToken();
      const res = await fetch("/api/github/save-pat", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
        body: JSON.stringify({ pat: ghPatInput.trim() })
      });
      const j = await res.json();
      if (!j.ok) {
        setGhStatus({ tone: "warn", msg: `Token rejected by GitHub${j.status ? ` (HTTP ${j.status})` : ""}.` });
        return;
      }
      setGhPatPresent(true);
      setGhPatLogin(j.login || null);
      setGhPatInput("");
      setGhStatus({ tone: "ok", msg: `Connected as @${j.login}.` });
    } catch (err: any) {
      setGhStatus({ tone: "warn", msg: `Save failed: ${err?.message || String(err)}` });
    } finally {
      setGhBusy("");
    }
  };

  const handleTestGhPat = async () => {
    if (!auth.currentUser) return;
    setGhBusy("testing");
    setGhStatus({ tone: "info", msg: "Pinging GitHub..." });
    try {
      // If user has typed a PAT in the input, test that; otherwise server reads the stored one.
      const inputPat = ghPatInput.trim();
      const idToken = await auth.currentUser.getIdToken();
      const r = await fetch("/api/github/test-pat", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
        body: inputPat ? JSON.stringify({ pat: inputPat }) : JSON.stringify({})
      });
      const j = await r.json();
      if (j.ok) {
        setGhStatus({ tone: "ok", msg: `OK - authenticated as @${j.login}${j.scopes ? ` (scopes: ${j.scopes})` : ""}.` });
        setGhPatLogin(j.login || ghPatLogin);
      } else {
        setGhStatus({ tone: "warn", msg: j.error === "No token to test." ? "No token to test." : `Token invalid${j.status ? ` (HTTP ${j.status})` : ""}.` });
      }
    } catch (err: any) {
      setGhStatus({ tone: "warn", msg: `Test failed: ${err?.message || String(err)}` });
    } finally {
      setGhBusy("");
    }
  };

  const handleClearGhPat = async () => {
    if (!auth.currentUser) return;
    setGhBusy("clearing");
    try {
      const idToken = await auth.currentUser.getIdToken();
      const r = await fetch("/api/github/clear-pat", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` }
      });
      const j = await r.json();
      if (!j.ok) throw new Error(j.error || "Clear failed.");
      setGhPatPresent(false);
      setGhPatLogin(null);
      setGhPatInput("");
      setGhStatus({ tone: "info", msg: "GitHub connection removed." });
    } catch (err: any) {
      setGhStatus({ tone: "warn", msg: `Clear failed: ${err?.message || String(err)}` });
    } finally {
      setGhBusy("");
    }
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Automatically generate clean compiled servicesOffer paragraph
    const compiledOffer = [
      offerWho ? `[TARGET CLIENT] ${offerWho}` : "",
      offerWhat ? `[WHAT YOU OFFER] ${offerWhat}` : "",
      offerWhy ? `[WHY YOU STARTED] ${offerWhy}` : "",
      offerWhere ? `[CHANNELS/OPERATIONS] ${offerWhere}` : "",
      offerHow ? `[PROBLEM SOLVE MECHANISM] ${offerHow}` : ""
    ].filter(Boolean).join("\n\n");

    updateUserProfile({
      displayName: name,
      role,
      companyOffer: compiledOffer || offer,
      onboardingData: {
        fullName,
        businessName,
        isRegistered,
        operatingHours,
        websiteUrl,
        socialLinks,
        servicesOffer: compiledOffer || servicesOffer || offer || "",
        offerWho,
        offerWhat,
        offerWhy,
        offerWhere,
        offerHow,
        workDemos: githubRepoUrl,
        startChannels,
        githubRepoUrl,
        landingPageUrl,
      }
    });
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskText.trim()) return;
    addTask({
      task: newTaskText,
      priority: newPriority,
      channel: newTaskChannel
    });
    setNewTaskText("");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 text-left items-stretch">
      {/* Profile & Offer Section */}
      <div className="lg:col-span-2 flex flex-col gap-6">
        <div className="bg-canvas border-2 border-ink p-6 sm:p-8 shadow-[4px_4px_0px_0px_rgba(7,7,7,1)]">
          <div className="flex justify-between items-center mb-6 pb-2 border-b-2 border-ink">
            <h3 className="font-display font-extrabold text-xl uppercase tracking-wide flex items-center gap-2">
              <User size={20} className="text-hyper-pink" />
              UserProfile &amp; Target Offer
            </h3>
            <span className="font-mono text-xs bg-hyper-lime text-ink py-0.5 px-2 border border-ink shadow-[1px_1px_0px_0px_rgba(7,7,7,1)] uppercase">
              COGNITIVE LEVEL A
            </span>
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-xs font-bold uppercase text-ink-muted mb-1">DisplayName / Identifier</label>
                <input 
                  type="text" 
                  value={name} 
                  onChange={(e) => setName(e.target.value)} 
                  className="w-full p-3 border-2 border-ink bg-surface focus:bg-canvas text-ink font-mono text-sm focus:outline-none"
                  placeholder="e.g. creativesolopreneur"
                />
              </div>

              <div>
                <label className="block font-mono text-xs font-bold uppercase text-ink-muted mb-1">Company Role</label>
                <select 
                  value={role} 
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full p-3 border-2 border-ink bg-surface focus:bg-canvas text-ink font-mono text-sm focus:outline-none cursor-pointer"
                >
                  <option value="SOLOPRENEUR">SOLOPRENEUR</option>
                  <option value="FOUNDER">FOUNDER</option>
                  <option value="ENGINEER_CREATOR">ENGINEER &amp; CREATOR</option>
                  <option value="SaaS_CEO">SaaS CEO / DIRECTOR</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs font-bold uppercase text-ink-muted mb-1">Defining Your Offer (MVP / Value Proposition)</label>
              <textarea 
                rows={4}
                value={offer} 
                onChange={(e) => setOffer(e.target.value)} 
                className="w-full p-4 border-2 border-ink bg-surface focus:bg-canvas text-ink font-sans text-sm leading-relaxed focus:outline-none"
                placeholder="We automate workflows directly in the developer's source code without UI fatigue or webhooks..."
              />
              <span className="font-mono text-[10px] text-ink-muted leading-tight block mt-1">
                Tip: If you aren't sure, ask the AI Co-Pilot on the <strong>AI Desk</strong>. Tell it: &quot;Help me define my business offer&quot; or &quot;Optimize my value proposition&quot;. It can revise this field automatically.
              </span>
            </div>

            <button 
              type="submit" 
              className="px-6 py-3 bg-ink text-canvas hover:bg-hyper-pink hover:text-canvas border-2 border-ink font-display font-bold uppercase shadow-[3px_3px_0px_0px_rgba(7,7,7,1)] active:translate-x-0.5 active:translate-y-0.5"
            >
              Update Primary Settings
            </button>
          </form>
        </div>

        {/* Onboarding & ICP Questionnaire Answers */}
        <div className="bg-canvas border-2 border-ink p-6 sm:p-8 shadow-[4px_4px_0px_0px_rgba(7,7,7,1)]">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6 pb-2 border-b-2 border-ink">
            <div>
              <h3 className="font-display font-extrabold text-xl uppercase tracking-wide flex items-center gap-2">
                <Sparkles size={20} className="text-hyper-pink" />
                Step-by-Step Onboarding Data
              </h3>
              <p className="font-mono text-[9px] text-ink-muted uppercase mt-0.5">Edit your onboarding fields and Ideal Customer Profile anytime.</p>
            </div>
            {onOpenOnboarding && (
              <button
                type="button"
                onClick={onOpenOnboarding}
                className="font-mono text-[11px] font-bold py-1.5 px-3 bg-hyper-lime border border-ink hover:bg-hyper-pink hover:text-canvas cursor-pointer uppercase text-center shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] active:shadow-none active:translate-x-0.5 active:translate-y-0.5"
              >
                Relaunch Setup Wizard
              </button>
            )}
          </div>

          <form onSubmit={handleSaveProfile} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-xs font-bold uppercase text-ink-muted mb-1.5">User's Full Name</label>
                <input 
                  type="text" 
                  value={fullName} 
                  onChange={(e) => setFullName(e.target.value)} 
                  className="w-full p-3 border-2 border-ink bg-surface focus:bg-canvas text-ink font-mono text-sm focus:outline-none"
                  placeholder="Will Creative"
                />
              </div>

              <div>
                <label className="block font-mono text-xs font-bold uppercase text-ink-muted mb-1.5">Business Name (If Any)</label>
                <input 
                  type="text" 
                  value={businessName} 
                  onChange={(e) => setBusinessName(e.target.value)} 
                  className="w-full p-3 border-2 border-ink bg-surface focus:bg-canvas text-ink font-mono text-sm focus:outline-none"
                  placeholder="Sellr AI"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-xs font-bold uppercase text-ink-muted mb-1.5">Legal Standing / Registration</label>
                <select 
                  value={isRegistered} 
                  onChange={(e: any) => setIsRegistered(e.target.value)}
                  className="w-full p-3 border-2 border-ink bg-surface focus:bg-canvas text-ink font-mono text-sm focus:outline-none cursor-pointer"
                >
                  <option value="">-- NOT SPECIFIED --</option>
                  <option value="registered">REGISTERED BUSINESS (LLC/CORP)</option>
                  <option value="unregistered">UNREGISTERED / BOOTSTRAPPED</option>
                  <option value="not_sure">NOT SURE / INDEPENDENT DEVELOPER</option>
                </select>
              </div>

              <div>
                <label className="block font-mono text-xs font-bold uppercase text-ink-muted mb-1.5">Operating Hours</label>
                <input 
                  type="text" 
                  value={operatingHours} 
                  onChange={(e) => setOperatingHours(e.target.value)} 
                  className="w-full p-3 border-2 border-ink bg-surface focus:bg-canvas text-ink font-mono text-sm focus:outline-none"
                  placeholder="9 AM - 5 PM UTC, Mon-Fri"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-mono text-xs font-bold uppercase text-ink-muted mb-1.5">Website URL</label>
                <input 
                  type="url" 
                  value={websiteUrl} 
                  onChange={(e) => setWebsiteUrl(e.target.value)} 
                  className="w-full p-3 border-2 border-ink bg-surface focus:bg-canvas text-ink font-mono text-sm focus:outline-none"
                  placeholder="https://sellr.ai"
                />
              </div>

              <div>
                <label className="block font-mono text-xs font-bold uppercase text-ink-muted mb-1.5">Landing Page URL</label>
                <input 
                  type="url" 
                  value={landingPageUrl} 
                  onChange={(e) => setLandingPageUrl(e.target.value)} 
                  className="w-full p-3 border-2 border-ink bg-surface focus:bg-canvas text-ink font-mono text-sm focus:outline-none"
                  placeholder="https://sellr.ai/pricing"
                />
              </div>
            </div>

             <div className="space-y-4">
              <span className="block font-mono text-xs font-bold uppercase text-ink bg-hyper-lime/10 px-2 py-1 border border-hyper-lime/20 inline-block">
                SERVICES &amp; TARGET OFFER BLUEPRINT
              </span>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-xs font-bold uppercase text-ink-muted mb-1 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-hyper-pink rounded-full" />
                    WHO is your Ideal Customer Profile (ICP)?
                  </label>
                  <textarea 
                    rows={3}
                    value={offerWho} 
                    onChange={(e) => setOfferWho(e.target.value)} 
                    className="w-full p-3 border-2 border-ink bg-surface focus:bg-canvas text-ink font-sans text-sm leading-relaxed focus:outline-none"
                    placeholder="e.g. Developers and indie hackers with live projects"
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs font-bold uppercase text-ink-muted mb-1 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-hyper-blue rounded-full" />
                    WHAT do you offer/serve them?
                  </label>
                  <textarea 
                    rows={3}
                    value={offerWhat} 
                    onChange={(e) => setOfferWhat(e.target.value)} 
                    className="w-full p-3 border-2 border-ink bg-surface focus:bg-canvas text-ink font-sans text-sm leading-relaxed focus:outline-none"
                    placeholder="e.g. A micro-CRM targeting programmatic emails"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block font-mono text-xs font-bold uppercase text-ink-muted mb-1 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-hyper-lime rounded-full" />
                    WHY did you start this project?
                  </label>
                  <textarea 
                    rows={3}
                    value={offerWhy} 
                    onChange={(e) => setOfferWhy(e.target.value)} 
                    className="w-full p-3 border-2 border-ink bg-surface focus:bg-canvas text-ink font-sans text-sm leading-relaxed focus:outline-none"
                    placeholder="e.g. I hate manual sales outreach and wanted programmatic options"
                  />
                </div>

                <div>
                  <label className="block font-mono text-xs font-bold uppercase text-ink-muted mb-1 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-hyper-pink rounded-full" />
                    WHERE is their pain felt or where do they hang out?
                  </label>
                  <textarea 
                    rows={3}
                    value={offerWhere} 
                    onChange={(e) => setOfferWhere(e.target.value)} 
                    className="w-full p-3 border-2 border-ink bg-surface focus:bg-canvas text-ink font-sans text-sm leading-relaxed focus:outline-none"
                    placeholder="e.g. On tech subreddits and developer forums"
                  />
                </div>
              </div>

              <div>
                <label className="block font-mono text-xs font-bold uppercase text-ink-muted mb-1 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-hyper-blue rounded-full anim-pulse" />
                  HOW does your product solve their core problem?
                </label>
                <textarea 
                  rows={3}
                  value={offerHow} 
                  onChange={(e) => setOfferHow(e.target.value)} 
                  className="w-full p-3 border-2 border-ink bg-surface focus:bg-canvas text-ink font-sans text-sm leading-relaxed focus:outline-none"
                  placeholder="e.g. By scraping code metrics and generating personalized reviews that translate to signups"
                />
              </div>
            </div>

            <div>
              <label className="block font-mono text-xs font-bold uppercase text-ink-muted mb-1.5">GitHub Repository Link</label>
              <input 
                type="text" 
                value={githubRepoUrl} 
                onChange={(e) => setGithubRepoUrl(e.target.value)} 
                className="w-full p-3 border-2 border-ink bg-surface focus:bg-canvas text-ink font-mono text-sm focus:outline-none"
                placeholder="github.com/willcreative/sellr-core"
              />
            </div>

            <div>
              <span className="block font-mono text-xs font-bold uppercase text-ink-muted mb-2">Primary Client Acquisition Channels</span>
              <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2 cursor-pointer font-sans text-xs text-ink uppercase select-none">
                  <input 
                    type="checkbox" 
                    checked={startChannels.includes("Cold Email")} 
                    onChange={() => {
                      if (startChannels.includes("Cold Email")) {
                        setStartChannels(startChannels.filter(c => c !== "Cold Email"));
                      } else {
                        setStartChannels([...startChannels, "Cold Email"]);
                      }
                    }}
                    className="w-4 h-4 rounded-none border-2 border-ink bg-surface cursor-pointer text-hyper-pink"
                  />
                  <span>Cold Email Outreach</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer font-sans text-xs text-ink uppercase select-none">
                  <input 
                    type="checkbox" 
                    checked={startChannels.includes("Social Media")} 
                    onChange={() => {
                      if (startChannels.includes("Social Media")) {
                        setStartChannels(startChannels.filter(c => c !== "Social Media"));
                      } else {
                        setStartChannels([...startChannels, "Social Media"]);
                      }
                    }}
                    className="w-4 h-4 rounded-none border-2 border-ink bg-surface cursor-pointer text-hyper-blue"
                  />
                  <span>Social Media (Reddit, LinkedIn)</span>
                </label>
              </div>
            </div>

            <button 
              type="submit" 
              className="px-6 py-3 bg-ink text-canvas hover:bg-hyper-lime hover:text-ink border-2 border-ink font-display font-bold uppercase shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] active:translate-x-0.5 active:translate-y-0.5 flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Sparkles size={16} />
              Save All Profile &amp; Onboarding Answers
            </button>
          </form>
        </div>

        {/* Integration Credentials status */}
        <div className="bg-canvas border-2 border-ink p-6 sm:p-8 shadow-[4px_4px_0px_0px_rgba(7,7,7,1)]">
          <div className="flex justify-between items-center mb-6 pb-2 border-b-2 border-ink">
            <h3 className="font-display font-extrabold text-xl uppercase tracking-wide flex items-center gap-2">
              <Settings size={20} className="text-hyper-blue" />
              Connected Marketing Channels
            </h3>
            <span className="font-mono text-xs text-ink-muted">PLATFORM STATUS</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* LinkedIn Connection */}
            <div className={`border-2 border-ink p-4 shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] flex flex-col justify-between ${userSettings.linkedinConnected ? "bg-hyper-blue/10" : "bg-surface"}`}>
              <div className="flex justify-between items-start mb-2">
                <span className="text-hyper-blue p-1.5 border border-ink bg-canvas"><Linkedin size={20} /></span>
                <span className={`font-mono text-[9px] px-2 py-0.5 border font-bold ${userSettings.linkedinConnected ? "bg-hyper-lime text-ink border-ink" : "bg-surface hover:bg-canvas border-dashed"}`}>
                  {userSettings.linkedinConnected ? "CONNECTED" : "OFFLINE"}
                </span>
              </div>
              <p className="font-display font-bold uppercase text-sm mt-2 text-ink">LinkedIn Integration</p>
              <button 
                onClick={() => updateUserSettings({ linkedinConnected: !userSettings.linkedinConnected })}
                className="font-mono text-[10px] font-bold py-1 bg-canvas border border-ink hover:bg-hyper-lime cursor-pointer uppercase text-center mt-3"
              >
                {userSettings.linkedinConnected ? "Disconnect Pipeline" : "Connect Channel"}
              </button>
            </div>

            {/* Reddit Connection */}
            <div className={`border-2 border-ink p-4 shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] flex flex-col justify-between ${userSettings.redditConnected ? "bg-hyper-orange/10" : "bg-surface"}`}>
              <div className="flex justify-between items-start mb-2">
                <span className="text-hyper-orange p-1.5 border border-ink bg-canvas">
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M24 11.5c0-1.65-1.35-3-3-3-.96 0-1.86.48-2.42 1.24-1.64-1-3.75-1.64-5.99-1.72l1.21-3.8 3.28.71c0 1.05.85 1.9 1.9 1.9 1.05 0 1.9-.85 1.9-1.9s-.85-1.9-1.9-1.9c-.83 0-1.54.54-1.79 1.29l-3.61-.78c-.28-.06-.57.11-.64.39l-1.39 4.37c-2.3.04-4.46.68-6.14 1.7-.55-.74-1.44-1.21-2.43-1.21-1.65 0-3 1.35-3 3 0 1.08.57 2.02 1.43 2.56-.05.29-.08.58-.08.88 0 3.86 4.43 7 9.88 7s9.88-3.14 9.88-7c0-.3-.03-.59-.08-.87.84-.54 1.41-1.47 1.41-2.55zm-16 1.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5-1.5-.67-1.5-1.5.67-1.5 1.5-1.5zm8.95 5.58c-1.12 1.12-3.23 1.21-3.45 1.21-.21 0-2.33-.09-3.45-1.21-.1-.1-.1-.26 0-.36.1-.1.26-.1.36 0 .89.89 2.61.99 3.09.99.48 0 2.2-.1 3.09-.99.1-.1.26-.1.36 0s.1.26 0 .36zm-.45-2.58c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
                  </svg>
                </span>
                <span className={`font-mono text-[9px] px-2 py-0.5 border font-bold ${userSettings.redditConnected ? "bg-hyper-lime text-ink border-ink" : "bg-surface hover:bg-canvas border-dashed"}`}>
                  {userSettings.redditConnected ? "CONNECTED" : "OFFLINE"}
                </span>
              </div>
              <p className="font-display font-bold uppercase text-sm mt-2 text-ink">Reddit Integration</p>
              <button 
                onClick={() => updateUserSettings({ redditConnected: !userSettings.redditConnected })}
                className="font-mono text-[10px] font-bold py-1 bg-canvas border border-ink hover:bg-hyper-lime cursor-pointer uppercase text-center mt-3"
              >
                {userSettings.redditConnected ? "Disconnect Pipeline" : "Connect Channel"}
              </button>
            </div>

            {/* Cold Email Outreach Connection */}
            <div className={`border-2 border-ink p-4 shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] flex flex-col justify-between ${userSettings.emailCampaignsActive ? "bg-hyper-pink/10" : "bg-surface"}`}>
              <div className="flex justify-between items-start mb-2">
                <span className="text-hyper-pink p-1.5 border border-ink bg-canvas"><Mail size={20} /></span>
                <span className={`font-mono text-[9px] px-2 py-0.5 border font-bold ${userSettings.emailCampaignsActive ? "bg-hyper-lime text-ink border-ink" : "bg-surface hover:bg-canvas border-dashed"}`}>
                  {userSettings.emailCampaignsActive ? "ACTIVE" : "OFFLINE"}
                </span>
              </div>
              <p className="font-display font-bold uppercase text-sm mt-2 text-ink">Cold Email Blitz</p>
              <button 
                onClick={() => updateUserSettings({ emailCampaignsActive: !userSettings.emailCampaignsActive })}
                className="font-mono text-[10px] font-bold py-1 bg-canvas border border-ink hover:bg-hyper-lime cursor-pointer uppercase text-center mt-3"
              >
                {userSettings.emailCampaignsActive ? "Deactivate Engine" : "Activate Engine"}
              </button>
            </div>
          </div>
        </div>

        {/* GitHub Connection card - powers the deep repo analyzer */}
        <div className="bg-canvas border-2 border-ink p-6 sm:p-8 shadow-[4px_4px_0px_0px_rgba(7,7,7,1)]">
          <div className="flex justify-between items-center mb-4 pb-2 border-b-2 border-ink">
            <h3 className="font-display font-extrabold text-xl uppercase tracking-wide flex items-center gap-2">
              <Github size={20} className="text-ink" />
              GitHub Connection
            </h3>
            <span className={`font-mono text-[10px] px-2 py-0.5 border-2 border-ink font-bold uppercase ${
              ghPatPresent ? "bg-hyper-lime text-ink" : "bg-surface text-ink-muted border-dashed"
            }`}>
              {ghPatPresent ? (ghPatLogin ? `LINKED · @${ghPatLogin}` : "LINKED") : "PUBLIC ONLY"}
            </span>
          </div>

          <p className="font-sans text-xs text-ink-muted mb-4 leading-relaxed">
            Optional. Add a GitHub Personal Access Token to analyze your private repos and lift the public 60/hr rate limit to 5,000/hr. We only need <span className="font-mono font-bold">repo: read</span> scope (or <span className="font-mono font-bold">public_repo</span> for public-only). The token is stored under your user document, gated by Firestore rules, and only sent to your own backend.
          </p>

          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type={ghShowPat ? "text" : "password"}
                value={ghPatInput}
                onChange={(e) => setGhPatInput(e.target.value)}
                placeholder={ghPatPresent ? "•••• Token already saved. Paste a new one to replace." : "ghp_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"}
                spellCheck={false}
                autoComplete="off"
                className="flex-1 p-3 border-2 border-ink bg-surface focus:bg-canvas text-ink font-mono text-xs focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setGhShowPat(s => !s)}
                title={ghShowPat ? "Hide token" : "Reveal token"}
                className="px-3 border-2 border-ink bg-surface hover:bg-canvas cursor-pointer"
              >
                {ghShowPat ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleSaveGhPat}
                disabled={ghBusy !== "" || !ghPatInput.trim()}
                className="px-4 py-2 bg-ink text-canvas hover:bg-hyper-lime hover:text-ink border-2 border-ink font-display font-bold text-xs uppercase shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] active:translate-x-0.5 active:translate-y-0.5 cursor-pointer disabled:opacity-50 flex items-center gap-2"
              >
                {ghBusy === "saving" ? <RefreshCcw size={12} className="animate-spin" /> : <ShieldCheck size={12} />}
                {ghBusy === "saving" ? "Saving..." : "Verify & Save"}
              </button>

              <button
                type="button"
                onClick={handleTestGhPat}
                disabled={ghBusy !== "" || (!ghPatInput.trim() && !ghPatPresent)}
                className="px-4 py-2 bg-surface text-ink hover:bg-hyper-blue/15 border-2 border-ink font-display font-bold text-xs uppercase cursor-pointer disabled:opacity-50 flex items-center gap-2"
              >
                {ghBusy === "testing" ? <RefreshCcw size={12} className="animate-spin" /> : <CheckCircle2 size={12} />}
                Test Connection
              </button>

              {ghPatPresent && (
                <button
                  type="button"
                  onClick={handleClearGhPat}
                  disabled={ghBusy !== ""}
                  className="px-4 py-2 bg-surface text-ink hover:bg-hyper-pink hover:text-canvas border-2 border-ink font-display font-bold text-xs uppercase cursor-pointer disabled:opacity-50 flex items-center gap-2"
                >
                  {ghBusy === "clearing" ? <RefreshCcw size={12} className="animate-spin" /> : <Trash2 size={12} />}
                  Disconnect
                </button>
              )}
            </div>

            {ghStatus && (
              <div className={`p-3 border-2 font-mono text-[11px] leading-relaxed ${
                ghStatus.tone === "ok" ? "bg-hyper-lime/15 border-hyper-lime text-ink" :
                ghStatus.tone === "warn" ? "bg-hyper-pink/10 border-hyper-pink text-ink" :
                "bg-hyper-blue/10 border-hyper-blue text-ink"
              }`}>
                {ghStatus.msg}
              </div>
            )}

            <p className="font-mono text-[10px] text-ink-muted leading-tight">
              Generate a fine-grained token at <span className="underline">github.com/settings/personal-access-tokens</span> with read access to the repos you want to analyze.
            </p>
          </div>
        </div>
      </div>

      {/* Actionable tasks assigned from metrics */}
      <div className="lg:col-span-1 flex flex-col">
        <div className="bg-canvas border-2 border-ink p-6 shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] h-full flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center mb-6 pb-2 border-b-2 border-ink">
              <h3 className="font-display font-extrabold text-lg uppercase tracking-wider flex items-center gap-2">
                <ListTodo size={18} className="text-hyper-lime" />
                Actionable Tasks
              </h3>
              <span className="font-mono text-xs bg-ink text-canvas py-0.5 px-2 font-bold uppercase">
                {tasks.filter(t => t.status === "Pending").length} Alert
              </span>
            </div>

            <p className="font-sans text-xs text-ink-muted mb-4 leading-snug">
              Growth advice and concrete exercises assigned by the AI assistant directly computed from performance click metrics.
            </p>

            {/* Micro-Form inside sidebar to add items manually */}
            <form onSubmit={handleAddTask} className="mb-6 p-3 border-2 border-dashed border-ink bg-surface/50 space-y-3">
              <span className="font-mono text-[9px] font-bold text-hyper-pink uppercase">[ CUSTOM RECOMMENDATION TASK ]</span>
              <input 
                type="text" 
                value={newTaskText} 
                onChange={(e) => setNewTaskText(e.target.value)} 
                className="w-full p-2 border border-ink bg-canvas focus:bg-surface text-ink font-sans text-xs focus:outline-none"
                placeholder="Target r/Saas with structured text..."
                required
              />
              <div className="grid grid-cols-2 gap-2">
                <select 
                  value={newPriority} 
                  onChange={(ev: any) => setNewPriority(ev.target.value)}
                  className="w-full p-1.5 border border-ink bg-canvas text-ink font-mono text-[10px] focus:outline-none cursor-pointer"
                >
                  <option value="HIGH">HIGH</option>
                  <option value="MEDIUM">MEDIUM</option>
                  <option value="LOW">LOW</option>
                </select>
                <input 
                  type="text" 
                  value={newTaskChannel} 
                  onChange={(e) => setNewTaskChannel(e.target.value)} 
                  className="w-full p-1.5 border border-ink bg-canvas text-ink font-mono text-[10px] focus:outline-none"
                  placeholder="Channel" 
                />
              </div>
              <button 
                type="submit" 
                className="w-full py-1.5 bg-ink text-canvas hover:bg-hyper-lime hover:text-ink font-mono text-[10px] font-bold uppercase tracking-wider transition-colors"
              >
                Create Task
              </button>
            </form>

            {/* List of active actionable tasks */}
            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-2 scrollbar-none">
              {tasks.map((task) => (
                <div 
                  key={task.id}
                  onClick={() => toggleTaskStatus(task.id)}
                  className={`border-2 border-ink p-3.5 shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] flex gap-2.5 transition-all cursor-pointer hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_rgba(7,7,7,1)] ${
                    task.status === "Completed" ? "bg-hyper-lime/10 border-dashed" : "bg-canvas"
                  }`}
                >
                  <div className="pt-0.5">
                    {task.status === "Completed" ? (
                      <CheckCircle2 size={16} className="text-hyper-pink" />
                    ) : (
                      <div className="w-4 h-4 rounded-none border-2 border-ink bg-surface" />
                    )}
                  </div>
                  <div className="text-left flex-1 min-w-0">
                    <p className={`font-sans text-xs font-bold leading-snug break-words ${task.status === "Completed" ? "line-through text-ink-muted" : "text-ink"}`}>
                      {task.task}
                    </p>
                    <div className="flex gap-2 mt-1.5 items-center">
                      <span className={`font-mono text-[8px] px-1 py-0.2 border border-ink font-black uppercase text-canvas ${
                        task.priority === "HIGH" ? "bg-hyper-pink" : task.priority === "MEDIUM" ? "bg-hyper-orange" : "bg-hyper-blue"
                      }`}>
                        {task.priority} Priority
                      </span>
                      <span className="font-mono text-[9px] text-ink-muted uppercase">{task.channel}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
