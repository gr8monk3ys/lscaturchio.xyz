# One repo and one theme for the sites

The sites that wear this look (this one, Grasping Straws, and later the Discord server's) live in one repo and read their shared colours from `theme/theme.css`. In separate repos they drifted: when this site changed its paper and type, the others kept the old ones and nobody was told. A shared package was the alternative, but every look change would then be a release plus an update in each repo, and a site that skips the update drifts again.

This site stays at the root, so its history, secrets, required checks and Vercel project are untouched. Each other site is a folder under `sites/` with its own package manager, lockfile, tests and Vercel project. There is no workspace: one site's install cannot break another's. The root's tools (TypeScript, Tailwind, knip, the pre-commit hook, the Vercel ignore step) skip `sites/`.

The theme is plain CSS, a day and a night value per role, with no build step. Each site keeps its own variable names and its own way of going dark, and points them at the theme. `src/__tests__/lib/theme.test.ts` fails when one sets a shared colour itself.
