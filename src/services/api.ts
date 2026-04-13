import axios, { type AxiosResponse } from 'axios';
import type { Profile, Preferences, SynapseAnswers } from '../types';

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8000';

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authService = {
  register: (data: Record<string, unknown>): Promise<AxiosResponse> =>
    api.post('/auth/register', data),
  login: (data: Record<string, unknown>): Promise<AxiosResponse> =>
    api.post('/auth/login', data),
};

export const profileService = {
  validateLinkedIn: (url: string): Promise<AxiosResponse> =>
    api.post('/profile/validate-linkedin', { linkedin_url: url }),
  importLinkedIn: (url: string): Promise<AxiosResponse> =>
    api.post('/profile/validate-linkedin', { linkedin_url: url }),
  getMe: (): Promise<AxiosResponse> =>
    api.get('/profile/me'),
  create: (data: Profile & { linkedin_url?: string }): Promise<AxiosResponse> =>
    api.post('/profile/create', data),
  get: (userId: string): Promise<AxiosResponse> =>
    api.get(`/profile/${userId}`),
  update: (userId: string, data: Partial<Profile>): Promise<AxiosResponse> =>
    api.put(`/profile/${userId}`, data),
};

export const preferenceService = {
  getMe: (): Promise<AxiosResponse> =>
    api.get('/preferences/me'),
  save: (data: Preferences): Promise<AxiosResponse> =>
    api.post('/preferences/save', data),
  get: (userId: string): Promise<AxiosResponse> =>
    api.get(`/preferences/${userId}`),
};

export const synapseService = {
  getMe: (): Promise<AxiosResponse> =>
    api.get('/synapse-test/me'),
  getQuestions: (): Promise<AxiosResponse> =>
    api.get('/synapse-test/questions'),
  submit: (answers: SynapseAnswers): Promise<AxiosResponse> =>
    api.post('/synapse-test/submit', { answers }),
};

export const matchService = {
  getMatches: (stage: number, synapseScore = 0): Promise<AxiosResponse> =>
    api.get(`/matches/?stage=${stage}&user_synapse_score=${synapseScore}`),
};

export const aiService = {
  getRecommendation: (userId: string): Promise<AxiosResponse> =>
    api.post('/ai/recommendation', { user_id: userId }),
  improveProfile: (userId: string, profile: Profile): Promise<AxiosResponse> =>
    api.post('/ai/improve-profile', { user_id: userId, current_profile: profile }),
  chat: (userId: string, message: string, history: unknown[]): Promise<AxiosResponse> =>
    api.post('/ai/chat', { user_id: userId, message, conversation_history: history }),
};

export default api;