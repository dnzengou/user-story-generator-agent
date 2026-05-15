import { memo } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, TrendingUp } from "lucide-react";
import type { Persona } from "@/types";

interface ComparisonViewProps {
  persona: Persona;
}

const ComparisonView = memo(function ComparisonView({ persona }: ComparisonViewProps) {
  const hasProblems = persona.before.problems.trim().length > 0;
  const hasCapabilities = persona.after.capabilities.trim().length > 0;
  const hasMetrics = persona.after.metrics && persona.after.metrics.trim().length > 0;

  return (
    <div className="mt-4 space-y-3">
      {/* Before */}
      <div className="relative overflow-hidden rounded-lg border border-amber-200/60 bg-amber-50/50">
        <div className="absolute left-0 top-0 h-full w-1 bg-amber-500/60" />
        <div className="p-3.5 pl-4">
          <div className="mb-1.5 flex items-center gap-1.5">
            <AlertTriangle className="size-3.5 text-amber-600 flex-shrink-0" />
            <span className="text-xs font-semibold uppercase tracking-wide text-amber-800">
              Before
            </span>
          </div>
          <p className="text-sm leading-relaxed text-amber-900/80">
            {hasProblems ? (
              persona.before.problems
            ) : (
              <span className="italic text-amber-700/40">No problems described yet.</span>
            )}
          </p>
        </div>
      </div>

      {/* Arrow */}
      <div className="flex justify-center">
        <div className="flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1">
          <ArrowRight className="size-3.5 text-slate-500 flex-shrink-0" />
          <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
            Transforms to
          </span>
        </div>
      </div>

      {/* After */}
      <div className="relative overflow-hidden rounded-lg border border-teal-200/60 bg-teal-50/50">
        <div className="absolute left-0 top-0 h-full w-1 bg-teal-600/60" />
        <div className="p-3.5 pl-4">
          <div className="mb-1.5 flex items-center gap-1.5">
            <CheckCircle2 className="size-3.5 text-teal-600 flex-shrink-0" />
            <span className="text-xs font-semibold uppercase tracking-wide text-teal-800">
              After
            </span>
          </div>
          <p className="text-sm leading-relaxed text-teal-900/80">
            {hasCapabilities ? (
              persona.after.capabilities
            ) : (
              <span className="italic text-teal-700/40">No capabilities described yet.</span>
            )}
          </p>
          {hasMetrics && (
            <div className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-teal-100/70 px-2.5 py-1">
              <TrendingUp className="size-3 text-teal-700 flex-shrink-0" />
              <span className="text-xs font-semibold text-teal-800">
                {persona.after.metrics}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
});

export default ComparisonView;
