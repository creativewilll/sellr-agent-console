import React, { useState } from "react";
import { motion } from "motion/react";
import { TerminalSquare, Shield, Key, ArrowRight, Github, Sparkles } from "lucide-react";
import { useApp } from "../contexts/AppContext";

interface SignUpProps {
  onNavigate: (view: "landing" | "login" | "signup" | "dashboard") => void;
}

export function SignUp({ onNavigate }: SignUpProps) {
  const { signInWithGoogle, signUpWithEmail } = useApp();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [repoUrl, setRepoUrl] = useState("");
  const [password, setPassword] = useState("");
  const [errorMess, setErrorMess] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMess("");
    if (password.length < 6) {
      setErrorMess("Security key must be at least 6 characters.");
      return;
    }
    setIsLoading(true);
    try {
      await signUpWithEmail(email, password, name);
      // Account created + verification email dispatched. We do NOT route to
      // the dashboard: the verification gate owns the flow until the address
      // is confirmed. Surface the "check your email" state instead.
      setSentTo(email);
    } catch (err: any) {
      console.error(err);
      setErrorMess(err?.message || "Failed to mint credentials.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setErrorMess("");
    setIsLoading(true);
    try {
      await signInWithGoogle();
      // Routing handled by App.tsx auth state listener
    } catch (err: any) {
      console.error(err);
      setErrorMess(err.message || "Failed to finalize secure oauth onboarding registration.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink font-sans pt-32 pb-20 px-6 flex flex-col justify-center items-center relative overflow-hidden">
      {/* Background elements */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#E1E1D5_1px,transparent_1px),linear-gradient(to_bottom,#E1E1D5_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-50 pointer-events-none" />
      <div className="absolute -top-10 -left-10 w-80 h-80 rounded-none border-4 border-ink bg-hyper-blue -rotate-12 opacity-20 pointer-events-none" />
      <div className="absolute -bottom-10 -right-10 w-96 h-96 rounded-none border-4 border-ink bg-hyper-lime rotate-12 opacity-20 pointer-events-none" />

      {/* Floating Logo Header */}
      <div role="button" onClick={() => onNavigate("landing")} className="cursor-pointer flex items-center gap-4 mb-8 z-10 hover:scale-105 transition-transform duration-200">
        <div className="bg-hyper-pink text-canvas p-1 border-2 border-ink shadow-[2px_2px_0px_0px_rgba(7,7,7,1)]">
          <TerminalSquare size={28} strokeWidth={2.5} />
        </div>
        <span className="font-display font-extrabold text-3xl tracking-tighter text-ink uppercase">SELLR*</span>
      </div>

      {/* Registration Card */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-lg bg-canvas border-4 border-ink p-8 shadow-[12px_12px_0px_0px_rgba(7,7,7,1)] relative z-10"
      >
        <div className="absolute -top-7 -right-4 bg-hyper-pink text-canvas text-xs font-mono font-bold uppercase tracking-widest px-3 py-1 border-2 border-ink rotate-3 shadow-[3px_3px_0px_0px_rgba(7,7,7,1)] flex items-center gap-2">
          <Sparkles size={12} />
          Protocol Initialization
        </div>

        <div className="mb-8">
          <h2 className="font-display text-4xl font-extrabold uppercase tracking-tight text-ink">
            {sentTo ? "Check Your Email" : "Request API Credentials"}
          </h2>
          <p className="font-mono text-sm uppercase text-ink-muted mt-2 tracking-wider">
            {sentTo ? "One confirmation click stands between you and the cockpit." : "Access autonomous organic campaigns instantly."}
          </p>
        </div>

        {sentTo ? (
          <div className="space-y-6">
            <div className="border-2 border-ink bg-hyper-lime/15 p-5 font-mono text-xs text-ink leading-relaxed">
              <p className="font-bold uppercase mb-2">[ VERIFICATION DISPATCHED ]</p>
              <p className="text-ink-muted normal-case">
                We sent a confirmation link to <span className="font-bold text-ink">{sentTo}</span>. Click it,
                then return here and sign in. Your dashboard stays sealed until your address is verified.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate("login")}
              className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-hyper-lime text-ink hover:bg-hyper-pink hover:text-canvas border-2 border-ink font-display font-extrabold text-xl uppercase tracking-wider transition-colors duration-200 shadow-[6px_6px_0px_0px_rgba(7,7,7,1)] active:translate-x-1 active:translate-y-1 active:shadow-none cursor-pointer"
            >
              <span>Proceed to Sign In</span>
              <ArrowRight size={18} />
            </button>
          </div>
        ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Operator Name */}
            <div className="space-y-2">
              <label className="block font-mono text-xs uppercase tracking-widest font-bold text-ink">
                OPERATOR NAME
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-surface border-2 border-ink text-ink font-mono rounded-none focus:outline-none focus:bg-canvas focus:ring-0 transition-colors"
                placeholder="Dev Agent"
                required
              />
            </div>

            {/* Email */}
            <div className="space-y-2">
              <label className="block font-mono text-xs uppercase tracking-widest font-bold text-ink">
                OPERATIONS EMAIL
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-surface border-2 border-ink text-ink font-mono rounded-none focus:outline-none focus:bg-canvas focus:ring-0 transition-colors"
                placeholder="builder@sellr.ai"
                required
              />
            </div>
          </div>

          {/* Repo Link */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="block font-mono text-xs uppercase tracking-widest font-bold text-ink">
                PUBLIC CODEBASE REPOSITORIES (OPTIONAL)
              </label>
              <span className="font-mono text-[10px] text-hyper-blue font-bold uppercase">To train model</span>
            </div>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-ink">
                <Github size={18} />
              </span>
              <input
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-surface border-2 border-ink text-ink font-mono rounded-none focus:outline-none focus:bg-canvas focus:ring-0 transition-colors"
                placeholder="https://github.com/developer/my-awesome-repo"
              />
            </div>
          </div>

          {/* Password */}
          <div className="space-y-2">
            <label className="block font-mono text-xs uppercase tracking-widest font-bold text-ink">
              MINT SECURITY KEY
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-ink">
                <Key size={18} />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-surface border-2 border-ink text-ink font-mono rounded-none focus:outline-none focus:bg-canvas focus:ring-0 transition-colors"
                placeholder="••••••••••••"
                required
              />
            </div>
          </div>

          {/* SLA Terms / Check box */}
          <div className="flex items-start gap-3">
            <input
              type="checkbox"
              id="terms"
              required
              defaultChecked
              className="mt-1 w-5 h-5 accent-hyper-pink rounded-none border-2 border-ink cursor-pointer bg-surface"
            />
            <label htmlFor="terms" className="font-mono text-xs text-ink-muted leading-tight select-none cursor-pointer">
              I agree to grant <span className="font-bold text-ink">SELLR</span> read-access to target code descriptors to formulate viral campaigns and deploy social hooks, complying with Reddit & LinkedIn policy.
            </label>
          </div>

           {errorMess && (
            <div className="border-2 border-ink bg-hyper-pink/10 p-4 font-mono text-xs text-hyper-pink uppercase font-bold text-left">
              [ SCHEMA CONFLICT ]: {errorMess}
            </div>
          )}

          {/* Action buttons */}
          <div className="space-y-4 pt-2">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-hyper-lime text-ink hover:bg-hyper-pink hover:text-canvas border-2 border-ink font-display font-extrabold text-xl uppercase tracking-wider transition-colors duration-200 shadow-[6px_6px_0px_0px_rgba(7,7,7,1)] active:translate-x-1 active:translate-y-1 active:shadow-none disabled:opacity-50 cursor-pointer"
            >
              <span>{isLoading ? "Minting Credentials..." : "Create Account"}</span>
              <ArrowRight size={18} className="transform group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              type="button"
              onClick={handleGoogleSignUp}
              disabled={isLoading}
              className="w-full group px-6 py-3 bg-canvas text-ink hover:bg-ink hover:text-canvas border-2 border-ink font-mono text-xs uppercase font-bold tracking-widest flex items-center justify-center gap-2 transition-colors duration-200 shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] active:translate-x-1 active:translate-y-1 active:shadow-none disabled:opacity-50 cursor-pointer"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12.24 10.285V13.4h6.887C18.2 15.614 15.645 18 12.24 18c-3.86 0-7-3.14-7-7s3.14-7 7-7c1.7 0 3.25.61 4.47 1.636l2.365-2.365C17.34 1.57 14.93 1 12.24 1 6.474 1 2 5.474 2 11s4.474 10 10.24 10c5.787 0 10.24-4.474 10.24-10.24 0-.682-.08-1.127-.22-1.475H12.24z" />
              </svg>
              <span>Access with Google</span>
            </button>
          </div>
        </form>
        )}

        {/* Foot links */}
        <div className="mt-8 pt-6 border-t-2 border-ink text-center">
          <p className="font-mono text-xs text-ink-muted">
            Already have operational credentials?{" "}
            <span
              onClick={() => onNavigate("login")}
              className="text-hyper-blue font-bold tracking-wider hover:text-hyper-pink cursor-pointer transition-colors uppercase underline"
            >
              SIGN IN SECURELY &rarr;
            </span>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
