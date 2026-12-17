// Savour — scan-fridge
// Takes a photo of a fridge/pantry and returns the ingredients an AI model can see.
//
// Secrets (Supabase → Edge Functions → Secrets) — set ONE of these:
//   GEMINI_API_KEY       Google Gemini, has a free tier — from aistudio.google.com
//                        (on the free tier Google may use the photos to improve its products)
//   ANTHROPIC_API_KEY    Anthropic Claude, paid — from console.anthropic.com
// If both are set, Gemini is used.
// Optional:
//   FRIDGE_MODEL         override the model (defaults: gemini-flash-latest / claude-haiku-5-5)
//   FRIDGE_DAILY_LIMIT   scans per person per day, defaults to 15
//
// Deploy with JWT verification OFF (the function checks the user itself, which
// works with both the legacy and the new Supabase JWT signing keys):
//   npx supabase functions deploy scan-fridge --no-verify-jwt
//
// The photo is passed straight to the model and never stored.

import { createClient } from 'npm:@supabase/supabase-js@2'

const MODEL_OVERRIDE = Deno.env.get('FRIDGE_MODEL')
const DAILY_LIMIT = Number(Deno.env.get('FRIDGE_DAILY_LIMIT') ?? '15')
const MAX_BASE64_LENGTH = 7_000_000 // ≈ 5 MB image
const ANTHROPIC_URL = Deno.env.get('ANTHROPIC_BASE_URL') ?? 'https://api.anthropic.com'
const GEMINI_URL = Deno.env.get('GEMINI_BASE_URL') ?? 'https://generativelanguage.googleapis.com'
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })
}

const PROMPT = `You are looking at a photo of a fridge, freezer, pantry shelf or kitchen counter.
List every food ingredient you can clearly identify that someone could cook with.

Rules:
- Use short, generic, lowercase English names, singular where natural: "egg", "tomato", "cheddar cheese", "chicken breast", "milk", "spinach", "greek yogurt".
- Include packaged or jarred items only if you can tell what is inside (from the label or how it looks).
- Skip drinks that aren't cooking ingredients (e.g. soda, beer), non-food items, and anything you're unsure about.
- Don't list the same ingredient twice.
- "confidence" is "high" if you're sure, "medium" if it's likely but partly hidden or unclear.

Reply with JSON only, no other text, exactly in this shape:
{"ingredients":[{"name":"egg","confidence":"high"}],"note":""}

If the photo doesn't show food, reply {"ingredients":[],"note":"a short, friendly explanation"}.`

type Ingredient = { name: string; confidence: 'high' | 'medium' }

function parseModelJson(text: string): { ingredients: Ingredient[]; note: string } {
  const start = text.indexOf('{')
  const end = text.lastIndexOf('}')
  if (start === -1 || end === -1) return { ingredients: [], note: '' }
  try {
    const raw = JSON.parse(text.slice(start, end + 1)) as { ingredients?: unknown; note?: unknown }
    const seen = new Set<string>()
    const ingredients: Ingredient[] = []
    for (const item of Array.isArray(raw.ingredients) ? raw.ingredients : []) {
      const name = String((item as { name?: unknown })?.name ?? '').trim().toLowerCase().slice(0, 60)
      if (!name || seen.has(name)) continue
      seen.add(name)
      const confidence = (item as { confidence?: unknown })?.confidence === 'medium' ? 'medium' : 'high'
      ingredients.push({ name, confidence })
      if (ingredients.length >= 40) break
    }
    return { ingredients, note: typeof raw.note === 'string' ? raw.note.slice(0, 300) : '' }
  } catch {
    return { ingredients: [], note: '' }
  }
}

type Provider = { name: 'gemini' | 'anthropic'; key: string }

function pickProvider(): Provider | null {
  const gemini = Deno.env.get('GEMINI_API_KEY')
  if (gemini) return { name: 'gemini', key: gemini }
  const anthropic = Deno.env.get('ANTHROPIC_API_KEY')
  if (anthropic) return { name: 'anthropic', key: anthropic }
  return null
}

/** Sends the photo + prompt to the chosen model and returns its text reply. */
async function askModel(provider: Provider, image: string, mediaType: string): Promise<{ ok: true; text: string } | { ok: false; status: number; detail: string }> {
  if (provider.name === 'gemini') {
    const model = MODEL_OVERRIDE ?? 'gemini-flash-latest'
    const res = await fetch(`${GEMINI_URL}/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'x-goog-api-key': provider.key, 'content-type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ inline_data: { mime_type: mediaType, data: image } }, { text: PROMPT }] }],
        generationConfig: { responseMimeType: 'application/json', temperature: 0.2 },
      }),
    })
    if (!res.ok) return { ok: false, status: res.status, detail: (await res.text()).slice(0, 500) }
    const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] }
    const text = (data.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? '').join('\n')
    return { ok: true, text }
  }

  const res = await fetch(`${ANTHROPIC_URL}/v1/messages`, {
    method: 'POST',
    headers: { 'x-api-key': provider.key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({
      model: MODEL_OVERRIDE ?? 'claude-haiku-5-5',
      max_tokens: 1024,
      messages: [
        {
          role: 'user',
          content: [
            { type: 'image', source: { type: 'base64', media_type: mediaType, data: image } },
            { type: 'text', text: PROMPT },
          ],
        },
      ],
    }),
  })
  if (!res.ok) return { ok: false, status: res.status, detail: (await res.text()).slice(0, 500) }
  const data = (await res.json()) as { content?: { type: string; text?: string }[] }
  return { ok: true, text: (data.content ?? []).filter((c) => c.type === 'text').map((c) => c.text ?? '').join('\n') }
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors })
  if (req.method !== 'POST') return json({ error: 'Method not allowed.' }, 405)

  const provider = pickProvider()
  if (!provider) return json({ error: 'Photo scanning is not set up yet.', code: 'not_configured' }, 503)

  // ── Who is asking? ─────────────────────────────────────────────
  const authHeader = req.headers.get('Authorization') ?? ''
  const token = authHeader.replace(/^Bearer\s+/i, '')
  if (!token) return json({ error: 'Please sign in to scan your fridge.', code: 'unauthenticated' }, 401)

  // The publishable/anon key arrives on every request from the app; fall back to the built-in secret.
  const anonKey = req.headers.get('apikey') ?? Deno.env.get('SUPABASE_ANON_KEY') ?? ''
  const supabase = createClient(Deno.env.get('SUPABASE_URL')!, anonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false },
  })
  const { data: userData, error: userError } = await supabase.auth.getUser(token)
  const user = userData?.user
  if (userError || !user) return json({ error: 'Please sign in to scan your fridge.', code: 'unauthenticated' }, 401)

  // ── Daily limit ────────────────────────────────────────────────
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const { count, error: countError } = await supabase
    .from('fridge_scans')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', user.id)
    .gte('created_at', since)
  if (countError) return json({ error: 'Fridge mode database setup is missing.', code: 'not_configured' }, 503)
  if ((count ?? 0) >= DAILY_LIMIT) {
    return json({ error: `You've used all ${DAILY_LIMIT} photo scans for today. You can still type your ingredients.`, code: 'rate_limited' }, 429)
  }

  // ── The photo ──────────────────────────────────────────────────
  let body: { image?: string; mediaType?: string }
  try {
    body = await req.json()
  } catch {
    return json({ error: 'Send the photo as JSON.' }, 400)
  }
  const image = (body.image ?? '').replace(/^data:[^;]+;base64,/, '')
  const mediaType = body.mediaType ?? 'image/jpeg'
  if (!image) return json({ error: 'No photo received.' }, 400)
  if (!ALLOWED_TYPES.includes(mediaType)) return json({ error: 'Please use a JPG, PNG or WebP photo.' }, 400)
  if (image.length > MAX_BASE64_LENGTH) return json({ error: 'That photo is too large.' }, 413)

  // ── Ask the model ─────────────────────────────────────────────
  const reply = await askModel(provider, image, mediaType)
  if (!reply.ok) {
    console.error(`${provider.name} API error`, reply.status, reply.detail)
    const busy = reply.status === 429
    return json(
      {
        error: busy
          ? 'The photo scanner is busy right now. Please try again in a minute, or type your ingredients.'
          : "We couldn't read that photo right now. Please try again in a moment.",
        code: 'ai_error',
      },
      busy ? 503 : 502,
    )
  }
  const text = reply.text
  const result = parseModelJson(text)

  await supabase.from('fridge_scans').insert({ user_id: user.id, ingredient_count: result.ingredients.length })

  return json({ ...result, scansLeft: Math.max(0, DAILY_LIMIT - (count ?? 0) - 1) })
})
