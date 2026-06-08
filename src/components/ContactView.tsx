import React, { useState } from "react";
import { motion } from "motion/react";
import { Mail, ArrowRight, BookOpen, Key, Disc, Laptop, Github, ChevronRight, ShieldAlert, Sliders } from "lucide-react";

export function ContactView() {
  const [formState, setFormState] = useState({ name: "", email: "", url: "", text: "" });
  const [status, setStatus] = useState<"idle" | "sending" | "success">("idle");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setTimeout(() => {
      setStatus("success");
      setFormState({ name: "", email: "", url: "", text: "" });
    }, 1500);
  };

  return (
    <div className="py-24 px-6 md:px-12 max-w-6xl mx-auto space-y-24">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-6 text-center max-w-3xl mx-auto"
      >
        <span className="font-mono text-hyper-blue bg-hyper-blue/10 border border-hyper-blue/20 uppercase tracking-widest text-xs px-3 py-1 inline-block font-bold">
          [ COMMUNICATE ]
        </span>
        <h1 className="font-display text-4xl md:text-7xl font-bold uppercase tracking-tighter text-ink leading-none">
          TALK TO OUR TEAM.
        </h1>
        <p className="text-lg text-ink-muted leading-relaxed font-semibold">
          Need help getting your campaigns set up, exploring custom matches, or figuring out how to showcase your product? Drop us a line below.
        </p>
      </motion.div>

      {/* Main Grid: Form + Office Hours */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
        {/* Form panel */}
        <div className="md:col-span-7 bg-canvas border-4 border-ink p-8 shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] relative">
          <div className="absolute top-4 right-4 font-mono text-[10px] text-hyper-blue font-bold tracking-widest uppercase">// INBOX DIRECT</div>
          
          {status === "success" ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-16 space-y-6"
            >
              <div className="w-20 h-20 bg-hyper-lime border-4 border-ink rounded-full mx-auto flex items-center justify-center font-bold text-ink text-3xl">
                ✓
              </div>
              <div className="space-y-2">
                <h3 className="font-display font-extrabold text-2xl uppercase tracking-tight text-ink">MESSAGE RECEIVED</h3>
                <p className="text-sm text-ink-muted leading-relaxed max-w-sm mx-auto font-medium">
                  Thank you! We received your message and will get back to you within 24 hours to help you launch.
                </p>
              </div>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="font-mono text-xs font-bold text-ink uppercase block text-left">Your Name</label>
                <input
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  placeholder="e.g., Jane Builder"
                  disabled={status === "sending"}
                  className="w-full text-md font-mono bg-surface border-2 border-ink px-4 py-3 placeholder:text-ink-muted/50 focus:outline-none rounded-none text-ink disabled:opacity-50 text-left"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="font-mono text-xs font-bold text-ink uppercase block text-left">Your Email</label>
                  <input
                    type="email"
                    required
                    value={formState.email}
                    onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                    placeholder="you@domain.com"
                    disabled={status === "sending"}
                    className="w-full text-md font-mono bg-surface border-2 border-ink px-4 py-3 placeholder:text-ink-muted/50 focus:outline-none rounded-none text-ink disabled:opacity-50 text-left"
                  />
                </div>
                <div className="space-y-2">
                  <label className="font-mono text-xs font-bold text-ink uppercase block text-left">Website URL (Optional)</label>
                  <input
                    type="url"
                    value={formState.url}
                    onChange={(e) => setFormState({ ...formState, url: e.target.value })}
                    placeholder="https://yourproduct.com"
                    disabled={status === "sending"}
                    className="w-full text-md font-mono bg-surface border-2 border-ink px-4 py-3 placeholder:text-ink-muted/50 focus:outline-none rounded-none text-ink disabled:opacity-50 text-left"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="font-mono text-xs font-bold text-ink uppercase block text-left">How can we help?</label>
                <textarea
                  required
                  rows={4}
                  value={formState.text}
                  onChange={(e) => setFormState({ ...formState, text: e.target.value })}
                  placeholder="Tell us about the software you built or the audience you are trying to reach..."
                  disabled={status === "sending"}
                  className="w-full text-md font-mono bg-surface border-2 border-ink px-4 py-3 placeholder:text-ink-muted/50 focus:outline-none rounded-none text-ink disabled:opacity-50 resize-y text-left"
                />
              </div>

              <button
                type="submit"
                disabled={status === "sending"}
                className="w-full bg-ink text-canvas font-display font-black text-lg uppercase tracking-wide py-4 border-2 border-ink hover:bg-hyper-orange transition-all cursor-pointer shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] active:translate-y-1 hover:translate-y-[-1px] inline-flex items-center justify-center gap-2"
              >
                {status === "sending" ? "Sending Details..." : "Send Message →"}
              </button>
            </form>
          )}
        </div>

        {/* Discord Office Hours cards info */}
        <div className="md:col-span-5 space-y-6">
          <div className="bg-hyper-pink text-canvas border-4 border-ink p-8 shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] space-y-4">
            <span className="font-mono text-xs bg-ink text-hyper-lime font-bold uppercase tracking-widest px-2.5 py-1 inline-block">[ WEEKLY WORKSHOPS ]</span>
            <h3 className="font-display font-extrabold text-2xl uppercase tracking-tighter text-left">Live Outbound Support.</h3>
            <p className="text-xs md:text-sm text-canvas/90 leading-relaxed font-semibold text-left">
              Every Tuesday, our team hosts friendly live workshops on Discord.
            </p>
            <p className="text-xs text-canvas/80 leading-relaxed font-semibold text-left">
              We share our screens to show live examples, help configure email domains, write natural-sounding messages, and get your system perfectly set up with absolute confidence.
            </p>
            <div className="flex items-center gap-2 bg-ink border border-ink text-hyper-lime font-mono text-xs px-4 py-2 w-max shadow-[3px_3px_0px_0px_rgba(0,0,0,0.2)]">
              <Disc size={16} />
              <span>discord.gg/sellr-community</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center">
            <div className="bg-surface border-2 border-ink p-4 shadow-[2px_2px_0px_0px_rgba(7,7,7,1)]">
              <Mail className="mx-auto text-hyper-blue mb-1" size={20} />
              <div className="font-mono text-[9px] text-ink-muted uppercase font-bold">Email</div>
              <div className="font-mono text-[9px] font-bold text-ink mt-1 truncate">hello@sellr.ai</div>
            </div>
            <div className="bg-surface border-2 border-ink p-4 shadow-[2px_2px_0px_0px_rgba(7,7,7,1)]">
              <Sliders className="mx-auto text-hyper-pink mb-1" size={20} />
              <div className="font-mono text-[9px] text-ink-muted uppercase font-bold">Twitter</div>
              <div className="font-mono text-[9px] font-bold text-ink mt-1">@trysellr</div>
            </div>
            <div className="bg-surface border-2 border-ink p-4 shadow-[2px_2px_0px_0px_rgba(7,7,7,1)]">
              <Laptop className="mx-auto text-hyper-orange mb-1" size={20} />
              <div className="font-mono text-[9px] text-ink-muted uppercase font-bold">Book Slot</div>
              <div className="font-mono text-[9px] font-bold text-hyper-blue mt-1 hover:underline cursor-pointer">15 min chat</div>
            </div>
          </div>
        </div>
      </div>

      {/* Regional nodes + Pipe Feature Requests */}
      <div className="pt-12 border-t-2 border-ink space-y-12">
        <h2 className="font-display text-3xl md:text-5xl font-extrabold uppercase tracking-tighter text-ink text-center">
          Our Roadmap & Community
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-surface border-3 border-ink p-6 hover:-translate-y-1 transition-transform shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] flex flex-col justify-between text-left">
            <div>
              <Github className="text-hyper-blue mb-4" size={32} />
              <h4 className="font-display font-extrabold text-lg uppercase">Feature Requests</h4>
              <p className="text-xs text-ink-muted mt-2 font-medium">Have an idea? Submit bugs or ask for new formats directly on our community board.</p>
            </div>
            <span className="font-mono text-[10px] font-bold text-hyper-blue flex items-center gap-1 mt-6 hover:underline cursor-pointer uppercase">
              Open Board <ChevronRight size={12} />
            </span>
          </div>

          <div className="bg-surface border-3 border-ink p-6 hover:-translate-y-1 transition-transform shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] flex flex-col justify-between text-left">
            <div>
              <Github className="text-hyper-pink mb-4" size={32} />
              <h4 className="font-display font-extrabold text-lg uppercase">Open Source Core</h4>
              <p className="text-xs text-ink-muted mt-2 font-medium">We keep our core email templates parser open so you can audit them yourself.</p>
            </div>
            <span className="font-mono text-[10px] font-bold text-hyper-pink flex items-center gap-1 mt-6 hover:underline cursor-pointer uppercase">
              View Repository <ChevronRight size={12} />
            </span>
          </div>

          <div className="bg-surface border-3 border-ink p-6 hover:-translate-y-1 transition-transform shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] flex flex-col justify-between text-left">
            <div>
              <Sliders className="text-hyper-orange mb-4" size={32} />
              <h4 className="font-display font-extrabold text-lg uppercase">Suggest Integrations</h4>
              <p className="text-xs text-ink-muted mt-2 font-medium">Help us choose the next email systems, newsletters, or databases to support.</p>
            </div>
            <span className="font-mono text-[10px] font-bold text-hyper-orange flex items-center gap-1 mt-6 hover:underline cursor-pointer uppercase">
              Upvote list <ChevronRight size={12} />
            </span>
          </div>
        </div>
      </div>

      {/* Security disclosures */}
      <div className="p-8 bg-surface border-4 border-ink shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] flex flex-col md:flex-row gap-8 items-center justify-between text-left">
        <div className="space-y-3 max-w-xl">
          <div className="flex items-center gap-2">
            <ShieldAlert className="text-hyper-pink" size={24} />
            <h4 className="font-display font-extrabold text-xl uppercase tracking-tight text-ink">
              Privacy & Security Standards
            </h4>
          </div>
          <p className="text-xs text-ink-muted leading-relaxed font-semibold">
            We prioritize keeping your work and email connections completely safe. If you ever find any technical issues, reach out immediately.
          </p>
        </div>
        <div className="p-3 bg-canvas border-2 border-ink font-mono text-[10px] font-bold text-ink shrink-0 select-all shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] uppercase">
          security@sellr.os
        </div>
      </div>
    </div>
  );
}
