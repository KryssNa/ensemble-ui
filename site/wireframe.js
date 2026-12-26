// Draw independent vector primitives so the export needs no scripts, fonts or linked assets.
function drawWireframe(id, name, width, stacked, split, guides, equal) {
  const css = getComputedStyle(document.body)
  const color = token => css.getPropertyValue('--ens-' + token).trim()
  const bg = color('bg'), panel = color('surface'), ink = color('fg'), muted = color('muted')
  const edge = color('edge'), mint = color('ok'), blue = color('focus')
  const phi = Number(color('phi'))
  const pad = width < 600 ? 16 : 36
  const gap = width < 960 ? 16 : 32
  const full = width - pad * 2
  const fraction = equal ? .5 : split === 'wide' ? 1 / phi : 1 - 1 / phi
  const left = stacked ? full : Math.round((full - gap) * fraction)
  const right = stacked ? full : full - gap - left
  const x2 = stacked ? pad : pad + left + gap
  const out = []
  const box = (x, y, w, h, r = 10, fill = panel, stroke = edge) =>
    out.push(`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`)
  const line = (x, y, w, h = 8, fill = edge) => box(x, y, w, h, h / 2, fill, 'none')
  const path = (d, stroke = edge, weight = 1) =>
    out.push(`<path d="${d}" stroke="${stroke}" stroke-width="${weight}" fill="none" stroke-linejoin="round"/>`)
  const text = (x, y, value, fill = muted, anchor = 'start') =>
    out.push(`<text x="${x}" y="${y}" fill="${fill}" text-anchor="${anchor}">${value}</text>`)
  const pill = (x, y, w, label) => {
    box(x, y, w, 40, 20, bg)
    text(x + w / 2, y + 25, label, ink, 'middle')
  }
  const photo = (x, y, w, h) => {
    box(x, y, w, h, 4, bg)
    path(`M${x} ${y}l${w} ${h}m0 -${h}l-${w} ${h}`)
  }
  const list = (x, y, w, count, step) => {
    for (let i = 0; i < count; i++) {
      const top = y + step * i
      box(x, top, 32, 32, 16, bg)
      line(x + 46, top + 4, (w - 50) * (.65 - (i % 3) * .1), 8, muted)
      line(x + 46, top + 21, (w - 50) * .85, 6)
    }
  }
  text(pad, 34, name, ink)
  text(width - pad, 34, width + ' px', muted, 'end')
  line(pad, 54, full, 1)
  let top = 80
  if (id === 'analytics') {
    const cols = width > 700 ? 4 : 2
    const cell = (full + 10) / cols - 10
    ;['Views','Likes','Shares','Follows'].forEach((metric, i) => {
      const x = pad + i % cols * (cell + 10), y = top + Math.floor(i / cols) * 96
      box(x, y, cell, 84)
      text(x + 16, y + 29, metric)
      line(x + 16, y + 47, cell * .55, 16, muted)
    })
    top += 4 / cols * 96 + 16
  }
  if (guides && !stacked) {
    for (const [x, w, percent, color] of [[pad, left, fraction, mint], [x2, right, 1 - fraction, blue]]) {
      path(`M${x} ${top}v12m0 -6h${w}m0 -6v12`, color)
      text(x + w / 2, top + 29, (100 * percent).toFixed(1) + '%', color, 'middle')
    }
    top += 48
  }
  let end
  if (id === 'edition' || id === 'journal') {
    const album = id === 'edition'
    const art = album ? left : right, copy = album ? right : left
    const x = album ? pad : x2, tx = album ? x2 : pad
    const h = stacked ? Math.round(art / 1.38) : album ? 460 : Math.round(art / phi)
    if (album) {
      box(x, top, art, h)
      const s = Math.min(art * .56, (h - 70) * .88)
      const cx = x + art / 2, cy = top + (h - 56) / 2
      for (const r of [.49,.45,.41,.37,.33,.19]) {
        out.push(`<circle cx="${cx + s * .27}" cy="${cy}" r="${s * r}" stroke="${edge}" fill="none"/>`)
      }
      photo(cx - s * .76, cy - s / 2, s, s)
      pill(cx - 60, top + h - 56, 120, 'Slide out')
    } else photo(x, top, art, h)
    const y = stacked ? top + h + gap : top + Math.max(0, (h - (album ? 444 : 228)) / 2)
    text(tx, y + 17, album ? 'Edition' : 'Place · Time')
    line(tx, y + 40, copy * .82, 30, muted)
    line(tx, y + 94, copy * .95)
    line(tx, y + 114, copy * .64)
    if (album) {
      pill(tx, y + 150, (copy - 10) / 2, 'Black')
      pill(tx + (copy + 10) / 2, y + 150, (copy - 10) / 2, 'Mint')
      pill(tx, y + 208, copy, 'Add to bag')
      text(tx, y + 293, 'Track list')
      list(tx, y + 312, copy, 3, 48)
      end = Math.max(y + 450, top + h)
    } else {
      pill(tx, y + 156, 140, 'Read story')
      const row = width <= 500
      const w = row ? full : (full - gap * 2) / 3
      const start = Math.max(top + h, y + 196) + 32
      for (let i = 0; i < 3; i++) {
        const sx = row ? pad : pad + i * (w + gap), sy = start + (row ? i * 56 : 0)
        line(sx, sy, w, 1)
        text(sx, sy + 30, '0' + (i + 1))
        line(sx + 36, sy + 22, w * .54)
      }
      end = start + (row ? 160 : 44)
    }
  } else if (id === 'analytics') {
    box(pad, top, left, 310)
    text(pad + 20, top + 34, 'Trend')
    for (let i = 1; i < 5; i++) line(pad + 20, top + 64 + i * 48, left - 40, 1)
    path([220,175,205,140,150,104,145,112,70].map((y, i) => (i ? 'L' : 'M') + (pad + 20 + i * (left - 40) / 8) + ' ' + (top + y)).join(' '), mint, 3)
    const y = stacked ? top + 340 : top
    text(x2, y + 24, 'Top content')
    list(x2, y + 50, right, 5, 52)
    end = y + 310
  } else if (id === 'inbox') {
    pill(pad, top, left, 'Search conversations')
    list(pad, top + 70, left, 7, 68)
    if (!stacked) {
      box(x2, top, right, 530)
      list(x2 + 20, top + 20, right - 40, 1, 0)
      for (let i = 0; i < 4; i++) {
        const x = x2 + (i % 2 ? right * .4 - 20 : 20), y = top + 98 + i * 84
        box(x, y, right * .6, 64, 16, bg)
        line(x + 16, y + 21, right * .38)
        line(x + 16, y + 38, right * .29)
      }
      pill(x2 + 20, top + 464, right - 40, 'Reply')
    }
    end = top + 530
  } else if (id === 'projects') {
    const one = width <= 760, w = one ? full : (full - 2 * gap) / 3
    pill(pad, top, full - 120, 'Search')
    pill(width - pad - 110, top, 110, 'Add task')
    top += 80
    ;['To do','In progress','Done'].forEach((name, i) => {
      const x = one ? pad : pad + i * (w + gap)
      text(x, top, name, ink)
      const count = [3,2,3][i]
      for (let j = 0; j < count; j++) {
        const y = top + 20 + j * 136
        box(x, y, w, 120)
        line(x + 16, y + 24, w * .65, 12, muted)
        line(x + 16, y + 52, w * .46)
        line(x + 16, y + 84, 60, 16)
        box(x + w - 48, y + 72, 32, 32, 16, bg)
      }
      if (one) top += count * 136 + 40
    })
    end = top + (one ? 0 : 428)
  } else {
    pill(pad, top, full * .5, 'Search')
    pill(pad + full * .5 + 10, top, full * .5 - 10, 'Filters')
    const cards = width <= 880
    top += 80
    if (!cards) {
      ;['Customer','Company','Plan','Seats','Status','Monthly'].forEach((name, i) => text(pad + full * i / 6, top, name))
      top += 24
    }
    for (let i = 0; i < 7; i++) {
      const y = top + i * (cards ? 80 : 60)
      line(pad, y, full, 1)
      if (cards) list(pad, y + 20, full, 1, 0)
      else for (let c = 0; c < 6; c++) line(pad + full * c / 6, y + 23, full * (c < 2 ? .13 : .08), 12)
    }
    end = top + 7 * (cards ? 80 : 60)
  }
  const height = Math.ceil(end + pad)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="system-ui,sans-serif" font-size="14" font-weight="500">
  <title>${name} wireframe</title>
  <defs><pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="10" cy="10" r="1" fill="${edge}" opacity=".22"/></pattern></defs>
  <rect width="100%" height="100%" fill="${bg}"/><rect width="100%" height="100%" fill="url(#dots)"/>
  ${out.join('\n')}</svg>`
}
