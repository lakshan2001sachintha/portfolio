# Sachintha Lakshan's portfolio

A React and Three.js portfolio set in a glowing forest, with a private admin at `/admin`.

## Run it

```
npm install
npm run dev
```

The public page works on its own. Without a database it shows the content in `shared/defaults.js`, and the admin says what is missing.

## Set up the admin on Vercel

1. **Database.** In the Vercel project open Storage, create a Neon Postgres database and connect it to Production. This adds `DATABASE_URL`. Any other Postgres, such as Supabase, works too: paste its pooled address as `DATABASE_URL`. Tables are created on first use, filled with the current portfolio.
2. **First admin.** Under Settings > Environment Variables add `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12 characters or more). They are read only while no admin exists. After your first sign-in, delete `ADMIN_PASSWORD`.
3. **Images.** From the Cloudinary dashboard, under API Keys, add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET`. Mark the secret as sensitive. Uploads accept JPG, PNG and WebP and are stored at 2000 × 2000 pixels at most. No upload preset is needed; to use a signed one, for example for its asset folder, put its name in `CLOUDINARY_UPLOAD_PRESET`.
4. **Redeploy**, then open `/admin`.

Set these for Production only, or give Preview its own database, so test deployments cannot change the live content.

For local work copy `.env.example` to `.env.local`. It is ignored by Git.

**Forgot the password?** Put `DATABASE_URL` in `.env.local` and run `npm run admin:create`. It sets a new password for that email and signs out every device.

## How it fits together

- `shared/` describes the editable content once. Forms and server checks both use it. `compose.js` turns the draft into what the page shows.
- `server/` holds the API, served by one Vercel function in `api/index.js`.
- `src/admin/` is the admin. It has its own HTML entry, styles and bundle, so it cannot affect the public page.
- Saving changes a draft. Publishing stores a full snapshot, and the public page reads only the newest one. If that fails, it shows the built-in content.

**To undo everything:** remove `DATABASE_URL` and redeploy, and the page returns to its built-in content. All admin tables live in one schema, removed with `drop schema portfolio cascade`.

## Checks

```
npm run lint
npm run build
TEST_DATABASE_URL=postgres://… npm test
```

Use an empty, disposable database for the tests: they drop the `portfolio` schema.
