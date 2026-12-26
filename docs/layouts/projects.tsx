'use client'

import * as React from 'react'
import { Button, Field, Progress, Theme } from 'ensemble-ui/react'
import 'ensemble-ui/style.css'

const columns = ['To do', 'In progress', 'Done']
const initial = [
  { id: 8, title: 'Choose a cover for the river story', owner: 'Anya', area: 'Design', stage: 0 },
  { id: 7, title: 'Write the Sunday newsletter', owner: 'Ravi', area: 'Editorial', stage: 0 },
  { id: 6, title: 'Check captions on mobile', owner: 'Mira', area: 'Video', stage: 0 },
  { id: 5, title: 'Cut the letterpress interview', owner: 'Mira', area: 'Video', stage: 1 },
  { id: 4, title: 'Review the photo essay', owner: 'Ravi', area: 'Editorial', stage: 1 },
  { id: 3, title: 'Record the station ambience', owner: 'Dev', area: 'Audio', stage: 2 },
  { id: 2, title: 'Confirm the print schedule', owner: 'Anya', area: 'Production', stage: 2 },
  { id: 1, title: 'Select the opening story', owner: 'Ravi', area: 'Editorial', stage: 2 },
]

export default function Projects({ theme = 'dark' }: { theme?: 'dark' | 'light' } = {}) {
  const [tasks, setTasks] = React.useState(initial)
  const [search, setSearch] = React.useState('')
  const [draft, setDraft] = React.useState<string | null>(null)
  const [status, setStatus] = React.useState('')
  const board = React.useRef<HTMLElement>(null)
  const focus = React.useRef<string | null>(null)
  const completed = tasks.filter(t => t.stage === 2).length
  const query = search.toLowerCase().trim()
  const matches = tasks.filter(t => [t.title, t.owner, t.area].some(s => s.toLowerCase().includes(query)))

  React.useEffect(() => {
    if (focus.current) board.current?.querySelector<HTMLElement>(focus.current)?.focus()
    focus.current = null
  }, [tasks, draft])

  function closeForm() {
    focus.current = '.ens-p-add'
    setDraft(null)
  }

  function create(e: React.FormEvent) {
    e.preventDefault()
    const title = draft?.trim()
    if (!title) return
    const task = { id: tasks.length + 1, title, owner: 'You', area: 'General', stage: 0 }
    focus.current = '[data-task="' + task.id + '"]'
    setSearch('')
    setTasks([task, ...tasks])
    setDraft(null)
    setStatus(title + ' added to To do.')
  }

  function move(task: typeof initial[number], stage: number) {
    focus.current = '[data-task="' + task.id + '"]'
    setTasks(tasks.map(t => t.id === task.id ? { ...t, stage } : t))
    setStatus(task.title + ' moved to ' + columns[stage] + '.')
  }

  return (
    <Theme theme={theme} className="ens-projects">
      <style dangerouslySetInnerHTML={{ __html: css }} />
      <main className="ens-p-main" ref={board}>
        <header>
          <div>
            <h1>September issue</h1>
            <div className="ens-row">
              <Progress label="Issue progress" max={tasks.length} value={completed} />
              <span>{completed} of {tasks.length} done</span>
            </div>
          </div>
          <div className="ens-p-actions">
            <input className="ens-field" type="search" placeholder="Search tasks" aria-label="Search tasks"
              value={search} onChange={e => setSearch(e.target.value)} />
            <Button className="ens-p-add" aria-expanded={draft !== null} onClick={() => {
              if (draft !== null) closeForm()
              else {
                focus.current = 'form input'
                setDraft('')
              }
            }}>
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path d="M9 2v14M2 9h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
              Add task
            </Button>
          </div>
        </header>
        {draft !== null && (
          <form onSubmit={create} onKeyDown={e => { if (e.key === 'Escape') closeForm() }}>
            <Field label="Task title" value={draft} maxLength={120} required
              onChange={e => setDraft(e.target.value)} />
            <div className="ens-row">
              <Button kind="quiet" onClick={closeForm}>Cancel</Button>
              <Button type="submit" disabled={!draft.trim()}>Create task</Button>
            </div>
          </form>
        )}
        <div role="status" className="ens-p-status">{status}</div>
        {!matches.length ? (
          <div className="ens-stack ens-p-empty">
            <h2>No matching tasks</h2>
            <Button kind="secondary" onClick={() => {
              setSearch('')
              board.current?.querySelector<HTMLInputElement>('input[type=search]')?.focus()
            }}>Clear search</Button>
          </div>
        ) : (
          <div className="ens-p-grid">
            {columns.map((column, stage) => {
              const count = matches.filter(task => task.stage === stage).length
              return (
                <section key={column} aria-label={column} data-stage={stage}>
                  <h2><i />{column}<span>{count}</span></h2>
                  {tasks.map(task => {
                    const visible = task.stage === stage && matches.includes(task)
                    return (
                      <div className="ens-p-slot" key={task.id} aria-hidden={!visible}
                        ref={node => { node?.toggleAttribute('inert', !visible) }}>
                        <div>
                          <article tabIndex={-1} data-task={visible ? task.id : undefined} aria-label={task.title}>
                            <div className="ens-p-meta"><span>{task.area}</span>#{String(task.id).padStart(2, '0')}</div>
                            <h3>{task.title}</h3>
                            <footer>
                              <span aria-hidden="true">{task.owner[0]}</span>{task.owner}
                              <div>
                                {[stage - 1, stage + 1].filter(n => columns[n]).map(n =>
                                  <Button key={n} kind="quiet" tabIndex={visible ? 0 : -1}
                                    aria-label={'Move ' + task.title + ' to ' + columns[n]}
                                    title={'Move to ' + columns[n]} onClick={() => move(task, n)}>
                                    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                                      <path d={n > stage ? 'M3 10h14m-6-6 6 6-6 6' : 'M17 10H3m6-6-6 6 6 6'}
                                        stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                                    </svg>
                                  </Button>
                                )}
                              </div>
                            </footer>
                          </article>
                        </div>
                      </div>
                    )
                  })}
                  {!count && <p>{query ? 'No matches' : 'No tasks'}</p>}
                </section>
              )
            })}
          </div>
        )}
      </main>
    </Theme>
  )
}

// Static CSS only. React 18 escapes selectors in style text during server rendering.
const css = `
.ens-projects { background:var(--ens-bg); min-height:100vh }
.ens-projects .ens-p-main { margin:auto; max-width:var(--ens-page); padding:var(--ens-section); color:var(--ens-muted); font-size:var(--ens-small) }
.ens-projects :is(h1,h2,h3) { margin:0; color:var(--ens-fg); font-size:var(--ens-font-size); font-weight:600; line-height:1.4; letter-spacing:-.015em; overflow-wrap:anywhere }
.ens-projects h1 { font-size:var(--ens-title); letter-spacing:-.035em; margin-bottom:var(--ens-tight) }
.ens-projects :is(header,form,.ens-p-actions,h2,.ens-p-meta,footer,footer>div) { display:flex; align-items:center; gap:var(--ens-gap) }
.ens-projects :is(header,form) { justify-content:space-between; gap:var(--ens-pad); flex-wrap:wrap; margin-bottom:var(--ens-section) }
.ens-projects .ens-progress { width:7em; height:var(--ens-tight) }
.ens-projects .ens-p-actions { flex-wrap:wrap; max-width:100%; flex:0 1 28em }
.ens-projects .ens-field { flex:1 1 9em; background:var(--ens-panel); font-size:var(--ens-font-size) }
.ens-projects form { background:var(--ens-surface); padding:var(--ens-pad); border-radius:var(--ens-card); align-items:flex-end; margin-bottom:var(--ens-pad) }
.ens-projects form .ens-stack { flex:1 1 20em }
.ens-projects .ens-p-status { position:absolute; clip-path:inset(50%); width:1px; height:1px; overflow:hidden }
.ens-projects .ens-p-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:var(--ens-pad) }
.ens-projects section { background:var(--ens-surface); padding:var(--ens-gap); border-radius:var(--ens-card); min-width:0 }
.ens-projects h2 { padding:var(--ens-gap) }
.ens-projects h2 i { width:var(--ens-gap); height:var(--ens-gap); border-radius:var(--ens-round); box-shadow:0 0 0 2px var(--ens-muted) }
.ens-projects [data-stage="1"] h2 i { background:linear-gradient(90deg,var(--ens-ok) 50%,transparent 50%); box-shadow:0 0 0 2px var(--ens-ok) }
.ens-projects [data-stage="2"] h2 i { background:var(--ens-ok); box-shadow:0 0 0 2px var(--ens-ok) }
.ens-projects h2 span { margin-left:auto; font-size:var(--ens-small); color:var(--ens-muted); font-weight:500 }
.ens-projects .ens-p-slot { display:grid; grid-template-rows:1fr; transition:grid-template-rows var(--ens-move) var(--ens-ease),opacity var(--ens-move) var(--ens-ease) }
.ens-projects .ens-p-slot[aria-hidden=true] { grid-template-rows:0fr; opacity:0; pointer-events:none }
.ens-projects .ens-p-slot>div { min-height:0; overflow:hidden }
.ens-projects article { background:var(--ens-panel); box-shadow:var(--ens-inset); margin-top:var(--ens-gap); padding:var(--ens-pad) var(--ens-pad) var(--ens-gap); border-radius:var(--ens-radius) }
.ens-projects article:focus-visible { outline:var(--ens-ring) solid var(--ens-focus); outline-offset:calc(-1 * var(--ens-ring)) }
.ens-projects .ens-p-meta { justify-content:space-between; margin-bottom:var(--ens-gap) }
.ens-projects .ens-p-meta span { background:var(--ens-raised); border-radius:var(--ens-tight); padding:var(--ens-tight) var(--ens-gap) }
.ens-projects [data-stage="1"] .ens-p-meta span { color:var(--ens-ok); background:color-mix(in srgb,var(--ens-ok) 10%,var(--ens-panel)) }
.ens-projects footer { margin-top:var(--ens-pad); flex-wrap:wrap }
.ens-projects footer>span { display:grid; place-items:center; width:var(--ens-modal); height:var(--ens-modal); border-radius:var(--ens-round); background:var(--ens-raised); color:var(--ens-fg); font-weight:600 }
.ens-projects footer>div { margin-left:auto; gap:0 }
.ens-projects footer .ens-btn { min-height:var(--ens-hit); padding:0 }
.ens-projects footer .ens-btn:hover { color:var(--ens-ok) }
.ens-projects .ens-p-empty { justify-items:center; padding:var(--ens-section) 0 }
.ens-projects section p { text-align:center }
@media(max-width:960px) {
  .ens-projects .ens-p-main { padding:var(--ens-pad) }
  .ens-projects .ens-p-grid { gap:var(--ens-gap) }
  .ens-projects article { padding:var(--ens-gap) }
}
@media(max-width:760px) {
  .ens-projects .ens-p-main { padding:var(--ens-pad) var(--ens-gap) }
  .ens-projects .ens-p-grid { grid-template-columns:1fr }
  .ens-projects h1 { font-size:var(--ens-heading) }
  .ens-projects header { margin-bottom:var(--ens-pad) }
  .ens-projects .ens-p-actions { flex:1 1 100% }
}
@media(prefers-reduced-motion:reduce) {
  .ens-projects .ens-p-slot { transition-property:opacity }
}
`
