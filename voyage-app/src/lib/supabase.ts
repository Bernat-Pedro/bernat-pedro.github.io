"use client";
import type { SupabaseClient } from "@supabase/supabase-js";

declare global { interface Window { VOYAGE_CONFIG?: { supabaseUrl?: string; supabaseKey?: string } } }

export const accountsOn = () => typeof window !== "undefined" && !!window.VOYAGE_CONFIG?.supabaseUrl && !!window.VOYAGE_CONFIG?.supabaseKey;

type Client = SupabaseClient<any, any, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
let client: Promise<Client> | null = null;
/** Loads the Supabase library only when accounts are switched on. */
export function supabase(): Promise<Client> {
  if (!accountsOn()) return Promise.reject(new Error("Accounts are not switched on for this site."));
  client ??= import("@supabase/supabase-js").then(({ createClient }) =>
    createClient(window.VOYAGE_CONFIG!.supabaseUrl!, window.VOYAGE_CONFIG!.supabaseKey!, {
      db: { schema: "voyage" },
      // A separate storage key keeps VOYAGE sessions apart from other apps on the same domain.
      auth: { storageKey: "voyage-auth", flowType: "pkce", detectSessionInUrl: true },
    }) as Client);
  return client;
}
