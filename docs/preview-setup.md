# Isolated Worker Previews
Production remains main and retains its existing D1 binding. All newly configured Previews share mishkat-preview-db (synthetic data only); this is isolation from production, not between preview branches. No production secrets, exports, credentials, WhatsApp numbers or AI keys in Preview Base. Set a different owner code in Previews Base, and protect URLs with Cloudflare Access before use. 
1. Keep preview builds disabled until this branch passes checks and the configuration is merged into main and carried into all preview branches.
2. In authenticated local CLI with the correct account, apply only test migrations: npx wrangler d1 migrations apply PREVIEW_DB --remote --config wrangler.preview-migrations.jsonc
3. Workers Settings > Builds > Set up Worker Previews (irreversible migration if offered). Preview Base DB must be mishkat-preview-db. Do not import production secrets.
4. Build using npm run build. Verify the generated deploy configuration retains the previews block and test DB before enabling any automated Preview command. Use npx wrangler preview only after this is verified. Never use versions upload as an isolation substitute. Validate live binding, robots/noindex and synthetic account login before use.
5. Never click external manual WhatsApp links in testing; use fictitious data, no real phone numbers. API encryption is disabled in preview. AI API key absent. Production migrations/deploy commands are unchanged.
Reference: https://developers.cloudflare.com/workers/previews/resources/#d1-migrations
