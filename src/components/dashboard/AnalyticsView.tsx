import React, { useState } from "react";
import { motion } from "motion/react";
import { 
  TrendingUp, 
  MousePointer, 
  Users, 
  Coins, 
  Download, 
  Linkedin, 
  Info,
  Layers,
  Sparkles,
  ArrowDownRight,
  ArrowUpRight,
  Clock
} from "lucide-react";
import { useApp } from "../../contexts/AppContext";

interface DataPoint {
  day: string;
  linkedinClicks: number;
  redditClicks: number;
  linkedinReach: number;
  redditReach: number;
}

export function AnalyticsView() {
  const { metricData } = useApp();
  const [metricFilter, setMetricFilter] = useState<"clicks" | "reach">("clicks");
  const [activeChannel, setActiveChannel] = useState<"all" | "linkedin" | "reddit">("all");
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Helper values to draw custom neo-brutalist charts inside responsive SVGs
  const getChartPoints = (channel: "linkedin" | "reddit") => {
    const width = 500;
    const height = 200;
    const padding = 20;
    
    const maxVal = metricFilter === "clicks" 
      ? 800 // max clicks
      : 8000; // max reach

    return metricData.map((d, index) => {
      const x = padding + (index * (width - padding * 2)) / (metricData.length - 1);
      const val = channel === "linkedin" 
        ? (metricFilter === "clicks" ? d.linkedinClicks : d.linkedinReach)
        : (metricFilter === "clicks" ? d.redditClicks : d.redditReach);
      
      const y = height - padding - (val * (height - padding * 2)) / maxVal;
      return { x, y, val, day: d.day };
    });
  };

  const linkedinPoints = getChartPoints("linkedin");
  const redditPoints = getChartPoints("reddit");

  const linkedinPathStr = linkedinPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
  const redditPathStr = redditPoints.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");

  // Summary Metrics calculations
  const totalReachNum = metricData.reduce((acc, d) => acc + d.linkedinReach + d.redditReach, 0);
  const totalClicksNum = metricData.reduce((acc, d) => acc + d.linkedinClicks + d.redditClicks, 0);
  const calculatedConversion = ((totalClicksNum / totalReachNum) * 100).toFixed(2);

  const summaryStats = [
    {
      label: "TOTAL COMBINED REACH",
      val: (totalReachNum / 1000).toFixed(1) + "K",
      change: "+24.8% vs. pre-agent",
      isPositive: true,
      color: "bg-hyper-pink",
      icon: <Users size={20} />
    },
    {
      label: "ORGANIC OUTREACH CLICKS",
      val: totalClicksNum.toLocaleString(),
      change: "+112.5% vs. prev week",
      isPositive: true,
      color: "bg-hyper-lime",
      icon: <MousePointer size={20} />
    },
    {
      label: "PREDICTED CONVERSION RATE",
      val: calculatedConversion + "%",
      change: "+0.8% optimal speed",
      isPositive: true,
      color: "bg-hyper-blue",
      textColor: "text-canvas",
      icon: <TrendingUp size={20} />
    },
    {
      label: "COGNITIVE HOSTING COST",
      val: "$0.00",
      change: "Included in Free Tier",
      isPositive: true,
      color: "bg-hyper-orange",
      icon: <Coins size={20} />
    }
  ];

  return (
    <div className="space-y-8 h-full">
      {/* Top statistics summary row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {summaryStats.map((stat, i) => (
          <div 
            key={i}
            className="bg-canvas border-2 border-ink p-5 shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] flex flex-col justify-between"
          >
            <div className="flex justify-between items-start mb-4">
              <span className="font-mono text-xs uppercase text-ink-muted tracking-widest font-bold">
                {stat.label}
              </span>
              <div className={`p-1.5 border border-ink ${stat.color} ${stat.textColor || "text-ink"}`}>
                {stat.icon}
              </div>
            </div>

            <div>
              <p className="font-display font-extrabold text-3xl md:text-4xl text-ink leading-none">
                {stat.val}
              </p>
              <div className="flex items-center gap-1 mt-2">
                <span className={`font-mono text-xs font-bold leading-none uppercase ${
                  stat.isPositive ? "text-hyper-pink" : "text-hyper-blue"
                }`}>
                  {stat.change}
                </span>
                {stat.isPositive ? <ArrowUpRight size={14} className="text-hyper-pink" /> : <ArrowDownRight size={14} className="text-hyper-blue" />}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Graphical Interactive Workspace & Platform Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Core Multi-Series Trend Graph */}
        <div className="lg:col-span-2 bg-canvas border-2 border-ink p-6 shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6 pb-4 border-b-2 border-ink">
              <div>
                <h3 className="font-display font-extrabold uppercase text-lg tracking-wider flex items-center gap-2">
                  <span className="w-2.5 h-2.5 bg-hyper-blue" />
                  Live Campaign Outflow Trends
                </h3>
                <p className="font-mono text-xs text-ink-muted mt-0.5">Autonomous content engagement output indexes.</p>
              </div>

              {/* Chart Series Toggle Filters */}
              <div className="flex items-center gap-2 font-mono text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => setMetricFilter("clicks")}
                  className={`px-3 py-1.5 border border-ink hover:bg-hyper-pink select-none ${
                    metricFilter === "clicks" ? "bg-hyper-pink text-canvas" : "bg-surface text-ink-muted"
                  }`}
                >
                  CLICKS
                </button>
                <button
                  type="button"
                  onClick={() => setMetricFilter("reach")}
                  className={`px-3 py-1.5 border border-ink hover:bg-hyper-lime select-none ${
                    metricFilter === "reach" ? "bg-hyper-lime text-ink" : "bg-surface text-ink-muted"
                  }`}
                >
                  REACH (BLITZ)
                </button>
              </div>
            </div>

            {/* Channels toggle legends */}
            <div className="flex flex-wrap items-center gap-4 mb-4 font-mono text-xs font-bold">
              <span className="text-ink-muted">CHANNELS:</span>
              <button 
                onClick={() => setActiveChannel("all")}
                className={`px-2.5 py-1 border transition-all ${
                  activeChannel === "all" ? "bg-ink text-canvas border-ink" : "border-ink bg-surface hover:text-ink"
                }`}
              >
                Combined Total
              </button>
              <button 
                onClick={() => setActiveChannel("linkedin")}
                className={`px-2.5 py-1 border flex items-center gap-1.5 transition-all ${
                  activeChannel === "linkedin" ? "bg-hyper-blue text-canvas border-ink" : "border-ink bg-surface hover:text-ink"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-hyper-blue border border-ink inline-block" />
                LinkedIn Only
              </button>
              <button 
                onClick={() => setActiveChannel("reddit")}
                className={`px-2.5 py-1 border flex items-center gap-1.5 transition-all ${
                  activeChannel === "reddit" ? "bg-hyper-orange text-canvas border-ink" : "border-ink bg-surface hover:text-ink"
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-hyper-orange border border-ink inline-block" />
                Reddit Only
              </button>
            </div>

            {/* Fully Responsive custom SVG neo-brutalist chart container */}
            <div className="relative border-4 border-ink bg-surface p-4 pt-8">
              <span className="absolute top-2 left-3 font-mono text-[9px] text-ink-muted uppercase font-bold tracking-widest">
                METRIC: {metricFilter.toUpperCase()} &bull; CHANNEL: {activeChannel.toUpperCase()}
              </span>

              {/* Interactive Tooltip inside coordinate space */}
              {hoveredIndex !== null && (
                <div className="absolute top-2 right-3 font-mono text-[10px] bg-ink text-canvas py-1 px-2 border-2 border-hyper-lime flex items-center gap-2">
                  <span className="text-hyper-lime">{metricData[hoveredIndex].day} stats:</span>
                  {(activeChannel === "all" || activeChannel === "linkedin") && (
                    <span className="text-hyper-blue">LinkedIn: {metricFilter === "clicks" ? metricData[hoveredIndex].linkedinClicks : metricData[hoveredIndex].linkedinReach}</span>
                  )}
                  {(activeChannel === "all" || activeChannel === "reddit") && (
                    <span className="text-hyper-orange">Reddit: {metricFilter === "clicks" ? metricData[hoveredIndex].redditClicks : metricData[hoveredIndex].redditReach}</span>
                  )}
                </div>
              )}

              <svg 
                viewBox="0 0 500 200" 
                className="w-full h-auto overflow-visible select-none"
              >
                {/* Graph coordinate grids */}
                <line x1="20" y1="20" x2="20" y2="180" stroke="#070707" strokeWidth="2" />
                <line x1="20" y1="180" x2="480" y2="180" stroke="#070707" strokeWidth="2" />
                
                {/* Horizontal guide grids */}
                <line x1="20" y1="60" x2="480" y2="60" stroke="#D1D1C5" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="20" y1="100" x2="480" y2="100" stroke="#D1D1C5" strokeWidth="1" strokeDasharray="3 3" />
                <line x1="20" y1="140" x2="480" y2="140" stroke="#D1D1C5" strokeWidth="1" strokeDasharray="3 3" />

                {/* Draw LinkedIn Trace */}
                {(activeChannel === "all" || activeChannel === "linkedin") && (
                  <>
                    <motion.path 
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1 }}
                      d={linkedinPathStr} 
                      fill="none" 
                      stroke="#0022FF" 
                      strokeWidth="3.5" 
                    />
                    
                    {/* Dots & Hit areas */}
                    {linkedinPoints.map((pt, index) => (
                      <circle 
                        key={"li-" + index}
                        cx={pt.x} 
                        cy={pt.y} 
                        r="5" 
                        fill="#FAFAEE" 
                        stroke="#0022FF" 
                        strokeWidth="2.5" 
                        className="transition-all cursor-pointer transform hover:scale-150"
                        onMouseEnter={() => setHoveredIndex(index)}
                        onMouseLeave={() => setHoveredIndex(null)}
                      />
                    ))}
                  </>
                )}

                {/* Draw Reddit Trace */}
                {(activeChannel === "all" || activeChannel === "reddit") && (
                  <>
                    <motion.path 
                      initial={{ pathLength: 0 }}
                      animate={{ pathLength: 1 }}
                      transition={{ duration: 1 }}
                      d={redditPathStr} 
                      fill="none" 
                      stroke="#FF4400" 
                      strokeWidth="3.5" 
                    />
                    
                    {/* Dots & Hit areas */}
                    {redditPoints.map((pt, index) => (
                      <circle 
                        key={"re-" + index}
                        cx={pt.x} 
                        cy={pt.y} 
                        r="5" 
                        fill="#FAFAEE" 
                        stroke="#FF4400" 
                        strokeWidth="2.5" 
                        className="transition-all cursor-pointer transform hover:scale-150"
                        onMouseEnter={() => setHoveredIndex(index)}
                        onMouseLeave={() => setHoveredIndex(null)}
                      />
                    ))}
                  </>
                )}

                {/* Coordinate label dates */}
                {metricData.map((d, index) => {
                  const x = 20 + (index * (500 - 40)) / (metricData.length - 1);
                  return (
                    <text 
                      key={index}
                      x={x} 
                      y="195" 
                      textAnchor="middle" 
                      className="font-mono text-[9px] font-bold fill-ink"
                    >
                      {d.day}
                    </text>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="mt-4 pt-4 border-t-2 border-ink/10 flex items-center gap-2 font-mono text-[10px] text-ink-muted">
            <Info size={14} className="text-hyper-blue" />
            <span>Interactive Node Active: Hover on dot nodes inside the grid coordinates to extract detailed traffic metric telemetry.</span>
          </div>
        </div>

        {/* Channel Breakdown Leaderboard */}
        <div className="bg-canvas border-2 border-ink p-6 shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] flex flex-col justify-between">
          <div>
            <h3 className="font-display font-extrabold uppercase text-lg tracking-wider mb-2 flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-hyper-pink" />
              Social Audit
            </h3>
            <p className="font-mono text-xs text-ink-muted mb-6">Channel effectiveness audits and parameters.</p>

            <div className="space-y-6">
              {/* LinkedIn audit block */}
              <div className="border-2 border-ink p-4 bg-canvas shadow-[3px_3px_0px_0px_rgba(7,7,7,1)] space-y-3 text-left">
                <div className="flex justify-between items-center border-b border-ink/10 pb-1.5">
                  <div className="flex items-center gap-1.5 font-bold font-display text-sm text-ink">
                    <span className="bg-hyper-blue text-canvas p-1 border border-ink"><Linkedin size={12} /></span>
                    LINKEDIN OUTLET
                  </div>
                  <span className="font-mono text-[10px] bg-hyper-lime text-ink font-bold py-0.5 px-2">A+ Vigor</span>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-left font-mono">
                  <div>
                    <span className="text-[10px] text-ink-muted uppercase block">Total Likes</span>
                    <strong className="text-sm font-bold text-ink">1,482</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-ink-muted uppercase block">Conversions</span>
                    <strong className="text-sm font-bold text-ink">52 signups</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-ink-muted uppercase block">Click Rate (CTR)</span>
                    <strong className="text-sm font-bold text-ink">5.42%</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-ink-muted uppercase block">Active Blasters</span>
                    <strong className="text-sm font-bold text-ink">3 campaigns</strong>
                  </div>
                </div>
              </div>

              {/* Reddit audit block */}
              <div className="border-2 border-ink p-4 bg-canvas shadow-[3px_3px_0px_0px_rgba(7,7,7,1)] space-y-3 text-left">
                <div className="flex justify-between items-center border-b border-ink/10 pb-1.5">
                  <div className="flex items-center gap-1.5 font-bold font-display text-sm text-ink">
                    <span className="bg-hyper-orange text-canvas p-1 border border-ink">
                      <svg className="w-3 h-3 fill-current" viewBox="0 0 24 24">
                        <path d="M24 11.5c0-1.65-1.35-3-3-3-.96 0-1.86.48-2.42 1.24-1.64-1-3.75-1.64-5.99-1.72l1.21-3.8 3.28.71c0 1.05.85 1.9 1.9 1.9 1.05 0 1.9-.85 1.9-1.9s-.85-1.9-1.9-1.9c-.83 0-1.54.54-1.79 1.29l-3.61-.78c-.28-.06-.57.11-.64.39l-1.39 4.37c-2.3.04-4.46.68-6.14 1.7-.55-.74-1.44-1.21-2.43-1.21-1.65 0-3 1.35-3 3 0 1.08.57 2.02 1.43 2.56-.05.29-.08.58-.08.88 0 3.86 4.43 7 9.88 7s9.88-3.14 9.88-7c0-.3-.03-.59-.08-.87.84-.54 1.41-1.47 1.41-2.55zm-16 1.5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5-1.5-.67-1.5-1.5.67-1.5 1.5-1.5zm8.95 5.58c-1.12 1.12-3.23 1.21-3.45 1.21-.21 0-2.33-.09-3.45-1.21-.1-.1-.1-.26 0-.36.1-.1.26-.1.36 0 .89.89 2.61.99 3.09.99.48 0 2.2-.1 3.09-.99.1-.1.26-.1.36 0s.1.26 0 .36zm-.45-2.58c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5z"/>
                      </svg>
                    </span>
                    REDDIT COMBAT
                  </div>
                  <span className="font-mono text-[10px] bg-hyper-lime text-ink font-bold py-0.5 px-2">B- Engagement</span>
                </div>
                
                <div className="grid grid-cols-2 gap-2 text-left font-mono">
                  <div>
                    <span className="text-[10px] text-ink-muted uppercase block">Upvotes</span>
                    <strong className="text-sm font-bold text-ink">3,160</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-ink-muted uppercase block">Conversions</span>
                    <strong className="text-sm font-bold text-ink">18 signups</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-ink-muted uppercase block">Comment Ratio</span>
                    <strong className="text-sm font-bold text-ink">12.5%</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-ink-muted uppercase block">Banned Threads</span>
                    <strong className="text-sm font-bold text-hyper-pink">0 (Perfect)</strong>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SECTION 1: Proper Daily Engagement & Traffic Metrics Table */}
      <div className="bg-canvas border-4 border-ink p-6 shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] text-left">
        <div className="border-b-4 border-ink pb-4 mb-4">
          <h3 className="font-display font-black text-lg uppercase text-ink flex items-center gap-2">
            <span className="w-3 h-3 bg-hyper-blue" />
            Daily Engagement &amp; Traffic Tracking Registry
          </h3>
          <p className="font-mono text-xs text-ink-muted mt-1">
            Raw coordinate records on daily impression and traffic clickthrough rates (CTR %) extracted from database channels.
          </p>
        </div>

        <div className="overflow-x-auto border-2 border-ink">
          <table className="w-full text-left font-mono text-xs border-collapse">
            <thead className="bg-[#E5E5D8] uppercase text-[10px] tracking-wider text-ink border-b-2 border-ink select-none">
              <tr>
                <th className="p-3 border-r border-ink w-20 text-center">Day</th>
                <th className="p-3 border-r border-ink text-left bg-hyper-blue/10">LinkedIn Impressions</th>
                <th className="p-3 border-r border-ink text-left bg-hyper-blue/10">LinkedIn Clicks</th>
                <th className="p-3 border-r border-ink text-left bg-hyper-orange/10">Reddit Impressions</th>
                <th className="p-3 border-r border-ink text-left bg-hyper-orange/10 font-bold">Reddit Upvotes</th>
                <th className="p-3 border-r border-ink text-right">Combined Traffic</th>
                <th className="p-3 border-r border-ink text-right">Est. CTR %</th>
                <th className="p-3 text-left">Insight Verdict Recommendations</th>
              </tr>
            </thead>
            <tbody className="divide-y border-ink divide-ink bg-canvas">
              {metricData.map((d: DataPoint) => {
                const combinedReach = d.linkedinReach + d.redditReach;
                const combinedClicks = d.linkedinClicks + d.redditClicks;
                const ctr = ((combinedClicks / (combinedReach || 1)) * 100).toFixed(2);
                
                // Formulate a dynamic verdict based on scores
                let verdict = "Optimized Post Queue";
                let verdictColor = "text-ink";
                if (combinedClicks > 800) {
                  verdict = "🔥 High Virality Spike";
                  verdictColor = "text-hyper-pink font-extrabold";
                } else if (combinedClicks > 500) {
                  verdict = "⚡ Strong Resonance Hub";
                  verdictColor = "text-hyper-blue font-extrabold";
                } else if (combinedClicks < 250) {
                  verdict = "☕ Low Activity Window";
                  verdictColor = "text-ink-muted";
                }

                return (
                  <tr key={d.day} className="hover:bg-surface/50 transition-colors">
                    <td className="p-3 border-r border-ink text-center font-bold">{d.day}</td>
                    <td className="p-3 border-r border-ink text-left font-sans">{d.linkedinReach.toLocaleString()}</td>
                    <td className="p-3 border-r border-ink text-left font-sans text-hyper-blue font-semibold">+{d.linkedinClicks}</td>
                    <td className="p-3 border-r border-ink text-left font-sans">{d.redditReach.toLocaleString()}</td>
                    <td className="p-3 border-r border-ink text-left font-sans text-hyper-orange font-semibold">+{d.redditClicks}</td>
                    <td className="p-3 border-r border-ink text-right font-sans font-black">{combinedClicks.toLocaleString()} cls</td>
                    <td className="p-3 border-r border-ink text-right font-sans font-bold bg-hyper-lime/10">{ctr}%</td>
                    <td className="p-3 font-mono text-[10px]/relaxed">
                      <span className={verdictColor}>{verdict}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* SECTION 2: Predictive AI Insights & Operational Diagnostics Table */}
      <div className="bg-canvas border-4 border-ink p-6 shadow-[6px_6px_0px_0px_rgba(7,7,7,1)] text-left">
        <div className="border-b-4 border-ink pb-4 mb-4">
          <h3 className="font-display font-black text-lg uppercase text-ink flex items-center gap-2">
            <span className="w-3 h-3 bg-hyper-pink" />
            Predictive Outreach Diagnostics &amp; Insights Matrix
          </h3>
          <p className="font-mono text-xs text-ink-muted mt-1">
            Predictive marketing optimizations computed by scanning repository complexity and daily social feedback signals.
          </p>
        </div>

        <div className="overflow-x-auto border-2 border-ink">
          <table className="w-full text-left font-mono text-xs border-collapse">
            <thead className="bg-[#E5E5D8] uppercase text-[10px] tracking-wider text-ink border-b-2 border-ink select-none">
              <tr>
                <th className="p-3 border-r border-ink w-1/4">Diagnostic Insight</th>
                <th className="p-3 border-r border-ink w-24 text-center">Priority</th>
                <th className="p-3 border-r border-ink w-32">Target Medium</th>
                <th className="p-3 border-r border-ink min-w-[200px]">Optimal Recommendation Action</th>
                <th className="p-3 border-r border-ink w-24 text-center">Status</th>
                <th className="p-3 text-center w-28">Action Trigger</th>
              </tr>
            </thead>
            <tbody className="divide-y border-ink divide-ink bg-canvas">
              <tr className="hover:bg-surface/50 transition-colors">
                <td className="p-3 border-r border-ink font-bold text-ink">
                  LinkedIn API / Content hook decay
                </td>
                <td className="p-3 border-r border-ink text-center">
                  <span className="bg-hyper-pink text-canvas px-2 py-0.5 font-bold uppercase border border-ink text-[9px]">CRITICAL</span>
                </td>
                <td className="p-3 border-r border-ink">
                  <span className="bg-hyper-blue text-canvas px-1.5 py-0.5 border border-ink text-[9px] uppercase font-bold">LINKEDIN_BLAST</span>
                </td>
                <td className="p-3 border-r border-ink text-ink-muted leading-relaxed font-sans text-xs">
                  Prose complexity is score-heavy. Inject personal open-source debugging narrative into first three lines of hooks to stabilize social algorithms.
                </td>
                <td className="p-3 border-r border-ink text-center text-[10px] font-bold text-hyper-pink">PENDING</td>
                <td className="p-3 text-center">
                  <span className="px-2 py-1 border border-ink bg-hyper-lime text-[9px] uppercase font-bold text-ink hover:text-canvas hover:bg-ink">
                    AUTO_TUNED
                  </span>
                </td>
              </tr>
              <tr className="hover:bg-surface/50 transition-colors">
                <td className="p-3 border-r border-ink font-bold text-ink">
                  r/SaaS anti-pitch detector
                </td>
                <td className="p-3 border-r border-ink text-center">
                  <span className="bg-hyper-orange text-canvas px-2 py-0.5 font-bold uppercase border border-ink text-[9px]">WARNING</span>
                </td>
                <td className="p-3 border-r border-ink">
                  <span className="bg-hyper-orange/20 text-hyper-orange px-1.5 py-0.5 border border-hyper-orange/50 text-[9px] uppercase font-bold">REDDIT_FEED</span>
                </td>
                <td className="p-3 border-r border-ink text-ink-muted leading-relaxed font-sans text-xs">
                  Avoid using link redirects in the starter thread text. Rely on the "first-comment redirect" strategy to bypass spam automated mods.
                </td>
                <td className="p-3 border-r border-ink text-center text-[10px] font-bold text-hyper-lime">COMPLETED</td>
                <td className="p-3 text-center">
                  <span className="text-[10px] text-ink-muted uppercase">SYNCED</span>
                </td>
              </tr>
              <tr className="hover:bg-surface/50 transition-colors">
                <td className="p-3 border-r border-ink font-bold text-ink">
                  Cold Email spam-filter check
                </td>
                <td className="p-3 border-r border-ink text-center">
                  <span className="bg-hyper-blue text-canvas px-2 py-0.5 font-bold uppercase border border-ink text-[9px]">OPTIMIZATION</span>
                </td>
                <td className="p-3 border-r border-ink">
                  <span className="bg-hyper-pink/20 text-hyper-pink px-1.5 py-0.5 border border-hyper-pink/50 text-[9px] uppercase font-bold">COLD_OUTREACH</span>
                </td>
                <td className="p-3 border-r border-ink text-ink-muted leading-relaxed font-sans text-xs">
                  Domain verification records (SPF, DKIM) must be in place. Keep emails under 200 words to ensure optimal response rate indexes.
                </td>
                <td className="p-3 border-r border-ink text-center text-[10px] font-bold text-hyper-blue">RUNNING</td>
                <td className="p-3 text-center">
                  <span className="px-2 py-1 border border-ink bg-hyper-lime text-[9px] uppercase font-bold text-ink hover:text-canvas hover:bg-ink">
                    ALIGNED
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
