// Original local artwork for the previews. Replace art() with your own image URLs.
type Kind = 'avatar' | 'cover' | 'landscape' | 'art'
const cache = new Map<string, string>()
const palettes = [
  ['#092f3d','#0f7369','#74dab6','#fbecba'],
  ['#241941','#654396','#ee999c','#ffde9a'],
  ['#132440','#2e5dd3','#88b9ed','#fff6e4'],
  ['#422018','#c34432','#ff9c69','#fff2bf'],
  ['#191b21','#3f4b59','#b4c3c7','#e7ff6f'],
  ['#482041','#af4773','#fbacc2','#fce7ce'],
  ['#123140','#117498','#93c4cf','#f6e6cf'],
  ['#252125','#91674a','#e9ceb2','#faf0e1'],
]
export function art(index: number, kind: Kind = 'art'): string {
  const id = Math.abs(Math.floor(Number(index) || 0)) % 80
  const key = kind + id
  if (cache.has(key)) return cache.get(key)!
  if (typeof document === 'undefined') return ''
  const canvas = document.createElement('canvas')
  canvas.width = kind === 'avatar' ? 144 : 800
  canvas.height = kind === 'landscape' ? 500 : canvas.width
  const c = canvas.getContext('2d')!
  c.scale(canvas.width / 800, canvas.height / 800)
  const [ink, dark, mid, light] = palettes[(id * 5) % palettes.length]
  const sky = c.createLinearGradient(0, 0, 0, 680)
  sky.addColorStop(0,dark)
  sky.addColorStop(.5,mid)
  sky.addColorStop(1,light)
  c.fillStyle = sky
  c.fillRect(0,0,800,800)
  const circle = (x:number, y:number, r:number, color:string) => {
    c.beginPath()
    c.arc(x,y,r,0,Math.PI * 2)
    c.fillStyle = color
    c.fill()
  }
  if (kind === 'avatar') {
    circle(400,880,425,ink)
    circle(400,340,235,dark)
    c.textAlign = 'center'
    c.font = '600 260px system-ui'
    c.fillStyle = light
    c.fillText(String.fromCharCode(65 + id%26),400,430)
  } else if (kind === 'landscape' || (kind === 'art' && id % 3 === 0)) {
    circle(170 + (id * 137) % 470,280 + id % 4 * 30,90 + id % 5 * 12,light)
    for (let layer=0;layer<7;layer++) {
      c.beginPath()
      c.moveTo(0,800)
      for (let x=0;x<=800;x+=2) {
        const t=x/112 + layer*2.9 + id
        const ridge=62*Math.cos(t)+23*Math.sin(t*2.4)+7*Math.cos(t*7)+2*Math.sin(t*18)
        c.lineTo(x,376 + 62*layer + ridge)
      }
      c.lineTo(800,800)
      c.fillStyle=layer<3?dark:ink
      c.globalAlpha=.25+layer*.12
      c.fill()
    }
  } else if (id % 3 === 1) {
    c.fillStyle = ink
    c.fillRect(0,0,800,800)
    c.save()
    c.translate(400,400)
    for(let i=0;i<56;i++) {
      const t = i / 56
      c.rotate(Math.PI / 28)
      const fill = c.createLinearGradient(-260,0,220,0)
      fill.addColorStop(0,ink)
      fill.addColorStop(.55,dark)
      fill.addColorStop(1,t > .5 ? light : mid)
      c.fillStyle = fill
      c.beginPath()
      c.ellipse(-70,130,240,90+35*Math.sin(t*6.28*(id%6+2)),t*3.14,0,2*Math.PI)
      c.fill()
      c.strokeStyle = mid
      c.stroke()
    }
    c.restore()
  } else {
    c.save()
    c.translate(400,400)
    c.rotate((id%6-3)*.21)
    for(let i=0;i<14;i++) {
      const t=i/14
      c.lineWidth=34
      c.strokeStyle=[ink,dark,mid,light][Math.floor(t*4)]
      c.beginPath()
      c.arc(-170,30,500-32*i,Math.PI*.5,Math.PI*1.5)
      c.arc(170,30,500-32*i,Math.PI*1.5,Math.PI*2.5)
      c.closePath()
      c.stroke()
    }
    c.restore()
  }
  if (kind === 'cover') {
    c.globalAlpha=1
    c.font='600 68px system-ui'
    c.textAlign='left'
    c.fillStyle=light
    c.fillText(['Monsoon','Oceans','Daybreak','Lumen','Afterglow'][id%5],45,105)
    c.font='500 28px system-ui'
    c.fillText('VOL. ' + String(id+1).padStart(2,'0'),48,750)
  }
  const url = canvas.toDataURL('image/png')
  cache.set(key,url)
  return url
}
