import { useProjectStore } from "@/store/useProjectStore";
import { Button } from "@/components/ui/button";
import { Plus, Save, Download, Trash2, FileJson, FileDown, Users, LayoutTemplate } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useState, useRef, useCallback } from "react";
import type { Mode } from "@/types";
// DS export gate — wraps the first JSON/PDF export of the session with the email modal.
import { useDSExportGate } from "@/ds/useDSExportGate";

interface ToolbarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const MODES: { value: Mode; label: string }[] = [
  { value: "workshop", label: "Workshop" },
  { value: "policy", label: "Policy Brief" },
  { value: "sales", label: "Sales Narrative" },
];

const TABS = [
  { id: "stories", label: "User Stories", icon: Users },
  { id: "canvas", label: "Value Canvas", icon: LayoutTemplate },
];

export default function Toolbar({ activeTab, onTabChange }: ToolbarProps) {
  const project = useProjectStore((s) => s.project);
  const setProject = useProjectStore((s) => s.setProject);
  const setMode = useProjectStore((s) => s.setMode);
  const addPersona = useProjectStore((s) => s.addPersona);
  const [clearOpen, setClearOpen] = useState(false);
  const [batchExporting, setBatchExporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const currentMode = project?.mode ?? "workshop";

  // DS gate — first JSON/PDF export per session opens the email-capture modal,
  // then runs the original handler. Subsequent exports pass through.
  const { gate } = useDSExportGate();

  const runJsonExport = useCallback(() => {
    if (!project) return;
    const dataStr = JSON.stringify(project, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${project.name.replace(/\s+/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }, [project]);
  const saveProject = useCallback(() => gate("json", runJsonExport), [gate, runJsonExport]);

  const handleFileUpload = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (parsed && parsed.personas && Array.isArray(parsed.personas)) {
            setProject(parsed);
          }
        } catch {
          // ignore invalid JSON
        }
      };
      reader.readAsText(file);
      if (fileInputRef.current) fileInputRef.current.value = "";
    },
    [setProject]
  );

  const clearAll = useCallback(() => {
    setProject({ name: "User Story Generator", mode: "workshop", personas: [], valueCanvas: { customerJobs: "", customerPains: "", customerGains: "", productsServices: "", painRelievers: "", gainCreators: "" } });
    setClearOpen(false);
  }, [setProject]);

  const runBatchPdfExport = useCallback(async () => {
    if (!project || project.personas.length === 0) return;
    setBatchExporting(true);
    try {
      const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);
      const pdf = new jsPDF("p", "mm", "a4");
      let isFirstPage = true;
      for (let i = 0; i < project.personas.length; i++) {
        const persona = project.personas[i];
        if (!isFirstPage) pdf.addPage();
        isFirstPage = false;
        const printRoot = document.createElement("div");
        printRoot.style.cssText = `position:fixed;top:0;left:-9999px;width:794px;padding:48px;background:#fff;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;`;
        const metricsHtml = persona.after.metrics
          ? `<div style="background:#ccfbf1;border-radius:6px;padding:10px 14px;display:inline-block;margin-top:12px;"><span style="font-size:12px;font-weight:700;color:#0f766e">Impact: ${esc(persona.after.metrics)}</span></div>`
          : "";
        printRoot.innerHTML = `
          <div>
            <div style="display:flex;align-items:center;gap:16px;margin-bottom:28px">
              <img src="${persona.avatar || "/avatar-default.png"}" style="width:56px;height:56px;border-radius:12px;object-fit:cover;border:3px solid #f1f5f9" />
              <div>
                <div style="display:inline-block;background:#0d7377;color:#fff;padding:5px 12px;border-radius:6px;font-size:10px;font-weight:600;letter-spacing:0.06em;text-transform:uppercase;margin-bottom:8px">Impact Brief</div>
                <h1 style="font-size:26px;font-weight:700;color:#1a202c;margin:0;line-height:1.3">${esc(persona.label)}</h1>
              </div>
            </div>
            <div style="background:#fffbeb;border-left:4px solid #f59e0b;border-radius:8px;padding:20px 24px;margin-bottom:18px">
              <h2 style="font-size:13px;font-weight:700;color:#92400e;margin:0 0 10px;text-transform:uppercase;letter-spacing:0.03em">Before — Problems & Constraints</h2>
              <p style="font-size:12.5px;line-height:1.7;color:#78350f;margin:0">${esc(persona.before.problems) || "No problems specified."}</p>
            </div>
            <div style="background:#ecfeff;border-left:4px solid #0d7377;border-radius:8px;padding:20px 24px;margin-bottom:18px">
              <h2 style="font-size:13px;font-weight:700;color:#0f766e;margin:0 0 10px;text-transform:uppercase;letter-spacing:0.03em">After — Capabilities & Benefits</h2>
              <p style="font-size:12.5px;line-height:1.7;color:#134e4a;margin:0 0 12px">${esc(persona.after.capabilities) || "No capabilities specified."}</p>
              ${metricsHtml}
            </div>
            <div style="border-top:1px solid #e2e8f0;padding-top:14px;margin-top:6px">
              <p style="font-size:10px;color:#94a3b8;margin:0">Generated by User Story Generator</p>
            </div>
          </div>`;
        document.body.appendChild(printRoot);
        const cvs = await html2canvas(printRoot, { scale: 2, backgroundColor: "#ffffff", logging: false, useCORS: true });
        document.body.removeChild(printRoot);
        const imgData = cvs.toDataURL("image/png");
        const pageWidth = 210, margin = 15;
        const imgWidth = pageWidth - margin * 2;
        const imgHeight = (cvs.height * imgWidth) / cvs.width;
        pdf.addImage(imgData, "PNG", margin, margin, imgWidth, imgHeight);
      }
      pdf.save(`${project.name.replace(/\s+/g, "_")}_All_Personas.pdf`);
    } catch (err) {
      console.error("Batch PDF export failed:", err);
    } finally {
      setBatchExporting(false);
    }
  }, [project]);
  const exportAllPDFs = useCallback(() => gate("pdf", runBatchPdfExport), [gate, runBatchPdfExport]);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/85 backdrop-blur-lg">
      <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
        {/* Top row: brand + actions */}
        <div className="flex items-center justify-between mb-2.5">
          {/* Brand */}
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white shadow-sm">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                <line x1="12" y1="22.08" x2="12" y2="12" />
              </svg>
            </div>
            <div className="min-w-0">
              <h1 className="text-sm font-bold text-slate-800 sm:text-base truncate leading-tight">
                {project?.name || "User Story Generator"}
              </h1>
              <p className="hidden text-[11px] text-slate-400 sm:block leading-tight">
                Create impact-driven stakeholder narratives
              </p>
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            <input ref={fileInputRef} type="file" accept=".json" onChange={handleFileUpload} className="hidden" />
            <Button variant="ghost" size="sm" className="hidden gap-1.5 text-xs text-slate-600 hover:text-slate-800 sm:flex" onClick={() => fileInputRef.current?.click()}>
              <FileJson className="size-3.5" /> Load
            </Button>
            <Button variant="ghost" size="sm" className="hidden gap-1.5 text-xs text-slate-600 hover:text-slate-800 sm:flex" onClick={saveProject}>
              <Save className="size-3.5" /> Save
            </Button>
            {project && project.personas.length > 0 && (
              <Button variant="ghost" size="sm" className="hidden gap-1.5 text-xs text-slate-600 hover:text-teal-700 sm:flex" onClick={exportAllPDFs} disabled={batchExporting}>
                <FileDown className="size-3.5" /> {batchExporting ? "Exporting..." : "Export All"}
              </Button>
            )}
            <Dialog open={clearOpen} onOpenChange={setClearOpen}>
              <DialogTrigger asChild>
                <Button variant="ghost" size="sm" className="hidden gap-1.5 text-xs text-slate-600 hover:text-red-600 sm:flex">
                  <Trash2 className="size-3.5" /> Clear
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Clear all data?</DialogTitle>
                  <DialogDescription>This will remove all personas and canvas data. You can load a saved project file later.</DialogDescription>
                </DialogHeader>
                <DialogFooter className="flex gap-2 sm:justify-end">
                  <Button variant="outline" size="sm" onClick={() => setClearOpen(false)}>Cancel</Button>
                  <Button variant="destructive" size="sm" onClick={clearAll}>Clear All</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <div className="h-4 w-px bg-slate-200 hidden sm:block" />
            <Button size="sm" onClick={addPersona} className="gap-1.5 bg-teal-700 text-xs font-medium text-white hover:bg-teal-800 shadow-sm hover:shadow transition-all active:scale-95">
              <Plus className="size-3.5" />
              <span className="hidden sm:inline">Add Persona</span>
              <span className="sm:hidden">Add</span>
            </Button>
            <Button variant="outline" size="sm" className="gap-1.5 text-xs sm:hidden px-2" onClick={saveProject}>
              <Download className="size-3.5" />
            </Button>
          </div>
        </div>

        {/* Bottom row: tabs + mode */}
        <div className="flex items-center justify-between">
          {/* Tabs */}
          <div className="flex items-center gap-0.5 rounded-lg bg-slate-100 p-0.5">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                    isActive
                      ? "bg-white text-slate-800 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  <Icon className="size-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Mode selector */}
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] font-medium uppercase tracking-wider text-slate-400 hidden sm:inline">Mode</span>
            <div className="flex items-center gap-0.5 rounded-lg bg-slate-100 p-0.5">
              {MODES.map((m) => (
                <button
                  key={m.value}
                  onClick={() => setMode(m.value)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-all ${
                    currentMode === m.value
                      ? "bg-white text-slate-800 shadow-sm"
                      : "text-slate-500 hover:text-slate-700"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

function esc(text: string): string {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}
