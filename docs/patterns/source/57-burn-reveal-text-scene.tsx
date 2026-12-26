"use client"
import { useEffect, useRef } from "react"

export default function BurnReveal() {
  const canvas = useRef<HTMLCanvasElement>(null)
  const reset = useRef(()=>{})
  const reveal = useRef(()=>{})
  useEffect(()=>{
    const paper = canvas.current!
    const ctx = paper.getContext("2d")!
    const calm = matchMedia("(prefers-reduced-motion: reduce)")
    let width=0, height=0, radius=0, previous:number[]=[]
    function burn(x:number,y:number) {
      const r = radius
      // Use a single irregular contour for both the ember rim and the cutout.
      const contour = new Path2D()
      for(let i=0;i<92;i++){
        const angle = i*Math.PI/46
        const distance = r*(1+.046*Math.sin(7*angle+x/35)+.026*Math.sin(17*angle+y/12)+.019*Math.cos(37*angle))
        contour.lineTo(x+Math.cos(angle)*distance,y+Math.sin(angle)*distance)
      }
      contour.closePath()
      ctx.save()
      ctx.globalCompositeOperation="source-atop"
      ctx.shadowColor="#ff5317"
      ctx.shadowBlur=28
      for(const [color,size] of [["#3c160d",16],["#dd3b05",8],["#ffaf31",4],["#fffbd0",2]] as const) {
        ctx.strokeStyle=color
        ctx.lineWidth=size
        ctx.stroke(contour)
      }
      ctx.globalCompositeOperation="destination-out"
      ctx.shadowBlur=0
      ctx.fillStyle="#000"
      ctx.fill(contour)
      ctx.restore()
    }
    function initialize(){
      previous=[]
      width=paper.clientWidth; height=paper.clientHeight
      const ratio=Math.min(devicePixelRatio,2)
      paper.width=width*ratio;paper.height=height*ratio
      ctx.scale(ratio,ratio)
      radius=Math.min(width*.135,height*.2)
      ctx.fillStyle="#eee9dd"
      ctx.fillRect(0,0,width,height)
      ctx.fillStyle="#211a14"
      ctx.font="italic 700 "+Math.min(width*.23,height*.48)+"px Georgia,serif"
      ctx.textBaseline="middle";ctx.textAlign="center"
      ctx.fillText("Ashes",width/2,height/2,width*.86)
      burn(width*.61,height*.47)
    }
    function trace(e:PointerEvent) {
      const box=paper.getBoundingClientRect()
      const x=e.clientX-box.left,y=e.clientY-box.top
      if(previous.length&&!calm.matches) {
        const [a,b]=previous
        const count=Math.min(28,Math.ceil(Math.hypot(x-a,y-b)/(radius*.38)))
        for(let i=1;i<count;i++) burn(a+(x-a)*i/count,b+(y-b)*i/count)
      }
      burn(x,y)
      previous=[x,y]
    }
    const leave=()=>{previous=[]}
    reset.current=initialize
    reveal.current=()=>ctx.clearRect(0,0,width,height)
    const observer=new ResizeObserver(initialize)
    observer.observe(paper)
    paper.addEventListener("pointermove",trace)
    paper.addEventListener("pointerdown",trace)
    paper.addEventListener("pointerleave",leave)
    return ()=>{
      observer.disconnect()
      paper.removeEventListener("pointermove",trace)
      paper.removeEventListener("pointerdown",trace)
      paper.removeEventListener("pointerleave",leave)
    }
  },[])
  return <main className="ember">
    <style>{`
      body{margin:0}
      .ember{display:grid;grid-template-rows:auto 1fr auto;min-height:100dvh;background:#eee9dd;color:#211a14;font:14px system-ui}
      .ember header,.ember footer{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;padding:20px 5vw}
      .ember article{position:relative;display:grid;place-items:center;min-height:52dvh;overflow:hidden;background:radial-gradient(ellipse at 58% 120%,#ff6500,#981c00 44%,#210c06 75%,#110805)}
      .ember article b{font:italic 700 min(23vw,33vh)/1 Georgia,serif;color:#fff4c1;text-shadow:0 0 20px #ff5a12}
      .ember canvas{position:absolute;width:100%;height:100%;inset:0;cursor:crosshair;touch-action:none}
      .ember button{font:inherit;background:transparent;color:inherit;border:1px solid currentColor;border-radius:40px;padding:0 20px;min-height:44px;cursor:pointer}
      .ember button:hover,.ember button:focus-visible{background:#211a14;color:#eee9dd}
    `}</style>
    <header><strong>Thermal studies</strong><span>01 / Paper</span></header>
    <article><b>Flame</b><canvas ref={canvas} aria-label="Move over Ashes to uncover Flame" /></article>
    <footer><span>Drag across the paper</span><button onClick={()=>reveal.current()}>Reveal</button><button onClick={()=>reset.current()}>Reset</button></footer>
  </main>
}
