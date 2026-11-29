# Public SEO

The existing root and login flow remain unchanged; /login redirects to /. Six informational pages are rendered server-side without account or D1 queries. Only the root and six public paths are in the sitemap. Scoped and session-bearing requests retain noindex. Public policy text mirrors the existing Policy component; keep it synchronized and review the controller/contact details before launch. No new database migration. Run npm run build and npm run typecheck before merge/deploy. Google indexing is not guaranteed.
