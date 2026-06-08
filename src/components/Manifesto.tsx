import { motion } from "motion/react";

export function Manifesto() {
  return (
    <section id="manifesto" className="py-32 px-6 bg-canvas relative mt-12">
      <div className="max-w-7xl mx-auto border-l-8 border-hyper-lime pl-8 md:pl-20 py-8">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
        >
          <span className="font-mono text-hyper-blue font-bold text-sm uppercase tracking-widest mb-10 block bg-hyper-blue/10 w-max px-3 py-1">
            Builder Directive 01
          </span>
          <h2 className="font-display text-5xl md:text-7xl lg:text-[6rem] font-extrabold uppercase tracking-tighter leading-[0.9] mb-16 text-ink mix-blend-multiply">
            You built the code.<br/>
            <span className="text-ink-muted italic border-b-8 border-hyper-pink">Let us build your sales.</span>
          </h2>
          <div className="space-y-12 font-sans text-2xl md:text-4xl text-ink font-medium leading-tight max-w-5xl">
            <p>
              The industry constantly shouts that you need to be a full-time marketer. They tell you to post daily on social media, build an audience from scratch, and send spammy cold outreach that feels completely out of your comfort zone.
            </p>
            <p className="p-8 bg-hyper-lime text-ink font-extrabold rotate-1 shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] border-4 border-ink">
              We believe great builders shouldn't have to turn into door-to-door salesmen. Let your product code speak for itself while we handle finding your first paying customers.
            </p>
            <p className="text-ink-muted text-xl md:text-3xl">
              Sellr is built specifically for creators, engineers, and solo founders who want high-converting growth without the stress, awkwardness, or guesswork of doing outbound manually.
            </p>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
