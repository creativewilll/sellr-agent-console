import React, { useMemo, useState } from "react";
import { X, Upload, Check, AlertCircle, FileText } from "lucide-react";
import { useApp } from "../../contexts/AppContext";
import { Lead, LeadStage, LeadPriority } from "../../types";

const TARGET_FIELDS = [
  "name", "email", "company", "title", "phone",
  "source", "linkedinUrl", "websiteUrl", "stage", "priority",
  "tags", "notes"
] as const;

type Target = typeof TARGET_FIELDS[number] | "_skip";

const STAGES: LeadStage[] = ["New", "Contacted", "Engaged", "Qualified", "Won", "Lost"];

interface Props { onClose: () => void; }

// Minimal CSV parser handling quoted fields and commas
function parseCSV(text: string): string[][] {
  const rows: string[][] = [];
  let cur: string[] = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') { inQuotes = false; }
      else { field += c; }
    } else {
      if (c === '"') inQuotes = true;
      else if (c === ',') { cur.push(field); field = ""; }
      else if (c === '\n' || c === '\r') {
        if (c === '\r' && text[i + 1] === '\n') i++;
        cur.push(field); field = "";
        if (cur.some((x) => x.length)) rows.push(cur);
        cur = [];
      } else field += c;
    }
  }
  if (field.length || cur.length) {
    cur.push(field);
    if (cur.some((x) => x.length)) rows.push(cur);
  }
  return rows;
}

function autoMap(header: string): Target {
  const h = header.toLowerCase().replace(/[^a-z]/g, "");
  if (["name", "fullname", "leadname", "contactname"].includes(h)) return "name";
  if (["email", "emailaddress"].includes(h)) return "email";
  if (["company", "companyname", "organization", "org"].includes(h)) return "company";
  if (["title", "jobtitle", "role", "position"].includes(h)) return "title";
  if (["phone", "phonenumber", "mobile"].includes(h)) return "phone";
  if (["source", "channel", "leadsource"].includes(h)) return "source";
  if (h.includes("linkedin")) return "linkedinUrl";
  if (h.includes("website") || h === "url" || h === "site") return "websiteUrl";
  if (h === "stage" || h === "status") return "stage";
  if (h === "priority") return "priority";
  if (h === "tags" || h === "labels") return "tags";
  if (h === "notes" || h === "comment" || h === "comments") return "notes";
  return "_skip";
}

export function LeadImport({ onClose }: Props) {
  const { bulkAddLeads } = useApp();
  const [rawText, setRawText] = useState("");
  const [rows, setRows] = useState<string[][]>([]);
  const [headers, setHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<Target[]>([]);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<{ added: number; skipped: number } | null>(null);

  const parsed = useMemo(() => {
    if (rows.length < 2) return [];
    return rows.slice(1, 11); // first 10 data rows
  }, [rows]);

  const handleFile = async (f: File) => {
    const text = await f.text();
    setRawText(text);
    runParse(text);
  };

  const runParse = (text: string) => {
    const all = parseCSV(text);
    if (all.length === 0) { setRows([]); setHeaders([]); setMapping([]); return; }
    const h = all[0];
    setHeaders(h);
    setMapping(h.map(autoMap));
    setRows(all);
  };

  const buildLead = (dataRow: string[]): (Partial<Lead> & { name: string; email: string }) | null => {
    const obj: any = { tags: [], linkedCampaignIds: [] };
    headers.forEach((_, idx) => {
      const target = mapping[idx];
      if (!target || target === "_skip") return;
      const val = (dataRow[idx] || "").trim();
      if (!val) return;
      if (target === "tags") {
        obj.tags = val.split(/[;,]/).map((s) => s.trim()).filter(Boolean).slice(0, 20);
      } else if (target === "stage") {
        obj.stage = (STAGES.includes(val as LeadStage) ? val : "New") as LeadStage;
      } else if (target === "priority") {
        const up = val.toUpperCase();
        obj.priority = (["HIGH", "MEDIUM", "LOW"].includes(up) ? up : "MEDIUM") as LeadPriority;
      } else {
        obj[target] = val;
      }
    });
    if (!obj.name || !obj.name.trim()) return null;
    if (!obj.email) obj.email = "";
    return obj;
  };

  const handleImport = async () => {
    if (rows.length < 2) return;
    setImporting(true);
    try {
      const dataRows = rows.slice(1);
      const leads: Array<Partial<Lead> & { name: string; email: string }> = [];
      for (const r of dataRows) {
        const built = buildLead(r);
        if (built) leads.push(built);
      }
      const r = await bulkAddLeads(leads);
      setResult(r);
    } catch (err: any) {
      alert("Import failed: " + (err?.message || String(err)));
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-canvas border-4 border-ink shadow-[8px_8px_0px_0px_rgba(7,7,7,1)] w-full max-w-3xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="bg-ink text-canvas px-5 py-3 flex items-center justify-between flex-shrink-0">
          <h3 className="font-display font-extrabold text-lg uppercase flex items-center gap-2">
            <Upload size={16} /> Import Leads CSV
          </h3>
          <button onClick={onClose} className="p-1.5 border border-canvas/30 hover:bg-hyper-pink cursor-pointer">
            <X size={14} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {result ? (
            <div className="space-y-4 text-center py-6">
              <div className="inline-flex p-4 bg-hyper-lime border-4 border-ink">
                <Check size={48} strokeWidth={3} className="text-ink" />
              </div>
              <h4 className="font-display font-extrabold text-2xl uppercase">Import Complete</h4>
              <div className="font-mono text-sm">
                <div><span className="font-bold text-hyper-pink">{result.added}</span> leads added</div>
                {result.skipped > 0 && (
                  <div><span className="font-bold text-ink-muted">{result.skipped}</span> skipped (duplicate emails)</div>
                )}
              </div>
              <button onClick={onClose} className="px-5 py-2 bg-ink text-canvas border-2 border-ink font-mono text-xs font-bold uppercase cursor-pointer">
                Done
              </button>
            </div>
          ) : (
            <>
              {/* Step 1: input */}
              <div>
                <label className="block font-mono text-[11px] uppercase font-bold mb-2">Step 1 · Upload or Paste CSV</label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="border-2 border-dashed border-ink p-4 bg-surface text-center cursor-pointer hover:bg-canvas transition-colors">
                    <FileText size={20} className="mx-auto text-ink mb-1" />
                    <div className="font-mono text-[10px] font-bold uppercase">Choose .csv file</div>
                    <input
                      type="file"
                      accept=".csv,text/csv"
                      className="hidden"
                      onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }}
                    />
                  </label>
                  <textarea
                    value={rawText}
                    onChange={(e) => { setRawText(e.target.value); runParse(e.target.value); }}
                    placeholder={"name,email,company\nJane Doe,jane@acme.com,Acme"}
                    className="w-full p-2 bg-surface border-2 border-ink font-mono text-[10px] focus:outline-none resize-none"
                    rows={4}
                  />
                </div>
              </div>

              {/* Step 2: mapping */}
              {headers.length > 0 && (
                <div>
                  <label className="block font-mono text-[11px] uppercase font-bold mb-2">Step 2 · Map Columns</label>
                  <div className="border-2 border-ink overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-ink text-canvas font-mono text-[10px] uppercase">
                        <tr>
                          <th className="px-2 py-1.5">CSV Column</th>
                          <th className="px-2 py-1.5">Maps To</th>
                          <th className="px-2 py-1.5">Sample</th>
                        </tr>
                      </thead>
                      <tbody>
                        {headers.map((h, idx) => (
                          <tr key={idx} className="border-t border-ink/15 bg-surface">
                            <td className="px-2 py-1.5 font-mono text-[10px] font-bold">{h || `(col ${idx + 1})`}</td>
                            <td className="px-2 py-1.5">
                              <select
                                value={mapping[idx]}
                                onChange={(e) => {
                                  const next = [...mapping];
                                  next[idx] = e.target.value as Target;
                                  setMapping(next);
                                }}
                                className="px-2 py-1 bg-canvas border border-ink font-mono text-[10px] uppercase cursor-pointer"
                              >
                                <option value="_skip">— skip —</option>
                                {TARGET_FIELDS.map((f) => <option key={f} value={f}>{f}</option>)}
                              </select>
                            </td>
                            <td className="px-2 py-1.5 font-mono text-[9px] text-ink-muted truncate max-w-xs">
                              {parsed[0]?.[idx] || ""}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {!mapping.includes("name") && (
                    <div className="mt-2 flex items-center gap-2 text-hyper-pink font-mono text-[10px]">
                      <AlertCircle size={12} /> A "name" mapping is required to import.
                    </div>
                  )}
                </div>
              )}

              {/* Step 3: preview */}
              {parsed.length > 0 && mapping.includes("name") && (
                <div>
                  <label className="block font-mono text-[11px] uppercase font-bold mb-2">
                    Step 3 · Preview ({rows.length - 1} rows total, showing first {parsed.length})
                  </label>
                  <div className="border-2 border-ink bg-surface p-2 max-h-40 overflow-y-auto font-mono text-[10px]">
                    {parsed.map((r, idx) => {
                      const built = buildLead(r);
                      return (
                        <div key={idx} className="border-b border-ink/15 last:border-b-0 py-1">
                          {built ? (
                            <span><span className="font-bold">{built.name}</span> — {built.email || "(no email)"} {built.company ? `· ${built.company}` : ""}</span>
                          ) : (
                            <span className="text-hyper-pink">Row {idx + 1}: invalid (missing name)</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <p className="font-mono text-[9px] text-ink-muted mt-2">
                    Duplicate-email rows are skipped automatically against your existing leads.
                  </p>
                </div>
              )}
            </>
          )}
        </div>

        {!result && (
          <div className="border-t-2 border-ink p-4 bg-surface flex items-center justify-end gap-2 flex-shrink-0">
            <button onClick={onClose} className="px-4 py-2 bg-canvas border-2 border-ink hover:bg-surface font-mono text-[10px] font-bold uppercase cursor-pointer">
              Cancel
            </button>
            <button
              onClick={handleImport}
              disabled={importing || rows.length < 2 || !mapping.includes("name")}
              className="px-4 py-2 bg-hyper-lime text-ink border-2 border-ink hover:bg-ink hover:text-canvas font-mono text-[10px] font-bold uppercase shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] active:shadow-none cursor-pointer disabled:opacity-50 flex items-center gap-1.5"
            >
              <Upload size={12} /> {importing ? "Importing..." : `Import ${rows.length > 1 ? rows.length - 1 : 0} rows`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
