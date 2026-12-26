# Ensemble UI

15 reusable controls and a Theme wrapper for React 18, React 19, Next.js and plain HTML. One scoped stylesheet powers every example. React is an optional peer. The HTML entry has no runtime dependencies.

**[Open the offline catalog](docs/index.html)** by downloading the file and opening it in your browser. GitHub shows the HTML source. Press `/` to search, filter by category and use **Code** on any card to switch between React, HTML and API details. **Get started** includes setup and license notices. **Tokens** lists the theme variables.

## Install

From a source checkout, create an installable tarball.

```sh
git clone https://github.com/kryssnaa/ensemble-ui.git
cd ensemble-ui
npm pack
```

From a neighboring application, install the file. Adjust the path if you downloaded the archive separately.

```sh
npm install ../ensemble-ui/ensemble-ui-0.1.0.tgz
```

For a reproducible Git dependency, replace `COMMIT_SHA` with a reviewed full commit ID and run `npm install "github:kryssnaa/ensemble-ui#COMMIT_SHA"`. This package has no npm registry release.

## React and Next.js

Use a client component for interactive state in Next.js App Router. Import the stylesheet once in the component or root layout. React handles its own events. Only the HTML controls need `mount`.

```tsx
'use client'

import { useState } from 'react'
import { Theme, Switch, Button } from 'ensemble-ui/react'
import 'ensemble-ui/style.css'

export default function Preferences() {
  const [enabled, setEnabled] = useState(true)
  const [saved, setSaved] = useState<boolean | null>(null)
  return (
    <Theme theme="dark">
      <div className="ens-box ens-stack">
        <Switch label="Show artwork" checked={enabled} onChange={setEnabled} />
        <Button onClick={() => setSaved(enabled)} disabled={saved === enabled}>
          {saved === enabled ? 'Saved' : 'Save preference'}
        </Button>
      </div>
    </Theme>
  )
}
```

This example keeps the preference in memory. Connect storage or an API in the host app. See [NextPanel](examples/NextPanel.tsx) for a composed example. For Next.js Pages Router, place the global CSS import in your custom App.

## Plain HTML

Try [examples/index.html](examples/index.html) for a working page. Keep [style.css](src/style.css) and [kit.js](src/kit.js) together with the [upstream notice](THIRD_PARTY.md) and [license](LICENSE). Serve the page on localhost or HTTPS for ES modules. This setup loads the controls once.

```html
<link rel="stylesheet" href="./src/style.css">
<section class="ens" data-theme="dark">
  <label class="ens-toggle"><input type="checkbox" role="switch">Show artwork</label>
</section>
<script type="module">
  import { mount } from './src/kit.js'
  const unmount = mount(document)
  // Call unmount() when this surface is permanently removed.
</script>
```

Use one root per subtree. Match HTML IDs to their references and give repeated examples distinct IDs. HTML like controls emit `ens:like` with `detail.active`. Failed clipboard writes emit `ens:copyerror` with `detail.text` and `detail.selected`. Copy supports plain text. Keep the visible source available for manual copy.

## Customize a theme

Choose `<Theme theme="light" className="portfolio">` or `<div class="ens portfolio" data-theme="light">`. Dark is the default. Override variables on that wrapper to limit changes to one part of the page.

```css
.ens.portfolio {
  --ens-card: var(--ens-radius);
  background: var(--ens-bg);
}
```

For a new project, pin one library version, choose one theme at the app boundary and compose existing controls. Follow the [design system](DESIGN.md) when a project needs a new token or variant.

## What ships

| Area | Exports |
| --- | --- |
| Actions | Button, LikeButton, CopyButton, UndoRow |
| Inputs | Field, Switch |
| Navigation | Tabs, FAQ, Dialog |
| Feedback | EmptyState, Notice, Status, Progress, Skeleton |
| Media | TrackCard |
| Foundation | Theme, CSS variables, native helpers, TypeScript declarations |

The track card shows metadata by default. Pass a URL for a recording you can use as `src` to show native audio controls. The card has no sample audio, autoplay, tracking, or remote assets. A product with shared playback should pass its own action and omit `src`.

## Maintain the library

Use Node 22.14+ or 24. Run `npm run check` to regenerate the catalog and run the Node tests. The source checkout needs no install for these steps. See [Contributing](CONTRIBUTING.md) for the browser suite, integration checks and component workflow.

Read the [reference inventory](INVENTORY.md), [roadmap](ROADMAP.md) and [changelog](CHANGELOG.md). Distributed under the [MIT license](LICENSE). Retain [third-party notices](THIRD_PARTY.md) for the free Cue adaptations.
