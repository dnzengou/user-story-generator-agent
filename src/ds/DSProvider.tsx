// src/ds/DSProvider.tsx
// Wraps the host app. Holds config, session flags (did-we-prompt-email),
// AND the current export-gate pending state so any useDSExportGate call site
// shares the same "pending" modal with the DSFooter mount.

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import type { Blocker } from "./ventures";

export type ExportKind = "pdf" | "json" | "png" | "md";
export type ExportRunner = () => void | Promise<void>;

export interface DSConfig {
  tool: string;                      // tool slug, e.g. "bmc-agent"
  ventureHints?: Blocker[];          // ordered list of likely routing answers
  siteUrl: string;
  scorecardUrl: string;
  captureEndpoint?: string;
  eventsEndpoint?: string;
}

interface DSSession {
  config: DSConfig;
  emailPrompted: boolean;            // true after the first export gate was shown
  emailCaptured: boolean;            // true once we actually got an address
  markEmailPrompted: () => void;
  markEmailCaptured: () => void;
  pendingExport: { kind: ExportKind; run: ExportRunner } | null;
  setPendingExport: (p: { kind: ExportKind; run: ExportRunner } | null) => void;
}

const DSContext = createContext<DSSession | null>(null);

interface ProviderProps {
  tool: string;
  ventureHints?: Blocker[];
  children: ReactNode;
}

export function DSProvider({ tool, ventureHints, children }: ProviderProps) {
  const [emailPrompted, setEmailPrompted] = useState(false);
  const [emailCaptured, setEmailCaptured] = useState(false);
  const [pendingExport, setPendingExport] = useState<
    { kind: ExportKind; run: ExportRunner } | null
  >(null);

  const config: DSConfig = useMemo(
    () => ({
      tool,
      ventureHints,
      siteUrl: import.meta.env?.VITE_DS_SITE_URL ?? "https://desiredsolutions.me",
      scorecardUrl: import.meta.env?.VITE_DS_SCORECARD_URL ?? "https://ds.tools/scorecard",
      captureEndpoint: import.meta.env?.VITE_DS_CAPTURE_ENDPOINT,
      eventsEndpoint: import.meta.env?.VITE_DS_EVENTS_ENDPOINT,
    }),
    [tool, ventureHints]
  );

  const value: DSSession = {
    config,
    emailPrompted,
    emailCaptured,
    markEmailPrompted: () => setEmailPrompted(true),
    markEmailCaptured: () => {
      setEmailCaptured(true);
      setEmailPrompted(true);
    },
    pendingExport,
    setPendingExport,
  };

  return <DSContext.Provider value={value}>{children}</DSContext.Provider>;
}

export function useDS(): DSSession {
  const ctx = useContext(DSContext);
  if (!ctx) {
    // Fail-open: return an inert session so components outside the provider still render.
    return {
      config: {
        tool: "unknown",
        siteUrl: "https://desiredsolutions.me",
        scorecardUrl: "https://ds.tools/scorecard",
      },
      emailPrompted: true,
      emailCaptured: true,
      markEmailPrompted: () => {},
      markEmailCaptured: () => {},
      pendingExport: null,
      setPendingExport: () => {},
    };
  }
  return ctx;
}
