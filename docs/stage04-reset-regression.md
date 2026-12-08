# Stage 04 reset regression fix (PR302 only)

Run 48082808525, job 147535114595 failed at scripts/test-learning-start-browser.mjs:31 (actual surah "1", expected empty after reset). A selector may retain a draft surah even when its controlled canonical value is empty. Clearing a string cannot express a new reset event when it is already empty; clearing a committed value also previously depended on an effect.

Use a parent-owned reset epoch in the React keys of the two independent selectors. Increment only on explicit form reset (successful create or role change); do not reset on an ordinary selection, direction/theme change or failed save. In the local role simulation, restore its previous initial demo values on reset and remount the selectors. The fixture uses the same explicit reset contract; all previous assertions retained. Added assertions for two incomplete drafts and mixed committed/incomplete drafts, plus static wiring assertions. The selection component, parser, server create/edit handler, migrations, workload and permission logic are unchanged. No real account creation or data rewrite. Test scope is synthetic CI; no deployment, merge, stage 05 or Reborn M02.

This is a proposed fix; the new commit must pass CI before approval.
