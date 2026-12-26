# Contributing to Ensemble UI

## Work locally

Use Node 22.14+ or 24 and npm. The catalog builder and Node suite use built-in modules. Run the following from the source checkout.

```sh
npm run build
npm test
npm run check
```

The combined check rebuilds `docs/catalog.html` and runs the Node suite. Open the resulting file directly. Check the page with networking disabled and serve `examples/index.html` from the repository root for module testing.

## Homepage and Pages

The homepage uses React to render static HTML at build time. Its search and rail work without a framework runtime. Run `npm ci --prefix site` once, then `npm run build:site` after changing components, shared tokens or site files. The catalog builder uses the same list of examples and navigation.

GitHub Pages serves `docs/` from `main`. Keep `docs/.nojekyll` and use extensionless relative page links. Use `./` for the homepage. The local test server mirrors Pages routing, and `site/routes.js` resolves offline file links. Review the generated files before publishing. Validate both pages through the repository subpath as well as offline. Do not place other files, secrets or test artifacts in that directory.

## Interactive patterns

Keep examples in docs/patterns/source. Add the file, label and category to site/patterns.json and a 480 by 320 WebP capture to docs/patterns/thumbs. Use local art and sample data. Rebuild with npm run build:site. The generated pages and runtime bundles belong in docs/patterns/assets. Test the gallery with npm run test:browser after building both pages. Check its initial network requests, one heavy scene, the source helper and keyboard dismissal. Keep the gallery out of the npm files list.

## Layouts and reference data

Add each layout to `site/layouts.json` and provide its TSX source in `docs/layouts`. Export a client component with an optional light or dark theme. Use local state and synthetic records. Keep the preview independent of external services. Add a schematic to `site/wireframe.js`. For a golden grid, set `split` to `wide` or `narrow` for the first column, set `stack` to the last single-column width and mark the grid with `data-golden`. Check the equal-width comparison and all three device sizes. Rebuild the site and run the catalog check to update source digests and examples. The site bundles the layout previews separately. The package includes the read-only CLI, the reference index and two text guides. Keep the CLI out of browser imports.

## Browser tests

Install the optional test dependencies in the checkout. The browser suite uses an isolated Chrome profile, reads its test clipboard and saves screenshots to the ignored `.qa/shots` directory.

```sh
npm install --no-save --package-lock=false playwright axe-core
npm run test:browser
```

Use an installed Chrome browser or set `BROWSER_CHANNEL` to another installed Chromium channel. Cover phone, tablet and desktop widths from 320 to 1920 px. Inspect the screenshots, including both themes, focus rings, the code view and long content. Verify keyboard-only use, reduced motion, forced colors, clipboard denial and rapid actions. Automated accessibility scans catch only part of the interaction contract.

## Add a control

1. Describe the task, states, keyboard behavior, focus owner and recovery path. Check [the inventory](INVENTORY.md) and [the roadmap](ROADMAP.md) for overlap.
2. Prefer native elements. Add reusable interaction logic in `src/kit.js` with declarations in `src/kit.d.ts`. Keep imports free of browser side effects. Add the matching React component in `src/react.js` and its public props in `src/react.d.ts`.
3. Add scoped styles using existing variables. If a new semantic role is necessary, define its default in `.ens`, add a light override when needed and document the choice in [DESIGN.md](DESIGN.md). Check the generated token reference.
4. Add one working pair of examples in `scripts/examples.mjs`. Include setup and imports. Add usage, props and keyboard guidance in `scripts/api.mjs`. Update the order and categories in `scripts/catalog.mjs`, the export count and the browser flow.
5. Add a regression test for the most likely failure. Update [the changelog](CHANGELOG.md) and [the notices](THIRD_PARTY.md) where applicable.

## Create a variant

When behavior stays the same, extend the existing prop union and use a scoped data attribute. For example, Button maps `kind="danger"` to `data-kind="danger"`. Match its enabled, busy, disabled, hover and focus states in HTML. Keep a project-only color choice on a host wrapper instead of expanding the public API.

## Verify distribution

```sh
npm pack --dry-run
npm pack
```

Inspect the file list, examples, generated catalog and notices. Install the resulting tarball in clean React 18, Next.js App Router with React 19, and HTML fixtures. Keep all fixtures in `.qa/`. Use a UTF-8 document, strict TypeScript, development servers and production builds. Check the initial HTML before hydration, activate every example, change themes and look for browser errors. For audio use an authorized local fixture. Check idle, play, pause, seek and end.

Review the complete staged diff and distribution for private information. Keep generated dependencies, test data, secrets and personal configuration out of both. Only publish an explicitly approved version. Run `npm publish ./ensemble-ui-<version>.tgz --dry-run --access public` against the inspected tarball first, replacing `<version>` with the release number. Check the published integrity against the tarball after release.
