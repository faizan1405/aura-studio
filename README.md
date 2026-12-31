# Global Cloudshift website

Live at https://globalcloudshift.com. React, TypeScript and Vite, plus a small PHP part for the admin panel.

## How content works

- Everything on the site is edited at `/admin`. Pressing Save puts it live at once.
- Saved content, uploaded pictures, earlier versions and the password hash live on the server in `~/gcs-data`, outside the website folder. Deploys never touch it.
- `src/content/*.json` is only the starting content. **Once something has been saved in the admin panel, changing these files no longer changes the live site.** Fields added later are still filled in from them.
- Never put a password in this repo. It is public.

`public/server/`: `api.php` (sign in, save, pictures, versions, password), `page.php` (sends the page with the saved content in it), `media.php` (uploaded pictures), `store.php` (shared). `public/.htaccess` routes to them.

## Deploy

Push to `master`. Hostinger builds and publishes it in about a minute.

## Local

`npm install`, `npm run dev`. The admin panel needs PHP: build, then serve `dist` with Apache and set `GCS_DATA` to a scratch folder.

Forgot the password: replace `~/gcs-data/auth.json` with `{"hash":"<password_hash output>","set":"<any new text>"}`.
