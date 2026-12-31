/*
 * AERON settings, read when the page loads. No rebuild is needed after changing them.
 *
 * Leave relayUrl empty and the tracker shows clearly labelled demonstration traffic.
 * To switch on real positions, deploy the relay (see aeron-app/README.md) and paste its address here, for example:
 *   relayUrl: "https://YOUR-PROJECT.supabase.co/functions/v1/aeron-flights"
 * The address is safe to be public. Never put a secret or service_role key in this file.
 */
window.AERON_CONFIG = { relayUrl: "https://rwkjtallnthxoohaieaj.supabase.co/functions/v1/aeron-flights" };
