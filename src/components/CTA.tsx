import { motion } from "motion/react";
import { TerminalSquare } from "lucide-react";

interface CTAProps {
  onNavigate: (view: "landing" | "login" | "signup" | "dashboard") => void;
}

export function CTA({ onNavigate }: CTAProps) {
  return (
    <section id="deploy" className="py-40 px-6 bg-hyper-blue text-canvas flex flex-col items-center justify-center text-center relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_20%,rgba(0,0,0,0.2)_25%,transparent_30%),linear-gradient(-45deg,transparent_20%,rgba(0,0,0,0.2)_25%,transparent_30%)] bg-[length:10px_10px]" />
      
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        whileInView={{ scale: 1, opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="max-w-5xl relative z-10"
      >
        <div className="bg-hyper-pink p-4 inline-block shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] border-4 border-ink mb-12 -rotate-3">
          <TerminalSquare size={64} strokeWidth={2.5} className="text-canvas" />
        </div>
        <h2 className="font-display text-7xl md:text-[9rem] font-extrabold uppercase tracking-tighter mb-8 leading-[0.8] text-canvas drop-shadow-[8px_8px_0_rgba(7,7,7,1)]">
          INITIATE <br/>GROWTH.
        </h2>
        <p className="font-sans text-2xl md:text-4xl font-bold mb-16 max-w-3xl mx-auto">
          Stop guessing. Start extracting. Pipe your codebase in, and extract enterprise leads out.
        </p>
        
        <div className="flex flex-col sm:flex-row items-center justify-center gap-8">
          <button 
            onClick={() => onNavigate("signup")}
            className="px-12 py-6 bg-hyper-lime text-ink border-4 border-ink font-display font-black text-2xl uppercase tracking-widest hover:translate-y-2 hover:shadow-none transition-all w-full sm:w-auto shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] cursor-pointer"
          >
            Mint API Key
          </button>
          <button className="px-12 py-6 bg-canvas text-ink border-4 border-ink font-display font-black text-2xl uppercase tracking-widest hover:translate-y-2 hover:shadow-none transition-all w-full sm:w-auto shadow-[8px_8px_0px_0px_rgba(7,7,7,1)]">
            Read Docs
          </button>
        </div>
        <p className="font-mono text-lg mt-16 uppercase tracking-widest font-bold bg-ink text-canvas py-2 px-4 inline-block">
          [ No Credit Card Required ]
        </p>
      </motion.div>
    </section>
  );
}
