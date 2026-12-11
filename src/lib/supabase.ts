import { createClient } from "@supabase/supabase-js";
const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined) || "https://placeholder.supabase.co";
const anon = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined) || "placeholder-key";
export const supabase = createClient(url, anon);
export const SGU = "جامعة الصالحية الجديدة - SGU";
