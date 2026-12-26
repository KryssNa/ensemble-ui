# Working on Ensemble UI

This is a public, independent library. Keep product logic, proprietary source, account details, demo recordings, machine paths and private links out of the repository and package. Check the license and provenance of every new asset.

## Contract

- Start with [DESIGN.md](DESIGN.md). Search the catalog for a control or composition before adding another export.
- Keep the native entry dependency-free and safe to import on the server. Bind events only inside `mount` and release them at unmount. A mounted child owns its controls.
- Support React 18 and 19 with one optional peer. Preserve the client boundary, deterministic server markup, stable IDs, keyboard use and focus restoration. Keep the host in charge of persistence and playback.
- Keep `.ens` as the theme boundary. Prefix classes, variables, events and animation names. Document new tokens and preserve contrast in both modes.
- Use semantic HTML. Label every control. Keep tap targets at least 44 px. Handle disabled, pending, failed, empty, repeated and reduced-motion states. Confirm writes before showing copy success.
- Update the implementation, declarations, examples, API notes, tests and changelog together. Edit the catalog sources in `scripts` and the React homepage in `site`. Rebuild both pages before publishing. Keep shared overlay behavior in `src/overlays.js` and styles in `src/overlays.css`.

## Before sharing

Run `npm run check`, `npm run build:site`, the [browser checks](CONTRIBUTING.md), and both pack commands. Install the tarball in clean consumers. Inspect staged paths, generated HTML and package contents. Keep fixture applications and dependencies in ignored directories. Preserve MIT notices. Publishing source, publishing a package and deploying a site are separate decisions.
