import { getRequiredEnvValue } from '@/utils'

export interface SupabaseConfig {
  url: string
  anonKey: string
}

export function getSupabaseConfig(): SupabaseConfig {
  return {
    url: getRequiredEnvValue(import.meta.env.VITE_SUPABASE_URL, 'VITE_SUPABASE_URL'),
    anonKey: getRequiredEnvValue(import.meta.env.VITE_SUPABASE_ANON_KEY, 'VITE_SUPABASE_ANON_KEY'),
  }
}
