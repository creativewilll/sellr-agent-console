import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  X,
  Save,
  Trash2,
  Mail,
  Building2,
  Phone,
  Globe,
  Linkedin,
  Tag,
  MessageSquare,
  Activity,
  Send,
  Plus,
  Bot,
  User as UserIcon,
  Link as LinkIcon
} from "lucide-react";
import { useApp } from "../../contexts/AppContext";
import { Lead, LeadStage, LeadPriority, LeadActivity } from "../../types";

const STAGES: LeadStage[] = ["New", "Contacted", "Engaged", "Qualified", "Won", "Lost"];
const PRIORITIES: LeadPriority[] = ["HIGH", "MEDIUM", "LOW"];

interface Props {
  lead: Lead | null; // null = create mode
  onClose: () => void;
}

export function LeadDrawer({ lead, onClose }: Props) {
  const { addLead, updateLead, deleteLead, addLeadActivity, subscribeLeadActivities, campaigns } = useApp();

  const isCreate = !lead;
  const [form, setForm] = useState<Partial<Lead>>(lead ? { ...lead } : {
    name: "",
    email: "",
    stage: "New",
    priority: "MEDIUM",
    tags: [],
    linkedCampaignIds: []
  });
  const [tagInput, setTagInput] = useState("");
  const [noteInput, setNoteInput] = useState("");
  const [saving, setSaving] = useState(false);
  const [activities, setActivities] = useState<LeadActivity[]>([]);

  useEffect(() => {
    if (!lead) return;
    const unsub = subscribeLeadActivities(lead.id, setActivities);
    return () => unsub();
  }, [lead?.id]);

  const setField = <K extends keyof Lead>(k: K, v: Lead[K]) => {
    setForm((prev) => ({ ...prev, [k]: v }));
  };

  const addTag = () => {
    const t = tagInput.trim();
    if (!t) return;
    const tags = form.tags || [];
    if (tags.includes(t) || tags.length >= 20) return;
    setField("tags", [...tags, t] as any);
    setTagInput("");
  };

  const removeTag = (t: string) => {
    setField("tags", (form.tags || []).filter((x) => x !== t) as any);
  };

  const toggleCampaign = (id: string) => {
    const list = form.linkedCampaignIds || [];
    if (list.includes(id)) setField("linkedCampaignIds", list.filter((x) => x !== id) as any);
    else if (list.length < 50) setField("linkedCampaignIds", [...list, id] as any);
  };

  const handleSave = async () => {
    if (!form.name || !form.name.trim()) {
      alert("Name is required");
      return;
    }
    setSaving(true);
    try {
      if (isCreate) {
        await addLead({
          name: form.name!,
          email: form.email || "",
          company: form.company,
          title: form.title,
          phone: form.phone,
          source: form.source,
          linkedinUrl: form.linkedinUrl,
          websiteUrl: form.websiteUrl,
          stage: form.stage || "New",
          priority: form.priority || "MEDIUM",
          tags: form.tags || [],
          notes: form.notes,
          linkedCampaignIds: form.linkedCampaignIds || [],
          estValue: form.estValue
        });
      } else if (lead) {
        await updateLead(lead.id, form);
      }
      onClose();
    } catch (err: any) {
      alert("Save failed: " + (err?.message || String(err)));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!lead) return;
    if (!window.confirm(`Delete ${lead.name}? This cannot be undone.`)) return;
    await deleteLead(lead.id);
    onClose();
  };

  const handleAddNote = async () => {
    if (!lead || !noteInput.trim()) return;
    await addLeadActivity(lead.id, "note", noteInput.trim());
    setNoteInput("");
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 bg-ink z-50"
      />
      <motion.div
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 28, stiffness: 240 }}
        className="fixed top-0 bottom-0 right-0 w-full max-w-xl bg-canvas border-l-4 border-ink z-50 flex flex-col"
      >
        {/* Header */}
        <div className="bg-ink text-canvas px-5 py-4 flex items-center justify-between flex-shrink-0">
          <div>
            <span className="font-mono text-[9px] uppercase opacity-75">
              {isCreate ? "NEW LEAD" : "EDIT LEAD"}
            </span>
            <h3 className="font-display font-extrabold text-lg uppercase truncate max-w-sm">
              {form.name || "Untitled"}
            </h3>
          </div>
          <button onClick={onClose} className="p-1.5 border border-canvas/30 hover:bg-hyper-pink cursor-pointer">
            <X size={14} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-5">
          {/* Core fields */}
          <div className="grid grid-cols-2 gap-3">
            <Field label="Name *" required>
              <input value={form.name || ""} onChange={(e) => setField("name", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Email">
              <input type="email" value={form.email || ""} onChange={(e) => setField("email", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Company">
              <input value={form.company || ""} onChange={(e) => setField("company", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Title">
              <input value={form.title || ""} onChange={(e) => setField("title", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Phone">
              <input value={form.phone || ""} onChange={(e) => setField("phone", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Source">
              <input value={form.source || ""} onChange={(e) => setField("source", e.target.value)} placeholder="e.g. LinkedIn, Cold Email" className={inputCls} />
            </Field>
            <Field label="LinkedIn URL">
              <input value={form.linkedinUrl || ""} onChange={(e) => setField("linkedinUrl", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Website">
              <input value={form.websiteUrl || ""} onChange={(e) => setField("websiteUrl", e.target.value)} className={inputCls} />
            </Field>
            <Field label="Stage">
              <select value={form.stage || "New"} onChange={(e) => setField("stage", e.target.value as LeadStage)} className={inputCls}>
                {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </Field>
            <Field label="Priority">
              <select value={form.priority || "MEDIUM"} onChange={(e) => setField("priority", e.target.value as LeadPriority)} className={inputCls}>
                {PRIORITIES.map((p) => <option key={p} value={p}>{p}</option>)}
              </select>
            </Field>
            <Field label="Est. Value ($)">
              <input
                type="number"
                value={form.estValue ?? ""}
                onChange={(e) => setField("estValue", e.target.value === "" ? undefined as any : Number(e.target.value))}
                className={inputCls}
              />
            </Field>
            <Field label="Last Contacted">
              <input
                type="text"
                value={form.lastContactedAt || ""}
                onChange={(e) => setField("lastContactedAt", e.target.value)}
                placeholder="e.g. 2026-06-07"
                className={inputCls}
              />
            </Field>
          </div>

          {/* Tags */}
          <div>
            <label className="block font-mono text-[10px] uppercase font-bold text-ink-muted mb-1.5 flex items-center gap-1">
              <Tag size={11} /> Tags
            </label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {(form.tags || []).map((t) => (
                <span key={t} className="px-2 py-0.5 bg-hyper-lime border-2 border-ink font-mono text-[10px] flex items-center gap-1">
                  {t}
                  <button onClick={() => removeTag(t)} className="hover:text-hyper-pink cursor-pointer">
                    <X size={9} />
                  </button>
                </span>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addTag(); } }}
                placeholder="Add tag and press Enter"
                className={inputCls}
              />
              <button onClick={addTag} className="px-3 py-1.5 bg-ink text-canvas border-2 border-ink hover:bg-hyper-pink font-mono text-[10px] font-bold uppercase cursor-pointer">
                <Plus size={12} />
              </button>
            </div>
          </div>

          {/* Linked campaigns */}
          <div>
            <label className="block font-mono text-[10px] uppercase font-bold text-ink-muted mb-1.5 flex items-center gap-1">
              <LinkIcon size={11} /> Linked Campaigns ({(form.linkedCampaignIds || []).length})
            </label>
            <div className="space-y-1.5 max-h-40 overflow-y-auto border-2 border-ink p-2 bg-surface">
              {campaigns.length === 0 && (
                <div className="font-mono text-[10px] text-ink-muted italic text-center py-2">No campaigns yet.</div>
              )}
              {campaigns.map((c) => {
                const checked = (form.linkedCampaignIds || []).includes(c.id);
                return (
                  <label key={c.id} className="flex items-start gap-2 cursor-pointer hover:bg-canvas p-1.5 border border-transparent hover:border-ink">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleCampaign(c.id)}
                      className="mt-0.5 accent-hyper-pink cursor-pointer"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-mono text-[10px] font-bold uppercase">
                        {c.platform} {c.subreddit ? `· ${c.subreddit}` : ""}
                      </div>
                      <div className="font-sans text-[10px] text-ink-muted truncate">
                        {c.title || c.content.substring(0, 80)}
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>

          {/* Notes */}
          <Field label="Notes">
            <textarea
              rows={3}
              value={form.notes || ""}
              onChange={(e) => setField("notes", e.target.value)}
              className={inputCls + " resize-none"}
              placeholder="Internal notes, qualification criteria, next steps..."
            />
          </Field>

          {/* Activity timeline (only for existing leads) */}
          {!isCreate && (
            <div>
              <label className="block font-mono text-[10px] uppercase font-bold text-ink-muted mb-1.5 flex items-center gap-1">
                <Activity size={11} /> Activity Timeline
              </label>
              <div className="flex gap-2 mb-3">
                <input
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); handleAddNote(); } }}
                  placeholder="Log a note, call, or email..."
                  className={inputCls}
                />
                <button onClick={handleAddNote} className="px-3 py-1.5 bg-hyper-lime text-ink border-2 border-ink hover:bg-ink hover:text-canvas font-mono text-[10px] font-bold uppercase cursor-pointer">
                  <Send size={12} />
                </button>
              </div>
              <div className="border-2 border-ink bg-surface max-h-60 overflow-y-auto">
                {activities.length === 0 && (
                  <div className="p-3 font-mono text-[10px] text-ink-muted italic text-center">No activity yet.</div>
                )}
                {activities.map((a) => (
                  <div key={a.id} className="border-b border-ink/15 last:border-b-0 p-2.5">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-mono text-[9px] font-bold uppercase flex items-center gap-1 text-ink">
                        {a.actorId === "ai_copilot" ? <Bot size={10} className="text-hyper-pink" /> : <UserIcon size={10} />}
                        {a.type.replace("_", " ")}
                      </span>
                      <span className="font-mono text-[8px] text-ink-muted">
                        {a.createdAt ? new Date(a.createdAt).toLocaleString() : ""}
                      </span>
                    </div>
                    <div className="font-sans text-xs text-ink whitespace-pre-wrap">{a.body}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t-2 border-ink p-4 bg-surface flex items-center justify-between flex-shrink-0">
          {!isCreate ? (
            <button
              onClick={handleDelete}
              className="px-3 py-2 bg-canvas border-2 border-ink hover:bg-hyper-pink hover:text-canvas font-mono text-[10px] font-bold uppercase flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 size={12} /> Delete
            </button>
          ) : <span />}
          <div className="flex gap-2">
            <button onClick={onClose} className="px-4 py-2 bg-canvas border-2 border-ink hover:bg-surface font-mono text-[10px] font-bold uppercase cursor-pointer">
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-4 py-2 bg-hyper-lime text-ink border-2 border-ink hover:bg-ink hover:text-canvas font-mono text-[10px] font-bold uppercase shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] active:shadow-none cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
            >
              <Save size={12} /> {saving ? "Saving..." : (isCreate ? "Create" : "Save")}
            </button>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

const inputCls = "w-full px-2.5 py-1.5 bg-canvas border-2 border-ink font-sans text-xs focus:outline-none focus:bg-surface";

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block font-mono text-[10px] uppercase font-bold text-ink-muted mb-1">
        {label}{required && <span className="text-hyper-pink ml-1">*</span>}
      </span>
      {children}
    </label>
  );
}
