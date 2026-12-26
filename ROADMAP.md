# Ensemble UI roadmap

Version 0.2.0 ships the first four controls. All 75 examples are available as [optional patterns](https://kryssna.github.io/ensemble-ui/patterns.html). Forms and navigation are next for the shared library. Row numbers refer to the [Cue inventory](INVENTORY.md#examples).

## Phase 1 · Overlays and feedback · Released in 0.2.0

Try [the live catalog](https://kryssna.github.io/ensemble-ui/catalog.html#Popover). The dropdown example changes the sort order label. A host application supplies its own menu actions.

| Build in order | First use | Acceptance check |
| --- | --- | --- |
| Popovers | Anchor a nonmodal panel to a button. Share positioning with menus and hints. | Open near each viewport edge, scroll and resize. Keep the panel visible. Escape returns focus to the trigger. Clicking another control dismisses the panel without stealing focus. |
| Dropdowns | Use the popover for account actions, then context menus (22, 23, 25). Keep native select for simple form choices. | Open by keyboard, use arrows and type to find an item. Verify disabled actions cannot run and Escape closes only the current menu. |
| Tooltips | Describe an icon button on focus or hover. Give the button its own accessible name. | Escape dismisses the hint. Moving onto it keeps it visible. Touch users can complete the task without the hint. |
| Toasts | Queue short confirmations using Notice. Keep errors requiring action inline. | Announce each event once without moving focus. Pause dismissal on hover or focus. Keep actions available until dismissed. |

## Priority 2 · Forms and navigation

| Build in order | First use | Acceptance check |
| --- | --- | --- |
| Forms | Extend Field with descriptions, text areas, grouped choices and a rating example (38–40). | Submit invalid values, follow the error summary to the first field and retry. Keep entered values and prevent duplicate submissions. |
| Navigation | Combine route links, breadcrumbs and section links in a responsive example (24, 26). Keep Tabs for local panels. | Check deep links, browser Back and a collapsed menu. Mark the current destination and preserve focus when the layout changes. |
| Command palettes | Combine Dialog, a search field and a keyboard result list (41). Let the host supply commands and shortcuts. | Test arrows, Enter, Escape, empty results and slow searches. Stale results cannot replace a newer query. |
| Data tables | Start with a semantic table for sortable tasks (53). Add selection and pagination as separate options. | Announce sort direction, preserve selection by row ID and keep headers associated with cells at narrow widths. Test loading, empty and retry states. |

## Priority 3 · Specialized interactions

| Build in order | First use | Acceptance check |
| --- | --- | --- |
| Date pickers | Use a native date field first. Add a calendar popover when range selection is needed (36, 37). | Check month boundaries, leap days, localized week starts, disabled dates and keyboard movement. A date stays on the selected day across time zones. |
| Onboarding flows | Publish a recipe with forms, Progress and an optional preview (42, 65). Keep saving and invitations in the app. | Go back, edit and resume without losing answers. Focus the new step heading. Recover from failed submission without repeating a completed invitation. |
| Media controls | Keep TrackCard’s native audio. Add play, seek, mute and caption controls for a host video player (33, 34, 74). | Start idle. Follow actual playback events and handle denied playback, buffering and source changes. Verify keyboard seeking and native fallback. |

Keep the lightbox and image comparison slider (45, 46) on the backlog until a gallery needs them. Reuse Dialog for the viewer and a native range input for comparison.

## Before release

Follow the [design standard](DESIGN.md). Provide matching HTML and React examples, typed props and interaction tests. Check both themes, keyboard and touch input, forced colors, reduced motion, narrow screens and 200% zoom. Document what the consuming app must supply and verify the example in that app.
