export type Mode = "workshop" | "policy" | "sales";

export interface PersonaBefore {
  problems: string;
}

export interface PersonaAfter {
  capabilities: string;
  metrics: string;
}

export interface Persona {
  id: string;
  label: string;
  avatar: string;
  before: PersonaBefore;
  after: PersonaAfter;
}

export interface ValueCanvas {
  /* Customer Profile */
  customerJobs: string;
  customerPains: string;
  customerGains: string;
  /* Value Map */
  productsServices: string;
  painRelievers: string;
  gainCreators: string;
}

export interface Project {
  name: string;
  mode: Mode;
  personas: Persona[];
  valueCanvas: ValueCanvas;
}
