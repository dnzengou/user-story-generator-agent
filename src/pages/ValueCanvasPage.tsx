import { memo, useCallback, useRef, useEffect, useState } from "react";
import { useProjectStore } from "@/store/useProjectStore";
import { Textarea } from "@/components/ui/textarea";
import {
  Target,
  Frown,
  Smile,
  Box,
  ShieldCheck,
  Zap,
  CheckCircle2,
  ArrowRight,
  Lightbulb,
} from "lucide-react";

/* Value Proposition Canvas — Strategyzer-style
 *
 * Left side:  Value Map (what you offer)
 * Right side: Customer Profile (what they need)
 * Center:     Fit indicator
 *
 * Simple. No bloat. Direct edit. Auto-save via debounce.
 */

const DEBOUNCE_MS = 400;

export default function ValueCanvasPage() {
  const project = useProjectStore((s) => s.project);
  const updateValueCanvas = useProjectStore((s) => s.updateValueCanvas);

  if (!project) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-slate-400">
        Loading canvas...
      </div>
    );
  }

  const vc = project.valueCanvas;

  /* Fit score: count non-empty fields */
  const fields = [
    vc.customerJobs,
    vc.customerPains,
    vc.customerGains,
    vc.productsServices,
    vc.painRelievers,
    vc.gainCreators,
  ];
  const filled = fields.filter((f) => f.trim().length > 0).length;
  const fitScore = Math.round((filled / 6) * 100);

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-800">Value Proposition Canvas</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Map what you offer against what your customers need. Find the fit.
          </p>
        </div>
        <FitBadge score={fitScore} />
      </div>

      {/* Canvas grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left: Value Map */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-teal-700 text-white">
              <Box className="size-3.5" />
            </div>
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
              Value Map
            </h3>
            <span className="text-[10px] text-slate-400">— what you offer</span>
          </div>

          <CanvasBlock
            icon={<Target className="size-4 text-teal-600" />}
            title="Products & Services"
            subtitle="List of what you build or provide"
            value={vc.productsServices}
            onChange={(v) => updateValueCanvas("productsServices", v)}
            accent="teal"
            rows={4}
          />

          <CanvasBlock
            icon={<ShieldCheck className="size-4 text-teal-600" />}
            title="Pain Relievers"
            subtitle="How you eliminate customer pains"
            value={vc.painRelievers}
            onChange={(v) => updateValueCanvas("painRelievers", v)}
            accent="teal"
            rows={4}
          />

          <CanvasBlock
            icon={<Zap className="size-4 text-teal-600" />}
            title="Gain Creators"
            subtitle="How you create customer gains"
            value={vc.gainCreators}
            onChange={(v) => updateValueCanvas("gainCreators", v)}
            accent="teal"
            rows={4}
          />
        </div>

        {/* Center arrow — desktop only */}
        <div className="hidden lg:flex items-center justify-center absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10 pointer-events-none">
          <div className="flex flex-col items-center gap-1">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white border-2 border-slate-200 shadow-md">
              <ArrowRight className="size-5 text-slate-400" />
            </div>
          </div>
        </div>

        {/* Right: Customer Profile */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-1">
            <div className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-600 text-white">
              <Lightbulb className="size-3.5" />
            </div>
            <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
              Customer Profile
            </h3>
            <span className="text-[10px] text-slate-400">— what they need</span>
          </div>

          <CanvasBlock
            icon={<Target className="size-4 text-amber-600" />}
            title="Customer Jobs"
            subtitle="Functional, emotional, social tasks they try to get done"
            value={vc.customerJobs}
            onChange={(v) => updateValueCanvas("customerJobs", v)}
            accent="amber"
            rows={4}
          />

          <CanvasBlock
            icon={<Frown className="size-4 text-amber-600" />}
            title="Pains"
            subtitle="Risks, obstacles, bad outcomes they fear"
            value={vc.customerPains}
            onChange={(v) => updateValueCanvas("customerPains", v)}
            accent="amber"
            rows={4}
          />

          <CanvasBlock
            icon={<Smile className="size-4 text-amber-600" />}
            title="Gains"
            subtitle="Outcomes and benefits they want to achieve"
            value={vc.customerGains}
            onChange={(v) => updateValueCanvas("customerGains", v)}
            accent="amber"
            rows={4}
          />
        </div>
      </div>

      {/* Fit visual bridge */}
      <div className="mt-6 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Value — Customer Fit
          </h3>
          <span className="text-xs font-semibold text-slate-600">{fitScore}% complete</span>
        </div>
        <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-700 ${
              fitScore === 100
                ? "bg-teal-500"
                : fitScore >= 50
                  ? "bg-amber-400"
                  : "bg-slate-300"
            }`}
            style={{ width: `${fitScore}%` }}
          />
        </div>
        {fitScore === 100 && (
          <div className="mt-3 flex items-center gap-2 text-xs text-teal-700">
            <CheckCircle2 className="size-4" />
            <span className="font-medium">Canvas complete — strong value-customer fit.</span>
          </div>
        )}
        {fitScore > 0 && fitScore < 50 && (
          <div className="mt-3 flex items-center gap-2 text-xs text-amber-700">
            <Lightbulb className="size-4" />
            <span className="font-medium">Keep filling — clarity emerges as you go.</span>
          </div>
        )}
      </div>

      {/* Illustration + tip */}
      {fitScore === 0 && (
        <div
          className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-white/60 p-8 text-center"
          style={{ animation: "fadeScaleIn 0.4s ease-out" }}
        >
          <img
            src="/value-canvas.png"
            alt="Value Canvas"
            className="h-32 w-auto object-contain mb-4 opacity-80"
          />
          <h3 className="text-sm font-semibold text-slate-700 mb-1">
            Start mapping your value proposition
          </h3>
          <p className="max-w-md text-xs text-slate-500">
            Fill both sides of the canvas. Look for connections between your Pain Relievers
            and their Pains, your Gain Creators and their Gains. That overlap is your fit.
          </p>
        </div>
      )}
    </div>
  );
}

/* ---------- Canvas Block ---------- */

interface CanvasBlockProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  value: string;
  onChange: (val: string) => void;
  accent: "teal" | "amber";
  rows?: number;
}

const CanvasBlock = memo(function CanvasBlock({
  icon,
  title,
  subtitle,
  value,
  onChange,
  accent,
  rows = 4,
}: CanvasBlockProps) {
  const [draft, setDraft] = useState(value);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setDraft(e.target.value);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        onChange(e.target.value);
      }, DEBOUNCE_MS);
    },
    [onChange]
  );

  const handleBlur = useCallback(() => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    onChange(draft);
  }, [onChange, draft]);

  const accentStyles =
    accent === "teal"
      ? "border-teal-200/60 bg-teal-50/30 focus-visible:border-teal-300 focus-visible:ring-teal-200/50"
      : "border-amber-200/60 bg-amber-50/30 focus-visible:border-amber-300 focus-visible:ring-amber-200/50";

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm transition-all duration-200 hover:shadow-md hover:border-slate-300/80">
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <div>
          <h4 className="text-xs font-bold text-slate-700">{title}</h4>
          <p className="text-[10px] text-slate-400">{subtitle}</p>
        </div>
      </div>
      <Textarea
        rows={rows}
        value={draft}
        onChange={handleChange}
        onBlur={handleBlur}
        placeholder={`Describe ${title.toLowerCase()}...`}
        className={`resize-none text-sm text-slate-700 placeholder:text-slate-400 transition-colors ${accentStyles}`}
      />
    </div>
  );
});

/* ---------- Fit Badge ---------- */

function FitBadge({ score }: { score: number }) {
  let label = "Empty";
  let color = "bg-slate-100 text-slate-500 border-slate-200";
  if (score === 100) {
    label = "Strong Fit";
    color = "bg-teal-50 text-teal-700 border-teal-200";
  } else if (score >= 50) {
    label = "Emerging";
    color = "bg-amber-50 text-amber-700 border-amber-200";
  } else if (score > 0) {
    label = "Draft";
    color = "bg-slate-50 text-slate-600 border-slate-200";
  }

  return (
    <div className={`flex items-center gap-2 rounded-full border px-3 py-1.5 shadow-sm ${color}`}>
      <div className={`h-1.5 w-1.5 rounded-full ${score === 100 ? "bg-teal-500" : score >= 50 ? "bg-amber-400" : "bg-slate-300"}`} />
      <span className="text-xs font-semibold">{label}</span>
      <span className="text-[10px] text-slate-400 tabular-nums">{score}%</span>
    </div>
  );
}
