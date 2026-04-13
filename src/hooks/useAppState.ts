import { useState, useCallback } from 'react';
import { MOCK_MATCHES } from '../data/mockData';
import type { AppState, Match, Profile, Preferences, Stage, SynapseAnswers } from '../types';

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function save<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch { /* storage full */ }
}

export function useAppState(): AppState {
  const [stage, setStageRaw] = useState<Stage>(() => load<Stage>('cm_stage', 1));
  const [profile, setProfileRaw] = useState<Profile | null>(() => load<Profile | null>('cm_profile', null));
  const [preferences, setPreferencesRaw] = useState<Preferences | null>(() => load<Preferences | null>('cm_preferences', null));
  const [synapseAnswers, setSynapseAnswers] = useState<SynapseAnswers>({});
  const [synapseScore, setSynapseScoreRaw] = useState<number>(() => load<number>('cm_synapse_score', 0));
  const [matches, setMatches] = useState<Match[]>(MOCK_MATCHES);
  const [loading, setLoading] = useState<boolean>(false);

  const setProfile = useCallback((p: Profile | null): void => {
    setProfileRaw(p);
    save('cm_profile', p);
  }, []);

  const setPreferences = useCallback((p: Preferences | null): void => {
    setPreferencesRaw(p);
    save('cm_preferences', p);
  }, []);

  const setSynapseScore = useCallback((score: number): void => {
    setSynapseScoreRaw(score);
    save('cm_synapse_score', score);
  }, []);

  const computeFinal = (m: Match, s: Stage, syn: number): number => {
    if (s === 1) return parseFloat((m.profile_score * 0.5 + m.skills_score * 0.5).toFixed(1));
    if (s === 2) return parseFloat((m.profile_score * 0.35 + m.skills_score * 0.35 + m.preference_score * 0.30).toFixed(1));
    return parseFloat((m.profile_score * 0.30 + m.skills_score * 0.30 + m.preference_score * 0.20 + syn * 0.20).toFixed(1));
  };

  const updateMatchBlur = useCallback((currentStage: Stage, score = 0): void => {
    setMatches(prev =>
      prev.map(m => ({
        ...m,
        is_blurred: currentStage < 3,
        synapse_score: currentStage >= 3 ? score : 0,
        final_score: computeFinal(m, currentStage, score),
      }))
    );
  }, []);

  const goToStage = useCallback((n: Stage, synScore?: number): void => {
    setStageRaw(n);
    save('cm_stage', n);
    updateMatchBlur(n, synScore ?? synapseScore);
  }, [synapseScore, updateMatchBlur]);

  const resetAll = useCallback((): void => {
    ['cm_stage', 'cm_profile', 'cm_preferences', 'cm_synapse_score'].forEach(k =>
      localStorage.removeItem(k)
    );
    setStageRaw(1);
    setProfileRaw(null);
    setPreferencesRaw(null);
    setSynapseScoreRaw(0);
    setMatches(MOCK_MATCHES);
  }, []);

  return {
    stage,
    setStage: goToStage,
    profile,
    setProfile,
    preferences,
    setPreferences,
    synapseAnswers,
    setSynapseAnswers,
    synapseScore,
    setSynapseScore,
    matches,
    setMatches,
    loading,
    setLoading,
    resetAll,
  };
}

