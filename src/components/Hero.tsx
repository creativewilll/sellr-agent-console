import { motion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { useRef } from "react";

interface HeroProps {
  onNavigate: (view: "landing" | "login" | "signup" | "dashboard") => void;
}

export function Hero({ onNavigate }: HeroProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  const y1 = useTransform(scrollYProgress, [0, 1], [0, 300]);

  return (
    <section ref={containerRef} className="relative min-h-[120vh] w-full overflow-hidden bg-canvas pt-32">
      {/* Immersive background graphics */}
      <div className="absolute top-[-10%] right-[-10%] w-[60vw] h-[60vw] rounded-full bg-hyper-lime blur-[100px] mix-blend-multiply opacity-70 pointer-events-none" />
      <div className="absolute bottom-10 left-[-10%] w-[50vw] h-[50vw] rounded-full bg-hyper-pink blur-[120px] mix-blend-multiply opacity-60 pointer-events-none" />

      <div className="max-w-7xl mx-auto w-full px-6 relative z-10 h-full flex flex-col lg:flex-row items-start justify-between gap-16 mt-12 pb-16">
        <motion.div 
          style={{ y: y1 }}
          className="w-full lg:max-w-[55%] flex flex-col"
        >
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-3 px-4 py-2 border-2 border-ink rounded-full bg-canvas/50 backdrop-blur-md mb-8 self-start"
          >
            <span className="w-3 h-3 rounded-full bg-hyper-orange animate-pulse" />
            <span className="font-mono text-sm font-bold uppercase tracking-widest text-ink">For Builders. By Builders.</span>
          </motion.div>

          <h1 className="font-display text-[11vw] md:text-[8vw] lg:text-[6vw] leading-[0.85] font-bold tracking-tighter text-ink uppercase mix-blend-multiply">
            Build <br/>
            <span className="text-hyper-blue italic pr-4">More.</span> <br/>
            Sell <span className="text-hyper-pink italic">Autonomously.</span>
          </h1>

          <div className="flex flex-col md:flex-row gap-8 items-start mt-10 max-w-2xl">
            <p className="text-xl md:text-2xl text-ink font-medium leading-tight text-left">
              You were born to write code, not cold pitches. Sellr automatically translates your app's core capabilities into personalized, high-converting outreach pipelines targeting the people who actually need what you built. Keep coding and let us automate your growth.
            </p>
          </div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-12 flex flex-wrap gap-6 items-center"
          >
            <button 
              onClick={() => onNavigate("signup")}
              className="group relative px-8 py-5 bg-ink text-canvas rounded-none overflow-hidden flex items-center gap-4 transition-transform hover:scale-105 hover:-rotate-1 duration-300 cursor-pointer"
            >
              <span className="relative z-10 font-display font-bold uppercase tracking-wider text-lg">Initialize Protocol</span>
              <ArrowUpRight className="relative z-10 transform group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" size={24} />
              <div className="absolute inset-0 bg-hyper-blue transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out z-0" />
            </button>
            <div className="flex flex-col text-xs font-mono text-ink-muted uppercase tracking-widest">
              <span>Next Gen CRM</span>
              <span>Fully Headless</span>
            </div>
          </motion.div>
        </motion.div>

        {/* Floating Bold Offer Cards on Right-Side */}
        <div className="w-full lg:max-w-[40%] flex flex-col gap-10 relative mt-12 lg:mt-6">
          {/* Card 1: Early Adopters Access */}
          <motion.div
            initial={{ opacity: 0, x: 40, y: 30 }}
            animate={{ 
              opacity: 1, 
              x: 0, 
              y: [0, -10, 0],
            }}
            transition={{
              opacity: { duration: 0.5 },
              x: { duration: 0.5 },
              y: { 
                repeat: Infinity, 
                duration: 6, 
                ease: "easeInOut" 
              }
            }}
            whileHover={{ scale: 1.02, rotate: -2 }}
            className="w-full bg-canvas border-4 border-ink p-6 md:p-8 rounded-none shadow-[8px_8px_0px_0px_#FF0055] hover:shadow-[12px_12px_0px_0px_#FF0055] transition-all duration-300 transform -rotate-1 relative z-20"
          >
            <div className="absolute top-[-14px] right-4 bg-hyper-pink text-canvas font-mono font-bold text-xs uppercase px-3 py-1 border-2 border-ink tracking-wider">
              LIMITED PROTOCOL
            </div>
            
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-hyper-pink">01 // PILOT PRE-RELEASE</span>
            <h3 className="font-display text-2xl md:text-3xl font-bold uppercase text-ink mt-2 mb-3 leading-tight">
              EARLY ADOPTERS DISCOUNT
            </h3>
            
            <p className="font-mono text-sm text-ink-muted leading-relaxed mb-6">
              Establish early credentials and secure full system deployment at <span className="text-ink font-bold bg-hyper-lime px-1.5 py-0.5 border-2 border-ink">DISCOUNT X // 75% OFF</span>. Lock in automated target sourcing & continuous lead pipeline integration.
            </p>

            <button
              onClick={() => onNavigate("signup")}
              className="w-full group relative py-4 bg-ink text-canvas font-display font-bold uppercase tracking-widest text-sm border-2 border-ink flex items-center justify-center gap-2 hover:bg-canvas hover:text-ink transition-colors duration-300 cursor-pointer"
            >
              <span>JOIN NOW</span>
              <ArrowUpRight size={18} className="transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </button>
          </motion.div>

          {/* Card 2: Consultancy & DFY */}
          <motion.div
            initial={{ opacity: 0, x: 40, y: 50 }}
            animate={{ 
              opacity: 1, 
              x: 0, 
              y: [0, 10, 0],
            }}
            transition={{
              opacity: { duration: 0.6, delay: 0.15 },
              x: { duration: 0.6, delay: 0.15 },
              y: { 
                repeat: Infinity, 
                duration: 7, 
                ease: "easeInOut",
                delay: 0.5
              }
            }}
            whileHover={{ scale: 1.02, rotate: 2 }}
            className="w-full bg-canvas border-4 border-ink p-6 md:p-8 rounded-none shadow-[8px_8px_0px_0px_#0022FF] hover:shadow-[12px_12px_0px_0px_#0022FF] transition-all duration-300 transform lg:translate-x-4 rotate-1 relative z-10"
          >
            <div className="absolute top-[-14px] right-4 bg-hyper-blue text-canvas font-mono font-bold text-xs uppercase px-3 py-1 border-2 border-ink tracking-wider">
              100% OUTSOURCED
            </div>

            <span className="font-mono text-xs font-bold uppercase tracking-widest text-hyper-blue">02 // STRATEGIC DEPLOYMENT</span>
            <h3 className="font-display text-2xl md:text-3xl font-bold uppercase text-ink mt-2 mb-3 leading-tight">
              DFY MARKETING & CONSULTANCY
            </h3>

            <p className="font-mono text-sm text-ink-muted leading-relaxed mb-6">
              Bespoke high-impact advisory designed explicitly for startups looking to outsource their entire cold marketing pipeline to professional growth systems. Complete turnkey outreach.
            </p>

            <button
              onClick={() => onNavigate("signup")}
              className="w-full group relative py-4 bg-canvas border-2 border-ink text-ink font-display font-bold uppercase tracking-widest text-sm flex items-center justify-center gap-2 hover:bg-ink hover:text-canvas transition-colors duration-300 cursor-pointer"
            >
              <span>TALK TO AN ENGINEER</span>
              <ArrowUpRight size={18} className="transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </button>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
