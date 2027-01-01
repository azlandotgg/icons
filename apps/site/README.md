# azlan/icons website

The Next.js app serves the homepage, the searchable catalog at `/icons` and a page for each icon at `/icons/<name>`.

## Run locally

Use Node.js 24 and the pnpm version pinned in the [root manifest](../../package.json). From the repository root, run

```sh
pnpm install
pnpm dev
```

Open [localhost:3000/icons](http://localhost:3000/icons). The root command builds the workspace dependencies before starting Next.js.

## Build the static site

Run `pnpm build` from the repository root. Deploy the contents of `apps/site/out/`. The export includes the [sitemap](src/app/sitemap.ts), [robots.txt](src/app/robots.ts) and [social preview images](src/app/share/).

Update the [source SVGs](../../icons/) and [catalog metadata](../../icons/icons.json) to change the collection. Rebuild to refresh the exported pages and previews.

## Production hosting

Connect the host to the `production` branch after the first stable release. Use the repository root, run `pnpm build` and serve `apps/site/out/` with extensionless HTML routes and `404.html`. Keep deployments from other branches private or disabled.

GitHub Actions advances `production` after a successful check on `main` or a successful stable npm publication. Both packages must be available at the same version on npm's `latest` tag, and the library sources must match the release tag. The first eligible run creates the branch. Never merge into it manually.

If npm takes longer to update, rerun the failed production job in the Publish workflow. If a site change merged while a release was pending, rerun CI on the latest `main` commit after publication to include it.
