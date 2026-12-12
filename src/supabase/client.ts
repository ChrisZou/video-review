import { createClient } from '@supabase/supabase-js';
import { deployment } from './deployment.local';
import type { Database } from './types';

function getSupabaseUrl(): string {
  return deployment.supabaseUrl || `${location.origin}/sb-api`;
}

export const supabaseUrl = getSupabaseUrl();
export const supabaseAnonKey = deployment.supabaseAnonKey;

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    storageKey: 'video-review-auth',
    storage: localStorage
  },
});
