import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types'
import { getSupabaseConfig } from './config'

let supabaseInstance: SupabaseClient<Database> | null = null

export function getSupabaseClient(): SupabaseClient<Database> {
  if (!supabaseInstance) {
    const { url, anonKey } = getSupabaseConfig()

    supabaseInstance = createClient<Database>(url, anonKey, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  }

  return supabaseInstance
}

export function resetSupabaseClientForTests(): void {
  supabaseInstance = null
}

export const supabase = getSupabaseClient()
