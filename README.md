# Build It Early

The Build It Early marketing site is built with Astro and ships as a static site.

## Development

```sh
npm install
npm run dev
```

## Build and preview

```sh
npm run build
npm run preview
```

## Deploy to Cloudflare Workers

After building the static site, deploy the `dist` directory with Wrangler:

```sh
npm run build
npx wrangler deploy
```

`wrangler.jsonc` configures Wrangler to publish the generated static assets.

The main page and its client-side views live in `src/pages/index.astro`. Shared document metadata and styles are in `src/layouts/SiteLayout.astro` and `src/styles/global.css`; progressive enhancement and the interactive UI are in `src/scripts/site.js`.

The brief and contact forms open a prefilled email draft. They do not submit information to a server.
