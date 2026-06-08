import React, { useState } from "react";
import { motion } from "motion/react";
import { TerminalSquare, Shield, Key, ArrowRight, UserCheck } from "lucide-react";
import { useApp } from "../contexts/AppContext";

interface LoginProps {
  onNavigate: (view: "landing" | "login" | "signup" | "dashboard") => void;
}

export function Login({ onNavigate }: LoginProps) {
  const { signInWithGoogle, signInWithEmail } = useApp();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMess, setErrorMess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMess("");
    setIsLoading(true);
    try {
      await signInWithEmail(email, password);
      // Routing + the verification gate are owned by App.tsx based on auth state.
      // A verified user lands on the dashboard; an unverified one is held at the gate.
    } catch (err: any) {
      console.error(err);
      setErrorMess(err?.message || "Invalid credentials or auth handshake failed.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMess("");
    setIsLoading(true);
    try {
      await signInWithGoogle();
      // Routing handled by App.tsx auth state listener
    } catch (err: any) {
      console.error(err);
      setErrorMess(err.message || "Failed to establish secure Firebase auth handshake.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink font-sans pt-32 pb-20 px-6 flex flex-col justify-center items-center relative overflow-hidden">
      {/* Dynamic Background Grid Pattern & Accents */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#E1E1D5_1px,transparent_1px),linear-gradient(to_bottom,#E1E1D5_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-50 pointer-events-none" />
      <div className="absolute top-1/4 left-10 w-48 h-48 rounded-none border-4 border-ink bg-hyper-lime -rotate-6 opacity-30 pointer-events-none" />
      <div className="absolute bottom-1/4 right-10 w-64 h-64 rounded-none border-4 border-ink bg-hyper-pink rotate-12 opacity-30 pointer-events-none" />

      {/* Floating Logo Header */}
      <div role="button" onClick={() => onNavigate("landing")} className="cursor-pointer flex items-center gap-4 mb-8 z-10 hover:scale-105 transition-transform duration-200">
        <div className="bg-hyper-pink text-canvas p-1 border-2 border-ink shadow-[2px_2px_0px_0px_rgba(7,7,7,1)]">
          <TerminalSquare size={28} strokeWidth={2.5} />
        </div>
        <span className="font-display font-extrabold text-3xl tracking-tighter text-ink uppercase">SELLR*</span>
      </div>

      {/* Login Card */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-md bg-canvas border-4 border-text border-ink p-8 shadow-[12px_12px_0px_0px_rgba(7,7,7,1)] relative z-10"
      >
        <div className="absolute -top-7 -right-4 bg-hyper-lime text-ink text-xs font-mono font-bold uppercase tracking-widest px-3 py-1 border-2 border-ink -rotate-3 shadow-[3px_3px_0px_0px_rgba(7,7,7,1)]">
          Secure Access
        </div>

        <div className="mb-8">
          <h2 className="font-display text-4xl font-extrabold uppercase tracking-tight text-ink">
            Access Protocol
          </h2>
          <p className="font-mono text-sm uppercase text-ink-muted mt-2 tracking-wider">
            Infiltrate your sales funnel.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Email input */}
          <div className="space-y-2">
            <label className="block font-mono text-xs uppercase tracking-widest font-bold text-ink">
              CRITICAL EMAIL IDENTIFIER
            </label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-ink">
                <Shield size={18} />
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-surface border-2 border-ink text-ink font-mono rounded-none focus:outline-none focus:bg-canvas focus:ring-0 transition-colors"
                placeholder="developer@mail.com"
                required
              />
            </div>
          </div>

          {/* Password input */}
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <label className="block font-mono text-xs uppercase tracking-widest font-bold text-ink">
                ACCESS CIPHER
              </label>
              <span className="font-mono text-xs text-ink-muted hover:text-hyper-pink cursor-pointer transition-colors underline">
                Cipher Loss?
              </span>
            </div>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-ink">
                <Key size={18} />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-surface border-2 border-ink text-ink font-mono rounded-none focus:outline-none focus:bg-canvas focus:ring-0 transition-colors"
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          {errorMess && (
            <div className="border-2 border-ink bg-hyper-pink/10 p-4 font-mono text-xs text-hyper-pink uppercase font-bold text-left">
              [ AUTHENTICATION FAULT ]: {errorMess}
            </div>
          )}

          {/* Action buttons */}
          <div className="space-y-4">
            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-hyper-lime text-ink hover:bg-hyper-pink hover:text-canvas border-2 border-ink font-display font-extrabold text-xl uppercase tracking-wider transition-colors duration-200 shadow-[6px_6px_0px_0px_rgba(7,7,7,1)] active:translate-x-1 active:translate-y-1 active:shadow-none disabled:opacity-50 cursor-pointer"
            >
              <span>{isLoading ? "Authenticating..." : "Sign In"}</span>
              <ArrowRight size={18} className="transform group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isLoading}
              className="w-full group px-6 py-3 bg-canvas text-ink hover:bg-ink hover:text-canvas border-2 border-ink font-mono text-xs uppercase font-bold tracking-widest flex items-center justify-center gap-2 transition-colors duration-200 shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] active:translate-x-1 active:translate-y-1 active:shadow-none disabled:opacity-50 cursor-pointer"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M12.24 10.285V13.4h6.887C18.2 15.614 15.645 18 12.24 18c-3.86 0-7-3.14-7-7s3.14-7 7-7c1.7 0 3.25.61 4.47 1.636l2.365-2.365C17.34 1.57 14.93 1 12.24 1 6.474 1 2 5.474 2 11s4.474 10 10.24 10c5.787 0 10.24-4.474 10.24-10.24 0-.682-.08-1.127-.22-1.475H12.24z" />
              </svg>
              <span>Sign in with Google</span>
            </button>
          </div>
        </form>

        {/* Foot links */}
        <div className="mt-8 pt-6 border-t-2 border-ink text-center">
          <p className="font-mono text-xs text-ink-muted">
            New agent to SELLR?{" "}
            <span
              onClick={() => onNavigate("signup")}
              className="text-hyper-blue font-bold tracking-wider hover:text-hyper-pink cursor-pointer transition-colors uppercase underline"
            >
              MINT CREDENTIALS NOW &rarr;
            </span>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
