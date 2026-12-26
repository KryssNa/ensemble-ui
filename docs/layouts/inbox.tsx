'use client'

import * as React from 'react'
import { Button, EmptyState, Theme } from 'ensemble-ui/react'
import 'ensemble-ui/style.css'

const conversations = [
  {
    name: 'Mira Shah', company: 'Fieldwork', time: '10:42', unread: false,
    subject: 'Print proofs for the spring issue',
    history: [
      'Could you send the updated cover before the printer opens tomorrow? We’re holding a spot for the foil test.',
      'The new cover is in the proof folder. I moved the title up a little to clear the fold.',
    ],
    body: 'The title looks great. Can you also add the inside spread with the full bleed? I’d like to check how the photo crosses the spine.',
  },
  {
    name: 'Leo Ortiz', company: 'West Pier', time: '10:18', unread: true,
    subject: 'Window lettering',
    body: 'The installer measured the glass this morning. We have 92 cm above the handle. Will the two-line version fit?',
  },
  {
    name: 'Pema Rai', company: 'Kite Press', time: '09:51', unread: true,
    subject: 'Second print run',
    body: 'We sold the last copy at the fair. Could you price another 200 copies on the same paper?',
  },
  {
    name: 'Tom Bell', company: 'Eastbank', time: '09:06', unread: false,
    subject: 'Studio visit on Friday',
    body: 'I can be there at eleven with the samples. Is the courtyard entrance still open?',
  },
  {
    name: 'Ari Cole', company: 'Arc Hall', time: 'Mon', unread: true,
    subject: 'Exhibition credits',
    body: 'Please add Noor to the photography credits on the wall label. The rest of the text is approved.',
  },
  {
    name: 'Sana Ali', company: 'Mono Works', time: 'Sun', unread: false,
    subject: 'Packaging samples',
    body: 'The uncoated stock won the vote. Can we keep the ink a shade darker on the next batch?',
  },
  {
    name: 'Kai Liu', company: 'Circa', time: 'Fri', unread: false,
    subject: 'Final proofs',
    body: 'Our copies arrived this afternoon. Thanks for catching the date on the last page.',
    archived: true,
  },
].map((item, id) => ({ ...item, id, archived: Boolean(item.archived), history: item.history ?? [], draft: '', replies: [] as string[] }))

type Thread = typeof conversations[number]
type Folder = 'All' | 'Unread' | 'Archived'

function Avatar({ name }: { name: string }) {
  return <span className="ens-mail-avatar" aria-hidden="true">{name.split(' ').map(word => word[0]).join('')}</span>
}

export default function Inbox({ theme }: { theme?: 'dark' | 'light' }) {
  const [threads, setThreads] = React.useState(conversations)
  const [folder, setFolder] = React.useState<Folder>('All')
  const [selected, select] = React.useState<number | null>(0)
  const [open, setOpen] = React.useState(false)
  const list = React.useRef<HTMLHeadingElement>(null)
  const heading = React.useRef<HTMLHeadingElement>(null)
  const messages = React.useRef<HTMLDivElement>(null)
  const composer = React.useRef<HTMLTextAreaElement>(null)
  const unread = threads.filter(item => item.unread && !item.archived).length
  const visible = threads.filter(item => folder === 'Archived' ? item.archived :
    !item.archived && (folder === 'All' || item.unread))
  const current = threads.find(item => item.id === selected)

  function update(id: number, patch: Partial<Thread>) {
    setThreads(items => items.map(item => item.id === id ? { ...item, ...patch } : item))
  }

  function back() {
    setOpen(false)
    if (folder === 'Unread') select(null)
    requestAnimationFrame(() => list.current?.focus())
  }

  React.useEffect(() => {
    const pane = messages.current
    if (pane) pane.scrollTop = pane.scrollHeight
  }, [selected, current?.replies.length])

  return <Theme theme={theme} className="ens-inbox">
    <style dangerouslySetInnerHTML={{ __html: css }} />
    <div className="ens-mail-grid" data-golden="narrow" data-open={open}>
      <section aria-label="Conversations">
        <header>
          <h2 ref={list} tabIndex={-1}>Inbox <span>{unread} unread</span></h2>
          <div className="ens-mail-filters">
            {(['All', 'Unread', 'Archived'] as const).map(value =>
              <Button key={value} kind="quiet" aria-pressed={folder === value}
                onClick={() => {
                  if (folder === value) return
                  setFolder(value)
                  select(null)
                  setOpen(false)
                }}>{value}</Button>)}
          </div>
        </header>
        <div className="ens-mail-list">
          {visible.map(item => <Button key={item.id} kind="quiet" className="ens-mail-preview"
            aria-current={selected === item.id} onClick={() => {
              select(item.id)
              setOpen(true)
              update(item.id, { unread: false })
              requestAnimationFrame(() => heading.current?.focus())
            }}>
            <Avatar name={item.name} />
            <span className="ens-mail-summary">
              <span><strong>{item.name}</strong>{item.unread && <i role="img" aria-label="Unread" />}
                <span>{item.replies.length ? 'Now' : item.time}</span></span>
              <b>{item.subject}</b>
              <span>{item.replies.length ? 'You · ' + item.replies[item.replies.length - 1] : item.body}</span>
            </span>
          </Button>)}
          {!visible.length && <EmptyState title={folder === 'Unread' ? 'No unread messages' : 'No conversations here'} />}
        </div>
      </section>
      <article>
        {current ? <>
          <header>
            <div className="ens-row">
              <Button className="ens-mail-back" kind="quiet" onClick={back}>← Back</Button>
              <Button kind="secondary" onClick={() => {
                update(current.id, { archived: !current.archived })
                select(null)
                back()
              }}>{current.archived ? 'Restore' : 'Archive'}</Button>
            </div>
            <h2 tabIndex={-1} ref={heading}>{current.subject}</h2>
            <span className="ens-muted">{current.name} · {current.company}</span>
          </header>
          <div className="ens-mail-messages" ref={messages} role="log" aria-label="Messages" tabIndex={0}>
            {[...(current.history ?? []), current.body, ...current.replies].map((text, index) => {
              const original = current.history?.length || 0
              const mine = index > original || (index < original && index % 2 === 1)
              return <div className="ens-mail-message" key={index}>
                <Avatar name={mine ? 'You' : current.name} />
                <div>
                  <strong>{mine ? 'You' : current.name}</strong>{' '}
                  <span className="ens-muted">{index < original ? 'Earlier' : index === original ? current.time : 'Now'}</span>
                  <p>{text}</p>
                </div>
              </div>
            })}
          </div>
          <form onSubmit={event => {
            event.preventDefault()
            const text = current.draft.trim()
            if (!text) return
            update(current.id, { replies: [...current.replies, text], draft: '' })
            composer.current?.focus()
          }}>
            <textarea className="ens-field" ref={composer} aria-label="Reply" rows={2}
              placeholder={'Reply to ' + current.name.split(' ')[0] + '…'} value={current.draft}
              onChange={event => update(current.id, { draft: event.target.value })} />
            <div className="ens-row">
              <span className="ens-muted">Local replies only</span>
              <Button type="submit" disabled={!current.draft.trim()}>Reply</Button>
            </div>
          </form>
        </> : <EmptyState title="Select a conversation" />}
      </article>
    </div>
  </Theme>
}

// Static CSS only. React 18 escapes selectors in style text during server rendering.
const css = `
.ens-inbox { background:var(--ens-bg); overflow-wrap:anywhere; container-type:inline-size }
.ens-inbox .ens-mail-grid { display:grid; grid-template-columns:minmax(290px,1fr) minmax(0,var(--ens-golden-track,1.618034fr)); height:max(560px,100dvh) }
.ens-inbox :is(section,article) { display:flex; flex-direction:column; min-width:0; min-height:0 }
.ens-inbox section { background:var(--ens-surface); border-right:var(--ens-stroke) solid var(--ens-line) }
.ens-inbox header { padding:var(--ens-pad); border-bottom:var(--ens-stroke) solid var(--ens-line) }
.ens-inbox h2 { font-size:var(--ens-heading); line-height:1.25; margin:0 }
.ens-inbox h2 span { margin-left:var(--ens-gap); font-size:var(--ens-small); font-weight:500; color:var(--ens-ok) }
.ens-inbox .ens-mail-filters { display:flex; margin-top:var(--ens-gap); gap:var(--ens-tight) }
.ens-inbox .ens-mail-filters button { flex:1; padding-inline:var(--ens-tight); min-height:var(--ens-hit) }
.ens-inbox .ens-mail-filters button[aria-pressed=true] { background:var(--ens-raised); box-shadow:var(--ens-inset) }
.ens-inbox :is(.ens-mail-list,.ens-mail-messages) { overflow:auto; flex:1 }
.ens-inbox .ens-btn.ens-mail-preview { width:100%; text-align:left; justify-content:start; padding:var(--ens-pad);
  border-radius:0; border-bottom:var(--ens-stroke) solid var(--ens-line); align-items:start }
.ens-inbox .ens-mail-preview:focus-visible { outline-offset:calc(-1 * var(--ens-ring)) }
.ens-inbox .ens-mail-preview[aria-current=true] { background:color-mix(in srgb,var(--ens-ok) 9%,transparent); box-shadow:inset var(--ens-ring) 0 var(--ens-ok) }
.ens-inbox .ens-mail-avatar { display:grid; place-items:center; flex:none; border-radius:var(--ens-round);
  width:var(--ens-section); height:var(--ens-section); font-weight:600; font-size:var(--ens-small);
  background:color-mix(in srgb,var(--ens-ok) 15%,var(--ens-panel)); color:var(--ens-ok) }
.ens-inbox :is(.ens-mail-preview,.ens-mail-message):nth-child(even) .ens-mail-avatar { background:var(--ens-raised); color:var(--ens-fg); box-shadow:var(--ens-inset) }
.ens-inbox .ens-mail-summary { min-width:0; flex:1; display:grid; grid-template-columns:minmax(0,1fr); gap:var(--ens-tight) }
.ens-inbox .ens-mail-summary > :is(b,span) { white-space:nowrap; overflow:hidden; text-overflow:ellipsis; color:var(--ens-muted); font-weight:400 }
.ens-inbox .ens-mail-summary > b { font-weight:500; color:var(--ens-fg) }
.ens-inbox .ens-mail-summary > span:first-child { display:flex; align-items:center; gap:var(--ens-gap) }
.ens-inbox .ens-mail-summary strong { color:var(--ens-fg); font-size:var(--ens-font-size); margin-right:auto; overflow:hidden; text-overflow:ellipsis }
.ens-inbox .ens-mail-summary i { border-radius:var(--ens-round); width:var(--ens-gap); height:var(--ens-gap); background:var(--ens-ok) }
.ens-inbox article header .ens-row { float:right; margin-left:var(--ens-gap) }
.ens-inbox .ens-btn.ens-mail-back { display:none }
.ens-inbox .ens-mail-messages { padding:0 var(--ens-pad) }
.ens-inbox .ens-mail-message { display:flex; gap:var(--ens-gap); padding:var(--ens-pad) 0; border-bottom:var(--ens-stroke) solid var(--ens-line) }
.ens-inbox .ens-mail-message:last-child { border-bottom:0 }
.ens-inbox p { margin:var(--ens-tight) 0 0; max-width:var(--ens-reading); white-space:pre-wrap }
.ens-inbox form { margin:var(--ens-pad); padding:var(--ens-gap); background:var(--ens-panel); border-radius:var(--ens-card); box-shadow:var(--ens-inset) }
.ens-inbox form textarea { resize:none; background:transparent; border:none }
.ens-inbox form .ens-row { justify-content:space-between; padding-left:var(--ens-gap) }
@container (max-width:760px) {
  .ens-inbox .ens-mail-grid { grid-template-columns:minmax(0,1fr) }
  .ens-inbox .ens-mail-grid[data-open=false] article,.ens-inbox .ens-mail-grid[data-open=true] section { display:none }
  .ens-inbox .ens-btn.ens-mail-back { display:inline-flex; padding-inline:var(--ens-gap) }
  .ens-inbox article header .ens-row { float:none; justify-content:space-between; margin:0 0 var(--ens-gap) }
}
@media (prefers-reduced-motion:no-preference) {
  .ens-inbox .ens-btn.ens-mail-preview:not(:disabled):active { transform:scale(.98) }
}
`
