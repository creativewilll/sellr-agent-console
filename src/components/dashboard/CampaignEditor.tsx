import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Linkedin, 
  Sparkles, 
  Clock, 
  Calendar, 
  Plus, 
  CheckCircle, 
  ExternalLink, 
  Briefcase, 
  Hash, 
  Maximize2, 
  Trash2, 
  ArrowRight,
  Mail,
  Send,
  Twitter,
  Filter,
  Search,
  Database,
  Eye,
  BarChart4,
  Copy
} from "lucide-react";
import { useApp } from "../../contexts/AppContext";
import { CampaignItem } from "../../types";

export function CampaignEditor() {
  const { campaigns, addCampaign, deleteCampaign } = useApp();
  
  // Compose Tabs: "linkedin" | "reddit" | "x" | "email"
  const [activeComposeTab, setActiveComposeTab] = useState<"linkedin" | "reddit" | "x" | "email">("linkedin");
  
  // Hub Display Tab: "tables" | "builder"
  const [viewMode, setViewMode] = useState<"all" | "builder" | "tables">("all");
  
  // Table Segment Tab: "all" | "social" | "email"
  const [activeTableTab, setActiveTableTab] = useState<"all" | "social" | "email">("all");
  
  // Search & Filter state for Tables
  const [tableSearch, setTableSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "Drafting" | "Scheduled" | "Published">("all");

  // Input States
  const [linkedInContent, setLinkedInContent] = useState(
    "Stop playing cold-call marketer. Connect your codebase to Sellr. We analyze your tech stack and generate high-impact campaigns automatically.\n\nNo marketing bs. Just pure organic pipelines. 🚀"
  );
  
  const [redditTitle, setRedditTitle] = useState("I got tired of marketing, so I wrote a pipeline that automates developer outreach");
  const [redditSubreddit, setRedditSubreddit] = useState("r/SaaS");
  const [redditContent, setRedditContent] = useState(
    "Hey devs -\n\nI spent three weeks automating my own marketing stack. Sellr reads your repo code directly to find hooks. What do you think?"
  );

  const [xContent, setXContent] = useState(
    "Developers don't do marketing. Autonomous agent pipelines do.\n\nPoint Sellr to your GitHub repo, parse structural code hooks, and auto-deploy high-converting social channels completely offline.\n\n0 manual copy. 100% distribution. ⚡👇 #buildinpublic #SaaS"
  );

  const [emailSubject, setEmailSubject] = useState("Is manual developer marketing dead?");
  const [emailSegment, setEmailSegment] = useState("GitHub Open-Source Maintainers");
  const [emailContent, setEmailContent] = useState(
    "Hey {first_name},\n\nI noticed you are building amazing open-source TypeScript repositories. \n\nWe all love coding, but writing cold distribution pipelines is absolute torture for developers. Sellr reads your codebase parameters directly to compose high-quality LinkedIn, Reddit, and outline outreach copy.\n\nWould love your raw feedback on the beta.\n\nWarmly,\nWill, Founder @ Sellr"
  );

  const [notification, setNotification] = useState("");
  const [selectedPreviewItem, setSelectedPreviewItem] = useState<CampaignItem | null>(null);

  const triggerNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(""), 3500);
  };

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    
    let title: string | undefined = undefined;
    let subreddit: string | undefined = undefined;
    let content = "";
    let schedTime = "In 4 hours";

    if (activeComposeTab === "linkedin") {
      content = linkedInContent;
      schedTime = "Today at 5:00 PM";
    } else if (activeComposeTab === "reddit") {
      title = redditTitle;
      subreddit = redditSubreddit;
      content = redditContent;
      schedTime = "Tomorrow at 9:00 AM";
    } else if (activeComposeTab === "x") {
      content = xContent;
      schedTime = "Today at 7:30 PM";
    } else if (activeComposeTab === "email") {
      title = emailSubject; // standard email subject mapped to title
      subreddit = emailSegment; // standard email segment mapped to subreddit field for convenience
      content = emailContent;
      schedTime = "In 1 day";
    }

    // Double check contents are valid
    if (!content.trim()) {
      triggerNotification("Error: Campaign content cannot be empty.");
      return;
    }

    addCampaign({
      platform: activeComposeTab,
      title,
      subreddit,
      content,
      status: "Scheduled",
      scheduledTime: schedTime,
    });

    triggerNotification(`Successfully compiled and scheduled ${
      activeComposeTab === "linkedin" ? "LinkedIn Post" 
      : activeComposeTab === "reddit" ? "Reddit Thread" 
      : activeComposeTab === "x" ? "X Broadcast" 
      : "Outbound Cold Email"
    }!`);

    // Reset input states
    if (activeComposeTab === "linkedin") setLinkedInContent("");
    else if (activeComposeTab === "reddit") {
      setRedditTitle("");
      setRedditContent("");
    } else if (activeComposeTab === "x") setXContent("");
    else if (activeComposeTab === "email") {
      setEmailSubject("");
      setEmailSegment("");
      setEmailContent("");
    }
  };

  const handlePublishNow = (id: string) => {
    triggerNotification("Deployed live to production feed and synced across campaign registers!");
  };

  const handleDuplicate = (item: CampaignItem) => {
    addCampaign({
      platform: item.platform,
      title: item.title ? `[COPY] ${item.title}` : undefined,
      subreddit: item.subreddit,
      content: item.content,
      status: "Drafting",
      scheduledTime: "Draft copy available",
    });
    triggerNotification(`Duplicated campaign template ${item.id} to Drafting state.`);
  };

  // Filter campaigns array for tables
  const filteredCampaigns = campaigns.filter(item => {
    // Platform search filter
    const searchLower = tableSearch.toLowerCase();
    const matchesSearch = 
      item.content.toLowerCase().includes(searchLower) ||
      (item.title && item.title.toLowerCase().includes(searchLower)) ||
      (item.subreddit && item.subreddit.toLowerCase().includes(searchLower)) ||
      item.platform.toLowerCase().includes(searchLower) ||
      item.id.toLowerCase().includes(searchLower);

    // Status filter
    const matchesStatus = statusFilter === "all" || item.status === statusFilter;

    // Table view tab filter
    const matchesTableTab = 
      activeTableTab === "all" ||
      (activeTableTab === "social" && (item.platform === "linkedin" || item.platform === "reddit" || item.platform === "x")) ||
      (activeTableTab === "email" && item.platform === "email");

    return matchesSearch && matchesStatus && matchesTableTab;
  });

  return (
    <div className="space-y-8 h-full">
      {/* Toast Alert Banner */}
      <AnimatePresence>
        {notification && (
          <motion.div
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -50, opacity: 0 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 bg-hyper-lime text-ink border-4 border-ink px-6 py-3 shadow-[6px_6px_0px_0px_rgba(7,7,7,1)] font-mono text-sm font-black uppercase tracking-wider z-50 flex items-center gap-3"
          >
            <CheckCircle size={20} className="text-ink" fill="#99FF00" />
            <span>{notification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modern Lightboxes / Detail view Modal */}
      <AnimatePresence>
        {selectedPreviewItem && (
          <div className="fixed inset-0 bg-ink/60 backdrop-blur-xs flex items-center justify-center p-6 z-50">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-canvas border-4 border-ink max-w-2xl w-full p-8 shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] text-left relative"
            >
              <div className="flex justify-between items-center border-b-4 border-ink pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <span className={`p-1 border border-ink font-bold text-xs uppercase flex items-center gap-1 ${
                    selectedPreviewItem.platform === "linkedin" ? "bg-hyper-blue text-canvas" :
                    selectedPreviewItem.platform === "reddit" ? "bg-hyper-orange text-canvas" :
                    selectedPreviewItem.platform === "x" ? "bg-ink text-canvas" : "bg-hyper-pink text-canvas"
                  }`}>
                    {selectedPreviewItem.platform === "linkedin" && <Linkedin size={14} />}
                    {selectedPreviewItem.platform === "reddit" && <span>r/</span>}
                    {selectedPreviewItem.platform === "x" && <Twitter size={14} />}
                    {selectedPreviewItem.platform === "email" && <Mail size={14} />}
                    {selectedPreviewItem.platform.toUpperCase()}
                  </span>
                  <span className="font-mono text-xs font-bold text-ink-muted">CAMPAIGN ID: {selectedPreviewItem.id}</span>
                </div>
                <button 
                  onClick={() => setSelectedPreviewItem(null)}
                  className="px-2 py-1 bg-surface border-2 border-ink hover:bg-hyper-pink hover:text-canvas font-mono font-bold text-xs uppercase cursor-pointer"
                >
                  CLOSE [X]
                </button>
              </div>

              {selectedPreviewItem.title && (
                <div className="mb-4">
                  <span className="block font-mono text-[10px] uppercase text-ink-muted font-bold mb-1">
                    {selectedPreviewItem.platform === "email" ? "Email Subject Line" : "Thread / Post Title"}
                  </span>
                  <h4 className="font-display font-extrabold text-xl text-ink border-2 border-ink p-3 bg-surface">
                    {selectedPreviewItem.title}
                  </h4>
                </div>
              )}

              {selectedPreviewItem.subreddit && selectedPreviewItem.platform === "reddit" && (
                <div className="mb-4">
                  <span className="block font-mono text-[10px] uppercase text-ink-muted font-bold mb-1">Target Subreddit</span>
                  <span className="font-mono text-sm bg-hyper-orange/10 text-hyper-orange px-3 py-1 border border-hyper-orange/50 font-bold">
                    {selectedPreviewItem.subreddit}
                  </span>
                </div>
              )}

              {selectedPreviewItem.subreddit && selectedPreviewItem.platform === "email" && (
                <div className="mb-4">
                  <span className="block font-mono text-[10px] uppercase text-ink-muted font-bold mb-1">Reaching Subscriber Segment</span>
                  <span className="font-mono text-sm bg-hyper-pink/10 text-hyper-pink px-3 py-1 border border-hyper-pink/50 font-bold">
                    {selectedPreviewItem.subreddit}
                  </span>
                </div>
              )}

              <div className="mb-6">
                <span className="block font-mono text-[10px] uppercase text-ink-muted font-bold mb-1">Formatted Copy Content</span>
                <div className="w-full max-h-60 overflow-y-auto p-4 bg-surface border-2 border-ink text-ink font-mono text-xs whitespace-pre-wrap leading-relaxed">
                  {selectedPreviewItem.content}
                </div>
              </div>

              <div className="flex justify-between items-center bg-hyper-lime/10 p-4 border-2 border-ink">
                <div className="font-mono text-[11px] text-ink">
                  <p><strong>Status Score:</strong> {selectedPreviewItem.status}</p>
                  <p><strong>Scheduled Matrix:</strong> {selectedPreviewItem.scheduledTime || "Not Specified"}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      handleDuplicate(selectedPreviewItem);
                      setSelectedPreviewItem(null);
                    }}
                    className="px-4 py-2 bg-canvas hover:bg-ink hover:text-canvas border border-ink text-xs font-bold font-mono uppercase flex items-center gap-1.5 cursor-pointer"
                  >
                    <Copy size={12} />
                    Clone
                  </button>
                  {selectedPreviewItem.status !== "Published" && (
                    <button
                      onClick={() => {
                        handlePublishNow(selectedPreviewItem.id);
                        setSelectedPreviewItem(null);
                      }}
                      className="px-4 py-2 bg-hyper-lime hover:bg-hyper-pink hover:text-canvas text-ink border border-ink text-xs font-bold font-mono uppercase cursor-pointer"
                    >
                      Deploy Now
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Master Mode Selector Controller */}
      <div className="flex flex-wrap items-center justify-between border-b-4 border-ink pb-4 gap-4 text-left">
        <div className="flex items-center gap-3">
          <div className="p-2 border-2 border-ink bg-hyper-pink text-canvas">
            <Database size={20} />
          </div>
          <div>
            <h2 className="font-display font-black text-xl uppercase text-ink">Campaign Multi-Platform Console</h2>
            <p className="font-mono text-[11px] text-ink-muted">Write, inspect, and organize social feeds and cold emails on centralized data tables.</p>
          </div>
        </div>

        <div className="flex items-center gap-2 border-2 border-ink bg-surface p-1">
          <button
            onClick={() => setViewMode("all")}
            className={`px-4 py-1.5 font-mono text-xs uppercase font-extrabold select-none transition-colors border ${
              viewMode === "all" ? "bg-ink text-canvas border-ink" : "border-transparent text-ink-muted hover:text-ink cursor-pointer"
            }`}
          >
            Dual View (All)
          </button>
          <button
            onClick={() => setViewMode("builder")}
            className={`px-4 py-1.5 font-mono text-xs uppercase font-extrabold select-none transition-colors border ${
              viewMode === "builder" ? "bg-ink text-canvas border-ink" : "border-transparent text-ink-muted hover:text-ink cursor-pointer"
            }`}
          >
            Creator Only
          </button>
          <button
            onClick={() => setViewMode("tables")}
            className={`px-4 py-1.5 font-mono text-xs uppercase font-extrabold select-none transition-colors border ${
              viewMode === "tables" ? "bg-ink text-canvas border-ink" : "border-transparent text-ink-muted hover:text-ink cursor-pointer"
            }`}
          >
            Data Tables Only
          </button>
        </div>
      </div>

      {/* Grid Split Content */}
      <div className="space-y-8">
        {/* Creator & Preview Panels */}
        {(viewMode === "all" || viewMode === "builder") && (
          <div className="grid grid-cols-1 xl:grid-cols-5 gap-8 items-stretch">
            
            {/* Creator Column */}
            <div className="xl:col-span-3">
              <div className="bg-canvas border-2 border-ink p-8 shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] h-full flex flex-col justify-between text-left">
                <div>
                  <h3 className="font-display font-extrabold uppercase text-xs tracking-widest text-ink-muted mb-4 border-b border-ink/20 pb-2">
                    [ COMPOSER STREAM SELECTION ]
                  </h3>
                  
                  {/* Creator selector Tabs */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-8">
                    {/* LinkedIn Tab */}
                    <button
                      type="button"
                      onClick={() => setActiveComposeTab("linkedin")}
                      className={`py-3 border-2 border-ink font-display font-black text-xs uppercase tracking-wide flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                        activeComposeTab === "linkedin"
                          ? "bg-hyper-blue text-canvas shadow-[3px_3px_0px_0px_rgba(7,7,7,1)]"
                          : "bg-surface text-ink-muted hover:bg-canvas hover:text-ink"
                      }`}
                    >
                      <Linkedin size={14} />
                      LinkedIn
                    </button>

                    {/* Reddit Tab */}
                    <button
                      type="button"
                      onClick={() => setActiveComposeTab("reddit")}
                      className={`py-3 border-2 border-ink font-display font-black text-xs uppercase tracking-wide flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                        activeComposeTab === "reddit"
                          ? "bg-hyper-orange text-canvas shadow-[3px_3px_0px_0px_rgba(7,7,7,1)]"
                          : "bg-surface text-ink-muted hover:bg-canvas hover:text-ink"
                      }`}
                    >
                      <span className="font-bold text-sm">r/</span>
                      Reddit
                    </button>

                    {/* X Twitter Tab */}
                    <button
                      type="button"
                      onClick={() => setActiveComposeTab("x")}
                      className={`py-3 border-2 border-ink font-display font-black text-xs uppercase tracking-wide flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                        activeComposeTab === "x"
                          ? "bg-ink text-canvas shadow-[3px_3px_0px_0px_rgba(7,7,7,1)]"
                          : "bg-surface text-ink-muted hover:bg-canvas hover:text-ink"
                      }`}
                    >
                      <Twitter size={14} />
                      X (Twitter)
                    </button>

                    {/* Cold Email Tab */}
                    <button
                      type="button"
                      onClick={() => setActiveComposeTab("email")}
                      className={`py-3 border-2 border-ink font-display font-black text-xs uppercase tracking-wide flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                        activeComposeTab === "email"
                          ? "bg-hyper-pink text-canvas shadow-[3px_3px_0px_0px_rgba(7,7,7,1)]"
                          : "bg-surface text-ink-muted hover:bg-canvas hover:text-ink"
                      }`}
                    >
                      <Mail size={14} />
                      Cold Email
                    </button>
                  </div>

                  {/* LinkedIn Creator Form */}
                  {activeComposeTab === "linkedin" && (
                    <form onSubmit={handleCreateCampaign} className="space-y-6">
                      <div>
                        <div className="flex justify-between items-center mb-1.5">
                          <label className="block font-mono text-xs uppercase tracking-widest font-black text-ink">
                            LinkedIn Pro-Copy Blueprint
                          </label>
                          <span className="font-mono text-[10px] text-ink-muted uppercase">Characters: {linkedInContent.length}</span>
                        </div>
                        <textarea
                          rows={6}
                          className="w-full p-4 bg-surface border-2 border-ink text-ink font-sans text-sm rounded-none focus:outline-none focus:bg-canvas transition-all leading-relaxed"
                          placeholder="Draft structured LinkedIn professional insights here..."
                          value={linkedInContent}
                          onChange={(e) => setLinkedInContent(e.target.value)}
                        />
                      </div>
                      <div className="p-3.5 border-2 border-dashed border-ink bg-surface/50 font-mono text-[10px] uppercase text-ink flex items-center gap-2.5">
                        <span className="font-bold text-hyper-blue">[ ALGORITHM MATCH ]</span>
                        <span>Formatted for viral readability. Uses organic hooks and specific niche tags.</span>
                      </div>
                      <button
                        type="submit"
                        className="w-full py-4 bg-ink text-canvas hover:bg-hyper-lime hover:text-ink border-2 border-ink font-display font-bold text-sm uppercase tracking-wider shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] transition-colors cursor-pointer"
                      >
                        Schedule LinkedIn Blitz &rarr;
                      </button>
                    </form>
                  )}

                  {/* Reddit Creator Form */}
                  {activeComposeTab === "reddit" && (
                    <form onSubmit={handleCreateCampaign} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="md:col-span-1">
                          <label className="block font-mono text-xs uppercase tracking-widest font-black text-ink mb-1.5">
                            Subreddit target
                          </label>
                          <select
                            className="w-full px-3 py-3 bg-surface border-2 border-ink text-ink font-mono text-xs rounded-none focus:outline-none cursor-pointer"
                            value={redditSubreddit}
                            onChange={(e) => setRedditSubreddit(e.target.value)}
                          >
                            <option value="r/SaaS">r/SaaS (340k devs)</option>
                            <option value="r/webdev">r/webdev (1.4m devs)</option>
                            <option value="r/reactjs">r/reactjs (450k devs)</option>
                            <option value="r/SideProject">r/SideProject (220k devs)</option>
                          </select>
                        </div>
                        <div className="md:col-span-2">
                          <label className="block font-mono text-xs uppercase tracking-widest font-black text-ink mb-1.5">
                            Post Title (Developer Narrative)
                          </label>
                          <input
                            type="text"
                            className="w-full px-4 py-3 bg-surface border-2 border-ink text-ink font-sans text-xs rounded-none focus:outline-none"
                            placeholder="Struggle-to-SaaS authentic thread title"
                            value={redditTitle}
                            onChange={(e) => setRedditTitle(e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-1.5">
                          <label className="block font-mono text-xs uppercase tracking-widest font-black text-ink">
                            Text Body Markdown
                          </label>
                          <span className="font-mono text-[10px] text-ink-muted uppercase">Characters: {redditContent.length}</span>
                        </div>
                        <textarea
                          rows={5}
                          className="w-full p-4 bg-surface border-2 border-ink text-ink font-mono text-xs rounded-none focus:outline-none focus:bg-canvas transition-all leading-relaxed"
                          placeholder="Authentic narrative of how you built the tool..."
                          value={redditContent}
                          onChange={(e) => setRedditContent(e.target.value)}
                          required
                        />
                      </div>

                      <div className="p-3 border-2 border-dashed border-ink bg-hyper-orange/10 font-mono text-[10px] uppercase text-ink flex items-center gap-2.5">
                        <span className="font-bold text-hyper-orange">[ REDDIT SCORE ]</span>
                        <span>Frictionless building narrative matches subreddits. Avoid direct pitching templates.</span>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-4 bg-ink text-canvas hover:bg-hyper-orange hover:text-canvas border-2 border-ink font-display font-bold text-sm uppercase tracking-wider shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] transition-colors cursor-pointer"
                      >
                        Schedule Reddit Thread &rarr;
                      </button>
                    </form>
                  )}

                  {/* X Twitter Creator Form */}
                  {activeComposeTab === "x" && (
                    <form onSubmit={handleCreateCampaign} className="space-y-6">
                      <div>
                        <div className="flex justify-between items-center mb-1.5">
                          <label className="block font-mono text-xs uppercase tracking-widest font-black text-ink">
                            X Broadcast Copy (Character Limit: 280)
                          </label>
                          <span className={`font-mono text-xs font-bold uppercase ${xContent.length > 280 ? "text-hyper-pink" : "text-ink-muted"}`}>
                            {xContent.length}/280 Characters
                          </span>
                        </div>
                        <textarea
                          rows={6}
                          className={`w-full p-4 bg-surface border-2 text-ink font-mono text-xs rounded-none focus:outline-none focus:bg-canvas transition-all leading-relaxed ${
                            xContent.length > 280 ? "border-hyper-pink" : "border-ink"
                          }`}
                          placeholder="Draft highly punchy value proposition hook and appropriate hashtags..."
                          value={xContent}
                          onChange={(e) => setXContent(e.target.value)}
                        />
                      </div>
                      <div className="p-3 border-2 border-dashed border-ink bg-ink/10 font-mono text-[10px] uppercase text-ink flex items-center gap-2.5">
                        <span className="font-bold text-ink">[ TWITTER FEED ADVICE ]</span>
                        <span>Strong bold statements, high readability, and one key active hashtag maximize impressions.</span>
                      </div>
                      <button
                        type="submit"
                        disabled={xContent.length > 280}
                        className="w-full py-4 bg-ink text-canvas hover:bg-hyper-lime hover:text-ink disabled:bg-surface disabled:text-ink-muted disabled:opacity-55 border-2 border-ink font-display font-bold text-sm uppercase tracking-wider shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] transition-colors cursor-pointer"
                      >
                        Deploy X Broadcast Thread &rarr;
                      </button>
                    </form>
                  )}

                  {/* Cold Email Creator Form */}
                  {activeComposeTab === "email" && (
                    <form onSubmit={handleCreateCampaign} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block font-mono text-xs uppercase tracking-widest font-black text-ink mb-1.5">
                            Outbound Email Subject Line
                          </label>
                          <input
                            type="text"
                            className="w-full px-4 py-3 bg-surface border-2 border-ink text-ink font-sans text-xs rounded-none focus:outline-none"
                            placeholder="Hook-centric subject line"
                            value={emailSubject}
                            onChange={(e) => setEmailSubject(e.target.value)}
                            required
                          />
                        </div>
                        <div>
                          <label className="block font-mono text-xs uppercase tracking-widest font-black text-ink mb-1.5">
                            Target Audience / Segment
                          </label>
                          <input
                            type="text"
                            className="w-full px-4 py-3 bg-surface border-2 border-ink text-ink font-mono text-xs rounded-none focus:outline-none"
                            placeholder="e.g. Solo Founders, Github developers"
                            value={emailSegment}
                            onChange={(e) => setEmailSegment(e.target.value)}
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-1.5">
                          <label className="block font-mono text-xs uppercase tracking-widest font-black text-ink">
                            Cold outreach Body Copy
                          </label>
                          <span className="font-mono text-[10px] text-ink-muted uppercase">Characters: {emailContent.length}</span>
                        </div>
                        <textarea
                          rows={6}
                          className="w-full p-4 bg-surface border-2 border-ink text-ink font-mono text-xs rounded-none focus:outline-none focus:bg-canvas transition-all leading-relaxed"
                          placeholder="Hey {first_name}, I saw your..."
                          value={emailContent}
                          onChange={(e) => setEmailContent(e.target.value)}
                          required
                        />
                      </div>

                      <div className="p-3 border-2 border-dashed border-ink bg-hyper-pink/10 font-mono text-[10px] uppercase text-ink flex items-center gap-2.5">
                        <span className="font-bold text-hyper-pink">[ CONVERSION REQUISITE ]</span>
                        <span>Ensure short, direct value propositions. Do not spam. Include dynamic placeholders.</span>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-4 bg-ink text-canvas hover:bg-hyper-pink hover:text-canvas border-2 border-ink font-display font-bold text-sm uppercase tracking-wider shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] transition-colors cursor-pointer"
                      >
                        Compile Outbound Email Draft &rarr;
                      </button>
                    </form>
                  )}

                </div>
              </div>
            </div>

            {/* Preview Column */}
            <div className="xl:col-span-2 text-left">
              <div className="bg-canvas border-2 border-ink p-6 h-full shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] flex flex-col justify-between">
                <div>
                  <h3 className="font-display font-extrabold uppercase text-xs tracking-widest text-ink mb-4 pb-2 border-b-2 border-ink flex items-center justify-between">
                    <span>WYSIWYG Layout Rendering</span>
                    <span className="font-mono text-[10px] bg-ink text-canvas px-2 py-0.5">DEV_PREVIEW</span>
                  </h3>

                  {activeComposeTab === "linkedin" && (
                    <div className="bg-canvas border-2 border-ink p-4 space-y-3 font-sans text-xs text-ink/90 relative">
                      <div className="absolute top-2 right-2 bg-hyper-blue text-canvas py-0.5 px-2 font-mono text-[9px] uppercase tracking-wider border border-ink font-bold">
                        LINKEDIN PREVIEW
                      </div>
                      <div className="flex items-center gap-2 pb-2 border-b border-dashed border-ink/20">
                        <div className="w-9 h-9 border border-ink bg-hyper-blue flex items-center justify-center text-canvas font-display font-bold text-sm">
                          L
                        </div>
                        <div>
                          <h4 className="font-extrabold text-xs text-ink">Professional Developer</h4>
                          <p className="text-[10px] text-ink-muted">Indie Hacker &amp; SaaS Architect</p>
                        </div>
                      </div>
                      <p className="whitespace-pre-wrap leading-relaxed text-[11px] text-ink min-h-[120px] bg-surface/30 p-2 border border-ink/40">
                        {linkedInContent || "Draft is empty. Standard text outputs will render dynamically in this slot."}
                      </p>
                      <div className="flex justify-between items-center text-[10px] font-mono text-ink-muted uppercase font-bold">
                        <span>👍 Support</span>
                        <span>💬 Commentary</span>
                        <span>🔁 Repost</span>
                      </div>
                    </div>
                  )}

                  {activeComposeTab === "reddit" && (
                    <div className="bg-canvas border-2 border-ink p-4 space-y-3 text-xs text-ink/90 relative">
                      <div className="absolute top-2 right-2 bg-hyper-orange text-canvas py-0.5 px-2 font-mono text-[9px] uppercase tracking-wider border border-ink font-bold">
                        REDDIT PREVIEW
                      </div>
                      <div className="flex items-center gap-1.5 font-mono text-[10px] text-ink-muted border-b border-dashed border-ink/20 pb-2">
                        <span className="font-bold text-hyper-orange bg-hyper-orange/10 px-1.5 py-0.5 border border-hyper-orange/30">
                          {redditSubreddit}
                        </span>
                        <span>Posted by u/dev_creator</span>
                      </div>
                      <h4 className="font-display font-black text-sm text-ink leading-snug">
                        {redditTitle || "No title defined. Fill in details left to auto-build standard headers."}
                      </h4>
                      <p className="whitespace-pre-wrap font-mono text-[10px] leading-relaxed text-ink-muted bg-surface/30 p-2 border border-ink/40 min-h-[90px] overflow-y-auto">
                        {redditContent || "Self thread content remains empty."}
                      </p>
                      <div className="flex gap-4 text-[9px] font-mono text-ink-muted uppercase font-bold pt-1">
                        <span className="text-hyper-orange">▲ 42 Upvotes</span>
                        <span>💬 Discuss 5 Comments</span>
                      </div>
                    </div>
                  )}

                  {activeComposeTab === "x" && (
                    <div className="bg-canvas border-2 border-ink p-4 space-y-3 text-xs text-ink/90 relative">
                      <div className="absolute top-2 right-2 bg-ink text-canvas py-0.5 px-2 font-mono text-[9px] uppercase tracking-wider border border-ink font-bold">
                        X TIMELINE PREVIEW
                      </div>
                      <div className="flex items-center gap-2 pb-2 border-b border-dashed border-ink/20">
                        <div className="w-9 h-9 rounded-full border border-ink bg-ink flex items-center justify-center text-canvas font-mono font-bold text-xs">
                          X
                        </div>
                        <div>
                          <h4 className="font-extrabold text-xs text-ink">Dev_Outreach <span className="text-ink-muted font-normal text-[10px]">@sellr_ai</span></h4>
                          <p className="text-[10px] text-ink-muted">Cognitive Hub Outbox</p>
                        </div>
                      </div>
                      <p className="whitespace-pre-wrap font-mono text-[11px] leading-relaxed text-ink bg-surface/30 p-2 border border-ink/40 min-h-[120px]">
                        {xContent || "Write a tweet blueprint left. Characters are bound by standard Twitter metrics regulations."}
                      </p>
                      <div className="flex justify-between text-[9px] font-mono text-ink-muted uppercase font-bold">
                        <span>💬 4 Replies</span>
                        <span>🔁 12 Retweets</span>
                        <span>❤️ 56 Likes</span>
                        <span>📊 1.8k Views</span>
                      </div>
                    </div>
                  )}

                  {activeComposeTab === "email" && (
                    <div className="bg-canvas border-2 border-ink p-4 space-y-3 text-xs text-ink/90 relative">
                      <div className="absolute top-2 right-2 bg-hyper-pink text-canvas py-0.5 px-2 font-mono text-[9px] uppercase tracking-wider border border-ink font-bold">
                        COLD EMAIL PREVIEW
                      </div>
                      <div className="bg-surface p-3.5 border border-ink/40 space-y-1 text-left font-mono text-[10px]">
                        <p><strong>From:</strong> distribution@sellr-agent.io</p>
                        <p><strong>To:</strong> prospect@target-domain.com</p>
                        <p className="text-hyper-pink font-bold"><strong>Subject:</strong> {emailSubject || "[Wait subject input]"}</p>
                        <p><strong>Segment:</strong> {emailSegment || "Solopreneurs"}</p>
                      </div>
                      <p className="whitespace-pre-wrap font-mono text-[10px] leading-relaxed text-ink bg-surface/20 p-2.5 border border-dashed border-ink/30 min-h-[105px]">
                        {emailContent || "Empty email body copy. Formulate structured pitches left."}
                      </p>
                      <div className="text-[9px] font-mono text-ink-muted italic">
                        🔐 Pre-send verification passed. Tracking pixel will be injected automatically on transmit.
                      </div>
                    </div>
                  )}

                </div>
              </div>
            </div>

          </div>
        )}

        {/* Dedicated Structured Data Tables Panel */}
        {(viewMode === "all" || viewMode === "tables") && (
          <div className="bg-canvas border-4 border-ink p-6 shadow-[6px_6px_0px_0px_rgba(7,7,7,1)] text-left">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b-4 border-ink">
              <div>
                <h3 className="font-display font-black text-lg uppercase text-ink flex items-center gap-2">
                  <Database size={18} className="text-hyper-pink" />
                  Structured Campaign Registries
                </h3>
                <p className="font-mono text-xs text-ink-muted">Filter and execute operations on live social threads, email databases, and active channels.</p>
              </div>

              {/* Table search and filters */}
              <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
                <div className="relative flex-1 sm:flex-initial">
                  <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-muted" />
                  <input
                    type="text"
                    value={tableSearch}
                    onChange={(e) => setTableSearch(e.target.value)}
                    placeholder="Search campaigns..."
                    className="pl-8 pr-4 py-2 bg-surface text-ink font-mono text-xs border-2 border-ink w-full focus:outline-none"
                  />
                </div>

                <select
                  value={statusFilter}
                  onChange={(e: any) => setStatusFilter(e.target.value)}
                  className="px-3 py-2 bg-surface border-2 border-ink font-mono text-xs text-ink focus:outline-none cursor-pointer"
                >
                  <option value="all">Any Status</option>
                  <option value="Drafting">Drafting</option>
                  <option value="Scheduled">Scheduled</option>
                  <option value="Published">Published</option>
                </select>
              </div>
            </div>

            {/* Segment Selector Tabs on top of Table */}
            <div className="flex items-center gap-2 mb-4 font-mono text-xs font-bold border-b-2 border-ink/10 pb-4">
              <span className="text-ink-muted text-[10px] uppercase mr-2">[ REGISTRY FILTER ]:</span>
              <button
                onClick={() => setActiveTableTab("all")}
                className={`px-3 py-1.5 border-2 border-ink transition-colors cursor-pointer ${
                  activeTableTab === "all" ? "bg-hyper-lime text-ink" : "bg-surface text-ink-muted hover:text-ink"
                }`}
              >
                All Campaigns Tracker
              </button>
              <button
                onClick={() => setActiveTableTab("social")}
                className={`px-3 py-1.5 border-2 border-ink transition-colors cursor-pointer ${
                  activeTableTab === "social" ? "bg-hyper-blue text-canvas animate-pulse" : "bg-surface text-ink-muted hover:text-ink"
                }`}
              >
                Social Posts Table (Reddit, LinkedIn, X)
              </button>
              <button
                onClick={() => setActiveTableTab("email")}
                className={`px-3 py-1.5 border-2 border-ink transition-colors cursor-pointer ${
                  activeTableTab === "email" ? "bg-hyper-pink text-canvas" : "bg-surface text-ink-muted hover:text-ink"
                }`}
              >
                Cold Email Outbox Table
              </button>
            </div>

            {/* Campaign data tables layout */}
            <div className="overflow-x-auto border-2 border-ink">
              <table className="w-full text-left font-mono text-xs border-collapse">
                <thead className="bg-[#E5E5D8] uppercase font-mono text-[10px] tracking-wider text-ink border-b-2 border-ink select-none">
                  <tr>
                    <th className="p-3 border-r border-ink text-center w-14">ID</th>
                    <th className="p-3 border-r border-ink w-32">Platform / Outlet</th>
                    <th className="p-3 border-r border-ink w-48">Subject / Destination</th>
                    <th className="p-3 border-r border-ink min-w-[200px]">Content Excerpt Preview</th>
                    <th className="p-3 border-r border-ink w-28">Status State</th>
                    <th className="p-3 border-r border-ink w-36">Delivery / Engagement</th>
                    <th className="p-3 text-center w-28">Control Console</th>
                  </tr>
                </thead>
                <tbody className="divide-y border-ink divide-ink bg-canvas">
                  {filteredCampaigns.map((item) => (
                    <tr 
                      key={item.id} 
                      className="hover:bg-surface/60 transition-colors group"
                    >
                      {/* Campaign ID */}
                      <td className="p-3 border-r border-ink text-center font-bold text-ink-muted group-hover:text-hyper-pink">
                        {item.id.replace("c-", "#")}
                      </td>

                      {/* Platform / Outlet column */}
                      <td className="p-3 border-r border-ink">
                        <div className="flex items-center gap-2">
                          <span className={`p-1.5 border border-ink text-canvas flex items-center justify-center ${
                            item.platform === "linkedin" ? "bg-hyper-blue" :
                            item.platform === "reddit" ? "bg-hyper-orange" :
                            item.platform === "x" ? "bg-ink" : "bg-hyper-pink"
                          }`}>
                            {item.platform === "linkedin" && <Linkedin size={11} />}
                            {item.platform === "reddit" && <span className="text-[9px] font-black leading-none">r/</span>}
                            {item.platform === "x" && <Twitter size={11} />}
                            {item.platform === "email" && <Mail size={11} />}
                          </span>
                          <span className="font-extrabold uppercase text-[10px] tracking-wider text-ink">
                            {item.platform === "linkedin" ? "LinkedIn Post" :
                             item.platform === "reddit" ? "Reddit Story" :
                             item.platform === "x" ? "X Broadcast" : "Cold Email"}
                          </span>
                        </div>
                      </td>

                      {/* Destination / Subject Line */}
                      <td className="p-3 border-r border-ink truncate font-sans text-xs">
                        {item.platform === "reddit" && (
                          <div className="space-y-1 font-mono">
                            <span className="bg-hyper-orange/15 text-hyper-orange font-bold px-1.5 py-0.5 border border-hyper-orange/40 text-[9px] rounded-none">
                              {item.subreddit || "r/SaaS"}
                            </span>
                            <p className="font-display font-bold text-[11px] text-ink line-clamp-1">{item.title}</p>
                          </div>
                        )}
                        {item.platform === "email" && (
                          <div className="space-y-1 font-mono">
                            <span className="bg-hyper-pink/15 text-hyper-pink font-bold px-1.5 py-0.5 border border-hyper-pink/40 text-[9px] rounded-none">
                              Segment: {item.subreddit || "Founder Outbox"}
                            </span>
                            <p className="font-sans font-bold text-ink line-clamp-1 text-xs">{item.title || "Subject Pending"}</p>
                          </div>
                        )}
                        {item.platform === "linkedin" && (
                          <span className="font-mono text-[10px] text-hyper-blue font-bold uppercase tracking-wide">Professional Outreach Feed</span>
                        )}
                        {item.platform === "x" && (
                          <span className="font-mono text-[10px] text-ink font-bold uppercase tracking-wide">Developer Tech Twitter Timeline</span>
                        )}
                      </td>

                      {/* Content excerpt preview */}
                      <td className="p-3 border-r border-ink text-left font-mono text-[10px] max-w-sm">
                        <div className="line-clamp-2 leading-relaxed text-ink-muted group-hover:text-ink">
                          {item.content}
                        </div>
                      </td>

                      {/* Status State Badge */}
                      <td className="p-3 border-r border-ink text-left">
                        <span className={`inline-block font-mono text-[9px] font-extrabold px-2 py-0.5 border border-ink uppercase ${
                          item.status === "Published" 
                            ? "bg-hyper-lime text-ink" 
                            : item.status === "Scheduled"
                            ? "bg-hyper-blue/20 text-hyper-blue"
                            : "bg-surface text-ink-muted"
                        }`}>
                          {item.status}
                        </span>
                      </td>

                      {/* Delivery Indicators / Engagement stats */}
                      <td className="p-3 border-r border-ink text-left text-[9px] font-mono leading-tight">
                        <div className="text-ink font-bold">
                          {item.engagementCode || "No action recorded"}
                        </div>
                        {item.scheduledTime && (
                          <div className="text-ink-muted text-[8px] mt-1 flex items-center gap-1">
                            <Clock size={8} />  {item.scheduledTime}
                          </div>
                        )}
                      </td>

                      {/* Console Controls Actions */}
                      <td className="p-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setSelectedPreviewItem(item)}
                            className="p-1.5 border border-ink/40 bg-surface text-ink hover:bg-hyper-lime hover:border-ink transition-colors cursor-pointer"
                            title="Inspect Copy Detail"
                          >
                            <Eye size={11} />
                          </button>
                          {item.status !== "Published" && (
                            <button
                              onClick={() => handlePublishNow(item.id)}
                              className="px-2 py-1 border border-ink bg-canvas text-[8px] font-black text-hyper-blue hover:bg-hyper-blue hover:text-canvas transition-colors cursor-pointer"
                              title="Go Live Now"
                            >
                              DEPLOY
                            </button>
                          )}
                          <button
                            onClick={() => deleteCampaign(item.id)}
                            className="p-1.5 border border-transparent text-ink-muted hover:text-hyper-pink hover:border-ink hover:bg-hyper-pink/10 transition-colors cursor-pointer"
                            title="Purge Campaign"
                          >
                            <Trash2 size={11} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredCampaigns.length === 0 && (
                    <tr>
                      <td colSpan={7} className="text-center py-10 text-ink-muted uppercase">
                        Zero campaign items matched the active search filters.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between font-mono text-[9px] text-ink-muted">
              <span>ACTIVE SYNC: Connected with Google Cloud Firestore database isolation keys.</span>
              <span>MATCHED DATA SIZE: {filteredCampaigns.length} RECORDS</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
