import React, { useState } from "react";
import { motion } from "motion/react";
import { BookOpen, Search, ArrowUpRight, Rss, Loader, Check } from "lucide-react";

export function BlogView() {
  const [search, setSearch] = useState("");
  const [filterTag, setFilterTag] = useState("ALL");
  const [emailInput, setEmailInput] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState<"idle" | "loading" | "success">("idle");

  const articles = [
    {
      title: "Why Engineers Hate Pitching (And How Automation Solves It)",
      desc: "Traditional outbound is exhausting. We unpack why founders feel uncomfortable self-promoting, and how modern matching systems solve it completely.",
      tag: "GROWTH METHOD",
      date: "Jan 12, 2026",
      readTime: "5 min read"
    },
    {
      title: "How We Designed Natural Emails That Get Actual Replies",
      desc: "Nobody answers pushy corporate templates. Let's look at how casual, peer-to-peer phrasing consistently doubles booking rates.",
      tag: "COPYWRITING",
      date: "Jan 03, 2026",
      readTime: "8 min read"
    },
    {
      title: "Gaining Your First 10 Paid Users Without Social Media Hustle",
      desc: "You don't need a massive Twitter audience to scale. How to go from a fresh website to happy paying clients on autopilot.",
      tag: "SOLO FOUNDING",
      date: "Dec 18, 2025",
      readTime: "6 min read"
    },
    {
      title: "Setting Up Perfect Deliverability in Under 10 Minutes",
      desc: "Everything you need to configure your email server safely. Avoid spam filters, secure your domain, and scale with confidence.",
      tag: "SETUP GUIDE",
      date: "Dec 10, 2025",
      readTime: "10 min read"
    }
  ];

  const filteredArticles = articles.filter((art) => {
    const matchesSearch = art.title.toLowerCase().includes(search.toLowerCase()) || 
                          art.desc.toLowerCase().includes(search.toLowerCase());
    const matchesTag = filterTag === "ALL" || art.tag === filterTag;
    return matchesSearch && matchesTag;
  });

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput) return;
    setNewsletterStatus("loading");
    setTimeout(() => {
      setNewsletterStatus("success");
      setEmailInput("");
    }, 1200);
  };

  return (
    <div className="py-24 px-6 md:px-12 max-w-7xl mx-auto space-y-24">
      {/* Article Header */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-6 text-center max-w-3xl mx-auto"
      >
        <span className="font-mono text-hyper-pink bg-hyper-pink/10 border border-hyper-pink/20 uppercase tracking-widest text-xs px-3 py-1 inline-block font-bold">
          [ BUILDER ARTICLES ]
        </span>
        <h1 className="font-display text-4xl md:text-7xl font-bold uppercase tracking-tighter text-ink leading-none">
          GROWTH DIALOGUES.
        </h1>
        <p className="text-lg text-ink-muted leading-relaxed font-semibold">
          Simple guides, experiences, and thoughts on landing software sales without becoming a full-time marketer.
        </p>
      </motion.div>

      {/* Grid of articles with search bar */}
      <div className="space-y-12">
        <div className="flex flex-col md:flex-row gap-6 justify-between items-center bg-surface border-4 border-ink p-6 shadow-[6px_6px_0px_0px_rgba(7,7,7,1)]">
          {/* Custom Search field */}
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted" size={18} />
            <input
              type="text"
              placeholder="Filter topics..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full text-md font-mono bg-canvas border-2 border-ink pl-12 pr-4 py-3 placeholder:text-ink-muted/50 focus:outline-none focus:ring-2 focus:ring-hyper-blue rounded-none text-ink"
            />
          </div>

          {/* Filter Tags */}
          <div className="flex flex-wrap gap-2 justify-center">
            {["ALL", "GROWTH METHOD", "COPYWRITING", "SOLO FOUNDING", "SETUP GUIDE"].map((tag) => (
              <button
                key={tag}
                onClick={() => setFilterTag(tag)}
                className={`font-mono text-[10px] font-bold px-3 py-1.5 border-2 border-ink uppercase cursor-pointer transition-all ${
                  filterTag === tag 
                    ? "bg-hyper-pink text-canvas shadow-[3px_3px_0px_0px_rgba(7,7,7,1)] translate-y-[-1px]" 
                    : "bg-canvas text-ink hover:bg-surface"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {/* Article results */}
        {filteredArticles.length === 0 ? (
          <div className="text-center py-20 bg-surface border-4 border-ink shadow-[4px_4px_0px_0px_rgba(7,7,7,1)]">
            <p className="font-mono text-sm text-ink-muted uppercase tracking-wider">No matching logs found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {filteredArticles.map((art, idx) => (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.05 }}
                key={idx}
                className="bg-canvas border-4 border-ink p-8 shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] flex flex-col justify-between group hover:-translate-y-1 hover:shadow-[10px_10px_0px_0px_rgba(7,7,7,1)] transition-all"
              >
                <div className="space-y-6">
                  <div className="flex justify-between items-center border-b-2 border-ink pb-4">
                    <span className="font-mono text-xs bg-hyper-blue text-canvas px-2 py-0.5 font-bold uppercase">
                      {art.tag}
                    </span>
                    <span className="font-mono text-xs text-ink-muted">
                      {art.date}
                    </span>
                  </div>
                  <div className="space-y-3">
                    <h3 className="font-display font-black text-2xl uppercase tracking-tight text-ink group-hover:text-hyper-blue transition-colors">
                      {art.title}
                    </h3>
                    <p className="text-sm font-medium text-ink-muted leading-relaxed">
                      {art.desc}
                    </p>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-8 mt-4 border-t border-ink/10">
                  <span className="font-mono text-xs text-ink-muted uppercase tracking-wider">{art.readTime}</span>
                  <div className="flex items-center gap-1.5 font-display font-bold uppercase text-sm text-ink group-hover:text-hyper-pink transition-colors">
                    <span>Read Abstract</span>
                    <ArrowUpRight size={16} />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Featured Newsletter CTA element */}
      <div className="bg-hyper-lime border-4 border-ink p-10 md:p-14 shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8 mt-16">
        <div className="space-y-4 max-w-xl">
          <div className="flex items-center gap-2">
            <Rss size={20} className="text-hyper-pink" />
            <span className="font-mono text-xs font-bold text-hyper-pink uppercase tracking-widest">// RAW STREAM SUBSCRIPTION</span>
          </div>
          <h2 className="font-display text-4xl font-extrabold uppercase tracking-tighter text-ink">
            Ingest Our Engineering Insights
          </h2>
          <p className="text-sm text-ink-muted font-medium leading-relaxed">
            We write quarterly updates reviewing LLM parsing capabilities, REST payload delivery patterns, and cold email deliverability indices. Strictly engineering stuff. No hype, no sales.
          </p>
        </div>

        {/* Input box */}
        <div className="w-full md:max-w-md">
          {newsletterStatus === "success" ? (
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-ink text-canvas border-3 border-ink p-6 shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] flex items-center gap-4"
            >
              <div className="w-10 h-10 rounded-full bg-hyper-lime border-2 border-canvas flex items-center justify-center text-ink shrink-0 font-bold">
                <Check size={20} />
              </div>
              <div>
                <h5 className="font-display font-bold text-lg uppercase text-hyper-lime">SUCCESSFULLY ENROLLED</h5>
                <p className="text-[11px] font-mono text-canvas-muted mt-1 uppercase tracking-wide">You've been added to our edge channel.</p>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3">
              <input
                type="email"
                required
                placeholder="developer@source.com"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                disabled={newsletterStatus === "loading"}
                className="w-full text-md font-mono bg-canvas border-2 border-ink px-4 py-3.5 placeholder:text-ink-muted/50 focus:outline-none rounded-none text-ink disabled:opacity-50"
              />
              <button
                type="submit"
                disabled={newsletterStatus === "loading"}
                className="bg-ink text-canvas font-display font-bold px-8 py-3.5 border-2 border-ink hover:bg-hyper-orange transition-all cursor-pointer shadow-[3px_3px_0px_0px_rgba(7,7,7,1)] active:translate-y-1 hover:translate-y-[-1px] uppercase tracking-wide shrink-0 inline-flex items-center justify-center gap-2"
              >
                {newsletterStatus === "loading" ? (
                  <>
                    <Loader size={18} className="animate-spin text-hyper-lime" />
                    <span>Enrolling...</span>
                  </>
                ) : (
                  <span>Ingest Stream</span>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
