import { type SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/types';
export declare function getSupabaseClient(): SupabaseClient<Database>;
export declare function resetSupabaseClientForTests(): void;
export declare const supabase: SupabaseClient<Database, "public", "public", never, {
    PostgrestVersion: "12";
}>;
