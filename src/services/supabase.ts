import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { supabaseEnv } from './authSelection';

export { isSupabaseConfigured, supabaseEnv } from './authSelection';

const ExpoSecureStoreAdapter = {
  getItem: (key: string) => {
    return SecureStore.getItemAsync(key);
  },
  setItem: (key: string, value: string) => {
    return SecureStore.setItemAsync(key, value);
  },
  removeItem: (key: string) => {
    return SecureStore.deleteItemAsync(key);
  },
};

const supabaseUrl = supabaseEnv.url || 'https://placeholder.supabase.co';
const supabaseAnonKey = supabaseEnv.anonKey || 'placeholder-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: Platform.OS !== 'web' ? ExpoSecureStoreAdapter : undefined,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

export interface WordTimestamp {
  word: string;
  start: number;
  end: number;
  is_tic: boolean;
}

export interface PrepSection {
  strength: number; // 0 to 1
  start?: number;
  end?: number;
}

export interface PrepAnalysis {
  p1: PrepSection;
  r: PrepSection;
  e: PrepSection;
  p2: PrepSection;
}

export interface Profile {
  id: string;
  first_name: string;
  streak_count: number;
  last_practice_date: string;
  total_speaking_seconds: number;
  created_at: string;
}

export interface Speech {
  id: string;
  user_id: string;
  title: string;
  station_key?: 'souffle' | 'silence' | 'structure' | 'rythme' | 'intonation' | 'impro';
  audio_url?: string;
  duration_seconds: number;
  words_per_minute?: number;
  score?: number;
  phrase_declic?: string;
  transcript: WordTimestamp[];
  prep_analysis: PrepAnalysis;
  tics_summary: Record<string, number>;
  created_at: string;
}

export interface StationProgress {
  id: string;
  user_id: string;
  station_key: string;
  completed_challenges: number;
  is_unlocked: boolean;
  updated_at: string;
}
