import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useApp } from "../../contexts/AppContext";
import {
  ArrowRight,
  ArrowLeft,
  X,
  Check,
  User,
  Building,
  Clock,
  Globe,
  CheckCircle2,
  Terminal,
  GitBranch,
  Radio,
  CornerDownLeft,
} from "lucide-react";
import { ONBOARDING_FIELDS, OnboardingFieldDef } from "../../data/onboardingFields";

interface OnboardingWizardProps {
  onClose: () => void;
}

const ICONS: Record<OnboardingFieldDef["icon"], React.ComponentType<{ size?: number; className?: string }>> = {
  User, Building, CheckCircle2, Clock, Globe, GitBranch, Radio, Terminal,
};

export function OnboardingWizard({ onClose }: OnboardingWizardProps) {
  const { userProfile, updateUserProfile, addStatusLog } = useApp();

  // Local answer ledger seeded from the live profile. Single source of truth
  // for the wizard so rapid per-field saves never race the onSnapshot echo.
  const seed = userProfile.onboardingData || ({} as Record<string, any>);
  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const f of ONBOARDING_FIELDS) {
      init[f.key] = (seed as any)[f.key] || "";
    }
    if (!init.fullName) init.fullName = userProfile.displayName || "";
    if (!init.servicesOffer) init.servicesOffer = userProfile.companyOffer || "";
    return init;
  });

  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);
  const total = ONBOARDING_FIELDS.length;
  const field = ONBOARDING_FIELDS[step];
  const value = answers[field.key] ?? "";
  const Icon = ICONS[field.icon];

  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null>(null);
  useEffect(() => { inputRef.current?.focus(); }, [step]);

  const setValue = (v: string) => setAnswers((prev) => ({ ...prev, [field.key]: v }));

  // Commit the single field that was just answered to Firestore (merges into
  // the user's onboardingData map), then advance — or finish on the last one.
  const commitAndAdvance = async () => {
    if (field.required && !value.trim()) {
      addStatusLog("ONBOARDING", `${field.key} is required.`, "warning");
      inputRef.current?.focus();
      return;
    }
    setSaving(true);
    const isLast = step >= total - 1;
    try {
      await updateUserProfile({
        onboardingData: { [field.key]: value } as any,
        ...(field.alsoSetCompanyOffer && value.trim() ? { companyOffer: value } : {}),
        ...(isLast ? { onboardingComplete: true } : {}),
      });
      addStatusLog("ONBOARDING", `Saved ${field.key}.`, "success");
    } catch (e) {
      console.error("Onboarding field save failed:", e);
    } finally {
      setSaving(false);
    }
    if (isLast) {
      addStatusLog("ONBOARDING", "Onboarding complete. Outreach profile synchronized.", "success");
      onClose();
    } else {
      setStep((s) => s + 1);
    }
  };

  const handleBack = () => setStep((s) => Math.max(0, s - 1));

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "Enter") return;
    // In a textarea, plain Enter inserts a newline; Cmd/Ctrl+Enter advances.
    if (field.type === "textarea" && !(e.metaKey || e.ctrlKey)) return;
    e.preventDefault();
    if (!saving) commitAndAdvance();
  };

  const inputClasses =
    "w-full p-3.5 border-2 border-ink bg-surface text-ink font-mono text-sm focus:bg-canvas focus:outline-none shadow-[2px_2px_0px_0px_rgba(7,7,7,1)]";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-md overflow-y-auto">
      <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[size:100%_4px,3px_100%] pointer-events-none opacity-40" />

      <div className="w-full max-w-2xl bg-canvas border-4 border-ink shadow-[12px_12px_0px_0px_rgba(7,7,7,1)] relative z-10 flex flex-col my-8 animate-in fade-in zoom-in duration-200 text-left">
        {/* Header */}
        <div className="bg-ink text-canvas px-6 py-4 border-b-2 border-ink flex justify-between items-center">
          <div className="flex items-center gap-3 font-mono">
            <span className="w-2.5 h-2.5 bg-hyper-pink rounded-full animate-pulse" />
            <span className="font-extrabold uppercase tracking-widest text-xs">SELLR // OUTBOUND_CRUCIBLE v3</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 hover:bg-surface/20 text-canvas/80 hover:text-canvas border border-transparent hover:border-canvas/20 cursor-pointer transition-all"
            title="Close wizard"
          >
            <X size={18} />
          </button>
        </div>

        {/* Per-field progress meter */}
        <div className="w-full bg-surface border-b-2 border-ink h-3 flex items-stretch">
          {ONBOARDING_FIELDS.map((f, i) => (
            <div
              key={f.key}
              className={`flex-1 border-r border-ink/40 last:border-r-0 transition-colors ${
                i < step ? "bg-hyper-lime" : i === step ? "bg-hyper-pink" : "bg-transparent"
              }`}
            />
          ))}
        </div>

        {/* Field panel */}
        <div className="p-6 md:p-10 flex-1 flex flex-col min-h-[360px]">
          <AnimatePresence mode="wait">
            <motion.div
              key={field.key}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.15 }}
              className="flex-1 flex flex-col"
            >
              <div className="flex items-center justify-between mb-1">
                <span className="font-mono text-[10px] bg-hyper-lime/20 border border-hyper-lime/40 px-2 py-0.5 text-hyper-pink uppercase font-extrabold">
                  {field.badge}
                </span>
                <span className="font-mono text-[10px] text-ink-muted uppercase font-bold">
                  Field {step + 1} / {total}
                </span>
              </div>

              <h2 className="font-display font-black text-3xl text-ink uppercase tracking-tight flex items-center gap-3 mt-2">
                <Icon size={26} className="text-hyper-pink" />
                {field.prompt}
              </h2>
              <p className="font-sans text-sm text-ink-muted mt-2 mb-6 leading-relaxed max-w-xl">
                {field.helper}
              </p>

              <div className="flex-1">
                {field.type === "select" ? (
                  <select
                    ref={(el) => { inputRef.current = el; }}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    className={`${inputClasses} cursor-pointer`}
                  >
                    {(field.options || []).map((o) => (
                      <option key={o.value} value={o.value}>{o.label}</option>
                    ))}
                  </select>
                ) : field.type === "textarea" ? (
                  <textarea
                    ref={(el) => { inputRef.current = el; }}
                    rows={6}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={field.placeholder}
                    className={`${inputClasses} leading-relaxed`}
                  />
                ) : (
                  <input
                    ref={(el) => { inputRef.current = el; }}
                    type={field.type === "url" ? "text" : "text"}
                    value={value}
                    onChange={(e) => setValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder={field.placeholder}
                    required={field.required}
                    className={inputClasses}
                  />
                )}
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Footer controls */}
          <div className="pt-6 mt-4 border-t-2 border-ink flex flex-col sm:flex-row justify-between items-center gap-4">
            <button
              type="button"
              onClick={() => { addStatusLog("ONBOARDING", "Onboarding deferred.", "info"); onClose(); }}
              className="font-mono text-[10px] font-bold text-ink-muted hover:text-hyper-pink uppercase tracking-widest cursor-pointer flex items-center gap-1"
            >
              <X size={12} />
              <span>Skip for now</span>
            </button>

            <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
              {step > 0 && (
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={saving}
                  className="px-4 py-3 bg-surface hover:bg-canvas text-ink border-2 border-ink font-mono text-xs font-black shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] cursor-pointer hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_rgba(7,7,7,1)] transition-all flex items-center gap-1 disabled:opacity-50"
                >
                  <ArrowLeft size={14} />
                  PREV
                </button>
              )}

              <button
                type="button"
                onClick={() => { if (!saving) commitAndAdvance(); }}
                disabled={saving}
                className="px-5 py-3 bg-ink text-canvas hover:bg-hyper-lime hover:text-ink border-2 border-ink font-display font-black text-xs tracking-widest uppercase shadow-[3px_3px_0px_0px_rgba(7,7,7,1)] cursor-pointer hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] transition-all flex items-center gap-2 disabled:opacity-50"
              >
                {step >= total - 1 ? <Check size={14} /> : <ArrowRight size={14} />}
                <span>{saving ? "SAVING..." : step >= total - 1 ? "FINISH SETUP" : "SAVE & NEXT"}</span>
              </button>
            </div>
          </div>

          <p className="font-mono text-[9px] text-ink-muted uppercase tracking-wider mt-3 flex items-center gap-1.5 justify-end">
            <CornerDownLeft size={11} className="text-hyper-blue" />
            {field.type === "textarea" ? "Press Cmd/Ctrl + Enter to save & continue" : "Press Enter to save & continue"}
          </p>
        </div>

        {/* Footer line */}
        <div className="bg-ink text-canvas/40 px-6 py-2.5 font-mono text-[9px] uppercase tracking-widest text-center border-t border-ink/10 flex justify-between items-center select-none">
          <span>EACH FIELD SAVED ON ENTER // LIVE SYNC</span>
          <span>SELLR* AUTOMATION PLANE</span>
        </div>
      </div>
    </div>
  );
}
