# Visora

Use Node 24. Run `npm ci` and `npm run dev`. Open the printed local address. Guest boards and discovery answers are persisted in IndexedDB for this browser and origin. Clear browser storage to erase guest data. Avoid shared devices. The manual flow works without external services. Generated example artwork is bundled locally.

## Configure services

Copy .env.example to .env.local and restart Vite. Only VITE_ values are public.

1. Create a Supabase project. Run supabase/001.sql once in its SQL editor on an empty project. It creates owner-scoped records, private inspiration storage and a token lookup for shared JPEG snapshots. The migration is transactional. Back up before applying and restore the backup to roll back. Board JSON embeds Fabric elements, photo copies, credits and any AI plan. The extra normalized element, template, history, profile and asset tables are reserved for future use.
2. Set VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY. Enable email sign-in and verification. Set the site URL and allowed redirects for local and production origins. Configure Google OAuth in Supabase before enabling VITE_GOOGLE_LOGIN. Sign in and use Account → Import guest work to copy local boards and replace the account draft. Guest originals remain on this device.
3. Add GEMINI_API_KEY from Google AI Studio and choose a supported text model in GEMINI_MODEL. Optionally set GEMINI_IMAGE_MODEL for opt-in image generation. Supply PEXELS_API_KEY or UNSPLASH_ACCESS_KEY for stock searches. Pexels is tried first. No service role is used. Set VITE_CONTACT to a support address.
4. Run npm test, npm run lint, npm run build and npm run e2e. Browser tests require installed Chrome, an empty service configuration and a writable test-results directory. Use npm run dev for local API testing. Static preview alone does not run server functions.
5. Deploy as a Vite project on Vercel with output dist and api/generate.ts as a Node function. Configure environment variables there, redeploy and set Supabase redirects. Apply gateway rate limits on POST /api/generate and provider spending caps before opening public access. In-memory throttling is per process only.

## Release checks still needed

With separate accounts A and B create, edit, import, reload, and delete boards. Verify B cannot read or update A's rows, list A's bucket folder or sign its files. Test recovery, confirmation and OAuth redirects. Confirm anonymous snapshot lookup only succeeds with an active token, omits private photos and fails after revocation. Check a real Gemini plan and each provider independently including attribution, licensing, CORS, quota failures, large responses and timeouts. Review privacy and terms before launch.

Large image-heavy drafts and boards may hit storage, payload or memory limits. Private uploads are also embedded in saved JSON. Removing a stored file does not delete those copies. Share links expose a rendered snapshot including visible text. Revoking cannot recall downloaded copies. Template changes recompose original material. Export before replacing customized work. PDF contains a high-resolution raster image.

