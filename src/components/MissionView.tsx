import { motion } from "motion/react";
import { Compass, Lightbulb, GitPullRequest, Code, Eye, RefreshCw, Send } from "lucide-react";

export function MissionView() {
  const principles = [
    {
      num: "01",
      title: "Relevance Over Spam",
      desc: "Every cold email sent without actual research increases internet noise. Our engine strictly targets active prospects who genuinely fit your niche, keeping conversations smart.",
      icon: <Send className="text-hyper-blue" size={20} />
    },
    {
      num: "02",
      title: "No Manual Form-Filling",
      desc: "We scan your website or landing pages to understand exactly what your software does. You never have to spend hours writing boring sales checklists or copy guides.",
      icon: <Code className="text-hyper-pink" size={20} />
    },
    {
      num: "03",
      title: "Safe, Organized Sequences",
      desc: "Every pitch and response is logged neatly. You will always know who you contacted and when, giving you total visibility over your outbound system.",
      icon: <RefreshCw className="text-hyper-orange" size={20} />
    }
  ];

  return (
    <div className="py-24 px-6 md:px-12 max-w-4xl mx-auto space-y-24">
      {/* Intro Heading */}
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="space-y-6 text-center"
      >
        <span className="font-mono text-hyper-blue bg-hyper-blue/10 border border-hyper-blue/20 uppercase tracking-widest text-xs px-3 py-1 inline-block font-bold">
          [ Our Approach ]
        </span>
        <h1 className="font-display text-4xl md:text-7xl font-bold uppercase tracking-tighter text-ink leading-none">
          THE AUTOMATED ROUTER <br/>FOR <span className="text-hyper-blue italic">GROWING YOUR APP.</span>
        </h1>
        <p className="text-lg md:text-xl text-ink-muted leading-relaxed max-w-2xl mx-auto font-medium">
          Over the past decade, building software has gotten easier than ever before. But getting actual customers to see, trust, and buy what you crafted remains majorly difficult.
        </p>
      </motion.div>

      {/* Narrative Segment */}
      <div className="space-y-8 font-sans text-lg md:text-xl text-ink font-medium leading-relaxed pt-12 border-t-2 border-ink">
        <p>
          If you want to validate your MVP or get your first paying users, traditional advice tells you to spend thousands of dollars on expensive agencies or spend endless hours forcing yourself to do uncomfortable sales calls.
        </p>
        <p>
          Traditional cold outreach fails because it relies on tired templates, manual list scraping, and random guessing. It takes up too much time, ruins your confidence, and rarely gets replies. It is a slow, tedious hustle that developers shouldn't have to deal with.
        </p>

        {/* Big Callout Card / Quote */}
        <div className="bg-hyper-lime border-4 border-ink p-8 shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] rotate-1 space-y-3">
          <p className="font-display font-black text-2xl md:text-3xl text-ink uppercase tracking-tight">
            "Brilliant software shouldn't sit in the dark. We route your app's core values to people who actually have the problem you solved."
          </p>
          <span className="font-mono text-xs uppercase text-ink-muted font-bold block">
            // OUR FOUNDING THESIS
          </span>
        </div>

        <p className="mt-8">
          With modern automation systems, the entire landscape has changed. Now, a single independent developer can deploy the same high-performing outreach volume as a fully staffed marketing team, completely hands-free.
        </p>
      </div>

      {/* Interactive Visual Code Box */}
      <div className="space-y-4">
        <span className="font-mono text-link-amber font-bold text-xs uppercase tracking-widest block">
          [ CLUMSY SPAM VS INTELLIGENT ROUTING ]
        </span>
        <div className="bg-ink text-canvas font-mono text-xs md:text-sm p-6 border-4 border-ink shadow-[6px_6px_0px_0px_rgba(204,255,0,1)] relative overflow-hidden">
          <div className="absolute top-2 right-4 text-[10px] text-hyper-lime font-bold">CORE PROTOCOL ACTIVE</div>
          <div className="space-y-2 select-none">
            <p className="text-hyper-pink">// Old Outbound Spam Method (Awkward & Uncomfortable):</p>
            <p className="text-ink-muted pl-4">"Buy an email list. Send the same generic email pitch to 5,000 strangers manually."</p>
            <p className="pl-4 text-hyper-orange">→ Reply Rates: extremely close to 0% // Deliverability: risky</p>
            
            <p className="text-hyper-lime mt-6">// The Sellr Automated & Targeted Method:</p>
            <p className="text-canvas pl-4">
              FIND_CLIENT(<br/>
              &nbsp;&nbsp;current_need: "slow load speeds",<br/>
              &nbsp;&nbsp;tech_stack_detected: ["NextJS", "AWS"],<br/>
              &nbsp;&nbsp;buyer: "Engineering Director"<br/>
              )
            </p>
            <p className="pl-4 text-hyper-lime">→ Node Identified: Exact fit. Dispatch clean, customized product explanation.</p>
            <p className="pl-4 text-canvas-muted font-bold text-hyper-blue">→ Output: Positive meeting scheduled directly! // Effort: 0% manual hassle</p>
          </div>
        </div>
      </div>

      {/* Core Principles */}
      <div className="space-y-8 pt-12 border-t-2 border-ink">
        <h2 className="font-display text-3xl md:text-5xl font-extrabold uppercase tracking-tighter">
          Our Main Principles
        </h2>
        <div className="space-y-6">
          {principles.map((pr, idx) => (
            <div key={idx} className="p-6 bg-surface border-3 border-ink flex gap-6 items-start shadow-[4px_4px_0px_0px_rgba(7,7,7,1)]">
              <div className="bg-canvas border-2 border-ink p-2 mt-1">
                {pr.icon}
              </div>
              <div className="space-y-1">
                <span className="font-mono text-xs text-hyper-pink font-extrabold">{pr.num} // VALUE</span>
                <h4 className="font-display font-extrabold text-lg uppercase text-ink">{pr.title}</h4>
                <p className="text-sm text-ink-muted font-medium leading-relaxed">{pr.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Developer Advocacy as Code */}
      <div className="p-8 bg-canvas border-4 border-ink shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] space-y-4">
        <span className="font-mono text-hyper-pink font-extrabold text-xs uppercase block">[ AUTO EXPOSURE ]</span>
        <h3 className="font-display font-bold text-2xl md:text-3xl uppercase tracking-tight">Your Virtual Growth Partner</h3>
        <p className="text-sm text-ink-muted leading-relaxed font-medium">
          You shouldn't have to split your focus between squash commits and sales pitches. Sellr acts as your tireless, 24/7 advocate. It translates your custom code capabilities into short, high-value, easy-to-read opportunities. Buyers instantly get the exact value of your product without any bloated fluff—and you get the customer growth your product deserves.
        </p>
      </div>

      {/* Research Labs */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-12 border-t-2 border-ink">
        <div className="space-y-4">
          <span className="font-mono text-xs text-hyper-orange uppercase font-extrabold block">[ SMART UTILITIES ]</span>
          <h3 className="font-display font-extrabold text-3xl uppercase tracking-tighter w-max">Sellr Lab APIs</h3>
          <p className="text-sm text-ink-muted font-medium leading-relaxed">
            We are regularly engineering new features to make finding customers and testing messaging as fun and simple as writing local unit tests.
          </p>
        </div>

        <div className="space-y-4">
          <div className="p-5 bg-surface border-2 border-ink shadow-[4px_4px_0px_0px_rgba(7,7,7,1)]">
            <h5 className="font-display font-extrabold text-md uppercase text-hyper-blue">Smart Intent Matching</h5>
            <p className="text-xs text-ink-muted leading-relaxed mt-2 font-medium">
              We look for public forums, issues, and tech stack logs to find businesses that actively need your specific type of product right now.
            </p>
          </div>
          <div className="p-5 bg-surface border-2 border-ink shadow-[4px_4px_0px_0px_rgba(7,7,7,1)]">
            <h5 className="font-display font-extrabold text-md uppercase text-hyper-orange">Warm Intros</h5>
            <p className="text-xs text-ink-muted leading-relaxed mt-2 font-medium">
              Automated pipelines that map shared common networks or tech profiles to deliver friendly, warm introductions on autopilot.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
