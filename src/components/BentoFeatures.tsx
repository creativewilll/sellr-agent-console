import { motion } from "motion/react";
import { Activity, Code, Target, Zap } from "lucide-react";

const features = [
  {
    title: "Code to Copy",
    desc: "We scan your GitHub repo or website URL and automatically write simple, bulletproof sales pitches about what your app actually does.",
    icon: <Code className="text-hyper-blue" size={48} strokeWidth={1.5} />,
    colSpan: "col-span-12 md:col-span-8",
    bg: "bg-surface",
    border: "border-ink"
  },
  {
    title: "Smart Targeting",
    desc: "We analyze active tech signals to find companies and buyers who genuinely need the specific tool you built.",
    icon: <Target className="text-hyper-orange" size={48} strokeWidth={1.5} />,
    colSpan: "col-span-12 md:col-span-4",
    bg: "bg-surface",
    border: "border-ink"
  },
  {
    title: "Zero UI Launch",
    desc: "Schedule campaigns in a few clicks. We handle email validation, scheduling, and sequences on autopilot.",
    icon: <Zap className="text-ink" size={48} strokeWidth={1.5} />,
    colSpan: "col-span-12 md:col-span-5",
    bg: "bg-hyper-lime",
    border: "border-ink"
  },
  {
    title: "Instant Deliveries",
    desc: "Instead of wasting hours list building, qualified buyers and interested design partners land straight in your inbox.",
    icon: <Activity className="text-canvas" size={48} strokeWidth={1.5} />,
    colSpan: "col-span-12 md:col-span-7",
    bg: "bg-hyper-blue",
    border: "border-ink",
    textColor: "text-canvas"
  }
];

export function BentoFeatures() {
  return (
    <section id="engine" className="py-32 px-6 bg-canvas text-ink relative z-10 overflow-hidden">
      {/* Background Graphic */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[80vw] h-[80vw] bg-surface rounded-full opacity-50 blur-[80px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="flex flex-col md:flex-row justify-between items-end mb-24 gap-8">
          <div>
            <span className="font-mono text-hyper-orange text-sm font-bold uppercase tracking-widest mb-6 block">
              [ Core Architecture ]
            </span>
            <h2 className="font-display text-7xl md:text-8xl lg:text-[9rem] leading-[0.8] font-extrabold uppercase tracking-tighter mix-blend-multiply">
              The Engine
            </h2>
          </div>
          <p className="font-mono text-sm text-ink-muted max-w-sm uppercase tracking-wide font-bold">
            Built to run your outreach campaigns transparently on autopilot, saving you weeks of manual, repetitive hustle.
          </p>
        </div>

        <div className="grid grid-cols-12 gap-8">
          {features.map((feature, i) => (
            <motion.div
              initial={{ opacity: 0, y: 50, rotate: -2 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.6, delay: i * 0.1, type: "spring" }}
              key={i}
              className={`p-10 md:p-14 border-4 group hover:-translate-y-2 transition-transform duration-300 shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] ${feature.colSpan} ${feature.bg} ${feature.border}`}
            >
              <div className="mb-12 bg-canvas/30 w-20 h-20 flex items-center justify-center rounded-full border-2 border-ink">
                {feature.icon}
              </div>
              <h3 className={`font-display text-4xl font-extrabold uppercase mb-6 ${feature.textColor || "text-ink"}`}>
                {feature.title}
              </h3>
              <p className={`text-xl font-medium leading-relaxed ${feature.textColor ? "text-canvas/80" : "text-ink-muted"}`}>
                {feature.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
