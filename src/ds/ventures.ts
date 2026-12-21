// src/ds/ventures.ts
// Single source of truth for routing-quiz answers → DS ventures.
// Edit here, propagates to every DS-integrated tool.

export type Blocker =
  | "tech"
  | "team"
  | "gtm"
  | "funding"
  | "compliance-se"
  | "compliance-mica";

export type Budget = "under5k" | "5-20k" | "over20k" | "unsure";
export type Urgency = "now" | "quarter" | "explore";

export interface Venture {
  slug: string;
  title: string;
  why: string;
  url: string;
  nextCta: string;
}

export const VENTURES: Record<Blocker, Venture> = {
  tech: {
    slug: "qdefence",
    title: "QDefence — Web3 & infra PQC audit",
    why: "Your friction is technical / security. QDefence runs an 8-scan pipeline + Break-Glass score in ~30 seconds and ships a signed CycloneDX CBOM.",
    url: "https://qdefence.pro",
    nextCta: "Run a free scan →",
  },
  team: {
    slug: "productizeyou",
    title: "ProductizeYou — productize your role",
    why: "Your team or methodology is the bottleneck. ProductizeYou turns a role or capability into a repeatable, sellable service with its own cockpit.",
    url: "https://productizeyou.online",
    nextCta: "Start a sprint →",
  },
  gtm: {
    slug: "clow",
    title: "Clow — go-to-market engine",
    why: "Distribution is the blocker. Clow Studio bundles community, content, and activation into one agentic workflow.",
    url: "https://clow.studio",
    nextCta: "Open Clow Studio →",
  },
  funding: {
    slug: "funding-dashboard",
    title: "Funding Intelligence + DeepTechX",
    why: "Capital is the constraint. Our funding dashboard surfaces relevant EU calls weekly, and DeepTechX runs the courses that unlock the applications.",
    url: "https://funding-dashboard-seven.vercel.app",
    nextCta: "Open the dashboard →",
  },
  "compliance-se": {
    slug: "skatteforge",
    title: "SkatteForge Pro — local-first Swedish tax",
    why: "You need Swedish tax calculation for a byrå workflow. SkatteForge Pro runs locally and ships the B2B / Partner tier for accounting firms.",
    url: "https://skatteforge.pro",
    nextCta: "See SkatteForge →",
  },
  "compliance-mica": {
    slug: "deeptechx",
    title: "DeepTechX — MiCA / DAC8 / KU94 course",
    why: "You need regulatory fluency before the first DAC8 filing season (spring 2027). The course path covers Modules 0–8.",
    url: "https://deeptechx.xyz",
    nextCta: "See the course path →",
  },
};

// Blocker labels for the UI (keeps the Blocker values machine-friendly, labels editorial)
export const BLOCKER_LABELS: Record<Blocker, string> = {
  tech: "Tech / security",
  team: "Team / methodology",
  gtm: "Go-to-market",
  funding: "Funding",
  "compliance-se": "Swedish tax / byrå",
  "compliance-mica": "MiCA / DAC8",
};

export const BUDGET_LABELS: Record<Budget, string> = {
  under5k: "< €5K",
  "5-20k": "€5–20K",
  over20k: "€20K+",
  unsure: "Not sure yet",
};

export const URGENCY_LABELS: Record<Urgency, string> = {
  now: "This month",
  quarter: "This quarter",
  explore: "Just exploring",
};

// Heuristic: a tool can hint which blockers it typically correlates with, so if the
// user doesn't want to fill the quiz, we still have a sensible default route.
export function defaultVentureForTool(tool: string): Blocker {
  if (tool === "qdefence-scan") return "tech";
  if (tool === "bmc-agent") return "gtm";
  if (tool === "user-story-generator-agent") return "team";
  if (tool === "scorecard") return "team";
  if (tool === "funding-dashboard") return "funding";
  return "team";
}
