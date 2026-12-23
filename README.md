# Galip Efe Öncü — Portfolio

The bilingual portfolio behind galipefeoncu.com, with an editable project catalog and statically generated public pages.

**Status:** Live site · **Stack:** React · React Router · Vite · Firestore · Vercel

[View the portfolio](https://www.galipefeoncu.com/) · [Browse projects](https://www.galipefeoncu.com/projects)

## What it does

- Publishes projects from Firestore with stable, document-ID-based detail URLs.
- Prerenders the public pages and sitemap at build time and hydrates them with React for client interaction.
- Provides English and Turkish content, light and dark modes, and authenticated editing for project entries.

## Getting started

```sh
npm ci
npm run dev
```

For a production build with the complete project catalog, configure Firebase as described in the [Firebase guide](./docs/firebase-admin.md). Vercel builds fail when they cannot read the published catalog. Publish Firestore changes by redeploying when the static pages and sitemap need to reflect them.

## Project structure

- [`src/`](./src/) contains the UI, routing, localization and Firebase access.
- [`scripts/prerender.mjs`](./scripts/prerender.mjs) builds the public HTML and sitemap.
- [`vercel.json`](./vercel.json) configures deployment and routing.

## Validation

```sh
npm run lint
npm test
npm run build
npm run preview
```

The test fixtures cover route generation, project IDs, bootstrap data, sitemap and 404 behavior.

## Documentation

- [Architecture](./docs/ARCHITECTURE.md)
- [Publishing a project](./docs/add-project.md)
- [Documentation index](./docs/README.md)
- [Contributing conventions](./AGENTS.md)

## License

The source code is available under the [MIT License](./LICENSE). Personal content, including biography text, photos, project descriptions and project images, is not covered by that license and remains © Galip Efe Öncü.
