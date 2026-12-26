// Props and keyboard guidance live next to their working examples.
export const api = {
  Popover: [
    'trigger: ReactNode · children · disabled = false',
    'Use a nonmodal panel for nearby settings. Escape returns focus. Clicking elsewhere dismisses it without stealing focus. Use data-ens="dismiss" on a button inside the panel.',
  ],
  Dropdown: [
    'label: string · items: { value, label, disabled? }[] · onSelect(value) · disabled = false',
    'Use string labels and unique string values. Arrows, Home, End and typing move focus. Enter or Space selects. HTML emits ens:select with detail.value. For a named form field use a native select.',
  ],
  Tooltip: [
    'label: string · tip: string · children · pressed?: boolean · onClick? · disabled = false',
    'Name the icon independently of the hint. Hover or focus reveals the text and Escape hides it. Keep actions on the button so touch users can use it directly.',
  ],
  Toast: [
    'trigger: ReactNode · message: string · tone = info | good | bad · duration = 5000 ms · action?: string · onAction?()',
    'Use short nonblocking confirmations. Actions persist until activation or dismissal. HTML emits ens:action from the trigger. Hover and focus pause the timer. Use Notice for errors requiring recovery.',
  ],

  Button: [
    'kind = primary | secondary | danger | quiet · busy = false · native button props',
    'Use one primary action. The default type is button. Set type="submit" for forms. Busy disables activation. Keep the action label visible.',
  ],
  CopyButton: [
    'text: string · label = Copy · disabled = false · onError(text)',
    'The clipboard must confirm a write. Keep the source selectable and offer a manual path on failure. Repeated presses during a write are ignored.',
  ],
  LikeButton: [
    'pressed: boolean · onChange(next) · label = Like · disabled = false',
    'Keep the accessible label stable. The pressed state announces the change. Use Space or Enter and restore the old value if saving fails.',
  ],
  UndoRow: [
    'children · removeLabel = Remove · undoLabel = Undo · onChange(removed)',
    'Removal moves focus to Undo and makes the row inert. Undo returns focus to Remove. The host owns persistence.',
  ],
  Field: [
    'label: ReactNode · error?: string · id?: string · native input props',
    'Use for a single text-like input. Provide a visible label. Error text joins any existing description. Use disabled or readOnly as appropriate.',
  ],
  Switch: [
    'label: ReactNode · checked: boolean · onChange(next) · disabled = false · name?: string',
    'Use Space to change one independent setting. A named switch participates in form submission. Keep label text visible in both states.',
  ],
  Tabs: [
    'label: string · items: { id, label, content, disabled? }[] · initial = 0',
    'Use unique string IDs. Selection follows the item across reordering. Left, Right, Home and End skip disabled tabs. Tab moves into the panel. Use links for routes.',
  ],
  FAQ: [
    'items: { id, question, answer }[]',
    'Use a unique string ID per item. Enter and Space toggle each question independently. Up, Down, Home and End move focus. Put links inside answers.',
  ],
  Dialog: [
    'trigger: ReactNode · title: ReactNode · children · closeLabel = Close',
    'Supply trigger text or an icon with a name. A native modal contains focus. Escape or Close returns to the opener. Keep the title specific.',
  ],
  EmptyState: [
    'title: ReactNode · children? · action?: ReactNode',
    'Describe why the collection is empty. Offer one useful action when possible. Use a separate error message if loading failed.',
  ],
  Notice: [
    'tone = info | good | bad · children',
    'A bad notice is an alert. Other notices use polite status announcements. Explain recovery and preserve input.',
  ],
  Status: [
    'tone = info | good | bad · children',
    'Use short descriptive text. A status is announced politely and stays understandable without color.',
  ],
  Progress: [
    'label: string · value?: number · max = 100',
    'Omit value for unknown progress. Finite values are bounded by zero and the positive maximum. Provide an accessible name and a visible summary.',
  ],
  Skeleton: [
    'label = Loading · height = 50 (px) or a CSS length',
    'Match the final content height. Replace the busy region when the data arrives. The placeholder stays still in both motion settings.',
  ],
  TrackCard: [
    'title: string · artist: string · src?: string · action?: ReactNode',
    'Use a recording you can share. Supplying src adds native controls with no autoplay. Omit it if another player owns playback. Label the separate action.',
  ],
}
