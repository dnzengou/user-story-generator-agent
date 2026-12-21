import { useState } from "react";
import { useProjectStore } from "@/store/useProjectStore";
import Toolbar from "@/components/Toolbar";
import Canvas from "@/pages/Canvas";
import ValueCanvasPage from "@/pages/ValueCanvasPage";
import AIGenerator from "@/components/AIGenerator";
import type { Persona } from "@/types";

// DS Integration Kit — brand attribution, routing quiz, email-capture gate,
// analytics events. See src/ds/README.md for details.
import { DSProvider } from "@/ds/DSProvider";
import { DSFooter } from "@/ds/DSFooter";

function UserStoryApp() {
  const [activeTab, setActiveTab] = useState("stories");
  const [aiTarget, setAiTarget] = useState<Persona | null>(null);
  const updatePersona = useProjectStore((s) => s.updatePersona);

  return (
    <div className="min-h-screen bg-[hsl(210,20%,98%)] flex flex-col">
      <Toolbar activeTab={activeTab} onTabChange={setActiveTab} />
      <div className="flex-1">
        {activeTab === "stories" && <Canvas onGenerateAI={setAiTarget} />}
        {activeTab === "canvas" && <ValueCanvasPage />}
      </div>
      <AIGenerator
        persona={aiTarget}
        open={!!aiTarget}
        onClose={() => setAiTarget(null)}
        onApply={(id, narrative) => updatePersona(id, "after", { capabilities: narrative })}
      />
      {/* DS brand bar + routing quiz + email-capture modal mount. Fail-open. */}
      <DSFooter />
    </div>
  );
}

// Wrap with DSProvider so useDSExportGate + DSFooter share pending-export state.
// ventureHints prime the routing quiz with likely answers for this audience (team
// methodology, go-to-market).
export default function App() {
  return (
    <DSProvider tool="user-story-generator-agent" ventureHints={["team", "gtm"]}>
      <UserStoryApp />
    </DSProvider>
  );
}
