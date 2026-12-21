// src/ds/EmailCaptureModal.tsx
// Minimal, dependency-free email-capture modal. Does not require shadcn/ui —
// drops into any Vite/React app. Styled with Tailwind utility classes that match
// both CanvasForge's neutrals and User Story Generator's light theme.

import { useState } from "react";
import { useDS } from "./DSProvider";
import { useDSEvents } from "./useDSEvents";

interface Props {
  open: boolean;
  exportKind: string;         // "pdf" | "json" | "png" | ...
  onProceed: () => void;      // run the actual export
  onCancel: () => void;       // close without export
}

export function EmailCaptureModal({ open, exportKind, onProceed, onCancel }: Props) {
  const { config, markEmailCaptured } = useDS();
  const emit = useDSEvents();
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  if (!open) return null;

  const submit = async () => {
    const value = email.trim();
    if (!value || !/^\S+@\S+\.\S+$/.test(value)) {
      setErr("Enter a valid email.");
      return;
    }
    setSubmitting(true);
    setErr(null);
    try {
      if (config.captureEndpoint) {
        await fetch(config.captureEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email: value,
            tool: config.tool,
            source: "export",
            exportKind,
          }),
        });
      }
      markEmailCaptured();
      emit("captured", { kind: exportKind });
    } catch {
      // Fail-open: still run the export even if capture fails.
    } finally {
      setSubmitting(false);
      onProceed();
    }
  };

  const skip = () => {
    emit("captured", { kind: exportKind, skipped: true });
    onProceed();
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center bg-black/40 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ds-capture-title"
    >
      <div className="w-full max-w-md mx-4 bg-white rounded-xl border border-gray-200 shadow-xl p-6">
        <h3 id="ds-capture-title" className="text-lg font-bold text-gray-900 mb-1">
          One tap, better exports
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          Leave an email and we'll send you the {exportKind.toUpperCase()}, the monthly DS
          digest, and early access to new tools. One email, unsubscribe anytime, EU-hosted.
        </p>
        <input
          type="email"
          className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#003D6B]"
          placeholder="you@company.com"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setErr(null);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") submit();
          }}
          aria-invalid={!!err}
          aria-describedby={err ? "ds-capture-err" : undefined}
        />
        {err && (
          <p id="ds-capture-err" className="text-xs text-red-600 mt-1">
            {err}
          </p>
        )}
        <div className="flex items-center justify-between gap-3 mt-4">
          <button
            type="button"
            onClick={skip}
            className="text-sm text-gray-500 hover:text-gray-700"
          >
            Skip, just export
          </button>
          <button
            type="button"
            onClick={submit}
            disabled={submitting}
            className="px-4 py-2 rounded-lg bg-[#003D6B] text-white text-sm font-semibold hover:bg-[#002a4a] disabled:opacity-50"
          >
            {submitting ? "Sending…" : "Send me the export"}
          </button>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
          aria-label="Close"
        >
          ×
        </button>
      </div>
    </div>
  );
}
