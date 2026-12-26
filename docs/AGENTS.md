# Using Ensemble UI

- Inspect the app's framework, dependencies and existing theme before choosing an example.
- Search https://kryssna.github.io/ensemble-ui/agents-index.json or call search_ensemble, then get_ensemble with the exact id. Start with guide/setup and guide/tokens.
- Reuse the closest existing control. Keep one stylesheet import, scoped theme tokens and semantic HTML.
- Replace sample data and actions with the app's own state. Keep heavy pattern dependencies out of the initial bundle.
- Test keyboard operation, focus return, narrow screens, both themes and reduced motion. Run the project's type checks and tests.
- Preserve applicable licenses when redistributing source.

# Ensemble UI v0.2.0

> 19 controls, 4 layouts and 75 interactive patterns for React and HTML.

Install with npm install github:KryssNa/ensemble-ui. Import 'ensemble-ui/style.css' once.
React 18 or 19: import { Theme, Button } from 'ensemble-ui/react'. Wrap controls in <Theme theme="dark"> or <Theme theme="light">. Interactive Next.js components need a 'use client' boundary.
HTML: wrap controls in <div class="ens" data-theme="dark">. Import { mount } from 'ensemble-ui', call mount(root) once and run the returned cleanup when the root is removed.

## Library

- [Controls](https://kryssna.github.io/ensemble-ui/catalog.html): Popover, Dropdown, Tooltip, Toast, TrackCard, CopyButton, Tabs, Switch, LikeButton, Button, Field, FAQ, Dialog, UndoRow, Notice, EmptyState, Status, Progress, Skeleton.
- [Layouts](https://kryssna.github.io/ensemble-ui/layouts.html): Analytics, Projects, Inbox, Customers.
- [Patterns](https://kryssna.github.io/ensemble-ui/patterns.html): load only the selected source and its listed dependencies.
- [Theme](https://kryssna.github.io/ensemble-ui/catalog.html#tokens): Use the --ens-* CSS variables on the .ens wrapper. Override only the tokens you need. Keep focus visible and respect reduced motion.
- [Catalog index](https://kryssna.github.io/ensemble-ui/agents-index.json): IDs, examples, source paths relative to https://kryssna.github.io/ensemble-ui/ and SHA-256 digests.
- [MCP setup](https://kryssna.github.io/ensemble-ui/agents.html): search_ensemble and get_ensemble.
- [Licenses](https://kryssna.github.io/ensemble-ui/patterns/LICENSES.txt): retain applicable notices.
