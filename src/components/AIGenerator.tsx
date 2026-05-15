import { useState, useCallback, useRef } from "react";
import { Wand2, Loader2, AlertCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useProjectStore } from "@/store/useProjectStore";
import type { Persona, Mode } from "@/types";

interface AIGeneratorProps {
  persona: Persona | null;
  open: boolean;
  onClose: () => void;
  onApply: (personaId: string, narrative: string) => void;
}

type AIProvider = "openai" | "deepseek";

const MODE_LABELS: Record<Mode, string> = {
  workshop: "Workshop",
  policy: "Policy Brief",
  sales: "Sales Narrative",
};

const MODE_PROMPTS: Record<Mode, string> = {
  workshop: "a collaborative workshop setting where stakeholders explore problems and co-create solutions",
  policy: "a policy brief that presents evidence-based recommendations to decision-makers",
  sales: "a compelling sales narrative that converts prospects by demonstrating measurable value",
};

export default function AIGenerator({ persona, open, onClose, onApply }: AIGeneratorProps) {
  const mode = useProjectStore((s) => s.project?.mode ?? "workshop");
  const [provider, setProvider] = useState<AIProvider>("openai");
  const [apiKey, setApiKey] = useState("");
  const [narrative, setNarrative] = useState("");
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState("");
  const abortRef = useRef<AbortController | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!persona || !apiKey.trim()) return;
    setGenerating(true);
    setError("");
    setNarrative("");

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const baseUrl =
        provider === "deepseek"
          ? "https://api.deepseek.com/v1"
          : "https://api.openai.com/v1";
      const model = provider === "deepseek" ? "deepseek-chat" : "gpt-3.5-turbo";

      const prompt = `You are a senior strategist crafting impact narratives for ${MODE_PROMPTS[mode]}.

Persona: ${persona.label}
Problems (before): ${persona.before.problems}
Capabilities (after): ${persona.after.capabilities}
Impact metrics: ${persona.after.metrics || "Not specified"}

Write a compelling 3-paragraph narrative:
1. Hook: The pain and cost of the current situation (specific numbers, emotional weight)
2. Transform: How the new capabilities change their workflow (concrete, no buzzwords)
3. Impact: Measurable outcomes and strategic value (use metrics, forward-looking close)

Mode context: ${MODE_LABELS[mode]} — ${MODE_PROMPTS[mode]}.
Tone: Professional, data-driven, no fluff, no hedging. Every claim tied to a specific metric or capability.`;

      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        signal: controller.signal,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "user", content: prompt }],
          temperature: 0.7,
          max_tokens: 600,
        }),
      });

      if (!response.ok) {
        const err = await response.json().catch(() => ({}));
        throw new Error(err.error?.message || `API error: ${response.status}`);
      }

      const data = await response.json();
      const text = data.choices?.[0]?.message?.content || "";
      setNarrative(text.trim());
    } catch (err: unknown) {
      if ((err as Error).name === "AbortError") return;
      setError((err as Error).message || "Generation failed. Check API key.");
    } finally {
      setGenerating(false);
      abortRef.current = null;
    }
  }, [persona, provider, apiKey, mode]);

  const handleCancel = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setGenerating(false);
  }, []);

  const handleClose = useCallback(() => {
    handleCancel();
    setNarrative("");
    setError("");
    onClose();
  }, [handleCancel, onClose]);

  const handleApply = useCallback(() => {
    if (!persona || !narrative) return;
    onApply(persona.id, narrative);
    handleClose();
  }, [persona, narrative, onApply, handleClose]);

  if (!persona) return null;

  const modeLabel = MODE_LABELS[mode];

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <Sparkles className="size-4 text-violet-500" />
            AI Narrative — {persona.label}
            <span className="ml-auto rounded-md bg-violet-50 border border-violet-200 px-2 py-0.5 text-[10px] font-semibold text-violet-700">
              {modeLabel}
            </span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 pt-2">
          {/* Provider toggle */}
          <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
            {(["openai", "deepseek"] as AIProvider[]).map((p) => (
              <button
                key={p}
                onClick={() => setProvider(p)}
                className={`flex-1 rounded-md px-3 py-1.5 text-xs font-medium transition-all ${
                  provider === p ? "bg-white text-slate-800 shadow-sm" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                {p === "openai" ? "OpenAI" : "DeepSeek"}
              </button>
            ))}
          </div>

          {/* API Key */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600">
              API Key <span className="text-slate-400 font-normal">(memory only, never saved)</span>
            </label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder={provider === "openai" ? "sk-..." : "sk-..."}
              className="h-9 w-full rounded-md border border-slate-200 bg-white px-3 text-sm text-slate-800 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-0 transition-shadow"
            />
          </div>

          {/* Generate */}
          <Button
            onClick={generating ? handleCancel : handleGenerate}
            disabled={!apiKey.trim()}
            className="w-full gap-2 bg-violet-600 text-white hover:bg-violet-700"
            size="sm"
          >
            {generating ? (
              <>
                <Loader2 className="size-3.5 animate-spin" />
                Generating... <span className="text-violet-200">(click to cancel)</span>
              </>
            ) : (
              <>
                <Wand2 className="size-3.5" />
                Generate {modeLabel}
              </>
            )}
          </Button>

          {error && (
            <div className="flex items-start gap-2 rounded-lg bg-red-50 border border-red-200 p-3">
              <AlertCircle className="size-4 text-red-500 flex-shrink-0 mt-0.5" />
              <p className="text-xs text-red-700 leading-relaxed">{error}</p>
            </div>
          )}

          {narrative && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-600">Generated {modeLabel}</span>
                <Button variant="ghost" size="sm" className="h-6 gap-1 text-xs text-slate-500 hover:text-slate-700" onClick={() => navigator.clipboard.writeText(narrative)}>
                  Copy
                </Button>
              </div>
              <Textarea value={narrative} onChange={(e) => setNarrative(e.target.value)} rows={8} className="resize-y text-sm leading-relaxed text-slate-700 border-slate-200 bg-slate-50/50 focus-visible:ring-violet-300" />
              <Button onClick={handleApply} className="w-full gap-2 bg-teal-700 text-white hover:bg-teal-800" size="sm">
                Apply to Persona
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
