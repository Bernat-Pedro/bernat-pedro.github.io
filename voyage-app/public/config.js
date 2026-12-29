/*
 * VOYAGE settings that are read when the page loads. No rebuild is needed after changing them.
 *
 * Leave these empty and VOYAGE keeps trips, saved places and collections in the visitor's own browser.
 * Add your Supabase project URL and PUBLISHABLE key to switch on accounts (run supabase/schema.sql first).
 * Both values are safe to be public. NEVER put a secret or service_role key here.
 */
window.VOYAGE_CONFIG = {
  supabaseUrl: "",
  supabaseKey: "",
};
