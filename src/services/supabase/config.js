"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSupabaseConfig = getSupabaseConfig;
var utils_1 = require("@/utils");
function getSupabaseConfig() {
    return {
        url: (0, utils_1.getRequiredEnvValue)(import.meta.env.VITE_SUPABASE_URL, 'VITE_SUPABASE_URL'),
        anonKey: (0, utils_1.getRequiredEnvValue)(import.meta.env.VITE_SUPABASE_ANON_KEY, 'VITE_SUPABASE_ANON_KEY'),
    };
}
