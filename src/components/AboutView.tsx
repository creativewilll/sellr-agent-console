import { motion } from "motion/react";
import { Shield, Sparkles, Server, Terminal, Github, Cpu, Radio, GitBranch } from "lucide-react";

export function AboutView() {
  const values = [
    {
      num: "01",
      title: "Built for Simplification",
      desc: "No complex sales tools to configure. We make it easy to start campaigns directly from a simple, visual dashboard or trigger them via API.",
      icon: <Terminal className="text-hyper-blue" size={24} />
    },
    {
      num: "02",
      title: "Natural, Human-First Copy",
      desc: "We dislike cheap-looking internet spam. Our template algorithms prioritize clear, organic language that sounds like one engineer talking to another.",
      icon: <Shield className="text-hyper-pink" size={24} />
    },
    {
      num: "03",
      title: "Quick Campaign Setup",
      desc: "Setting up outreach shouldn't take weeks. Enter your product details, select your criteria, and start finding target customers in under 5 minutes.",
      icon: <Cpu className="text-hyper-orange" size={24} />
    },
    {
      num: "04",
      title: "Direct Value Pitching",
      desc: "We skip the typical marketing jargon. We extract the cold, hard features of your app and present them honestly to people who actually care.",
      icon: <Sparkles className="text-ink" size={24} />
    },
    {
      num: "05",
      title: "Complete Data Control",
      desc: "Your data is strictly yours. Export landing lists, company details, and verified emails to standard formats at any time without locks.",
      icon: <GitBranch className="text-hyper-blue" size={24} />
    },
    {
      num: "06",
      title: "One Pitch, Scaled Safely",
      desc: "Define your product's core capability once, and our engine maps it to thousands of relevant engineering contexts with safe delivery rates.",
      icon: <Radio className="text-hyper-pink" size={24} />
    }
  ];

  return (
    <div className="py-24 px-6 md:px-12 max-w-7xl mx-auto space-y-28">
      {/* Hero Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="space-y-6"
      >
        <span className="font-mono text-hyper-pink bg-hyper-pink/10 border border-hyper-pink/20 uppercase tracking-widest text-xs px-3 py-1 inline-block font-bold">
          [ Our Mission ]
        </span>
        <h1 className="font-display text-5xl md:text-8xl font-bold uppercase tracking-tighter text-ink leading-[0.85]">
          Built For <span className="text-hyper-blue italic">Builders.</span> <br/>
          Designed for <span className="text-hyper-pink italic">Exposure.</span>
        </h1>
        <p className="text-xl md:text-2xl text-ink-muted leading-relaxed max-w-3xl mt-6">
          Sellr began as a basic script to solve a huge problem: elite developers building incredible software, but lacking the time, confidence, or marketing skills to find their target customers. Today, we're the growth engine empowering 500+ independent developers to scale on their own terms.
        </p>
      </motion.div>

      {/* Genesis Story & Founder Spotlight */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-12 items-start pt-12 border-t-2 border-ink">
        <div className="md:col-span-4 aspect-square bg-hyper-lime border-4 border-ink shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] flex items-center justify-center p-8 select-none">
          <span className="font-display font-black text-ink text-[12rem] select-none transform -rotate-6">W</span>
        </div>
        <div className="md:col-span-8 space-y-6">
          <span className="font-mono text-ink-muted uppercase tracking-widest text-sm font-bold block">
            FOUNDER SPOTLIGHT // CORE GOALS
          </span>
          <p className="font-display font-bold text-2xl md:text-4xl text-ink leading-tight italic">
            "I watched too many brilliant engineering teams fail simply because setting up outbound sales was painful and exhausting. Cold pitching isn't an elite craft for expensive agencies—it's a system to find interested buyers. We want to make gaining exposure as simple as writing code."
          </p>
          <div className="space-y-1">
            <h4 className="font-display font-extrabold text-lg uppercase text-hyper-blue">&mdash; Will C.</h4>
            <p className="font-mono text-xs text-ink-muted uppercase tracking-wider">Lead Architect & Founder, Sellr</p>
          </div>
        </div>
      </div>

      {/* Core Engineering Values */}
      <div className="space-y-12">
        <div className="space-y-4">
          <span className="font-mono text-hyper-orange bg-hyper-orange/10 border border-hyper-orange/20 uppercase tracking-widest text-xs px-3 py-1 inline-block font-bold">
            [ core protocols ]
          </span>
          <h2 className="font-display text-4xl md:text-6xl font-extrabold uppercase tracking-tighter">
            Our Engineering Values
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {values.map((val, idx) => (
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.05 }}
              key={idx}
              className="p-8 bg-surface border-4 border-ink shadow-[6px_6px_0px_0px_rgba(7,7,7,1)] hover:-translate-y-1 transition-transform relative"
            >
              <div className="absolute top-4 right-4 font-display font-extrabold text-3xl opacity-20">
                {val.num}
              </div>
              <div className="bg-canvas border-2 border-ink p-2 w-max mb-6">
                {val.icon}
              </div>
              <h3 className="font-display text-2xl font-extrabold uppercase mb-4 text-ink">
                {val.title}
              </h3>
              <p className="text-ink-muted text-md leading-relaxed font-medium">
                {val.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Core Team Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 pt-12 border-t-2 border-ink">
        <div className="space-y-4">
          <span className="font-mono text-hyper-blue uppercase tracking-widest text-xs font-bold block">
            [ FOUNDERS ]
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-extrabold uppercase tracking-tighter text-ink">
            The Core Team
          </h2>
          <p className="text-md text-ink-muted max-w-md font-medium leading-relaxed">
            We are a small team of software engineers and growth specialists. We realized that elite technical founders often fail to get exposure because they hate traditional cold calling. We built Sellr to be the answer.
          </p>
        </div>

        <div className="space-y-6">
          <div className="flex gap-6 items-start p-6 bg-surface border-3 border-ink shadow-[4px_4px_0px_0px_rgba(7,7,7,1)]">
            <div className="w-16 h-16 bg-hyper-pink border-2 border-ink flex items-center justify-center font-display font-black text-canvas text-2xl">
              W
            </div>
            <div>
              <h3 className="font-display font-extrabold text-xl uppercase text-ink">Will C.</h3>
              <p className="font-mono text-[11px] text-hyper-pink uppercase tracking-widest font-bold mb-2">Founder & Lead Systems Architect</p>
              <p className="text-sm text-ink-muted font-medium">Former staff infra engineer. Focused on deterministic, structured compilation loops and high-throughput web scraping nodes.</p>
            </div>
          </div>

          <div className="flex gap-6 items-start p-6 bg-surface border-3 border-ink shadow-[4px_4px_0px_0px_rgba(7,7,7,1)]">
            <div className="w-16 h-16 bg-hyper-blue border-2 border-ink flex items-center justify-center font-display font-black text-canvas text-2xl">
              L
            </div>
            <div>
              <h3 className="font-display font-extrabold text-xl uppercase text-ink">Lena K.</h3>
              <p className="font-mono text-[11px] text-hyper-blue uppercase tracking-widest font-bold mb-2">Principal ML Engineer</p>
              <p className="text-sm text-ink-muted font-medium">Graph research lead. Specializes in edge pipeline models to ensure under-200ms semantic resolution on client-side vectors.</p>
            </div>
          </div>
        </div>
      </div>

      {/* OSS Commitments */}
      <div className="pt-12 border-t-2 border-ink space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
          <div className="space-y-2">
            <span className="font-mono text-hyper-lime bg-ink text-hyper-lime uppercase tracking-widest text-xs px-3 py-1 inline-block font-bold">
              [ Open Source Commitment ]
            </span>
            <h2 className="font-display text-4xl md:text-5xl font-extrabold uppercase tracking-tighter text-ink">
              Pushing the Graph Forward
            </h2>
          </div>
          <p className="text-ink-muted font-mono font-bold text-sm uppercase tracking-wide max-w-sm">
            We actively maintain public utility wrappers to handle messy schemas in background LLM pipelines.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-canvas border-4 border-ink p-8 shadow-[6px_6px_0px_0px_rgba(7,7,7,1)] flex flex-col md:flex-row items-start justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Github size={20} />
                <span className="font-mono font-bold text-md text-hyper-blue">@sellr/json-enforcer</span>
              </div>
              <p className="text-xs text-ink-muted font-medium max-w-md">
                Lightweight TypeScript framework ensuring absolute strict compliance of background LLM prompts to structured JSON schemas.
              </p>
            </div>
            <span className="font-mono font-bold text-xs bg-hyper-lime text-ink py-1 px-3 border border-ink shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] whitespace-nowrap self-end md:self-start">
              ★ 2.4k stars
            </span>
          </div>

          <div className="bg-canvas border-4 border-ink p-8 shadow-[6px_6px_0px_0px_rgba(7,7,7,1)] flex flex-col md:flex-row items-start justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <Github size={20} />
                <span className="font-mono font-bold text-md text-hyper-orange">@sellr/dom-to-semantic</span>
              </div>
              <p className="text-xs text-ink-muted font-medium max-w-md">
                HTML DOM structural parser that strips layouts, script nodes, and styling layers to retrieve pure core semantic value offerings.
              </p>
            </div>
            <span className="font-mono font-bold text-xs bg-hyper-lime text-ink py-1 px-3 border border-ink shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] whitespace-nowrap self-end md:self-start">
              ★ 1.8k stars
            </span>
          </div>
        </div>
      </div>

      {/* Cluster Node Status & Routing Specifications */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-12 border-t-2 border-ink">
        <div className="space-y-4">
          <h3 className="font-display font-extrabold text-3xl uppercase tracking-tighter">Edge Cluster Grid</h3>
          <p className="text-sm text-ink-muted font-medium leading-relaxed">
            Sellr operates in three geolocated zones to run prompt generation endpoints with sub-40ms TLS resolution loops and high regional SLA.
          </p>
          <div className="space-y-2 pt-2">
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 bg-[#00AA55] rounded-full animate-ping" />
              <span className="font-mono text-xs uppercase font-bold">US-EAST-1 &mdash; Operational (99.99%)</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 bg-[#00AA55] rounded-full animate-ping" />
              <span className="font-mono text-xs uppercase font-bold">EU-WEST-2 &mdash; Operational (100.0%)</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="w-3 h-3 bg-[#00AA55] rounded-full animate-ping" />
              <span className="font-mono text-xs uppercase font-bold">AP-SOUTH-1 &mdash; Operational (99.98%)</span>
            </div>
          </div>
        </div>

        <div className="p-8 bg-surface border-4 border-ink shadow-[6px_6px_0px_0px_rgba(7,7,7,1)] flex flex-col justify-between">
          <div>
            <h4 className="font-display font-extrabold text-xl uppercase mb-3 text-ink">v1 Legacy Stable Endpoints</h4>
            <p className="text-xs text-ink-muted font-medium leading-relaxed mb-4">
              Our initial versioning guarantees complete backwards-compatibility through calendar year 2028. Rest easy knowing outbound scripts won't brick.
            </p>
          </div>
          <span className="font-mono text-[10px] font-bold text-hyper-blue bg-hyper-blue/10 border border-hyper-blue/20 p-2 block w-max uppercase">
            Active // v1.8.8-lts
          </span>
        </div>

        <div className="p-8 bg-surface border-4 border-ink shadow-[6px_6px_0px_0px_rgba(7,7,7,1)] flex flex-col justify-between">
          <div>
            <h4 className="font-display font-extrabold text-xl uppercase mb-3 text-ink">Supported Document Parsing</h4>
            <div className="flex flex-wrap gap-2 mb-4">
              {['.MD / .MDX', '.XML / .JSON', '.TS / .JS', '.HTML DOM'].map((ext) => (
                <span key={ext} className="font-mono text-[10px] bg-canvas border border-ink py-1 px-2.5 font-bold">{ext}</span>
              ))}
            </div>
            <p className="text-xs text-ink-muted font-medium leading-relaxed">
              We ingest types, markup documentation, and raw endpoint specifications interchangeably with high-dimensional embedding matching.
            </p>
          </div>
          <span className="font-mono text-[10px] font-bold text-hyper-pink bg-hyper-pink/10 border border-hyper-pink/20 p-2 block w-max uppercase">
            Parsing: Complete
          </span>
        </div>
      </div>
    </div>
  );
}
