# Ensemble UI

[Homepage](https://kryssna.github.io/ensemble-ui/) · [Interactive catalog](https://kryssna.github.io/ensemble-ui/catalog) · [75 interactive patterns](https://kryssna.github.io/ensemble-ui/patterns) · [Layouts](https://kryssna.github.io/ensemble-ui/layouts) · [Agents and MCP](https://kryssna.github.io/ensemble-ui/agents) · [Start with the new overlays](https://kryssna.github.io/ensemble-ui/catalog#Popover)

19 reusable controls and a Theme wrapper for React 18, React 19, Next.js and plain HTML. One scoped stylesheet powers every example. React is an optional peer. The HTML entry has no runtime dependencies.

For offline use, download the source archive and open `docs/catalog.html` in your browser. Press `/` to search, filter by category and use **Code** on any card to switch between React, HTML and API details. **Get started** includes setup and license notices. **Tokens** lists the theme variables.

## Architecture Studio

[Walk through Meridian Park in 3D](https://kryssna.github.io/ensemble-ui/studio#park), [compare the villa lighting](https://kryssna.github.io/ensemble-ui/studio#villa) or [walk through the lake house](https://kryssna.github.io/ensemble-ui/studio#lake). Switch projects at the top of the preview. **Website quote** creates a draft for the selected website.

At Meridian Park, select a floor or choose **Walk inside**. Drag to look around and move with WASD, the arrow keys or the touch joystick. **Rooms** opens the floor plan and lets you choose a destination. Levels 04–28 share a furnished layout and an illustrative city view.

[Explore Northbank](https://kryssna.github.io/ensemble-ui/studio#northbank) in 3D. Drag to look around, click the floor to walk and select any of eight stations to inspect it. The blue and amber paths show simulated water flow and controller signals. Choose **Controls** and then **Control room** to open the separate SCADA simulation. In **Setup**, map the cabinet inputs and outputs. In **Operations**, compare manual and automatic responses to a pump trip. **History** exports the simulated readings and events as CSV. The preview has no connection to physical equipment.

The original presentations and artwork in `docs/studio/sites` are view-only portfolio previews. They are excluded from the library’s MIT license and the npm package. See the [preview notice](https://kryssna.github.io/ensemble-ui/studio/sites/NOTICE.txt) for third-party licenses.

## Layouts

[Try the six layouts](https://kryssna.github.io/ensemble-ui/layouts) at full width, tablet or phone size. Slide a vinyl record out of its sleeve, read an illustrated story, inspect a chart, move a task, reply to a thread or update selected customers. Each layout is one React TSX file with scoped styles and sample data. Preview sizes and theme changes preserve the current state. Changing layouts resets it. Choose **Code** to copy or download the file. Use **Open preview** for a separate tab.

- [Golden ratio](https://kryssna.github.io/ensemble-ui/layouts?guides=1#edition) outlines the two tracks in Edition, Journal, Analytics and Inbox. Choose **Compare 50/50** to test equal columns. The comparison only affects the preview and wireframe. Copied code keeps the original layout.
- [Wireframe](https://kryssna.github.io/ensemble-ui/layouts?view=wireframe#journal) shows a simplified plan of the layout. **Download SVG** saves a standalone vector drawing at the displayed width in the current theme.
- [3D mockup](https://kryssna.github.io/ensemble-ui/layouts?view=mockup#edition) puts the working preview in a desktop, tablet or phone. Drag the rotation slider or use the arrow keys. Choose **Reset** to restore the initial angle.

## Agent integration

Use **Copy for LLMs** to get a reference with source and API notes. **Copy for agents** adds integration steps and checks. In the component catalog, select React or HTML to limit the snippet to that format. The API tab includes both. On the [Agents page](https://kryssna.github.io/ensemble-ui/agents), the buttons copy the library-wide [reference](https://kryssna.github.io/ensemble-ui/llms.txt) and [project guide](https://kryssna.github.io/ensemble-ui/AGENTS.md).

The optional read-only MCP server runs locally over stdio with Node 22.14+ or 24. Copy the configuration on the Agents page or use this command from a source checkout.

```sh
node bin/ensemble-ui-mcp.mjs
```

- Call `search_ensemble` with a query and optional kind (`component`, `layout`, `pattern`, `guide`). Use `limit` to request 1 to 50 matches.
- Call `get_ensemble` with an exact ID such as `component/popover`, `guide/tokens` or `layout/inbox`. Components accept `format` of `react` or `html`. Layouts and patterns include their source files.
- A complete checkout works offline. The packaged server has the index and component examples. It retrieves missing layout and pattern files from the public site and verifies each SHA-256 digest. If the site has changed, use a matching checkout. The server never writes project files.

## Patterns

Open [Patterns](https://kryssna.github.io/ensemble-ui/patterns) to try full scenes and compositions. Select a card to run one example. Choose **Code** for its source and dependencies. When a pattern uses the shared artwork helper, download **art.ts** beside the TSX file. The two standalone HTML examples open directly. Serve the gallery over HTTP for source viewing and clipboard support.

The npm entry points and the controls catalog do not import preview code. Each scene runs in its own restricted frame. Opening a new scene or closing the viewer disposes of the previous frame. WebGL patterns require a compatible browser. Calls, commerce, messaging and account actions demonstrate local UI only. Media pickers accept files from your device.

## Install

```sh
npm install github:KryssNa/ensemble-ui
```

This installs from GitHub. For a local install, use the archive below.

### Install from source

From a source checkout, create an installable tarball.

```sh
git clone https://github.com/KryssNa/ensemble-ui.git
cd ensemble-ui
npm pack
```

From a neighboring application, install the file. Adjust the path if you downloaded the archive separately.

```sh
npm install ../ensemble-ui/ensemble-ui-0.2.0.tgz
```

For a reproducible Git dependency, replace `COMMIT_SHA` with a reviewed full commit ID and run `npm install "github:KryssNa/ensemble-ui#COMMIT_SHA"`.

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

Open `index.html` in [examples](examples/) for a working page. Keep [style.css](src/style.css), [overlays.css](src/overlays.css), [scrollbars.css](src/scrollbars.css), [kit.js](src/kit.js) and [overlays.js](src/overlays.js) together with the [upstream notice](THIRD_PARTY.md) and [license](LICENSE). Serve the page on localhost or HTTPS for ES modules. This setup loads the controls once.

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

## Overlays and feedback

The new controls use the native Popover API in current browsers. The same positioning, keyboard and dismissal logic serves both React and HTML. For a copyable two-file HTML bundle, open **Get started** in the catalog. It includes the overlay code in the copied stylesheet and module.

| Component | Behavior |
| --- | --- |
| [Popover](https://kryssna.github.io/ensemble-ui/catalog#Popover) | Keep settings near their trigger. Escape restores focus. A click outside dismisses the panel without redirecting focus. |
| [Dropdown](https://kryssna.github.io/ensemble-ui/catalog#Dropdown) | Use arrows, Home, End or type to find an enabled item. In React pass `onSelect`. HTML emits `ens:select` with `detail.value`. Add `data-ens-label` to the text span to update a native trigger label. |
| [Tooltip](https://kryssna.github.io/ensemble-ui/catalog#Tooltip) | Name the button and supply a separate hint. Hover or focus shows the hint. Escape hides it. A tap activates the button. |
| [Toast](https://kryssna.github.io/ensemble-ui/catalog#Toast) | Queue a confirmation with a five-second default duration. Hover or focus pauses the timer. Attach an action with `action` and `onAction` or listen for `ens:action` on the HTML trigger. Toasts with actions persist. |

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
| Overlays | Popover, Dropdown, Tooltip, Toast |
| Feedback | EmptyState, Notice, Status, Progress, Skeleton |
| Media | TrackCard |
| Foundation | Theme, CSS variables, native helpers, TypeScript declarations |

The track card shows metadata by default. Pass a URL for a recording you can use as `src` to show native audio controls. The card has no sample audio, autoplay, tracking, or remote assets. A product with shared playback should pass its own action and omit `src`.

## Maintain the library

Use Node 22.14+ or 24. Run `npm run check` to regenerate the catalog and run the Node tests. The catalog and Node tests need no install. The separate React homepage builds with `npm ci --prefix site` and `npm run build:site`. See [Contributing](CONTRIBUTING.md) for the browser suite, integration checks and component workflow.

Read the [reference inventory](INVENTORY.md), [roadmap](ROADMAP.md) and [changelog](CHANGELOG.md). The library is distributed under the [MIT license](LICENSE). The Studio previews have separate terms. Retain [third-party notices](THIRD_PARTY.md) for the free Cue adaptations.
