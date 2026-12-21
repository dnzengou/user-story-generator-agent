// src/ds/DSFooter.tsx
// Minimal brand bar. Sits at the bottom of any DS-integrated tool.
// Includes the routing-quiz entry point.

import { useState } from "react";
import { useDS } from "./DSProvider";
import { RoutingQuizModal } from "./RoutingQuizModal";
import { EmailCaptureModal } from "./EmailCaptureModal";
import { useDSExportGate } from "./useDSExportGate";

export function DSFooter() {
  const { config } = useDS();
  const [routeOpen, setRouteOpen] = useState(false);
  const { pending, proceed, cancel } = useDSExportGate();

  return (
    <>
      <footer
        className="w-full border-t border-gray-200 bg-white/80 backdrop-blur px-4 py-3 text-xs text-gray-500 flex flex-wrap items-center justify-between gap-2"
        role="contentinfo"
      >
        <div className="flex items-center gap-2">
          <span className="font-mono tracking-wider uppercase text-[10px]">A tool by</span>
          <a
            href={config.siteUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[#003D6B] hover:underline"
          >
            Desired Solutions
          </a>
        </div>
        <div className="flex items-center gap-4">
          <a
            href={config.scorecardUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#003D6B]"
          >
            DFV · RRSS · ARM Scorecard
          </a>
          <button
            type="button"
            onClick={() => setRouteOpen(true)}
            className="hover:text-[#003D6B] underline underline-offset-2"
          >
            What should DS help me with?
          </button>
        </div>
      </footer>

      <RoutingQuizModal open={routeOpen} onClose={() => setRouteOpen(false)} />
      <EmailCaptureModal
        open={!!pending}
        exportKind={pending?.kind ?? "pdf"}
        onProceed={proceed}
        onCancel={cancel}
      />
    </>
  );
}
