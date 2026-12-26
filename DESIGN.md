# Ensemble UI design standard

Version 0.2.0 · A personal convention for compact, accessible web interfaces.

## How to choose

1. Search the [catalog](https://kryssna.github.io/ensemble-ui/catalog) for the user action. Look for a control that already handles its interaction and focus behavior.
2. Compose existing controls first. An empty library needs an EmptyState and possibly a Button. A track with an action needs TrackCard and LikeButton.
3. Add a shared component when the interaction can be specified independently of one project’s API. Keep persistence, payment, permissions and navigation decisions in that project.
4. When drawing from an external example, read its license, retain credit, replace demonstration assets and remove simulated activity.

## Appearance

The variables in [style.css](src/style.css) define the theme. Set `data-theme="light"` on the outer `.ens` or use the default dark mode. Make a project-specific variant by overriding variables on a wrapper with greater specificity, for example `.ens.portfolio`. Set the canvas in the host layout using `background: var(--ens-bg)`. A wrapper can remain transparent when the host already supplies that surface.

| Intent | Convention |
| --- | --- |
| Color | Use canvas, surface, panel, raised, foreground and muted roles. Keep success green and error red legible with supporting text. Keep artwork out of text backgrounds. |
| Type | The documentation embeds Inter. The library uses Inter when available with a system fallback. Use 16 px body, 14 px labels, 24 px group headings. Allow wrapping and 200% zoom. |
| Space | Start at 5 px. Use 10 px between related controls, 20 px inside cards and 40 px between sections. |
| Targets | Keep interactive hit areas at least 44 × 44 px. Primary actions start at 50 px high. Use a visible outline for keyboard focus. |
| Shape | Use 10 px for fields, 20 px for surfaces, 32 px for dialogs and full rounding for isolated actions. |
| Motion | Use the control curve for local interactions and the surface curve for large transitions. Press takes 100 ms, a state change 200 ms and a modal or row change 300 ms. Reserve 500 ms for a whole surface. Name transition properties and avoid overshoot, staged delays and decorative loops. |
| Reduced motion | Change position immediately. If feedback needs animation, fade opacity over the original duration. |
| Copy | Put a brief green check and Copied on the invoked control after confirmed success. Keep its width fixed across states. Offer a manual path on failure. |

## Proportion

Use the [golden ratio as a composition guide](https://www.nngroup.com/articles/golden-ratio-ui-design/) when the two columns have different jobs. Edition pairs a large product image with purchase options. Journal reverses the order for a story and illustration. Analytics gives the chart more room than the ranking. Inbox reserves most of the width for reading. Equal columns give each Projects stage the same weight. Customer data needs columns sized to the fields.

Pair `minmax(0,var(--ens-golden-track))` with `minmax(0,1fr)` to split the available width after gaps into 61.8% and 38.2%. Respect minimum readable widths. Stack the content or switch to a single pane when it no longer fits. Compare both arrangements in [Layouts](https://kryssna.github.io/ensemble-ui/layouts?guides=1#edition).

## Token map

Native scrollbars use a transparent track and a 6 px rounded thumb. The thumb uses the theme edge color and gains contrast on hover. Firefox uses its thin scrollbar setting. Forced colors keep the browser defaults. The document scrollbar opts in when the body has the `.ens` class.

The catalog reads these values from the stylesheet. Keep role names stable and override values on the smallest relevant theme wrapper. Use the same names in both modes.

| Purpose | Variables |
| --- | --- |
| Proportion | `--ens-phi` (1.618034), `--ens-golden-track` (1.618034fr) |
| Surfaces and content | `--ens-bg`, `--ens-panel`, `--ens-raised`, `--ens-fg`, `--ens-muted` |
| Feedback and focus | `--ens-ok`, `--ens-bad`, `--ens-focus`, `--ens-ring` |
| Dividers, input edges and elevation | `--ens-line`, `--ens-edge`, `--ens-stroke`, `--ens-shadow`, `--ens-scrim` |
| Type | `--ens-font`, `--ens-small`, `--ens-font-size`, `--ens-heading`, `--ens-title`, `--ens-display` |
| Space and shape | `--ens-tight`, `--ens-gap`, `--ens-pad`, `--ens-section`, `--ens-radius`, `--ens-card`, `--ens-modal`, `--ens-round` |
| Control sizes | `--ens-hit`, `--ens-height`, `--ens-icon`, `--ens-switch`, `--ens-thumb`, `--ens-disc` |
| Interaction opacity | `--ens-hover`, `--ens-active`, `--ens-disabled` |
| Layout limits | `--ens-reading`, `--ens-work`, `--ens-page`, `--ens-dialog` |
| Timing and curves | `--ens-press`, `--ens-quick`, `--ens-move`, `--ens-stage`, `--ens-ease`, `--ens-glide` |

Use flexible widths, wrap long names and keep each label with its control. Let cards reflow before reducing the touch area. Use a solid surface for normal cards and reserve the shadow and scrim for a modal. Use the edge token for input boundaries and the quieter line token for dividers.

To extend the system, add the new variable inside `.ens` in [the stylesheet](src/style.css). Choose a role such as a warning color, define its light override and check contrast against every surface where it appears. Apply it through scoped classes and pair it with text or an icon. Verify the generated reference in Tokens. A single app can instead set the variable through Theme’s typed `style` prop.

## Discovery and overlays

Use the same rail and theme preference across the homepage and catalog. The mark, active navigation and release highlights use the mint accent. Reserve display type for the homepage. Keep every result reachable by keyboard and use a direct link for each component.

Keep overlays anchored as the page scrolls and the viewport changes. Limit them to the available space. Use a popover for nearby settings, a dropdown for actions and a native select for form values. A tooltip supplements an accessible button label. A toast announces one event without taking focus. Keep actions available until dismissed. Put actionable failures inline.

The site shares one header, theme preference and search shortcut. At narrow widths, its three destinations move to a bottom bar. The catalog changes layout without remounting the controls. Glass surfaces use the same inset edge and blur. Browsers without backdrop filters retain opaque panels.

## Interaction contracts

- **Tab or switch** — Tabs reveal related panels. A switch changes one independent binary setting. The tab order should include one selected tab per group. Home, End and horizontal arrows move selection.
- **Feedback** — Show measured progress or an indeterminate state. Give errors a recovery path. Reserve the final size of content while loading. A color change always has a textual or semantic equivalent.
- **Dialogs and removal** — Keep Escape, focus containment and return focus. Move focus out of a removed row before making it inert. The example undo row changes local visibility only. Implement persistence and rollback at the feature boundary.
- **Media** — Use artwork and media you own or have permission to use. Respect the app’s playback owner. Leave playback idle until the user acts.
- **Copy and reuse** — Import the component from one pinned package version. Copy only the example markup or composition when possible. Keep source notices if vendoring code.

## Add a component

Update the React export and declaration together. Include one complete React example and equivalent HTML in the catalog data. Put new visual decisions behind a scoped token. Avoid global listeners during import, service calls inside primitives and hard-coded demo data in the runtime.

Before release, run the checks, open the catalog on a narrow phone and a desktop, and try both themes, keyboard-only input, denied clipboard access, long labels, forced colors and reduced motion. Verify the component inside a real consuming app. Record limitations and breaking changes in the release notes.
