import { createClient } from "@supabase/supabase-js";
import { env } from "./env.js";

export const getSupabaseClient = () => {
  if (!env.SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return null;
  }
  return createClient(env.SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
};

export const SUPABASE_BUCKET = env.SUPABASE_BUCKET;
