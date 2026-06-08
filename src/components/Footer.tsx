import { TerminalSquare, ShieldCheck, HelpCircle } from "lucide-react";
import { LandingSubView } from "./Navigation";

interface FooterProps {
  onNavigate: (view: "landing" | "login" | "signup" | "dashboard") => void;
  onChangeSubView?: (subView: LandingSubView) => void;
}

export function Footer({ onNavigate, onChangeSubView }: FooterProps) {
  const handleLinkClick = (id: LandingSubView) => {
    onNavigate("landing");
    if (onChangeSubView) {
      onChangeSubView(id);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const menuItems: { label: string; id: LandingSubView }[] = [
    { label: "Home", id: "home" },
    { label: "About", id: "about" },
    { label: "Mission", id: "mission" },
    { label: "For Builders", id: "builders" },
    { label: "Process", id: "process" },
    { label: "Blog", id: "blog" },
    { label: "Contact", id: "contact" }
  ];

  return (
    <footer className="bg-canvas border-t-8 border-ink py-20 px-6 md:px-12 text-ink mt-20 relative z-10">
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-12 items-start">
        {/* Brand */}
        <div className="md:col-span-5 space-y-6">
          <div 
            onClick={() => handleLinkClick("home")}
            className="flex items-center gap-3 cursor-pointer w-max uppercase"
          >
            <div className="bg-ink text-canvas p-1 transform -skew-x-12">
              <span className="font-display font-black text-xs">S</span>
            </div>
            <span className="font-display font-black tracking-tight text-md">Sellr.OS</span>
          </div>
          <p className="font-mono text-xs text-ink-muted leading-relaxed max-w-xs uppercase font-bold">
            STATUTORY DATA GENERATION PROTOCOL. ALL OUTBOUND SYNCHRONIZED TO LOCAL GIT AST NODES. HIGH LATENCY IS DECLARED OBSOLETE.
          </p>
          <div className="space-y-1 font-mono text-[11px] text-ink-muted font-bold">
            <div>&copy; {new Date().getFullYear()} SELLR ENGINE SYSTEMS. LLC.</div>
            <div className="flex gap-4 pt-1 uppercase">
              <span className="hover:text-hyper-pink hover:underline cursor-pointer">Privacy / ZRDA Encrypted</span>
              <span>&bull;</span>
              <span className="hover:text-hyper-pink hover:underline cursor-pointer">Terms of API Operations</span>
            </div>
          </div>
        </div>

        {/* Directory links */}
        <div className="md:col-span-4 space-y-4">
          <h5 className="font-mono text-xs font-bold uppercase tracking-wider text-ink-muted bg-surface py-1 px-2.5 w-max">
            [ System Rails ]
          </h5>
          <div className="grid grid-cols-2 gap-x-6 gap-y-3 font-mono text-xs font-bold uppercase">
            {menuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleLinkClick(item.id)}
                className="text-left hover:text-hyper-blue hover:underline cursor-pointer flex items-center gap-1"
              >
                <span>&rsaquo;</span> {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Ecosystem/Social Links */}
        <div className="md:col-span-3 space-y-4 font-mono text-xs font-bold">
          <h5 className="font-mono text-xs font-bold uppercase tracking-wider text-ink-muted bg-surface py-1 px-2.5 w-max">
            [ External Ports ]
          </h5>
          <div className="flex flex-col gap-3 uppercase">
            <a href="#" className="hover:text-hyper-orange flex items-center gap-1.5 transition-colors">
              <span>Twitter_Port // X</span>
            </a>
            <a href="#" className="hover:text-hyper-blue flex items-center gap-1.5 transition-colors">
              <span>GitHub_Source // OSS</span>
            </a>
            <a href="#" className="hover:text-hyper-pink flex items-center gap-1.5 transition-colors">
              <span>Discord_Node // Event</span>
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
