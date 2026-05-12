"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getSupabaseConfig = exports.supabase = exports.resetSupabaseClientForTests = exports.getSupabaseClient = void 0;
var supabaseClient_1 = require("./supabaseClient");
Object.defineProperty(exports, "getSupabaseClient", { enumerable: true, get: function () { return supabaseClient_1.getSupabaseClient; } });
Object.defineProperty(exports, "resetSupabaseClientForTests", { enumerable: true, get: function () { return supabaseClient_1.resetSupabaseClientForTests; } });
Object.defineProperty(exports, "supabase", { enumerable: true, get: function () { return supabaseClient_1.supabase; } });
var config_1 = require("./config");
Object.defineProperty(exports, "getSupabaseConfig", { enumerable: true, get: function () { return config_1.getSupabaseConfig; } });
