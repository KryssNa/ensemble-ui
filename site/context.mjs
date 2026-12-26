import { copy } from '../scripts/examples.mjs'

export function contextControls(kind) {
  const action = (label, type, title) =>
    copy(label, type).replace('data-source=', 'title="' + title + '" data-context=')
  return `<div class="ens-context" data-kind="${kind}">
    <div class="ens-pair" role="group" aria-label="Copy context">
      ${action('Copy for LLMs', 'llm', 'Copy reference material')}
      ${action('Copy for agents', 'agent', 'Copy integration steps and checks')}
    </div>
    <label hidden>Clipboard unavailable. Select and copy this text.
      <textarea readonly class="ens-field" rows="4"></textarea>
    </label>
  </div>`
}
