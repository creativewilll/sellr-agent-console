import React, { useState } from "react";
import { motion } from "motion/react";
import { TerminalSquare, MailCheck, RefreshCcw, LogOut, ArrowRight } from "lucide-react";
import { useApp } from "../contexts/AppContext";

interface VerifyEmailProps {
  onVerified: () => void;
}

// Gate shown to authenticated email/password users whose address is not yet
// confirmed. Firestore rules deny all reads/writes until emailVerified is
// true, so the dashboard stays sealed behind this screen. Google users arrive
// already verified and never see this.
export function VerifyEmail({ onVerified }: VerifyEmailProps) {
  const { user, resendVerificationEmail, refreshUser, signOut } = useApp();
  const [busy, setBusy] = useState<"" | "checking" | "resending">("");
  const [note, setNote] = useState<{ tone: "ok" | "warn" | "info"; msg: string } | null>(null);

  const handleCheck = async () => {
    setBusy("checking");
    setNote({ tone: "info", msg: "Polling authentication ledger for confirmation..." });
    try {
      const verified = await refreshUser();
      if (verified) {
        setNote({ tone: "ok", msg: "Verified. Mounting cockpit..." });
        onVerified();
      } else {
        setNote({ tone: "warn", msg: "Still unverified. Click the link in your inbox, then retry." });
      }
    } catch (err: any) {
      setNote({ tone: "warn", msg: err?.message || "Verification check failed." });
    } finally {
      setBusy("");
    }
  };

  const handleResend = async () => {
    setBusy("resending");
    try {
      await resendVerificationEmail();
      setNote({ tone: "ok", msg: "New verification dispatch sent. Check spam too." });
    } catch (err: any) {
      setNote({ tone: "warn", msg: err?.message || "Could not resend. Wait a moment and retry." });
    } finally {
      setBusy("");
    }
  };

  return (
    <div className="min-h-screen bg-canvas text-ink font-sans pt-32 pb-20 px-6 flex flex-col justify-center items-center relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#E1E1D5_1px,transparent_1px),linear-gradient(to_bottom,#E1E1D5_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)] opacity-50 pointer-events-none" />
      <div className="absolute -top-10 -left-10 w-80 h-80 rounded-none border-4 border-ink bg-hyper-lime -rotate-12 opacity-20 pointer-events-none" />
      <div className="absolute -bottom-10 -right-10 w-96 h-96 rounded-none border-4 border-ink bg-hyper-blue rotate-12 opacity-20 pointer-events-none" />

      <div className="flex items-center gap-4 mb-8 z-10">
        <div className="bg-hyper-pink text-canvas p-1 border-2 border-ink shadow-[2px_2px_0px_0px_rgba(7,7,7,1)]">
          <TerminalSquare size={28} strokeWidth={2.5} />
        </div>
        <span className="font-display font-extrabold text-3xl tracking-tighter text-ink uppercase">SELLR*</span>
      </div>

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-lg bg-canvas border-4 border-ink p-8 shadow-[12px_12px_0px_0px_rgba(7,7,7,1)] relative z-10"
      >
        <div className="absolute -top-7 -right-4 bg-hyper-lime text-ink text-xs font-mono font-bold uppercase tracking-widest px-3 py-1 border-2 border-ink rotate-3 shadow-[3px_3px_0px_0px_rgba(7,7,7,1)] flex items-center gap-2">
          <MailCheck size={12} />
          Confirmation Pending
        </div>

        <div className="mb-6">
          <h2 className="font-display text-4xl font-extrabold uppercase tracking-tight text-ink">
            Verify Your Email
          </h2>
          <p className="font-mono text-sm text-ink-muted mt-3 tracking-wide leading-relaxed">
            A confirmation link was dispatched to{" "}
            <span className="font-bold text-ink">{user?.email || "your inbox"}</span>. Confirm it to
            unlock your encrypted workspace. The dashboard stays sealed until your address is verified.
          </p>
        </div>

        {note && (
          <div className={`mb-6 border-2 p-4 font-mono text-xs uppercase font-bold ${
            note.tone === "ok" ? "bg-hyper-lime/15 border-hyper-lime text-ink" :
            note.tone === "warn" ? "bg-hyper-pink/10 border-hyper-pink text-hyper-pink" :
            "bg-hyper-blue/10 border-hyper-blue text-ink"
          }`}>
            {note.msg}
          </div>
        )}

        <div className="space-y-4">
          <button
            type="button"
            onClick={handleCheck}
            disabled={busy !== ""}
            className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-hyper-lime text-ink hover:bg-hyper-pink hover:text-canvas border-2 border-ink font-display font-extrabold text-xl uppercase tracking-wider transition-colors duration-200 shadow-[6px_6px_0px_0px_rgba(7,7,7,1)] active:translate-x-1 active:translate-y-1 active:shadow-none disabled:opacity-50 cursor-pointer"
          >
            {busy === "checking" ? <RefreshCcw size={18} className="animate-spin" /> : <ArrowRight size={18} />}
            <span>{busy === "checking" ? "Checking..." : "I've Verified — Continue"}</span>
          </button>

          <button
            type="button"
            onClick={handleResend}
            disabled={busy !== ""}
            className="w-full group px-6 py-3 bg-canvas text-ink hover:bg-ink hover:text-canvas border-2 border-ink font-mono text-xs uppercase font-bold tracking-widest flex items-center justify-center gap-2 transition-colors duration-200 shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] active:translate-x-1 active:translate-y-1 active:shadow-none cursor-pointer disabled:opacity-50"
          >
            {busy === "resending" ? <RefreshCcw size={14} className="animate-spin" /> : <MailCheck size={14} />}
            <span>Resend Verification Link</span>
          </button>
        </div>

        <div className="mt-8 pt-6 border-t-2 border-ink text-center">
          <button
            type="button"
            onClick={signOut}
            className="font-mono text-xs text-ink-muted hover:text-hyper-pink cursor-pointer transition-colors uppercase font-bold flex items-center justify-center gap-1.5 mx-auto"
          >
            <LogOut size={12} />
            Sign out / use a different account
          </button>
        </div>
      </motion.div>
    </div>
  );
}
