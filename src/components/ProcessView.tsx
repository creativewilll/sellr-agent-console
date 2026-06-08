import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Plus, Minus, Check, HelpCircle } from "lucide-react";

export function ProcessView() {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const steps = [
    {
      phase: "Phase 01",
      title: "Simple Product Import",
      desc: "Connect your landing page URL, list of features, or public code repository. Sellr quickly scans the information to understand what makes your application valuable.",
      features: ["Auto Feature Scan", "Web Page Import", "Manual Notes Option"]
    },
    {
      phase: "Phase 02",
      title: "Target Market Match",
      desc: "We analyze active business profiles and database signals to isolate companies and buyers who are explicitly looking for the specific solution you built.",
      features: ["Ideal Client Match", "System Tech-Stack Filter", "Active Decision-Makers"]
    },
    {
      phase: "Phase 03",
      title: "Organic Copy Generation",
      desc: "We write short, clean email variations that avoid spam phrases. By keeping the messaging friendly and technical, your pitches read like one peer writing to another.",
      features: ["Humor/Peer Tone Dial", "Highly Unique Drafts", "Spam-Filter Guard"]
    },
    {
      phase: "Phase 04",
      title: "Autopilot Launch",
      desc: "Launch your campaign in one click. We schedule the deliveries, maintain healthy email intervals, and pull positive replies directly into your dashboard.",
      features: ["Auto Domain Warmup", "Unified Leads Tracking", "Instant Inbox Notifications"]
    }
  ];

  const faqs = [
    {
      q: "How clean or realistic is the generated outbound copy?",
      a: "Highly realistic. We purposefully avoid aggressive sales hooks, cheap templates, and pushy marketing buzzwords. We focus on direct value and problem-solving, which is exactly what engineering leads and busy managers respect and reply to."
    },
    {
      q: "Is my product data secure with Sellr?",
      a: "Absolutely. We respect your security and code privacy. Any pages or documents you ingest are parsed safely, stored in your private workspace, and never shared or used to train public AI models."
    },
    {
      q: "What outreach volume can I safely manage?",
      a: "On our baseline builder tier, you can easily queue up to 5,000 unique targeted emails per month. Our software paces outbound emails naturally so your domain deliverability rates remain pristine and safe."
    },
    {
      q: "How do I connect my domain?",
      a: "We have built very simple, step-by-step guides for connecting your standard emails (like Google Workspace or Office 365). You do not need any advanced DNS skills or complex coding to get up and running."
    },
    {
      q: "Can I manage everything without any sales experience?",
      a: "Yes—that is exactly why we built Sellr. You do not need a sales training or outreach system backgrounds. We handle the templates and list sourcing, so you can do what you do best: make great software."
    }
  ];

  return (
    <div className="py-24 px-6 md:px-12 max-w-5xl mx-auto space-y-28">
      {/* Intro */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-6 text-center"
      >
        <span className="font-mono text-hyper-orange bg-hyper-orange/10 border border-hyper-orange/20 uppercase tracking-widest text-xs px-3 py-1 inline-block font-bold">
          [ DEPLOYMENT WORKFLOW ]
        </span>
        <h1 className="font-display text-4xl md:text-7xl font-bold uppercase tracking-tighter text-ink leading-none">
          THE ROADMAP TO EXPOSURE.
        </h1>
        <p className="text-lg md:text-xl text-ink-muted leading-relaxed max-w-2xl mx-auto font-medium">
          Setting up sales shouldn't be a frustrating guessing game. We have structured your automated GTM pipeline into a simple four-step system.
        </p>
      </motion.div>

      {/* Visual Timeline Sections */}
      <div className="relative border-l-4 border-ink pl-8 md:pl-16 space-y-20 ml-4 max-w-4xl">
        {steps.map((st, idx) => (
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5, delay: idx * 0.1 }}
            key={idx}
            className="relative"
          >
            {/* Circle timeline bullet */}
            <div className="absolute -left-[42px] md:-left-[74px] top-1.5 w-7 h-7 bg-canvas border-4 border-ink rounded-full flex items-center justify-center font-mono font-bold text-xs">
              {idx + 1}
            </div>

            <div className="space-y-4">
              <span className="font-mono text-xs text-hyper-pink font-extrabold uppercase tracking-widest block">
                {st.phase} // AUTO GROWTH
              </span>
              <h3 className="font-display text-2xl md:text-4xl font-extrabold uppercase text-ink">
                {st.title}
              </h3>
              <p className="text-sm md:text-base text-ink-muted leading-relaxed font-medium max-w-2xl text-left">
                {st.desc}
              </p>

              {/* Tag Grid */}
              <div className="flex flex-wrap gap-2 pt-2">
                {st.features.map((feat) => (
                  <span
                    key={feat}
                    className="font-mono text-[10px] bg-surface text-ink px-2.5 py-1 border border-ink/40 font-bold flex items-center gap-1.5 uppercase"
                  >
                    <Check size={11} className="text-hyper-blue" strokeWidth={3} />
                    {feat}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* FAQs Section */}
      <div className="pt-20 border-t-2 border-ink space-y-12">
        <div className="text-center space-y-4">
          <HelpCircle className="mx-auto text-hyper-pink" size={48} strokeWidth={1.5} />
          <h2 className="font-display text-4xl md:text-5xl font-extrabold uppercase tracking-tighter">
            Common Questions
          </h2>
          <p className="font-mono text-xs uppercase tracking-wider text-ink-muted font-bold">
            All details transparently explained
          </p>
        </div>

        <div className="space-y-4 max-w-3xl mx-auto">
          {faqs.map((faq, i) => {
            const isSelected = openFaq === i;
            return (
              <div
                key={i}
                className="border-3 border-ink bg-surface shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] hover:translate-y-[-2px] hover:shadow-[6px_6px_0px_0px_rgba(7,7,7,1)] transition-all overflow-hidden"
              >
                <button
                  onClick={() => setOpenFaq(isSelected ? null : i)}
                  className="w-full text-left p-6 flex justify-between items-center gap-4 bg-canvas border-b-2 border-ink cursor-pointer"
                >
                  <span className="font-display font-extrabold text-md md:text-lg uppercase text-ink pr-2 text-left">
                    {faq.q}
                  </span>
                  {isSelected ? (
                    <Minus size={18} className="text-hyper-pink shrink-0" strokeWidth={3} />
                  ) : (
                    <Plus size={18} className="text-hyper-blue shrink-0" strokeWidth={3} />
                  )}
                </button>

                <AnimatePresence initial={false}>
                  {isSelected && (
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: "auto" }}
                      exit={{ height: 0 }}
                      transition={{ duration: 0.2 }}
                      className="overflow-hidden"
                    >
                      <p className="p-6 text-sm text-ink-muted leading-relaxed font-semibold bg-surface text-left">
                        {faq.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
