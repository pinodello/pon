import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn("SUPABASE_URL or SUPABASE_ANON_KEY is not configured.");
}

export const supabase = createClient(supabaseUrl ?? "", supabaseAnonKey ?? "");

export const adminSupabase = createClient(
  supabaseUrl ?? "",
  supabaseServiceRoleKey ?? supabaseAnonKey ?? "",
);
