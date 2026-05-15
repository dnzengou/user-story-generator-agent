import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Project, Persona, Mode, ValueCanvas } from "@/types";

interface ProjectState {
  project: Project | null;
  setProject: (data: Project) => void;
  updatePersona: (id: string, field: keyof Persona, value: unknown) => void;
  addPersona: () => void;
  deletePersona: (id: string) => void;
  duplicatePersona: (id: string) => void;
  setMode: (mode: Mode) => void;
  updateValueCanvas: (field: keyof ValueCanvas, value: string) => void;
}

const emptyValueCanvas: ValueCanvas = {
  customerJobs: "",
  customerPains: "",
  customerGains: "",
  productsServices: "",
  painRelievers: "",
  gainCreators: "",
};

const defaultProject: Project = {
  name: "User Story Generator",
  mode: "workshop",
  personas: [
    {
      id: "farmer",
      label: "Smallholder Farmer",
      avatar: "/avatar-farmer.png",
      before: {
        problems:
          "Cloud cover blocks optical imagery for weeks during growing season. No reliable crop health data. Irrigation decisions based on guesswork. Cannot detect pest outbreaks early.",
      },
      after: {
        capabilities:
          "Daily SAR-based soil moisture and growth stage alerts delivered via SMS. AI-powered pest risk warnings 7 days before outbreak. Automated irrigation recommendations.",
        metrics: "+10% yield, 20% less water, $3,200/ha revenue increase",
      },
    },
    {
      id: "policymaker",
      label: "EU CAP Officer",
      avatar: "/avatar-policymaker.png",
      before: {
        problems:
          "Manual compliance checks across 12M farms. Outdated subsidy verification with 18-month lag. Fraud detection reactive, not preventive. Paper-based audit trails.",
      },
      after: {
        capabilities:
          "Automated area monitoring with AI change detection across all member states. Real-time compliance scoring. Blockchain-verified audit trails. Predictive fraud risk mapping.",
        metrics: "40% faster audits, €12M fraud reduction, 99.2% accuracy",
      },
    },
    {
      id: "insurer",
      label: "Crop Insurer",
      avatar: "/avatar-insurer.png",
      before: {
        problems:
          "Loss assessment requires on-site inspection taking 45 days. Weather data fragmented across 6 agencies. Fraudulent claims cost $180M annually. Customer satisfaction at 62%.",
      },
      after: {
        capabilities:
          "Satellite-based damage assessment within 48 hours of event. Unified weather analytics dashboard. AI fraud pattern detection flags suspicious claims automatically.",
        metrics: "85% faster claims, $45M fraud savings, 94% satisfaction",
      },
    },
  ],
  valueCanvas: { ...emptyValueCanvas },
};

export const useProjectStore = create<ProjectState>()(
  persist(
    (set) => ({
      project: defaultProject,
      setProject: (data) => set({ project: data }),

      updatePersona: (id, field, value) =>
        set((state) => {
          if (!state.project) return state;
          return {
            project: {
              ...state.project,
              personas: state.project.personas.map((p) => {
                if (p.id !== id) return p;
                if (field === "before" && typeof value === "object" && value !== null) {
                  return { ...p, before: { ...p.before, ...(value as Persona["before"]) } };
                }
                if (field === "after" && typeof value === "object" && value !== null) {
                  return { ...p, after: { ...p.after, ...(value as Persona["after"]) } };
                }
                if (field === "label" && typeof value === "string") {
                  return { ...p, label: value };
                }
                if (field === "avatar" && typeof value === "string") {
                  return { ...p, avatar: value };
                }
                return p;
              }),
            },
          };
        }),

      addPersona: () =>
        set((state) => {
          if (!state.project) return state;
          const newPersona: Persona = {
            id: `persona-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            label: "New Persona",
            avatar: "/avatar-default.png",
            before: { problems: "" },
            after: { capabilities: "", metrics: "" },
          };
          return {
            project: {
              ...state.project,
              personas: [...state.project.personas, newPersona],
            },
          };
        }),

      deletePersona: (id) =>
        set((state) => {
          if (!state.project) return state;
          return {
            project: {
              ...state.project,
              personas: state.project.personas.filter((p) => p.id !== id),
            },
          };
        }),

      duplicatePersona: (id) =>
        set((state) => {
          if (!state.project) return state;
          const source = state.project.personas.find((p) => p.id === id);
          if (!source) return state;
          const copy: Persona = {
            ...source,
            id: `persona-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            label: `${source.label} (Copy)`,
          };
          const idx = state.project.personas.findIndex((p) => p.id === id);
          const newPersonas = [...state.project.personas];
          newPersonas.splice(idx + 1, 0, copy);
          return {
            project: { ...state.project, personas: newPersonas },
          };
        }),

      setMode: (mode) =>
        set((state) => {
          if (!state.project) return state;
          return { project: { ...state.project, mode } };
        }),

      updateValueCanvas: (field, value) =>
        set((state) => {
          if (!state.project) return state;
          return {
            project: {
              ...state.project,
              valueCanvas: { ...state.project.valueCanvas, [field]: value },
            },
          };
        }),
    }),
    {
      name: "usg-project-storage",
      version: 3,
    }
  )
);
