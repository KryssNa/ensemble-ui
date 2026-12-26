const icon =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21 3.8 13C-2 7 6 0 12 6c6-6 14 1 8.2 7Z"/></svg>'
const like =
  '<button type="button" class="ens-like" data-ens="like" aria-pressed="false" aria-label="Like">' +
  icon +
  '</button>'
export const copy = (label, source) =>
  '<button type="button" class="ens-btn ens-copy" data-ens="copy" data-source="' +
  source +
  '" aria-live="polite"><span>' +
  label +
  '</span><span>Copied</span><span>Copy failed</span></button>'
const demo = (name, group, note, markup, jsx, extras = [], setup = '') => ({
  name,
  group,
  note,
  markup,
  jsx,
  extras,
  setup,
})

export const examples = [
  demo(
    'Popover',
    'Overlays',
    'Keep view settings beside the button that opens them. Changes stay in this preview.',
    `<span class="ens-anchor">
  <button type="button" class="ens-btn" data-ens="popover" aria-expanded="false" aria-controls="display-options">
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round">
      <path d="M3 7h4m6 0h8M3 17h8m6 0h4"/><circle cx="10" cy="7" r="3"/><circle cx="14" cy="17" r="3"/>
    </svg>
    View options
  </button>
  <div class="ens-popover" id="display-options" popover="manual" role="group" aria-label="View options">
    <div class="ens-stack">
      <strong>Library view</strong>
      <label class="ens-toggle"><input type="checkbox" role="switch" checked>Show artwork</label>
      <label class="ens-toggle"><input type="checkbox" role="switch">Compact rows</label>
      <button type="button" class="ens-btn" data-ens="dismiss">Done</button>
    </div>
  </div>
</span>`,
    `<Popover trigger={<>
  <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
    <path d="M3 7h4m6 0h8M3 17h8m6 0h4"/><circle cx="10" cy="7" r="3"/><circle cx="14" cy="17" r="3"/>
  </svg>
  View options
</>}>
  <div className="ens-stack">
    <strong>Library view</strong>
    <Switch label="Show artwork" checked={artwork} onChange={setArtwork} />
    <Switch label="Compact rows" checked={compact} onChange={setCompact} />
    <Button kind="secondary" data-ens="dismiss">Done</Button>
  </div>
</Popover>`,
    ['Button', 'Switch'],
    'const [artwork, setArtwork] = useState(true)\n  const [compact, setCompact] = useState(false)',
  ),
  demo(
    'Dropdown',
    'Overlays',
    'Choose a sort order. Try the arrow keys or type the first letters of a menu item.',
    `<span class="ens-anchor">
  <button type="button" class="ens-btn" data-ens="dropdown" aria-haspopup="menu" aria-expanded="false" aria-controls="sort-menu">
    <span data-ens-label>Newest first</span>
  </button>
  <div class="ens-popover ens-dropdown" popover="manual" id="sort-menu" role="menu" aria-label="Sort by">
    <button type="button" class="ens-menuitem" role="menuitem" tabindex="-1" data-value="new">Newest first</button>
    <button type="button" class="ens-menuitem" role="menuitem" tabindex="-1" data-value="old">Oldest first</button>
    <button type="button" class="ens-menuitem" role="menuitem" tabindex="-1" data-value="popular" disabled>Most played</button>
    <button type="button" class="ens-menuitem" role="menuitem" tabindex="-1" data-value="title">Title</button>
  </div>
</span>`,
    `<Dropdown label={sort} items={[
  { value: 'Newest first', label: 'Newest first' },
  { value: 'Oldest first', label: 'Oldest first' },
  { value: 'Most played', label: 'Most played', disabled: true },
  { value: 'Title', label: 'Title' },
]} onSelect={setSort} />`,
    [],
    "const [sort, setSort] = useState('Newest first')",
  ),
  demo(
    'Tooltip',
    'Overlays',
    'Hover or focus the bookmark for a hint. Press the button to change its state.',
    `<span class="ens-anchor">
  <button type="button" class="ens-btn" aria-label="Bookmark" aria-pressed="false" aria-describedby="bookmark-hint" data-ens="tooltip" data-kind="quiet"
    onclick="this.setAttribute('aria-pressed', String(this.getAttribute('aria-pressed') !== 'true'))">
    <svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M6 3h12v18l-6-4-6 4z"/></svg>
  </button>
  <span class="ens-tooltip" popover="manual" role="tooltip" id="bookmark-hint">Keep this track in your library</span>
</span>`,
    `<Tooltip label="Bookmark" tip="Keep this track in your library"
  pressed={saved} onClick={() => setSaved(!saved)}>
  <svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
    <path d="M6 3h12v18l-6-4-6 4z"/>
  </svg>
</Tooltip>`,
    [],
    'const [saved, setSaved] = useState(false)',
  ),
  demo(
    'Toast',
    'Overlays',
    'Show a short confirmation. Trigger several, then hover or focus one to pause its timer.',
    `<div class="ens-toaster">
  <button type="button" class="ens-btn" data-ens="toast" data-message="Added to queue" data-tone="good" data-duration="5000">Show toast</button>
  <div class="ens-queue"></div>
</div>`,
    `<Toast trigger="Show toast" message="Added to queue" tone="good" duration={5000} />`,
  ),

  demo(
    'TrackCard',
    'Media',
    'A disc, title and artist. Supply your own audio URL to reveal native controls. The heart is independent of playback.',
    `<article class="ens-track">
  <div class="ens-disc" aria-hidden="true"></div>
  <div><strong>North window</strong><div class="ens-muted">Field recordings</div></div>
  ${like}
</article>`,
    `<TrackCard title="North window" artist="Field recordings"
  action={<LikeButton pressed={liked} onChange={setLiked} />} />`,
    ['LikeButton'],
    'const [liked, setLiked] = useState(false)',
  ),
  demo(
    'CopyButton',
    'Actions',
    'Copy the title. Success and failure appear on the pressed button. On a blocked write, select the visible text manually.',
    `<div class="ens-row">
  <span id="track-title">North window</span>
  ${copy('Copy title', 'track-title')}
</div>`,
    `<div className="ens-row">
  <span>North window</span>
  <CopyButton text="North window" label="Copy title" />
</div>`,
  ),
  demo(
    'Tabs',
    'Navigation',
    'Use Left, Right, Home or End. Each tab controls one panel. Give every group its own IDs in HTML.',
    `<div role="tablist" class="ens-tabs" aria-label="Library">
  <button type="button" role="tab" class="ens-tab" data-ens="tab" id="track-tab" aria-selected="true" aria-controls="track-list">Tracks</button>
  <button type="button" role="tab" class="ens-tab" data-ens="tab" id="album-tab" aria-selected="false" aria-controls="album-list" tabindex="-1">Albums</button>
</div>
<div id="track-list" class="ens-panel" role="tabpanel" aria-labelledby="track-tab" tabindex="0">North window · 3:12</div>
<div id="album-list" class="ens-panel" role="tabpanel" aria-labelledby="album-tab" tabindex="0" hidden>Field recordings · 8 tracks</div>`,
    `<Tabs label="Library" items={[
  { id: 'tracks', label: 'Tracks', content: 'North window · 3:12' },
  { id: 'albums', label: 'Albums', content: 'Field recordings · 8 tracks' }
]} />`,
  ),
  demo(
    'Switch',
    'Inputs',
    'Change one setting with a click or Space. The input remains a form control.',
    `<label class="ens-toggle"><input type="checkbox" role="switch" checked>Show artwork</label>`,
    `<Switch label="Show artwork" checked={enabled} onChange={setEnabled} />`,
    [],
    'const [enabled, setEnabled] = useState(true)',
  ),
  demo(
    'LikeButton',
    'Actions',
    'Toggle a local preference. Bind the React version to saved state and restore it if the request fails.',
    like,
    `<LikeButton pressed={liked} onChange={setLiked} />`,
    [],
    'const [liked, setLiked] = useState(false)',
  ),
  demo(
    'Button',
    'Actions',
    'This example changes local state only. Connect your own save handler before using it in a project.',
    `<div class="ens-row">
  <button type="button" class="ens-btn" data-kind="primary" onclick="this.textContent='Saved'; this.disabled=true">Save draft</button>
  <button type="button" class="ens-btn" disabled>Publish</button>
</div>`,
    `<div className="ens-row">
  <Button disabled={saved} onClick={() => setSaved(true)}>{saved ? 'Saved' : 'Save draft'}</Button>
  <Button disabled kind="secondary">Publish</Button>
</div>`,
    [],
    'const [saved, setSaved] = useState(false)',
  ),
  demo(
    'Field',
    'Inputs',
    'A persistent label and a native text input. Use the error prop to connect invalid input to a reason.',
    `<label class="ens-stack">Collection name
  <input class="ens-field" name="collection" placeholder="Field recordings">
</label>`,
    `<Field label="Collection name" name="collection" placeholder="Field recordings" />`,
  ),
  demo(
    'FAQ',
    'Navigation',
    'Expand individual answers. Up and Down move between questions. Keep support links in the answer when useful.',
    `<div data-faq>
  <details class="ens-faq"><summary>Can I change the theme?</summary><p>Set data-theme on the wrapper.</p></details>
  <details class="ens-faq"><summary>Does it work offline?</summary><p>Yes. Save this catalog as one HTML file.</p></details>
</div>`,
    `<FAQ items={[
  { id: 'theme', question: 'Can I change the theme?', answer: 'Use the Theme wrapper.' },
  { id: 'offline', question: 'Does it work offline?', answer: 'The catalog is self-contained.' }
]} />`,
  ),
  demo(
    'Dialog',
    'Navigation',
    'Open a native modal. Escape closes it and the browser returns focus to the trigger.',
    `<button type="button" class="ens-btn" data-ens="open" aria-haspopup="dialog" aria-controls="details-demo">View details</button>
<dialog class="ens-dialog" id="details-demo" aria-labelledby="details-title">
  <div class="ens-stack">
    <strong id="details-title">Collection details</strong>
    <span>8 tracks · Private</span>
    <form method="dialog"><button class="ens-btn">Close</button></form>
  </div>
</dialog>`,
    `<Dialog trigger="View details" title="Collection details">
  <span>8 tracks · Private</span>
</Dialog>`,
  ),
  demo(
    'UndoRow',
    'Actions',
    'Remove and restore a local row. Focus follows the remaining action. Attach real persistence in the host app.',
    `<div class="ens-undo">
<div class="ens-fold" id="take-row"><div>
  <div class="ens-row">Alternate take
    <button type="button" class="ens-btn" data-ens="remove" aria-controls="take-row" data-undo="restore-take">Remove</button>
  </div>
</div></div>
<button type="button" class="ens-btn" id="restore-take" data-ens="undo" aria-controls="take-row" data-undo="restore-take" hidden>Undo</button>
</div>`,
    `<UndoRow>Alternate take</UndoRow>`,
  ),
  demo(
    'Notice',
    'Feedback',
    'Use an alert for a failed action. Keep the message safe to show and preserve the user’s input.',
    `<div class="ens-notice" data-tone="bad" role="alert">Couldn’t save. Your draft is still here.</div>`,
    `<Notice tone="bad">Couldn’t save. Your draft is still here.</Notice>`,
  ),
  demo(
    'EmptyState',
    'Feedback',
    'Explain why the list is empty and where the user can start.',
    `<div class="ens-empty ens-stack">
  <strong>No favorites yet</strong>
  <span class="ens-muted">Like a track to find it here.</span>
</div>`,
    `<EmptyState title="No favorites yet">Like a track to find it here.</EmptyState>`,
  ),
  demo(
    'Status',
    'Feedback',
    'Always pair color with a readable state. Report the real task state.',
    `<span class="ens-status" data-tone="good" role="status">Synced</span>`,
    `<Status tone="good">Synced</Status>`,
  ),
  demo(
    'Progress',
    'Feedback',
    'Use measured values for progress. Omit the value while the total is unknown.',
    `<label class="ens-stack">Upload · 64%
  <progress class="ens-progress" value="64" max="100"></progress>
</label>`,
    `<div className="ens-stack">
  <span>Upload · 64%</span>
  <Progress label="Upload" value={64} />
</div>`,
  ),
  demo(
    'Skeleton',
    'Feedback',
    'Reserve the height of the final content. Loading is announced without a looping animation.',
    `<div class="ens-skeleton" role="status" aria-busy="true" aria-label="Loading a track"></div>`,
    `<Skeleton label="Loading a track" height={50} />`,
  ),
]

export function reactExample(item) {
  const lines = [
    "'use client'",
    ...(item.setup ? ["import { useState } from 'react'"] : []),
    'import { Theme, ' + [item.name, ...item.extras].join(', ') + " } from 'ensemble-ui/react'",
    "import 'ensemble-ui/style.css'",
    '',
    'export default function ' + item.name + 'Example() {',
    ...(item.setup ? ['  ' + item.setup] : []),
    '  return (',
    '    <Theme theme="dark">',
    ...item.jsx.split('\n').map((s) => '      ' + s),
    '    </Theme>',
    '  )',
    '}',
  ]
  return lines.join('\n')
}
