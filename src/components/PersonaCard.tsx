import { memo, useState, useCallback, useEffect, useRef } from "react";
import { Trash2, ChevronDown, ChevronUp, Copy, Wand2, CheckCircle2, Circle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import ComparisonView from "./ComparisonView";
import PDFExport from "./PDFExport";
import type { Persona } from "@/types";

interface PersonaCardProps {
  persona: Persona;
  update: (id: string, field: keyof Persona, value: unknown) => void;
  onDelete: (id: string) => void;
  onDuplicate: (id: string) => void;
  onGenerateAI: (persona: Persona) => void;
  index: number;
}

const PersonaCard = memo(function PersonaCard({
  persona,
  update,
  onDelete,
  onDuplicate,
  onGenerateAI,
  index,
}: PersonaCardProps) {
  const [expanded, setExpanded] = useState(true);
  const [imageLoaded, setImageLoaded] = useState(false);

  // Local draft state
  const [draftLabel, setDraftLabel] = useState(persona.label);
  const [draftProblems, setDraftProblems] = useState(persona.before.problems);
  const [draftCapabilities, setDraftCapabilities] = useState(persona.after.capabilities);
  const [draftMetrics, setDraftMetrics] = useState(persona.after.metrics);

  const syncTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setDraftLabel(persona.label);
    setDraftProblems(persona.before.problems);
    setDraftCapabilities(persona.after.capabilities);
    setDraftMetrics(persona.after.metrics);
  }, [persona.id, persona.label, persona.before.problems, persona.after.capabilities, persona.after.metrics]);

  const queueSync = useCallback(
    (id: string, field: keyof Persona, value: unknown) => {
      if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
      syncTimeoutRef.current = setTimeout(() => {
        update(id, field, value);
      }, 300);
    },
    [update]
  );

  const handleLabelChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setDraftLabel(e.target.value);
      queueSync(persona.id, "label", e.target.value);
    },
    [persona.id, queueSync]
  );

  const handleProblemsChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setDraftProblems(e.target.value);
      queueSync(persona.id, "before", { problems: e.target.value });
    },
    [persona.id, queueSync]
  );

  const handleCapabilitiesChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setDraftCapabilities(e.target.value);
      queueSync(persona.id, "after", { capabilities: e.target.value });
    },
    [persona.id, queueSync]
  );

  const handleMetricsChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setDraftMetrics(e.target.value);
      queueSync(persona.id, "after", { metrics: e.target.value });
    },
    [persona.id, queueSync]
  );

  const handleBlur = useCallback(() => {
    if (syncTimeoutRef.current) clearTimeout(syncTimeoutRef.current);
    update(persona.id, "label", draftLabel);
    update(persona.id, "before", { problems: draftProblems });
    update(persona.id, "after", { capabilities: draftCapabilities, metrics: draftMetrics });
  }, [persona.id, update, draftLabel, draftProblems, draftCapabilities, draftMetrics]);

  const isComplete = draftProblems.trim().length > 0 && draftCapabilities.trim().length > 0;
  const completionPercent = (() => {
    let score = 0;
    if (draftLabel.trim()) score += 1;
    if (draftProblems.trim()) score += 1;
    if (draftCapabilities.trim()) score += 1;
    if (draftMetrics.trim()) score += 1;
    return (score / 4) * 100;
  })();

  return (
    <div
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-300 hover:shadow-lg hover:border-slate-300/80 hover:-translate-y-0.5"
      style={{ animation: `cardEnter 0.4s ease-out both`, animationDelay: `${Math.min(index * 0.07, 0.35)}s` }}
    >
      {/* Card Header with Avatar */}
      <div className="relative overflow-hidden">
        {/* Gradient background strip */}
        <div className={`h-20 w-full ${isComplete ? "bg-teal-700" : "bg-slate-700"} transition-colors duration-500`}>
          <div className="absolute inset-0 opacity-10">
            <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id={`grid-${persona.id}`} width="20" height="20" patternUnits="userSpaceOnUse">
                  <circle cx="1" cy="1" r="1" fill="white" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill={`url(#grid-${persona.id})`} />
            </svg>
          </div>
        </div>

        {/* Avatar + Title overlay */}
        <div className="absolute bottom-0 left-0 right-0 translate-y-1/2 flex items-end justify-between px-4">
          <div className="flex items-end gap-3">
            {/* Avatar */}
            <div className="relative">
              <div className={`h-16 w-16 rounded-xl border-3 border-white shadow-md overflow-hidden bg-white ${!imageLoaded ? "animate-pulse bg-slate-200" : ""}`}>
                <img
                  src={persona.avatar || "/avatar-default.png"}
                  alt={persona.label}
                  className="h-full w-full object-cover transition-opacity duration-300"
                  style={{ opacity: imageLoaded ? 1 : 0 }}
                  onLoad={() => setImageLoaded(true)}
                  onError={(e) => { (e.target as HTMLImageElement).src = "/avatar-default.png"; setImageLoaded(true); }}
                />
              </div>
              {/* Completion badge */}
              <div className={`absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white ${isComplete ? "bg-teal-500" : "bg-slate-400"} transition-colors duration-300`}>
                {isComplete ? (
                  <CheckCircle2 className="size-3 text-white" />
                ) : (
                  <Circle className="size-3 text-white" />
                )}
              </div>
            </div>
          </div>

          {/* Header actions */}
          <div className="flex items-center gap-0.5 mb-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 bg-white/90 backdrop-blur-sm rounded-lg px-1 py-0.5 shadow-sm">
            <Button
              variant="ghost"
              size="icon"
              className="size-7 text-slate-500 hover:text-violet-600"
              onClick={() => onGenerateAI(persona)}
              title="AI narrative"
            >
              <Wand2 className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-7 text-slate-500 hover:text-slate-700"
              onClick={() => onDuplicate(persona.id)}
              title="Duplicate"
            >
              <Copy className="size-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-7 text-slate-500 hover:text-slate-700"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? <ChevronUp className="size-4" /> : <ChevronDown className="size-4" />}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="size-7 text-slate-500 hover:text-red-500"
              onClick={() => onDelete(persona.id)}
              title="Delete"
            >
              <Trash2 className="size-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Title area — padded to accommodate avatar */}
      <div className="pt-10 pb-2 px-4">
        <Input
          value={draftLabel}
          onChange={handleLabelChange}
          onBlur={handleBlur}
          className="h-8 border-0 bg-transparent px-0 text-lg font-bold text-slate-800 shadow-none focus-visible:ring-0 focus-visible:ring-offset-0 truncate"
          placeholder="Persona name..."
        />
        {/* Progress bar */}
        <div className="mt-2 flex items-center gap-2">
          <div className="h-1.5 flex-1 rounded-full bg-slate-100 overflow-hidden">
            <div
              className={`h-full rounded-full transition-all duration-500 ${isComplete ? "bg-teal-500" : "bg-amber-400"}`}
              style={{ width: `${completionPercent}%` }}
            />
          </div>
          <span className="text-[10px] font-medium text-slate-400 tabular-nums">
            {Math.round(completionPercent)}%
          </span>
        </div>
      </div>

      {/* Expandable Content */}
      <div
        className="overflow-hidden transition-all duration-300 ease-in-out"
        style={{ maxHeight: expanded ? "1400px" : "0px", opacity: expanded ? 1 : 0 }}
      >
        <div className="space-y-4 p-4 pt-2">
          {/* Before Section */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-700">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-amber-100 text-amber-600">
                <AlertTriangleIcon className="size-3" />
              </span>
              Before
            </label>
            <Textarea
              rows={3}
              placeholder="Challenges, pain points, inefficiencies this persona faces..."
              value={draftProblems}
              onChange={handleProblemsChange}
              onBlur={handleBlur}
              className="resize-none border-amber-200/60 bg-amber-50/30 text-sm text-slate-700 placeholder:text-slate-400 focus-visible:border-amber-300 focus-visible:ring-amber-200/50 transition-colors"
            />
          </div>

          {/* After Section */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-teal-700">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-teal-100 text-teal-600">
                <CheckIcon className="size-3" />
              </span>
              After
            </label>
            <Textarea
              rows={3}
              placeholder="New abilities, solutions, outcomes enabled..."
              value={draftCapabilities}
              onChange={handleCapabilitiesChange}
              onBlur={handleBlur}
              className="resize-none border-teal-200/60 bg-teal-50/30 text-sm text-slate-700 placeholder:text-slate-400 focus-visible:border-teal-300 focus-visible:ring-teal-200/50 transition-colors"
            />
          </div>

          {/* Metrics */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-md bg-slate-100 text-slate-500">
                <TrendIcon className="size-3" />
              </span>
              Metrics / Impact
            </label>
            <Input
              placeholder="e.g., +10% yield, 30% faster compliance..."
              value={draftMetrics}
              onChange={handleMetricsChange}
              onBlur={handleBlur}
              className="h-9 border-slate-200/70 bg-slate-50/40 text-sm text-slate-700 placeholder:text-slate-400 focus-visible:ring-slate-200/50 transition-colors"
            />
          </div>

          {/* Live Preview */}
          <ComparisonView
            persona={{
              ...persona,
              label: draftLabel,
              before: { problems: draftProblems },
              after: { capabilities: draftCapabilities, metrics: draftMetrics },
            }}
          />

          {/* Footer Actions */}
          <div className="flex justify-between items-center pt-2 border-t border-slate-100">
            <Button
              variant="ghost"
              size="sm"
              className="gap-1.5 text-xs text-violet-600 hover:text-violet-700 hover:bg-violet-50"
              onClick={() => onGenerateAI(persona)}
            >
              <Wand2 className="size-3.5" />
              AI Narrative
            </Button>
            <PDFExport persona={persona} />
          </div>
        </div>
      </div>
    </div>
  );
});

export default PersonaCard;

/* Inline icons to avoid extra imports */
function AlertTriangleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
      <path d="M12 9v4" /><path d="M12 17h.01" />
    </svg>
  );
}

function CheckIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 6 9 17l-5-5" />
    </svg>
  );
}

function TrendIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
      <polyline points="16 7 22 7 22 13" />
    </svg>
  );
}
