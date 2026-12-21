// src/ds/RoutingQuizModal.tsx
// 3-question router. Opens from DSFooter or from a "Next step" button after export.
// Writes a recommendation card at the end with a CTA link to the right DS venture.

import { useMemo, useState } from "react";
import {
  VENTURES,
  BLOCKER_LABELS,
  BUDGET_LABELS,
  URGENCY_LABELS,
  type Blocker,
  type Budget,
  type Urgency,
} from "./ventures";
import { useDS } from "./DSProvider";
import { useDSEvents } from "./useDSEvents";

interface Props {
  open: boolean;
  onClose: () => void;
}

export function RoutingQuizModal({ open, onClose }: Props) {
  const { config } = useDS();
  const emit = useDSEvents();
  const [blocker, setBlocker] = useState<Blocker | null>(
    config.ventureHints?.[0] ?? null
  );
  const [budget, setBudget] = useState<Budget | null>(null);
  const [urgency, setUrgency] = useState<Urgency | null>(null);

  const venture = useMemo(() => (blocker ? VENTURES[blocker] : null), [blocker]);
  const ready = !!(blocker && budget && urgency);

  if (!open) return null;

  const openVenture = () => {
    if (!venture) return;
    emit("routed", { venture: venture.slug, blocker, budget, urgency });
    window.open(venture.url, "_blank", "noopener,noreferrer");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ds-routing-title"
    >
      <div className="w-full max-w-lg mx-4 bg-white rounded-xl border border-gray-200 shadow-xl p-6 max-h-[85vh] overflow-y-auto">
        <h3 id="ds-routing-title" className="text-lg font-bold text-gray-900 mb-1">
          What should Desired Solutions help you with next?
        </h3>
        <p className="text-sm text-gray-600 mb-5">
          Three questions. We route you to the DS product that fits.
        </p>

        <Question
          label="1. What's blocking you most right now?"
          options={Object.entries(BLOCKER_LABELS) as [Blocker, string][]}
          value={blocker}
          onChange={setBlocker}
        />

        <Question
          label="2. Budget horizon?"
          options={Object.entries(BUDGET_LABELS) as [Budget, string][]}
          value={budget}
          onChange={setBudget}
        />

        <Question
          label="3. When do you need movement?"
          options={Object.entries(URGENCY_LABELS) as [Urgency, string][]}
          value={urgency}
          onChange={setUrgency}
        />

        {venture && (
          <div className="mt-5 p-4 rounded-lg border border-[#003D6B]/30 bg-[#003D6B]/5">
            <div className="text-[11px] font-mono text-[#003D6B] tracking-widest uppercase mb-1">
              Best match
            </div>
            <h4 className="text-base font-bold text-gray-900 mb-1">{venture.title}</h4>
            <p className="text-sm text-gray-600 mb-3">{venture.why}</p>
            <button
              type="button"
              onClick={openVenture}
              disabled={!ready}
              className="px-4 py-2 rounded-lg bg-[#003D6B] text-white text-sm font-semibold hover:bg-[#002a4a] disabled:opacity-50"
            >
              {venture.nextCta}
            </button>
            {!ready && (
              <p className="text-xs text-gray-500 mt-2">
                Answer all three for the full recommendation.
              </p>
            )}
          </div>
        )}

        <div className="flex justify-between mt-5">
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            Close
          </button>
          <a
            href={config.scorecardUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-[#003D6B] font-semibold hover:underline"
          >
            Try the DFV·RRSS·ARM Scorecard →
          </a>
        </div>
      </div>
    </div>
  );
}

function Question<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: [T, string][];
  value: T | null;
  onChange: (v: T) => void;
}) {
  return (
    <div className="mb-4">
      <div className="text-sm font-medium text-gray-800 mb-2">{label}</div>
      <div className="flex flex-wrap gap-2">
        {options.map(([v, lbl]) => (
          <button
            type="button"
            key={v}
            onClick={() => onChange(v)}
            className={
              "px-3 py-1.5 rounded-lg text-xs font-medium border transition-all " +
              (value === v
                ? "bg-[#003D6B] text-white border-[#003D6B]"
                : "bg-white text-gray-700 border-gray-300 hover:border-[#003D6B]")
            }
          >
            {lbl}
          </button>
        ))}
      </div>
    </div>
  );
}
