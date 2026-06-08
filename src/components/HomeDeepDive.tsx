import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Check, X, Shield, Cpu, Flame, BarChart3, Calculator, Code, RefreshCw } from "lucide-react";

export function HomeDeepDive() {
  // Slider state for ROI Math
  const [leadVolume, setLeadVolume] = useState(1500);
  
  // Real-time telemetry log simulation list
  const [logs, setLogs] = useState<string[]>([
    "[00:00:01] initialized pipeline parser on port 3000",
    "[00:00:02] mapped vector embedding arrays over active tech-graph nodes"
  ]);

  useEffect(() => {
    const events = [
      "task_id: e8a9b2 - COMPILING DYNAMIC COPY SCHEMAS...",
      "task_id: e8a9b2 - ENFORCING STRICT JSON PARSER SCHEMA",
      "task_id: e8a9b2 - DISPATCHED Webhook Payload: US-EAST-1",
      "PING api.sellr.os/v1/analyze [200 OK - 42ms]",
      "task_id: f4b1d6 - INGESTING Markdown Doc Array: /docs/api.md",
      "task_id: f4b1d6 - EXTRACTED 8 SEMANTIC UVPs",
      "WebSocket stream listening on events.sellr.os",
      "RESOLV_ADDR: Frankfurt (EU) compliance router node: ONLINE"
    ];

    const interval = setInterval(() => {
      const nextLog = events[Math.floor(Math.random() * events.length)];
      const timestamp = new Date().toTimeString().split(' ')[0];
      setLogs((prev) => {
        const updated = [...prev, `[${timestamp}] ${nextLog}`];
        // keep last 5 logs for terminal size consistency
        return updated.slice(-5);
      });
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  // ROI math variables
  const legacyAgencyCost = 6000;
  const sellrCostPerLead = 0.04;
  const sellrCost = Math.max(15, leadVolume * sellrCostPerLead);
  const moneySaved = legacyAgencyCost - sellrCost;

  return (
    <div className="space-y-28 pb-20">
      {/* 1. Logo Ticker/Grid Bar */}
      <section className="border-y-4 border-ink bg-surface py-10 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8 md:gap-4 font-mono font-bold uppercase text-ink-muted text-sm tracking-widest">
          <span className="text-ink">DEPLOYED IN PRODUCTION BY:</span>
          <div className="flex flex-wrap justify-center items-center gap-10 md:gap-16">
            <span className="text-ink border-2 border-ink px-2 py-0.5 whitespace-nowrap bg-canvas">NovaCo</span>
            <span className="skew-x-6 hover:skew-x-0 transition-transform cursor-default font-black text-ink whitespace-nowrap">PulseStack</span>
            <span className="italic underline underline-offset-4 decoration-hyper-pink whitespace-nowrap">driftly</span>
            <span className="bg-ink text-canvas px-3 py-1 font-extrabold whitespace-nowrap">Kairo.IO</span>
            <span className="tracking-tighter text-ink border-2 border-dotted border-ink px-2 whitespace-nowrap">Tessera</span>
            <span className="font-mono text-xs border border-ink py-1 px-1.5 bg-hyper-lime text-ink whitespace-nowrap">Vanta Labs</span>
          </div>
        </div>
      </section>

      {/* 2. Legacy Constraints vs. The Sellr Protocol */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-4 space-y-6">
            <span className="font-mono text-xs text-hyper-pink uppercase font-extrabold block">[ DETOXING GTM NOISE ]</span>
            <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-extrabold uppercase tracking-tighter leading-none text-ink">
              LEGACY <br/>VS <br/><span className="text-hyper-blue">SELLR.OS</span>
            </h2>
            <p className="text-md text-ink-muted leading-relaxed font-semibold">
              The contrast between standard manual outbound spam templates and deterministic semantic mapping algorithms.
            </p>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Legacy Constraint Box */}
            <div className="bg-surface border-4 border-ink p-8 shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] space-y-6">
              <div className="flex items-center gap-3">
                <Flame className="text-hyper-orange" size={28} />
                <h4 className="font-display font-extrabold text-xl uppercase tracking-tight text-ink">Legacy Outreach bias</h4>
              </div>
              <ul className="space-y-4 font-mono text-xs uppercase tracking-wide font-bold">
                <li className="flex items-start gap-3 text-ink-muted">
                  <X size={16} className="text-hyper-orange shrink-0 mt-0.5" strokeWidth={3} />
                  <span>Manual email list purchasing & scraping</span>
                </li>
                <li className="flex items-start gap-3 text-ink-muted">
                  <X size={16} className="text-hyper-orange shrink-0 mt-0.5" strokeWidth={3} />
                  <span>Heavy reliance on hallucinating prompts</span>
                </li>
                <li className="flex items-start gap-3 text-ink-muted">
                  <X size={16} className="text-hyper-orange shrink-0 mt-0.5" strokeWidth={3} />
                  <span>Outrageous monthly agency retainers</span>
                </li>
                <li className="flex items-start gap-3 text-ink-muted">
                  <X size={16} className="text-hyper-orange shrink-0 mt-0.5" strokeWidth={3} />
                  <span>IP/Metadata leaks on generic LLMs</span>
                </li>
              </ul>
            </div>

            {/* Sellr Protocol Box */}
            <div className="bg-hyper-lime border-4 border-ink p-8 shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] space-y-6 transform rotate-1">
              <div className="flex items-center gap-3">
                <Cpu className="text-hyper-blue" size={28} />
                <h4 className="font-display font-extrabold text-xl uppercase tracking-tight text-ink">The Sellr system</h4>
              </div>
              <ul className="space-y-4 font-mono text-xs uppercase tracking-wide font-black">
                <li className="flex items-start gap-3 text-ink">
                  <Check size={16} className="text-hyper-blue shrink-0 mt-0.5" strokeWidth={4} />
                  <span>Scan website or descriptions automatically</span>
                </li>
                <li className="flex items-start gap-3 text-ink">
                  <Check size={16} className="text-hyper-blue shrink-0 mt-0.5" strokeWidth={4} />
                  <span>Simple, organic drafts on autopilot</span>
                </li>
                <li className="flex items-start gap-3 text-ink">
                  <Check size={16} className="text-hyper-blue shrink-0 mt-0.5" strokeWidth={4} />
                  <span>Save thousands compared to sales agents</span>
                </li>
                <li className="flex items-start gap-3 text-ink">
                  <Check size={16} className="text-hyper-blue shrink-0 mt-0.5" strokeWidth={4} />
                  <span>Safe, pristine domain deliverability</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Real-Time WebSocket Telemetry Log (Embedded Observability block) */}
      <section className="max-w-7xl mx-auto px-6 space-y-8">
        <div className="space-y-3">
          <span className="font-mono text-xs text-hyper-blue uppercase font-extrabold block">[ WEBSOCKET METRIC ENGINE ]</span>
          <h2 className="font-display text-3xl md:text-5xl font-extrabold uppercase tracking-tighter">Observability Telemetry</h2>
          <p className="text-sm text-ink-muted font-medium max-w-xl">
            Watch live compilation outputs from stateless docker edge pipelines. Push specifications to trigger instant semantic classification events.
          </p>
        </div>

        <div className="bg-ink text-canvas border-4 border-ink p-6 md:p-8 shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] font-mono text-xs md:text-sm relative overflow-hidden space-y-3 select-none">
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-hyper-lime rounded-full animate-ping" />
            <span className="text-[10px] text-hyper-lime font-bold uppercase tracking-wider">EVENTS CONNECTED (PORT: 3000)</span>
          </div>
          
          <div className="space-y-1">
            {logs.map((log, index) => (
              <p key={index} className={log.includes("task_id") ? "text-canvas-muted" : log.includes("200 OK") ? "text-hyper-lime font-bold" : "text-ink-muted"}>
                {log}
              </p>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Active ROI Math Calculator */}
      <section className="max-w-7xl mx-auto px-6">
        <div className="bg-surface border-4 border-ink p-8 md:p-14 shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-6">
            <div className="flex items-center gap-2">
              <Calculator className="text-hyper-pink" size={24} />
              <span className="font-mono text-xs text-hyper-pink uppercase font-extrabold">// DYNAMIC CALCULATOR</span>
            </div>
            <h3 className="font-display text-3xl md:text-4xl lg:text-5xl font-extrabold uppercase tracking-tight text-ink">
              The Growth Economics
            </h3>
            <p className="text-sm text-ink-muted leading-relaxed font-semibold">
              Traditional marketing agencies markup simple cURL scripts by 1000x of dollars. Test the unit cost scaling using our ROI sliders:
            </p>

            <div className="space-y-3">
              <div className="flex justify-between font-mono text-xs font-bold uppercase tracking-wider text-ink">
                <span>Targets Lead Volume</span>
                <span className="text-hyper-pink">{leadVolume.toLocaleString()} leads</span>
              </div>
              <input
                type="range"
                min={100}
                max={15000}
                step={100}
                value={leadVolume}
                onChange={(e) => setLeadVolume(Number(e.target.value))}
                className="w-full accent-hyper-pink h-2 bg-canvas border border-ink focus:outline-none"
              />
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-6 font-mono text-ink">
            <div className="p-6 bg-canvas border-3 border-ink shadow-[4px_4px_0px_0px_rgba(7,7,7,1)]">
              <span className="text-[10px] uppercase font-bold text-ink-muted block mb-3">Retainer agency</span>
              <h4 className="font-display font-black text-2xl md:text-3xl text-ink">${legacyAgencyCost.toLocaleString()}</h4>
              <span className="text-[10px] text-ink-muted uppercase block mt-1">Flat Rate fee / mo</span>
            </div>

            <div className="p-6 bg-canvas border-3 border-ink shadow-[4px_4px_0px_0px_rgba(7,7,7,1)]">
              <span className="text-[10px] uppercase font-bold text-ink-muted block mb-3">Sellr.OS Core</span>
              <h4 className="font-display font-black text-2xl md:text-3xl text-hyper-blue">${sellrCost.toFixed(2)}</h4>
              <span className="text-[10px] text-ink-muted uppercase block mt-1">@ $0.04 Per payload</span>
            </div>

            <div className="p-6 bg-canvas border-3 border-ink shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] border-hyper-orange">
              <span className="text-[10px] uppercase font-bold text-hyper-orange block mb-3">Your net savings</span>
              <h4 className="font-display font-black text-2xl md:text-3xl text-hyper-orange">${moneySaved.toLocaleString()}</h4>
              <span className="text-[10px] text-ink-muted uppercase block mt-1">Keep inside your runway</span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Developer block Testimonials */}
      <section className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-canvas border-4 border-ink p-8 shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-hyper-blue border-2 border-ink flex items-center justify-center font-display font-bold text-canvas text-md">
              JM
            </div>
            <div>
              <h5 className="font-display font-bold text-md uppercase text-ink">Julio M.</h5>
              <p className="font-mono text-[9px] text-ink-muted uppercase tracking-wider font-semibold">CTO, Driftly.ai</p>
            </div>
          </div>
          <p className="text-sm md:text-base text-ink-muted italic font-medium leading-relaxed text-left">
            "We were completely stuck trying to get initial signups for Driftly. We had zero outbound setup and zero sales confidence. After pasting our url into Sellr, it generated high-quality warm emails which booked 4 design partners in 10 days. The easiest product we've ever used."
          </p>
        </div>

        <div className="bg-canvas border-4 border-ink p-8 shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-hyper-pink border-2 border-ink flex items-center justify-center font-display font-bold text-canvas text-md">
              PT
            </div>
            <div>
              <h5 className="font-display font-bold text-md uppercase text-ink">Peter T.</h5>
              <p className="font-mono text-[9px] text-ink-muted uppercase tracking-wider font-semibold">Solo Creator, PulseStack.OS</p>
            </div>
          </div>
          <p className="text-sm md:text-base text-ink-muted italic font-medium leading-relaxed text-left">
            "As a solo developer, traditional marketing felt incredibly intimidating. With Sellr, I got past my sales block. The automated matches found genuine, active prospective buyers and sent clear pitches for me. We got our first 10 paid clients entirely on autopilot."
          </p>
        </div>
      </section>
    </div>
  );
}
