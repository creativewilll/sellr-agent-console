import { motion } from "motion/react";
import { Code2, Terminal, Database, Activity, Shuffle, Share2, Layers } from "lucide-react";

export function BuildersView() {
  const personas = [
    {
      title: "The Open Source Creator",
      issue: "Trying to monetize an open-source tool without sounding pushy or annoying their community.",
      quote: "I want to land enterprise clients who have budgets for self-hosted setup, but cold selling feels incredibly awkward.",
      icon: <Code2 className="text-hyper-blue" size={32} />
    },
    {
      title: "The Solo Developer",
      issue: "Has engineered a superior product, but has no sales pipeline setup to gather users.",
      quote: "I can write high-performance tech, but manually scraping social media or databases is a huge time-sink.",
      icon: <Terminal className="text-hyper-pink" size={32} />
    },
    {
      title: "The Special Specialist",
      issue: "Looking for early design partners and initial feedback on a precise, specialized app.",
      quote: "I need to test some business ideas this week, but I don't know how to reach decision makers reliably.",
      icon: <Database className="text-hyper-orange" size={32} />
    }
  ];

  return (
    <div className="py-24 px-6 md:px-12 max-w-7xl mx-auto space-y-28">
      {/* Hero */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-6 text-center max-w-3xl mx-auto"
      >
        <span className="font-mono text-hyper-lime bg-ink text-hyper-lime uppercase tracking-widest text-xs px-3 py-1 inline-block font-bold">
          [ BUILT FOR CREATORS ]
        </span>
        <h1 className="font-display text-4xl md:text-7xl font-bold uppercase tracking-tighter text-ink leading-none">
          YOU BUILD THE CODE. <br/>
          <span className="text-hyper-pink italic">WE'LL GET YOU THE CUSTOMERS.</span>
        </h1>
        <p className="text-lg md:text-xl text-ink-muted leading-relaxed font-medium">
          Sellr is designed from the ground up for indie makers, solo developers, and maintainers who build amazing apps but need help launching successful outbound systems.
        </p>
      </motion.div>

      {/* Personas Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {personas.map((per, idx) => (
          <div
            key={idx}
            className="p-8 bg-surface border-4 border-ink shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] flex flex-col justify-between hover:scale-[1.02] transition-transform duration-200"
          >
            <div className="space-y-6">
              <div className="bg-canvas border-2 border-ink p-3 w-max">
                {per.icon}
              </div>
              <div className="space-y-3">
                <h3 className="font-display font-extrabold text-2xl uppercase tracking-tight text-ink">
                  {per.title}
                </h3>
                 <p className="text-sm text-ink-muted font-medium leading-relaxed">
                  {per.issue}
                </p>
              </div>
            </div>
            <div className="border-t-2 border-ink/20 mt-8 pt-6">
              <p className="font-display font-bold text-md text-ink italic leading-snug">
                "{per.quote}"
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* System Architecture Specifications */}
      <div className="pt-12 border-t-2 border-ink space-y-12">
        <div className="space-y-4">
          <span className="font-mono text-hyper-blue bg-hyper-blue/10 border border-hyper-blue/20 uppercase tracking-widest text-xs px-3 py-1 inline-block font-bold">
            [ HOW IT WORKS ]
          </span>
          <h2 className="font-display text-4xl md:text-6xl font-extrabold uppercase tracking-tighter text-ink">
            A Growth Pipeline on Autopilot
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-surface border-3 border-ink p-8 shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] space-y-4">
            <div className="flex gap-4 items-center mb-2">
              <Layers className="text-hyper-blue" size={32} />
              <h4 className="font-display font-extrabold text-xl uppercase">1. Simple Product Scan</h4>
            </div>
            <p className="text-sm text-ink-muted font-medium leading-relaxed">
              Simply enter your product website or description. We analyze its features and automatically write clear, high-value value propositions without any marketing fluff.
            </p>
          </div>

          <div className="bg-surface border-3 border-ink p-8 shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] space-y-4">
            <div className="flex gap-4 items-center mb-2">
              <Activity className="text-hyper-pink" size={32} />
              <h4 className="font-display font-extrabold text-xl uppercase">2. Targeted Buyer Matching</h4>
            </div>
            <p className="text-sm text-ink-muted font-medium leading-relaxed">
              We look up actual business and software profiles to find tech companies or users who genuinely have the exact problems your app solves.
            </p>
          </div>

          <div className="bg-surface border-3 border-ink p-8 shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] space-y-4">
            <div className="flex gap-4 items-center mb-2">
              <Shuffle className="text-hyper-orange" size={32} />
              <h4 className="font-display font-extrabold text-xl uppercase">3. Smart Copy Rotation</h4>
            </div>
            <p className="text-sm text-ink-muted font-medium leading-relaxed">
              Our system arranges organic draft variations to keep messages authentic and professional. Every email sounds like a friendly developer reaching out, keeping responses positive.
            </p>
          </div>

          <div className="bg-surface border-3 border-ink p-8 shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] space-y-4">
            <div className="flex gap-4 items-center mb-2">
              <Share2 className="text-hyper-blue" size={32} />
              <h4 className="font-display font-extrabold text-xl uppercase">4. Safe Automated Deliveries</h4>
            </div>
            <p className="text-sm text-ink-muted font-medium leading-relaxed">
              Connect your domain, schedule sequences seamlessly from your dashboard, and sit back. Interested prospective clients will reach out directly to your standard inbox.
            </p>
          </div>
        </div>
      </div>

      {/* Benchmark SLA Specification Table */}
      <div className="pt-12 border-t-2 border-ink space-y-8">
        <div className="space-y-4">
          <span className="font-mono text-hyper-orange bg-hyper-orange/10 border border-hyper-orange/20 uppercase tracking-widest text-xs px-3 py-1 inline-block font-bold">
            [ SLA & PIPELINE SPECIFICATIONS ]
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-extrabold uppercase tracking-tighter text-ink">
            SLA & Integration Benchmarks
          </h2>
          <p className="text-sm text-ink-muted font-medium max-w-2xl leading-relaxed">
            Sellr operates as high-throughput data processing pipeline dressed as a dashboard interface. Monitor our latency matrix specs below:
          </p>
        </div>

        <div className="bg-surface border-4 border-ink shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] p-6 md:p-8 overflow-hidden relative">
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs md:text-sm border-collapse">
              <thead>
                <tr className="border-b-2 border-ink text-ink-muted uppercase">
                  <th className="pb-4 font-bold">Pipeline Node</th>
                  <th className="pb-4 font-bold">Underlying Stack</th>
                  <th className="pb-4 font-bold text-right">Resolved LATENCY / SLA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10 text-ink">
                <tr>
                  <td className="py-4 font-bold uppercase text-hyper-blue">Vector Array</td>
                  <td className="py-4 font-medium">Ollama / Custom Deep Embeddings</td>
                  <td className="py-4 text-right font-bold text-hyper-blue">Sub-150ms embedding index</td>
                </tr>
                <tr>
                  <td className="py-4 font-bold uppercase text-hyper-pink">Semantic Ingestion</td>
                  <td className="py-4 font-medium">V8 Edge Isolates (Cloudflare Workers)</td>
                  <td className="py-4 text-right font-bold text-hyper-pink">Absolute zero cold-starts, 40ms</td>
                </tr>
                <tr>
                  <td className="py-4 font-bold uppercase text-hyper-orange">Persona Builder</td>
                  <td className="py-4 font-medium">Gemini Pro API Structured Schema</td>
                  <td className="py-4 text-right font-bold text-hyper-orange">100% Type-safe validation</td>
                </tr>
                <tr>
                  <td className="py-4 font-bold uppercase">Webhook Pipeline</td>
                  <td className="py-4 font-medium">Apache Kafka & Event Loops</td>
                  <td className="py-4 text-right font-bold text-ink">99.999% delivery guarantee</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
