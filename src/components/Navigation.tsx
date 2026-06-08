import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { TerminalSquare, Menu, X, ArrowUpRight } from "lucide-react";

export type LandingSubView = "home" | "about" | "mission" | "builders" | "process" | "blog" | "contact";

interface NavigationProps {
  onNavigate: (view: "landing" | "login" | "signup" | "dashboard") => void;
  subView: LandingSubView;
  onChangeSubView: (subView: LandingSubView) => void;
  currentView?: string;
}

export function Navigation({ onNavigate, subView, onChangeSubView, currentView = "landing" }: NavigationProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navMenuItems: { label: string; id: LandingSubView }[] = [
    { label: "Home", id: "home" },
    { label: "About", id: "about" },
    { label: "Mission", id: "mission" },
    { label: "For Builders", id: "builders" },
    { label: "Process", id: "process" },
    { label: "Blog", id: "blog" },
    { label: "Contact", id: "contact" }
  ];

  const handleMenuClick = (item: LandingSubView) => {
    if (currentView !== "landing") {
      onNavigate("landing");
    }
    onChangeSubView(item);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleBrandClick = () => {
    onNavigate("landing");
    onChangeSubView("home");
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <motion.nav 
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      className="fixed top-6 left-0 w-full z-50 px-4 md:px-6"
    >
      <div className="flex justify-between items-center max-w-7xl mx-auto rounded-none border-2 border-ink bg-canvas px-4 md:px-6 py-4 shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] relative">
        
        {/* Brand name */}
        <div 
          role="button" 
          onClick={handleBrandClick} 
          className="flex items-center gap-3 cursor-pointer hover:scale-102 transition-transform duration-200"
        >
          <div className="bg-hyper-pink text-canvas p-1">
            <TerminalSquare size={22} strokeWidth={2.5} />
          </div>
          <span className="font-display font-extrabold text-xl md:text-2xl tracking-tighter text-ink uppercase">SELLR.OS</span>
        </div>

        {/* Central Router Tabs - Large Screens */}
        <div className="hidden lg:flex gap-6 xl:gap-8 text-xs font-mono font-bold tracking-widest uppercase text-ink">
          {navMenuItems.map((item) => {
            const isActive = currentView === "landing" && subView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleMenuClick(item.id)}
                className={`transition-colors py-1 px-2 border border-transparent hover:text-hyper-pink relative cursor-pointer ${
                  isActive ? "text-hyper-pink bg-surface border-ink/40 font-black" : "text-ink"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Controls - buttons + burger */}
        <div className="flex items-center gap-3">
          <button 
            onClick={() => onNavigate("login")}
            className="px-3 md:px-4 py-2 border-2 border-ink hover:bg-hyper-pink hover:text-canvas transition-colors duration-200 font-display font-bold text-xs md:text-sm uppercase tracking-wider bg-canvas text-ink cursor-pointer"
          >
            Log In
          </button>
          <button 
            onClick={() => onNavigate("signup")}
            className="hidden sm:inline-block px-4 py-2 border-2 border-ink hover:bg-hyper-lime hover:text-ink transition-colors duration-200 font-display font-bold text-xs md:text-sm uppercase tracking-wider bg-ink text-canvas cursor-pointer shadow-[3px_3px_0px_0px_rgba(7,7,7,1)] hover:shadow-none hover:translate-x-[2px] hover:translate-y-[2px]"
          >
            Start Free
          </button>

          {/* Hamburger toggle - visible on small devices */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 border-2 border-ink hover:bg-surface text-ink cursor-pointer bg-canvas"
          >
            {mobileMenuOpen ? <X size={20} strokeWidth={2.5} /> : <Menu size={20} strokeWidth={2.5} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden mt-2 bg-canvas border-2 border-ink shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] overflow-hidden max-w-7xl mx-auto"
          >
            <div className="p-6 flex flex-col gap-4 font-mono font-bold uppercase tracking-widest text-sm">
              {navMenuItems.map((item) => {
                const isActive = currentView === "landing" && subView === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleMenuClick(item.id)}
                    className={`text-left p-3 border-2 border-ink shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] text-xs cursor-pointer hover:bg-surface ${
                      isActive ? "bg-hyper-lime text-ink font-black border-ink-muted/50" : "bg-canvas text-ink"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
              
              <button 
                onClick={() => { onNavigate("signup"); setMobileMenuOpen(false); }}
                className="w-full text-center p-3 bg-hyper-pink text-canvas font-display font-extrabold border-2 border-ink shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] cursor-pointer mt-4 uppercase text-xs"
              >
                Mint API Key &rarr;
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
