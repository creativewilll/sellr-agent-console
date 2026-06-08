import { motion } from "motion/react";

export function Ticker() {
  const words = [
    "SAAS", "API CLUSTERS", "CLI TOOLS", "HARDWARE", "CONSULTING", "LIBRARIES", 
    "FRAMEWORKS", "DATA SETS", "KNOWLEDGE GRAPHS", "COMPUTE"
  ];

  return (
    <div className="w-full bg-hyper-pink py-8 overflow-hidden flex border-y-4 border-ink relative z-20 shadow-[0_10px_0_0_rgba(7,7,7,1)] -rotate-1 scale-105 my-12">
      <motion.div 
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 15, ease: "linear", repeat: Infinity }}
        className="flex whitespace-nowrap"
      >
        {[...Array(2)].map((_, i) => (
          <div key={i} className="flex gap-8 px-4 items-center">
            {words.map((word, idx) => (
              <div key={idx} className="flex items-center gap-8">
                <span className="font-display font-extrabold text-5xl md:text-7xl lg:text-8xl text-ink uppercase tracking-tighter">
                  {word}
                </span>
                <span className="text-canvas text-5xl">✦</span>
              </div>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  );
}
