// src/ds/useDSExportGate.ts
// Wraps a host tool's export handler. On the FIRST export per session, show the
// email-capture modal (mounted inside DSFooter) and only run the actual export
// after Submit or Skip. On subsequent exports, pass through without friction.
//
// The pending-export state lives in DSProvider so any call site (App.tsx handler,
// DSFooter EmailCaptureModal) sees the same value.

import { useCallback } from "react";
import { useDS, type ExportKind, type ExportRunner } from "./DSProvider";
import { useDSEvents } from "./useDSEvents";

export function useDSExportGate() {
  const {
    emailPrompted,
    markEmailPrompted,
    pendingExport,
    setPendingExport,
  } = useDS();
  const emit = useDSEvents();

  const gate = useCallback(
    (kind: ExportKind, run: ExportRunner) => {
      emit("exported", { kind });
      if (emailPrompted) {
        // Already shown this session → pass through.
        void run();
        return;
      }
      markEmailPrompted();
      setPendingExport({ kind, run });
    },
    [emailPrompted, markEmailPrompted, emit, setPendingExport]
  );

  const proceed = useCallback(async () => {
    if (!pendingExport) return;
    try {
      await pendingExport.run();
    } finally {
      setPendingExport(null);
    }
  }, [pendingExport, setPendingExport]);

  const cancel = useCallback(() => setPendingExport(null), [setPendingExport]);

  return { gate, pending: pendingExport, proceed, cancel };
}
