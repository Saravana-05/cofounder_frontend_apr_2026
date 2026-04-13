// ─── Match ────────────────────────────────────────────────────────────────────
export interface Match {
  id: number;
  name: string;
  role: string;
  location: string;
  domain: string;
  years_experience: number;
  final_score: number;
  profile_score: number;
  skills_score: number;
  preference_score: number;
  synapse_score: number;
  vision_score: number;
  style_score: number;
  is_blurred: boolean;
  avatar_initials: string;
  avatar_color: string;
  tags: string[];
}

// ─── Synapse ──────────────────────────────────────────────────────────────────
export interface SynapseQuestion {
  id: string;
  text: string;
  category: string;
}

export type SynapseAnswers = Record<string, number>;

// ─── Profile ──────────────────────────────────────────────────────────────────
export interface Profile {
  full_name: string;
  city: string;
  current_role: string;
  primary_domain: string;
  years_of_experience: number;
  education: string;
  linkedin_url?: string;
}

// ─── Preferences ─────────────────────────────────────────────────────────────
export interface Preferences {
  what_building: string;
  startup_stage: string;
  time_commitment: string;
  skills_seeking: string[];
  cofounder_personality: string[];
  must_have_filters: string[];
}

// ─── App State ────────────────────────────────────────────────────────────────
export type Stage = 1 | 2 | 3 | 4;

export interface AppState {
  stage: Stage;
  setStage: (n: Stage, synScore?: number) => void;
  profile: Profile | null;
  setProfile: (p: Profile | null) => void;
  preferences: Preferences | null;
  setPreferences: (p: Preferences | null) => void;
  synapseAnswers: SynapseAnswers;
  setSynapseAnswers: (a: SynapseAnswers) => void;
  synapseScore: number;
  setSynapseScore: (s: number) => void;
  matches: Match[];
  setMatches: (m: Match[]) => void;
  loading: boolean;
  setLoading: (l: boolean) => void;
}
