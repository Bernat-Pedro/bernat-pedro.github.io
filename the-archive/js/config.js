// Site settings. Everything here is public: never put a service-role key or any other secret in this file.
export const config = {
  // Leave both empty to run in demo mode (everything is kept in the reader's own browser).
  // Fill them with your project's URL and its *anon / publishable* key to go live. See README.md.
  supabase: { url: '', anonKey: '' },

  // Full address used in "Copy link" and share links. Empty = the address the page is open at.
  siteUrl: '',

  // Shown on the About page and in the footer when filled in.
  contactEmail: '',
  social: [], // e.g. [{ name: 'Mastodon', url: 'https://…' }]

  // Play YouTube and Vimeo inside articles. When false, videos are shown as links.
  videoEmbeds: true,
};
