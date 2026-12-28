# THE ARCHIVE

An independent publishing platform: a magazine front page, publications, a reading view, comments, newsletters and a writer studio.

It is plain HTML, CSS and JavaScript modules. There is nothing to install and no build step, so it runs on GitHub Pages, Netlify or any static host. To open it on your own computer, serve the folder (the "Live Server" extension in VS Code is enough); opening `index.html` by double-click will not work, because browsers block modules from `file://`.

## Two modes

| | Demo mode (now) | Live mode |
|---|---|---|
| Turned on by | leaving `js/config.js` empty | adding your Supabase address and public key |
| Accounts, comments, drafts | this browser only, not secure | Supabase Auth and Postgres, protected by Row Level Security |
| Subscriptions | saved in this browser | saved in your database |
| Newsletter emails | not sent | **not sent either**, see below |

The site says which mode it is in wherever it matters.

## Going live with Supabase

Everything sits in its own database schema, `archive`, so you can use a new Supabase project or share one with another app such as Savour.

1. Open the Supabase project.
2. SQL Editor: run `supabase/schema.sql`. Run `supabase/seed.sql` too if you want the sample stories.
3. Data API settings: add `archive` to the **exposed schemas**. Keep the ones already there.
4. Authentication, URL configuration: add the address where you publish to the redirect list. In a shared project, leave the site URL as it is.
5. Copy the project URL and the **publishable** key into `js/config.js`. Never put a secret or `service_role` key there.
6. Set `siteUrl` in `js/config.js` to the same public address, and upload the folder.

In a shared project, people have one account for both apps, and email settings and usage limits are shared as well. To remove THE ARCHIVE without touching the other app: `drop schema archive cascade;`, then delete the `archive-images` bucket.

Then create your account on the site and open Writer studio.

- **Editor's picks and the front-page story**: in the Supabase table editor, set `editors_pick`, `pick_note` or `featured` on a row of `articles`. Writers cannot set these themselves.
- **Contact messages** arrive in the `contact_messages` table.
- **Removing the sample edition**: `delete from archive.profiles where is_sample;`
- **Sending newsletters** needs an email service (Resend, Postmark, Buttondown and so on) called from a Supabase Edge Function that reads `subscriptions`. Add address confirmation at the same time. Until then the site states that no email is sent.
- The site loads all stories at once, which is comfortable up to a few hundred. Past that, page the queries in `js/backend/supabase.js` (Supabase returns at most 1,000 rows by default).

## Where things are

```
index.html
css/        tokens (colours, type), base, components, pages, studio
js/
  config.js       the only file you need to edit to go live
  app.js          starts the site, handles clicks and forms
  router.js       which address shows which page
  store.js        the data every page reads
  backend/        demo.js and supabase.js: same methods, two homes for the data
  data/           sample articles, authors, publications, categories, figures
  components/     cards, header and footer, search, shelf, charts, comments
  pages/          one file per page
  lib/            formatting, search, HTML cleaning, image resizing
supabase/   schema.sql, seed.sql, make-seed.mjs
assets/     fonts, photographs, audio
```

See `CREDITS.md` for the photographs and fonts.
