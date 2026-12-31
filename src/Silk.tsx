import { memo, useEffect, useRef } from 'react'

const { sin, cos, PI } = Math
const tau = PI * 2

// A folded surface sampled as strands. Both the fine strokes and the drifting
// particles use the same positions, so they stay aligned as the surface moves.
function animate(canvas: HTMLCanvasElement, shape: 'silk' | 'knot') {
  const ctx = canvas.getContext('2d',{alpha:false})
  if (!ctx) return

  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let width = 0, height = 0, time = 0, last = 0, frame = 0
  let visible = false, x = 0, y = 0, targetX = 0, targetY = 0
  let seed = 43
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
  const dust = Array.from({length: 2400}, () => ({
    u:random(), v:random(), offset:(random()-.5)*random()**3, size:random()**4, phase:random()*tau,
  }))
  const sky = Array.from({length: 780}, () => ({
    x:random(), y:random(), size:random()**3, phase:random()*tau,
  }))
  const cols = 128
  const rows = 132
  const surface = new Float32Array((cols + 1) * (rows + 1))
  let buffer: ImageData
  let pixels: Uint8ClampedArray
  let background: Uint8ClampedArray
  let falloff: Float32Array

  // Paint the static lighting once per size. Compositing this inside the
  // buffer avoids two extra viewport-sized blend passes on every frame.
  function prepare(c:CanvasRenderingContext2D) {
    if (shape === 'knot') return
    const palette = getComputedStyle(canvas)
    const color = (name:string) => palette.getPropertyValue('--color-'+name).trim()
    c.fillStyle=color('ink')
    c.fillRect(0,0,width,height)
    function glow(x:number,y:number,rx:number,ry:number,tint:string) {
      c.save()
      c.translate(x*width,y*height)
      c.scale(rx*width,ry*height)
      const gradient=c.createRadialGradient(0,0,0,0,0,1)
      gradient.addColorStop(0,tint)
      gradient.addColorStop(1,tint+'00')
      c.fillStyle=gradient
      c.fillRect(-1,-1,2,2)
      c.restore()
    }
    glow(.46,.8,.43,.35,color('L2'))
    glow(.96,.52,.44,.64,color('wine'))
    glow(0,.5,.42,.6,color('wine'))
    background=c.getImageData(0,0,width,height).data
    const short=canvas.clientWidth<680 && canvas.clientHeight<730
    const bottom=short ? .86 : width<height ? .93 : .97
    falloff=Float32Array.from({length:height},(_,i)=>
      Math.max(0,Math.min(1,(i/height-.04)/.17,(bottom-i/height)/(bottom-.78))))
  }

  // Blend a subpixel sample into a shared light buffer. The browser only
  // has to composite one image per frame, even where many filaments overlap.
  function add(index:number, r:number, g:number, b:number, intensity:number) {
    pixels[index] += r*intensity
    pixels[index+1] += g*intensity
    pixels[index+2] += b*intensity
  }
  function point(px:number, py:number, power:number) {
    const ix=px|0, iy=py|0
    if (ix<0 || ix>=width-1 || iy<0 || iy>=height-1) return
    const p=(iy*width+ix)*4, q=p+width*4
    const fx=px-ix, fy=py-iy
    add(p,243,217,170,power*(1-fx)*(1-fy))
    add(p+4,243,217,170,power*fx*(1-fy))
    add(q,243,217,170,power*(1-fx)*fy)
    add(q+4,243,217,170,power*fx*fy)
  }

  // A (2,3) torus knot projected into the practice section. The helices
  // follow the knot in 3D and brighten as they turn towards the viewer.
  function knot() {
    const tilt=.54+.22*sin(time*.27)+.35*y
    const turn=.24+time*.13+.4*x
    const ct=cos(tilt), st=sin(tilt), cr=cos(turn), sr=sin(turn)
    const zoom=Math.min(width,height)*.13
    for (let i=0; i<760; i++) {
      const a=i/760*tau
      const radius=2+.86*cos(3*a)
      const h=sin(3*a)
      const ca=cos(a*2), sa=sin(a*2)
      for (let j=0; j<38; j++) {
        const v=j/38*tau + 5*a - time*.32
        const r=radius+.43*cos(v)
        const px=r*ca, py=r*sa, pz=h+.5*sin(v)
        const depth=py*st+pz*ct
        const k=zoom/(1-.085*depth)
        const vy=py*ct-pz*st
        const light=.62+.18*depth+.17*cos(v*3)
        point(width*.5+(px*cr-vy*sr)*k,height*.51+(px*sr+vy*cr)*k,light*light)
      }
    }
  }

  function silk() {
    const mobile = width < height * .85
    const amplitude = mobile ? .42 : .94
    const pitch = width / cols
    const t = time * .24
    // Cross sections of the sheet twist in depth around a travelling wave.
    for (let i = 0; i <= cols; i++) {
      const u = mobile ? .12 + .56*i/cols : i/cols
      const a = u*tau + .65 + .16*sin(t*.82) + x*.11
      const edge = cos(tau*u)
      const ridge = .615 - .207*cos(a) - .064*cos(a*2.15+.22+t*.6)
      const lift = sin(3*a + t*1.6) * .034 + y*.045*cos(3*u)
      const widthAt = .145 + .05*cos(2*a-t) + .048*edge
      const angle = 2.45*a + t*.75 + .25*sin(2*a-t) + x*.35
      const center = (mobile ? .78 + (ridge-.78)*.44 : ridge) + lift*amplitude
      for (let j = 0; j <= rows; j++) {
        const v = 2*j/rows-1
        const phase = angle + v*2.75
        const z = .5*cos(phase) + .5*v
        const dy = widthAt*(sin(phase) + .88*v*cos(angle*.71))
          + .035*sin(4*a - v*3.1 + t)
        surface[j*(cols+1)+i] = height * (center + amplitude*dy/(1+z*.23))
      }
    }

    const stride = width*4
    for (let j=0; j<=rows; j++) {
      const silk = .5 + .5*cos(11*j + .7*sin(t*2+j))
      const specular = (.5 + .5*cos(j*.145 + .4*sin(t)))**8
      const gold = specular*(.08+.31*silk) + (j%43===0 ? .54 : 0)
      const red = .12+.19*silk
      const r=158*red+219*gold, g=49*red+181*gold, b=74*red+124*gold
      let column=0
      for (let i=0; i<cols; i++) {
        const index=j*(cols+1)+i
        const y0=surface[index], slope=(surface[index+1]-y0)/pitch
        const start=i*pitch, end=(i+1)*pitch
        // Supersample steep slopes along their long axis.
        const steps=Math.max(1,Math.ceil(Math.abs(slope)))
        const step=slope/steps
        const intensity=Math.sqrt(1+slope*slope)/steps
        for (; column<end; column++) {
          let py=y0+(column-start)*slope
          for(let sub=0;sub<steps;sub++,py+=step) {
            if (py<1 || py>=height-2) continue
            const iy=py|0, offset=(iy*width+column)*4
            const f=py-iy
            const light=intensity*falloff[iy]
            add(offset,r,g,b,(1-f)*light)
            add(offset+stride,r,g,b,f*light)
          }
        }
      }
    }
    for (let k=0; k<(mobile ? 230 : sky.length); k++) {
      const p=sky[k]
      point(p.x*width + sin(t+p.phase)*4 + x*p.size*7, p.y*height + cos(t+p.phase)*5 + y*p.size*8,
        (.14 + 1.15*p.size)*(.7+.3*sin(t*4+p.phase)))
    }
    const count = mobile ? 900 : dust.length
    for (let k=0; k<count; k++) {
      const p=dust[k]
      const u = ((p.u + time*(.009+.008*p.v))%1)*cols
      const i = Math.floor(u)
      const index = Math.floor(p.v*rows)*(cols+1)+i
      const h = surface[index] + (surface[index+1]-surface[index])*(u-i)
      point(u*pitch,h + height*p.offset*.46 + 2.5*sin(t*3+p.phase),(.08+1.65*p.size)*(.7+.3*sin(t*5+p.phase)))
    }
  }

  function paint(c:CanvasRenderingContext2D) {
    if (shape==='knot') {
      pixels.fill(0)
      knot()
    } else {
      pixels.set(background)
      silk()
    }
    c.putImageData(buffer,0,0)
  }

  const loop = (now:number) => {
    const dt = last ? Math.min((now-last)/1000, .05) : 0
    last = now
    time += dt
    x += (targetX-x)*(1-Math.exp(-dt*3))
    y += (targetY-y)*(1-Math.exp(-dt*3))
    paint(ctx)
    frame = requestAnimationFrame(loop)
  }
  const reset = () => {
    cancelAnimationFrame(frame)
    last = 0
    if (!visible || document.hidden || !canvas.clientWidth) return
    const ratio = Math.min(1.65, devicePixelRatio, 1640 / canvas.clientWidth,
      Math.sqrt(1400000/(canvas.clientWidth*canvas.clientHeight)))
    width = canvas.width = Math.max(1, Math.round(canvas.clientWidth * ratio))
    height = canvas.height = Math.max(1, Math.round(canvas.clientHeight * ratio))
    buffer = ctx.createImageData(width,height)
    pixels = buffer.data
    prepare(ctx)
    if (motion.matches) paint(ctx)
    else frame = requestAnimationFrame(loop)
  }
  const move = (e:PointerEvent) => {
    if (!visible || motion.matches || e.pointerType !== 'mouse') return
    targetX = e.clientX / innerWidth * 2 - 1
    targetY = e.clientY / innerHeight * 2 - 1
  }
  const view = new IntersectionObserver(([entry])=>{ visible=entry.isIntersecting; reset() })
  const size = new ResizeObserver(reset)
  view.observe(canvas)
  size.observe(canvas)
  motion.addEventListener('change',reset)
  document.addEventListener('visibilitychange',reset)
  window.addEventListener('pointermove',move,{passive:true})
  return () => {
    cancelAnimationFrame(frame)
    view.disconnect()
    size.disconnect()
    motion.removeEventListener('change',reset)
    document.removeEventListener('visibilitychange',reset)
    window.removeEventListener('pointermove',move)
  }
}

export function Star() {
  return <svg viewBox="-16 -16 32 32" width="23" height="23" fill="currentColor" aria-hidden="true">
    <path d="M0-16 2-4 9-9 4-2 16 0 4 2 9 9 2 4 0 16-2 4-9 9-4 2-16 0-4-2-9-9-2-4Z" />
  </svg>
}

const stars = [[8,22,18],[19,31,9],[26,18,11],[43,23,7],[64,14,9],[78,26,23],[92,34,8],[6,72,8],[18,82,24],[31,73,10],[65,87,9],[80,69,12],[94,75,22]]

export const Silk = memo(function Silk() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => animate(canvas.current!, 'silk'), [])
  return <div className="silk" aria-hidden="true">
    <canvas ref={canvas}/>
    <div className="night">
      {stars.map(([left,top,size],i) =>
        <i key={i} style={{left:left+'%', top:top+'%', width:size, animationDelay:-i*.68+'s'}}><Star/></i>
      )}
    </div>
  </div>
})

export const Knot = memo(function Knot() {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => animate(canvas.current!, 'knot'), [])
  return <canvas className="knot" ref={canvas} aria-hidden="true"/>
})
