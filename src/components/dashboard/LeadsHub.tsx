import React, { useMemo, useState } from "react";
import {
  Users,
  Plus,
  Search,
  Filter,
  Trash2,
  Upload,
  LayoutGrid,
  Table as TableIcon,
  ChevronDown,
  Mail,
  Building2,
  Tag,
  Edit3,
  X,
  RefreshCcw,
  ChevronRight
} from "lucide-react";
import { useApp } from "../../contexts/AppContext";
import { Lead, LeadStage } from "../../types";
import { LeadDrawer } from "./LeadDrawer";
import { LeadImport } from "./LeadImport";

const STAGES: LeadStage[] = ["New", "Contacted", "Engaged", "Qualified", "Won", "Lost"];

const STAGE_COLOR: Record<LeadStage, string> = {
  New: "bg-surface text-ink",
  Contacted: "bg-hyper-blue text-canvas",
  Engaged: "bg-hyper-pink text-canvas",
  Qualified: "bg-hyper-lime text-ink",
  Won: "bg-ink text-hyper-lime",
  Lost: "bg-canvas text-ink-muted line-through"
};

const PRIORITY_COLOR: Record<string, string> = {
  HIGH: "bg-hyper-pink text-canvas",
  MEDIUM: "bg-hyper-lime text-ink",
  LOW: "bg-surface text-ink-muted"
};

export function LeadsHub() {
  const {
    leads,
    leadsHasMore,
    leadsLoading,
    loadMoreLeads,
    bulkUpdateLeadStage,
    bulkDeleteLeads
  } = useApp();

  const [view, setView] = useState<"table" | "board">("table");
  const [search, setSearch] = useState("");
  const [stageFilter, setStageFilter] = useState<LeadStage | "all">("all");
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"updatedAt" | "name" | "company" | "stage">("updatedAt");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [creating, setCreating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [bulkStage, setBulkStage] = useState<LeadStage>("Contacted");

  const sources = useMemo(() => {
    const set = new Set<string>();
    leads.forEach((l) => { if (l.source) set.add(l.source); });
    return Array.from(set).sort();
  }, [leads]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let out = leads.filter((l) => {
      if (stageFilter !== "all" && l.stage !== stageFilter) return false;
      if (sourceFilter !== "all" && l.source !== sourceFilter) return false;
      if (!q) return true;
      return (
        l.name.toLowerCase().includes(q) ||
        (l.email || "").toLowerCase().includes(q) ||
        (l.company || "").toLowerCase().includes(q) ||
        (l.title || "").toLowerCase().includes(q) ||
        (l.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });
    out = [...out].sort((a, b) => {
      switch (sortBy) {
        case "name": return a.name.localeCompare(b.name);
        case "company": return (a.company || "").localeCompare(b.company || "");
        case "stage": return STAGES.indexOf(a.stage) - STAGES.indexOf(b.stage);
        default: return (b.updatedAt || "").localeCompare(a.updatedAt || "");
      }
    });
    return out;
  }, [leads, search, stageFilter, sourceFilter, sortBy]);

  const allVisibleSelected = filtered.length > 0 && filtered.every((l) => selectedIds.includes(l.id));
  const toggleSelectAll = () => {
    if (allVisibleSelected) setSelectedIds([]);
    else setSelectedIds(filtered.map((l) => l.id));
  };
  const toggleOne = (id: string) => {
    setSelectedIds((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
  };

  const handleBulkStage = async () => {
    if (selectedIds.length === 0) return;
    await bulkUpdateLeadStage(selectedIds, bulkStage);
    setSelectedIds([]);
  };

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return;
    if (!window.confirm(`Delete ${selectedIds.length} leads? This is permanent.`)) return;
    await bulkDeleteLeads(selectedIds);
    setSelectedIds([]);
  };

  const counts = useMemo(() => {
    const m: Record<string, number> = { total: leads.length };
    STAGES.forEach((s) => { m[s] = 0; });
    leads.forEach((l) => { m[l.stage] = (m[l.stage] || 0) + 1; });
    return m;
  }, [leads]);

  return (
    <div className="space-y-6">
      {/* TOP CONTROLS */}
      <div className="bg-canvas border-2 border-ink shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] p-4 space-y-4">
        <div className="flex flex-wrap items-center gap-3 justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-hyper-pink text-canvas p-1.5 border-2 border-ink">
              <Users size={18} strokeWidth={2.5} />
            </div>
            <div className="text-left">
              <h3 className="font-display font-extrabold text-lg uppercase leading-none">Pipeline</h3>
              <span className="font-mono text-[10px] text-ink-muted uppercase">
                {counts.total} leads &bull; {counts["Qualified"] || 0} qualified &bull; {counts["Won"] || 0} won
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex border-2 border-ink shadow-[2px_2px_0px_0px_rgba(7,7,7,1)]">
              <button
                onClick={() => setView("table")}
                className={`px-3 py-1.5 font-mono text-[10px] font-bold uppercase flex items-center gap-1.5 cursor-pointer transition-colors ${view === "table" ? "bg-hyper-lime text-ink" : "bg-surface text-ink-muted hover:bg-canvas"}`}
              >
                <TableIcon size={12} /> Table
              </button>
              <button
                onClick={() => setView("board")}
                className={`px-3 py-1.5 font-mono text-[10px] font-bold uppercase flex items-center gap-1.5 cursor-pointer transition-colors border-l-2 border-ink ${view === "board" ? "bg-hyper-lime text-ink" : "bg-surface text-ink-muted hover:bg-canvas"}`}
              >
                <LayoutGrid size={12} /> Board
              </button>
            </div>

            <button
              onClick={() => setImporting(true)}
              className="px-3 py-1.5 bg-surface border-2 border-ink hover:bg-hyper-blue hover:text-canvas font-mono text-[10px] font-bold uppercase flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] cursor-pointer transition-colors"
            >
              <Upload size={12} /> Import CSV
            </button>

            <button
              onClick={() => setCreating(true)}
              className="px-3 py-1.5 bg-hyper-pink text-canvas border-2 border-ink hover:bg-ink font-mono text-[10px] font-bold uppercase flex items-center gap-1.5 shadow-[2px_2px_0px_0px_rgba(7,7,7,1)] cursor-pointer transition-colors"
            >
              <Plus size={12} /> New Lead
            </button>
          </div>
        </div>

        {/* SEARCH + FILTERS */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2">
          <div className="relative md:col-span-2">
            <Search size={14} className="absolute left-3 top-3 text-ink-muted" />
            <input
              type="text"
              placeholder="Search name, email, company, tag..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-surface border-2 border-ink font-sans text-xs focus:outline-none focus:bg-canvas"
            />
          </div>
          <div className="relative">
            <Filter size={12} className="absolute left-2.5 top-2.5 text-ink-muted pointer-events-none" />
            <select
              value={stageFilter}
              onChange={(e) => setStageFilter(e.target.value as any)}
              className="w-full pl-7 pr-3 py-2 bg-surface border-2 border-ink font-mono text-[11px] uppercase focus:outline-none cursor-pointer"
            >
              <option value="all">All Stages</option>
              {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="w-full px-2 py-2 bg-surface border-2 border-ink font-mono text-[11px] uppercase focus:outline-none cursor-pointer"
            >
              <option value="all">All Sources</option>
              {sources.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-2 py-2 bg-surface border-2 border-ink font-mono text-[11px] uppercase focus:outline-none cursor-pointer"
            >
              <option value="updatedAt">Recent</option>
              <option value="name">Name</option>
              <option value="company">Company</option>
              <option value="stage">Stage</option>
            </select>
          </div>
        </div>

        {/* BULK ACTION BAR */}
        {selectedIds.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 p-3 border-2 border-ink bg-hyper-lime">
            <span className="font-mono text-[11px] font-bold uppercase">
              {selectedIds.length} selected
            </span>
            <div className="flex items-center gap-2">
              <select
                value={bulkStage}
                onChange={(e) => setBulkStage(e.target.value as LeadStage)}
                className="px-2 py-1.5 bg-canvas border-2 border-ink font-mono text-[10px] uppercase cursor-pointer"
              >
                {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
              <button
                onClick={handleBulkStage}
                className="px-3 py-1.5 bg-ink text-canvas border-2 border-ink hover:bg-hyper-pink font-mono text-[10px] font-bold uppercase cursor-pointer"
              >
                Set Stage
              </button>
              <button
                onClick={handleBulkDelete}
                className="px-3 py-1.5 bg-canvas border-2 border-ink hover:bg-hyper-pink hover:text-canvas font-mono text-[10px] font-bold uppercase flex items-center gap-1 cursor-pointer"
              >
                <Trash2 size={12} /> Delete
              </button>
              <button
                onClick={() => setSelectedIds([])}
                className="p-1.5 bg-canvas border-2 border-ink hover:bg-surface cursor-pointer"
              >
                <X size={12} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* MAIN CONTENT */}
      {view === "table" ? (
        <div className="bg-canvas border-2 border-ink shadow-[4px_4px_0px_0px_rgba(7,7,7,1)] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-ink text-canvas font-mono text-[10px] uppercase">
                <tr>
                  <th className="px-3 py-2.5 w-10">
                    <input
                      type="checkbox"
                      checked={allVisibleSelected}
                      onChange={toggleSelectAll}
                      className="cursor-pointer accent-hyper-pink"
                    />
                  </th>
                  <th className="px-3 py-2.5">Name</th>
                  <th className="px-3 py-2.5">Company</th>
                  <th className="px-3 py-2.5">Stage</th>
                  <th className="px-3 py-2.5 hidden md:table-cell">Priority</th>
                  <th className="px-3 py-2.5 hidden lg:table-cell">Source</th>
                  <th className="px-3 py-2.5 hidden lg:table-cell">Tags</th>
                  <th className="px-3 py-2.5 w-16 text-right">Edit</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-3 py-12 text-center font-mono text-xs text-ink-muted">
                      {leads.length === 0
                        ? "No leads yet. Click \"New Lead\" or \"Import CSV\" to start your pipeline."
                        : "No leads match the current filters."}
                    </td>
                  </tr>
                )}
                {filtered.map((l) => {
                  const sel = selectedIds.includes(l.id);
                  return (
                    <tr
                      key={l.id}
                      className={`border-t border-ink/15 hover:bg-surface transition-colors ${sel ? "bg-hyper-lime/30" : ""}`}
                    >
                      <td className="px-3 py-2.5">
                        <input
                          type="checkbox"
                          checked={sel}
                          onChange={() => toggleOne(l.id)}
                          className="cursor-pointer accent-hyper-pink"
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <button
                          onClick={() => setEditingLead(l)}
                          className="text-left font-sans text-sm font-bold text-ink hover:text-hyper-pink cursor-pointer"
                        >
                          {l.name}
                        </button>
                        <div className="font-mono text-[10px] text-ink-muted flex items-center gap-1">
                          <Mail size={9} /> {l.email || "—"}
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="font-sans text-xs">{l.company || "—"}</div>
                        <div className="font-mono text-[9px] text-ink-muted">{l.title || ""}</div>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className={`inline-block px-2 py-0.5 border border-ink font-mono text-[9px] font-bold uppercase ${STAGE_COLOR[l.stage]}`}>
                          {l.stage}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 hidden md:table-cell">
                        <span className={`inline-block px-2 py-0.5 border border-ink font-mono text-[9px] font-bold uppercase ${PRIORITY_COLOR[l.priority] || ""}`}>
                          {l.priority}
                        </span>
                      </td>
                      <td className="px-3 py-2.5 hidden lg:table-cell font-mono text-[10px] text-ink-muted">
                        {l.source || "—"}
                      </td>
                      <td className="px-3 py-2.5 hidden lg:table-cell">
                        <div className="flex flex-wrap gap-1">
                          {(l.tags || []).slice(0, 3).map((t) => (
                            <span key={t} className="px-1.5 py-0.5 bg-surface border border-ink font-mono text-[9px]">{t}</span>
                          ))}
                        </div>
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <button
                          onClick={() => setEditingLead(l)}
                          className="p-1.5 border border-ink bg-surface hover:bg-hyper-pink hover:text-canvas cursor-pointer"
                          title="Edit lead"
                        >
                          <Edit3 size={11} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {leadsHasMore && (
            <div className="border-t-2 border-ink p-3 text-center bg-surface">
              <button
                onClick={loadMoreLeads}
                disabled={leadsLoading}
                className="px-4 py-2 bg-canvas border-2 border-ink hover:bg-hyper-lime font-mono text-[10px] font-bold uppercase cursor-pointer disabled:opacity-50"
              >
                {leadsLoading ? <RefreshCcw size={12} className="animate-spin inline mr-1" /> : null}
                Load more
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
          {STAGES.map((stage) => {
            const stageLeads = filtered.filter((l) => l.stage === stage);
            return (
              <div key={stage} className="bg-canvas border-2 border-ink shadow-[3px_3px_0px_0px_rgba(7,7,7,1)] p-2 min-h-[300px]">
                <div className={`px-2 py-1 mb-2 border-2 border-ink font-mono text-[10px] font-bold uppercase flex items-center justify-between ${STAGE_COLOR[stage]}`}>
                  <span>{stage}</span>
                  <span className="opacity-75">{stageLeads.length}</span>
                </div>
                <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1 scrollbar-none">
                  {stageLeads.map((l) => (
                    <button
                      key={l.id}
                      onClick={() => setEditingLead(l)}
                      className="w-full text-left bg-surface border-2 border-ink p-2 hover:bg-canvas hover:translate-x-[1px] hover:translate-y-[1px] transition-all cursor-pointer"
                    >
                      <div className="font-sans text-xs font-bold leading-tight">{l.name}</div>
                      <div className="font-mono text-[9px] text-ink-muted truncate">{l.company || l.email}</div>
                      {(l.tags || []).length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-1.5">
                          {l.tags!.slice(0, 2).map((t) => (
                            <span key={t} className="px-1 bg-canvas border border-ink font-mono text-[8px]">{t}</span>
                          ))}
                        </div>
                      )}
                    </button>
                  ))}
                  {stageLeads.length === 0 && (
                    <div className="text-center py-4 font-mono text-[9px] text-ink-muted italic">
                      Empty
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {(editingLead || creating) && (
        <LeadDrawer
          lead={editingLead}
          onClose={() => { setEditingLead(null); setCreating(false); }}
        />
      )}

      {importing && (
        <LeadImport onClose={() => setImporting(false)} />
      )}
    </div>
  );
}
