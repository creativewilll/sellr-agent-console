import { useState, useEffect } from "react";
import { useApp } from "./contexts/AppContext";
import { 
  Navigation, 
  Hero, 
  Ticker, 
  Manifesto, 
  BentoFeatures, 
  CTA, 
  Footer,
  Login,
  SignUp,
  DashboardLayout,
  AboutView,
  MissionView,
  BuildersView,
  ProcessView,
  BlogView,
  ContactView,
  HomeDeepDive,
  VerifyEmail,
  LandingSubView
} from "./components";

type ViewState = "landing" | "login" | "signup" | "dashboard";

export default function App() {
  const { isAuthenticated, isEmailVerified, isLoadingAuth, signOut } = useApp();
  const [view, setView] = useState<ViewState>("landing");
  const [subView, setSubView] = useState<LandingSubView>("home");

  // An authenticated email/password account whose address is not yet
  // confirmed must be held at the verification gate (Firestore rules deny
  // all data access until then). Google accounts arrive pre-verified.
  const needsVerification = isAuthenticated && !isEmailVerified;

  // Keep window scrolled to top when transferring views or sub-views
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [view, subView]);

  // Synchronize routing state with Auth Authentication State. Only route a
  // fully-verified user into the dashboard; unverified users fall through to
  // the verification gate rendered below. No guest access - authentication required.
  useEffect(() => {
    if (!isLoadingAuth) {
      if (isAuthenticated && isEmailVerified) {
        setView("dashboard");
      } else if (view === "dashboard" && !isAuthenticated) {
        setView("landing");
      }
    }
  }, [isAuthenticated, isEmailVerified, isLoadingAuth]);

  const handleNavigate = (targetView: ViewState) => {
    setView(targetView);
  };

  const handleLogout = async () => {
    await signOut();
    setView("landing");
  };

  if (isLoadingAuth) {
    return (
      <div className="min-h-screen bg-canvas text-ink font-mono flex flex-col justify-center items-center gap-4">
        <div className="animate-spin w-8 h-8 rounded-full border-4 border-ink border-t-hyper-lime" />
        <span className="uppercase tracking-widest text-xs font-bold">[ SELLR CO-PILOT CORRESPONDENCE INIT ]</span>
      </div>
    );
  }

  // Verification gate intercepts any signed-in-but-unverified account before
  // the dashboard. Authentication required - no guest access.
  if (needsVerification) {
    return <VerifyEmail onVerified={() => setView("dashboard")} />;
  }

  if (view === "dashboard") {
    return (
      <DashboardLayout onLogout={handleLogout} />
    );
  }

  if (view === "login") {
    return (
      <Login 
        onNavigate={handleNavigate} 
      />
    );
  }

  if (view === "signup") {
    return (
      <SignUp 
        onNavigate={handleNavigate} 
      />
    );
  }

  // Fallback: Default Core Landing View
  return (
    <main className="min-h-screen bg-canvas text-ink font-sans selection:bg-hyper-pink selection:text-canvas overscroll-none relative">
      <Navigation 
        onNavigate={handleNavigate} 
        subView={subView} 
        onChangeSubView={setSubView} 
        currentView="landing" 
      />
      
      {subView === "home" ? (
        <>
          <Hero onNavigate={handleNavigate} />
          <Ticker />
          <Manifesto />
          <BentoFeatures />
          <HomeDeepDive />
          <CTA onNavigate={handleNavigate} />
        </>
      ) : (
        <div className="pt-28 min-h-[80vh]">
          {subView === "about" && <AboutView />}
          {subView === "mission" && <MissionView />}
          {subView === "builders" && <BuildersView />}
          {subView === "process" && <ProcessView />}
          {subView === "blog" && <BlogView />}
          {subView === "contact" && <ContactView />}
        </div>
      )}
      
      <Footer onNavigate={handleNavigate} onChangeSubView={setSubView} />
    </main>
  );
}
