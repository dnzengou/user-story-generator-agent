import { useState, useEffect, useMemo } from "react";
import { useProjectStore } from "@/store/useProjectStore";
import { Satellite, Users, FileText, Keyboard, Zap, Sparkles } from "lucide-react";
import PersonaCard from "@/components/PersonaCard";
import type { Persona } from "@/types";

interface CanvasProps {
  onGenerateAI: (persona: Persona) => void;
}

export default function Canvas({ onGenerateAI }: CanvasProps) {
  const personas = useProjectStore((s) => s.project?.personas ?? []);
  const updatePersona = useProjectStore((s) => s.updatePersona);
  const deletePersona = useProjectStore((s) => s.deletePersona);
  const duplicatePersona = useProjectStore((s) => s.duplicatePersona);
  const addPersona = useProjectStore((s) => s.addPersona);
  const [showShortcuts, setShowShortcuts] = useState(false);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isTyping = target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable;
      if (isTyping) return;
      if (e.key === "n" || e.key === "N") {
        e.preventDefault();
        addPersona();
      }
      if (e.key === "?" && e.shiftKey) {
        e.preventDefault();
        setShowShortcuts((v) => !v);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [addPersona]);

  const stats = useMemo(() => {
    const count = personas.length;
    const complete = personas.filter((p) => p.before.problems && p.after.capabilities).length;
    const avgProgress = count === 0 ? 0 : personas.reduce((sum, p) => {
      let s = 0;
      if (p.label.trim()) s += 1;
      if (p.before.problems.trim()) s += 1;
      if (p.after.capabilities.trim()) s += 1;
      if (p.after.metrics.trim()) s += 1;
      return sum + s;
    }, 0) / (count * 4) * 100;
    return { count, complete, avgProgress };
  }, [personas]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Hero Stats Bar */}
      <div className="mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <StatBadge
            icon={<Users className="size-3.5" />}
            label={`${stats.count} persona${stats.count !== 1 ? "s" : ""}`}
            color="teal"
          />
          <StatBadge
            icon={<FileText className="size-3.5" />}
            label={`${stats.complete} complete`}
            color="green"
          />
          {stats.count > 0 && (
            <div className="flex items-center gap-2 rounded-full bg-white border border-slate-200/80 px-3 py-1.5 shadow-sm">
              <Zap className="size-3.5 text-amber-500" />
              <div className="flex items-center gap-1.5">
                <div className="h-1.5 w-16 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-amber-400 transition-all duration-700"
                    style={{ width: `${stats.avgProgress}%` }}
                  />
                </div>
                <span className="text-[10px] font-semibold text-slate-500 tabular-nums">
                  {Math.round(stats.avgProgress)}%
                </span>
              </div>
            </div>
          )}
        </div>
        <button
          onClick={() => setShowShortcuts(!showShortcuts)}
          className="flex items-center gap-1.5 rounded-full bg-white border border-slate-200/80 px-3 py-1.5 shadow-sm text-xs text-slate-500 hover:text-slate-700 hover:border-slate-300 transition-all"
        >
          <Keyboard className="size-3.5" />
          <span className="hidden sm:inline">Shortcuts</span>
        </button>
      </div>

      {/* Shortcuts panel */}
      {showShortcuts && (
        <div
          className="mb-5 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
          style={{ animation: "fadeSlideDown 0.25s ease-out" }}
        >
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
            Keyboard Shortcuts
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              ["N", "Add persona"],
              ["Shift + ?", "Toggle shortcuts"],
              ["Click header", "Expand/collapse"],
              ["Hover card", "Reveal actions"],
            ].map(([key, desc]) => (
              <div key={key} className="flex items-center gap-2 text-xs">
                <kbd className="rounded-md bg-slate-100 border border-slate-200 px-2 py-1 font-mono text-[10px] text-slate-600 shadow-sm">
                  {key}
                </kbd>
                <span className="text-slate-600">{desc}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty state */}
      {stats.count === 0 && (
        <div
          className="flex min-h-[50vh] flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center"
          style={{ animation: "fadeScaleIn 0.4s ease-out" }}
        >
          <div className="mb-6 relative">
            <div className="h-40 w-56 mx-auto">
              <img
                src="/empty-state.png"
                alt="Get started"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-3 py-1">
              <Sparkles className="size-3 text-teal-600" />
              <span className="text-[10px] font-semibold text-teal-700">Start creating</span>
            </div>
          </div>
          <h3 className="mb-2 text-lg font-bold text-slate-800">No personas yet</h3>
          <p className="max-w-sm text-sm text-slate-500 mb-5">
            Add your first persona to start mapping impact-driven user stories for stakeholders.
          </p>
          <button
            onClick={addPersona}
            className="inline-flex items-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-medium text-white shadow-md hover:bg-teal-800 hover:shadow-lg transition-all active:scale-95"
          >
            <Satellite className="size-4" />
            Add First Persona
            <kbd className="ml-1 rounded bg-teal-600 px-1.5 py-0.5 font-mono text-[10px]">N</kbd>
          </button>
        </div>
      )}

      {/* Cards grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 xl:grid-cols-3">
        {personas.map((persona, index) => (
          <div key={persona.id}>
            <PersonaCard
              persona={persona}
              update={updatePersona}
              onDelete={deletePersona}
              onDuplicate={duplicatePersona}
              onGenerateAI={onGenerateAI}
              index={index}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function StatBadge({ icon, label, color }: { icon: React.ReactNode; label: string; color: "teal" | "green" }) {
  const colorMap = {
    teal: "text-teal-700 bg-teal-50 border-teal-200/60",
    green: "text-emerald-700 bg-emerald-50 border-emerald-200/60",
  };
  return (
    <div className={`flex items-center gap-2 rounded-full border px-3 py-1.5 shadow-sm ${colorMap[color]}`}>
      {icon}
      <span className="text-xs font-semibold">{label}</span>
    </div>
  );
}
