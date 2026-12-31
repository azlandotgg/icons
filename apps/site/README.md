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
