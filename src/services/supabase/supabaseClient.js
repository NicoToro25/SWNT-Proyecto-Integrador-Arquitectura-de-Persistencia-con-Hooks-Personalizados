"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.supabase = void 0;
exports.getSupabaseClient = getSupabaseClient;
exports.resetSupabaseClientForTests = resetSupabaseClientForTests;
var supabase_js_1 = require("@supabase/supabase-js");
var config_1 = require("./config");
var supabaseInstance = null;
function getSupabaseClient() {
    if (!supabaseInstance) {
        var _a = (0, config_1.getSupabaseConfig)(), url = _a.url, anonKey = _a.anonKey;
        supabaseInstance = (0, supabase_js_1.createClient)(url, anonKey, {
            auth: {
                autoRefreshToken: true,
                persistSession: true,
                detectSessionInUrl: true,
            },
        });
    }
    return supabaseInstance;
}
function resetSupabaseClientForTests() {
    supabaseInstance = null;
}
exports.supabase = getSupabaseClient();
