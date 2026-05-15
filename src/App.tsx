import { useState } from "react";
import { useProjectStore } from "@/store/useProjectStore";
import Toolbar from "@/components/Toolbar";
import Canvas from "@/pages/Canvas";
import ValueCanvasPage from "@/pages/ValueCanvasPage";
import AIGenerator from "@/components/AIGenerator";
import type { Persona } from "@/types";

export default function App() {
  const [activeTab, setActiveTab] = useState("stories");
  const [aiTarget, setAiTarget] = useState<Persona | null>(null);
  const updatePersona = useProjectStore((s) => s.updatePersona);

  return (
    <div className="min-h-screen bg-[hsl(210,20%,98%)]">
      <Toolbar activeTab={activeTab} onTabChange={setActiveTab} />
      {activeTab === "stories" && <Canvas onGenerateAI={setAiTarget} />}
      {activeTab === "canvas" && <ValueCanvasPage />}
      <AIGenerator
        persona={aiTarget}
        open={!!aiTarget}
        onClose={() => setAiTarget(null)}
        onApply={(id, narrative) => updatePersona(id, "after", { capabilities: narrative })}
      />
    </div>
  );
}
