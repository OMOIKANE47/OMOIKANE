import { memo } from 'react'

const range = (n: number) => Array.from({ length:n }, (_, i) => i)
const rad = Math.PI / 180
const pin = 'M0 -21 Q1 -2 14 0 Q1 2 0 21 Q-1 2 -14 0 Q-1 -2 0 -21Z'

function Jewel({ x, y, size=1 }: { x:number; y:number; size?:number }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`} stroke="currentColor">
    <circle r="28" fill="url(#pin-light)" stroke="none"/>
    <circle r="9" strokeWidth="1.2" strokeOpacity=".7"/>
    <path d={pin} fill="var(--color-light)" stroke="none"/>
  </g>
}

// Even divisions along the circumference make the tick marks independent of resolution.
function Scale({ radius, count, length }: {radius:number; count:number; length:number}) {
  return <circle r={radius-length/2} pathLength={count} strokeWidth={length} strokeDasharray=".17 .83" />
}

function Orbit({ angle, rx, ry, phase }: {angle:number; rx:number; ry:number; phase:number}) {
  return <g transform={`rotate(${angle})`}>
    <ellipse rx={rx} ry={ry} strokeWidth="1.35" stroke="url(#filament)"/>
    {[phase,phase+180].map(t => <g key={t} transform={`translate(${rx*Math.cos(rad*t)} ${ry*Math.sin(rad*t)})`}>
      <circle r="13" strokeOpacity=".76" strokeWidth="1.2" />
      <circle r="7" stroke="none" fill="url(#bead)" />
    </g>)}
  </g>
}

// The origin is the centre of the sun mask (1000, 355) in the original portrait.
// Keep the engraved lines clear of the face and the drape, even in the mobile crop.
export const Astrolabe = memo(function Astrolabe() {
  return <svg className="astrolabe" viewBox="-500 -500 1000 1000" fill="none" stroke="currentColor" aria-hidden="true">
    <defs>
      <linearGradient id="filament" x1="0" x2="1" y1=".1" y2=".9">
        {['bronze','light','bronze','glow','light','bronze'].map((c,i) =>
          <stop key={i} offset={i/5} stopColor={`var(--color-${c})`} stopOpacity={i === 2 ? .35 : .85} />)}
      </linearGradient>
      <radialGradient id="bead" cx=".28" cy=".26" r=".75">
        <stop stopColor="var(--color-fg)" />
        <stop offset=".54" stopColor="var(--color-glow)" />
        <stop offset="1" stopColor="var(--color-bronze)" />
      </radialGradient>
      <radialGradient id="pin-light">
        <stop stopColor="var(--color-glow)" stopOpacity=".46"/>
        <stop offset="1" stopColor="var(--color-bronze)" stopOpacity="0"/>
      </radialGradient>
      <radialGradient id="clear-centre">
        <stop offset=".89" stopColor="black"/>
        <stop offset=".99" stopColor="white"/>
      </radialGradient>
      <mask id="engraving" maskUnits="userSpaceOnUse" x="-750" y="-650" width="1500" height="1350">
        <rect x="-750" y="-650" width="1500" height="1350" fill="white"/>
        <circle r="360" fill="url(#clear-centre)"/>
        <path stroke="none" fill="black" d="M-100 139Q-66 229 -175 265Q-363 251 -430 379L-560 700H580L452 435Q385 302 231 286L158 242Q125 212 130 148Z"/>
      </mask>
    </defs>
    <g mask="url(#engraving)">
      <g strokeOpacity=".34" strokeWidth="1.1">
        <path d="M-535 0H535 M0 -535V530 M-435 -435L435 435 M435 -435L-435 435"/>
        <circle r="478" strokeDasharray="3 9"/>
        <circle r="439" />
        <path d="M-381 0 0 -381 381 0 0 381Z"/>
      </g>
      <g stroke="url(#filament)">
        <circle r="398" strokeWidth="1.5"/>
        <circle r="389" strokeWidth=".8"/>
        <circle r="359" strokeWidth="1.5"/>
        <circle r="341" strokeWidth=".8"/>
        <Scale radius={386} count={360} length={10} />
        <Scale radius={386} count={72} length={20} />
      </g>
      <g className="engraved-ring">
        {range(24).map(i => <g key={i} transform={`rotate(${i*15})`}>
          <path d="M0 -390V-353" strokeWidth="1.5" />
          {i%2===0 && <path d="M0 -407 5 -393 0 -379 -5 -393Z" fill="var(--color-glow)" stroke="none"/>}
          <path d="M-45 -334Q0 -370 45 -334" opacity=".6" strokeWidth="1.1"/>
        </g>)}
      </g>
      <Orbit rx={571} ry={191} angle={-30} phase={-18}/>
      <Orbit rx={512} ry={291} angle={31} phase={-27}/>
      <g strokeWidth="1.3">
        {[0,90,-90].map(t => <g key={t} transform={`rotate(${t})`}>
          <path d="M0 -476 12 -428 0 -380 -12 -428Z" />
          <path d="M0 -465 6 -428 0 -392 -6 -428Z" fill="var(--color-light)" stroke="none"/>
          <circle cy="-439" r="18" opacity=".75"/>
          <circle cy="-479" r="3" fill="currentColor"/>
        </g>)}
      </g>
      <Jewel x={-310.4} y={-310.4} size={1.6} />
      <Jewel x={310.4} y={-310.4} size={1.6} />
      <Jewel x={-388} y={205} />
      <Jewel x={405} y={169} />
      <Jewel x={204} y={-431} size={.77}/>
      <Jewel x={-163} y={-446} size={.6}/>
    </g>
  </svg>
})

// Distribute points by the golden angle, using equal-area radial steps.
function Phyllotaxis() {
  return <>{range(128).map(i => {
    const theta = i*Math.PI*(3-Math.sqrt(5)), r = 3.8*Math.sqrt(i)
    return <circle key={i} cx={r*Math.cos(theta)} cy={r*Math.sin(theta)} r={.95+i/220} />
  })}</>
}

export const Figure = memo(function Figure({ index }: { index:number }) {
  return <svg className="figure" viewBox="-52 -52 104 104" aria-hidden="true"
    fill="none" stroke="currentColor" strokeWidth="1.05" strokeLinejoin="round">
    {index===0 && range(18).map(i => <ellipse key={i} rx="24" ry="12" cx="20" transform={`rotate(${20*i})`}/>)}
    {index===1 && range(12).map(i => <path key={i} d={`M-46 ${15-i*2.7} Q-22 ${80-i*10} 0 0 T46 ${-15+i*2.7}`}/>)}
    {index===2 && range(3).map(i => <g key={i} transform={`rotate(${i*120})`}>
      <ellipse rx="45" ry="17"/><ellipse rx="42" ry="13"/><circle cx="45" r="2.5" fill="currentColor"/>
    </g>)}
    {index===3 && range(14).map(i => <rect key={i} x="-32" y="-32" width="64" height="64" transform={`rotate(${i*8}) scale(${1-i*.055})`}/>)}
    {index===4 && range(6).map(i => <path key={i} d="M0 -21 42 0 0 21 -42 0Z" transform={`translate(0 ${i*9-22.5})`}/>)}
    {index===5 && <Phyllotaxis/>}
  </svg>
})

export function Rosette() {
  return <svg viewBox="-24 -24 48 48" fill="none" stroke="currentColor" aria-hidden="true" width="40" height="40">
    <circle r="17" strokeOpacity=".55" />
    {range(6).map(i => <ellipse key={i} rx="5.25" ry="21" transform={`rotate(${30*i})`} strokeWidth=".9"/>)}
    <circle r="3.5" fill="var(--color-ink)" />
  </svg>
}
