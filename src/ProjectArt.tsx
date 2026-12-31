import { memo } from 'react'

type Art = 'story' | 'virtuoso' | 'mri'
const sequence = (n: number) => Array.from({ length: n }, (_, i) => i)

function Dial() {
  return <g className="dial" stroke="var(--color-glow)">
    <circle r="175" strokeOpacity=".35" strokeWidth=".7" />
    <circle r="167" strokeDasharray="1 3.372" strokeWidth="6" strokeOpacity=".75" />
    <circle r="158" strokeWidth=".75" />
    {sequence(12).map(i => <g key={i} transform={`rotate(${i * 30})`}>
      <path d="M0 -179 3 -167 0 -151 -3 -167Z" fill="var(--color-glow)" strokeWidth=".5"/>
      <path d="M-40 -145 Q0 -159 40 -145" strokeOpacity=".5" strokeWidth=".7"/>
    </g>)}
  </g>
}

function Die() {
  // Nine facets surround the face of the twenty-sided die.
  const facets = [
    'M0 -128 111 -64 0 -92Z','M0 -92 111 -64 80 46Z','M111 -64 111 64 80 46Z',
    'M111 64 0 128 80 46Z','M0 128 -80 46 80 46Z','M-111 64 0 128 -80 46Z',
    'M-111 -64 -111 64 -80 46Z','M0 -92 -111 -64 -80 46Z','M0 -128 -111 -64 0 -92Z',
  ]
  return <>
    <defs>
      <linearGradient id="garnet" x1="0" x2=".8" y2="1">
        <stop stopColor="var(--color-glow)"/><stop offset=".23" stopColor="var(--color-ruby)"/>
        <stop offset=".65" stopColor="var(--color-burgundy)"/><stop offset="1" stopColor="var(--color-L1)"/>
      </linearGradient>
      <pattern id="etch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
        <path d="M0 0V4" stroke="var(--color-light)" strokeWidth=".8" />
      </pattern>
    </defs>
    <Dial/>
    <g stroke="url(#story-gold)" strokeWidth="1.6" strokeLinejoin="round">
      {facets.map((d,i) => <g key={d}>
        <path d={d} fill="url(#garnet)"/>
        <path d={d} fill={i%3 === 1 ? 'url(#etch)' : 'var(--color-L1)'} opacity={[.25,.4,.66][i%3]} />
      </g>)}
      <path d="M0 -92 80 46 -80 46Z" fill="var(--color-wine)"/>
      <path d="M0 -76 66 38 -66 38Z" strokeWidth=".8" />
    </g>
    <path d="M0 -54 3 -40 10 -37 3 -35 0 -24 -3 -35 -10 -37 -3 -40Z" fill="var(--color-glow)" stroke="none"/>
    <text y="23" textAnchor="middle" fill="url(#story-gold)" stroke="none" fontFamily="Marcellus,serif" fontSize="46">20</text>
    <g className="glint" fill="var(--color-fg)" stroke="none">
      <path d="M-111 -87Q-110 -65 -94 -64Q-110 -63 -111 -41Q-112 -63 -128 -64Q-112 -65 -111 -87"/>
    </g>
  </>
}

function Sound() {
  return <>{sequence(39).map(i => {
    const y = (i - 19) * 5
    return <path className="wave" key={i} style={{animationDelay: i * -.09 + 's'}}
      d={`M-300 0 C-160 ${y} -175 ${-195+y} -65 ${y*.55} S60 ${175-y*2} 135 ${-y*.7} Q200 ${-104+y} 300 0`} />
  })}</>
}

function Scan() {
  return <>
    <circle r="164" strokeOpacity=".6"/>
    <circle r="158" strokeWidth=".6"/>
    <g className="orbit">
      {sequence(120).map(i => <path key={i} transform={`rotate(${i*3})`}
        strokeWidth={i%10 ? 1 : 2.2} d={i%10 ? 'M0 -156v4' : 'M0 -156v12'} />)}
    </g>
    {[-1,1].map(side => <g key={side} transform={`scale(${side} 1)`}>
      {sequence(23).map(i => <path key={i} transform={`translate(${i*1.65} 0) scale(${1-i*.039})`}
        d="M5 -104 C8 -163 67 -133 78 -96 C105 -96 121 -30 105 -9 C133 16 108 81 85 80 C76 130 23 148 10 110 Q-2 86 13 44 Q27 17 6 -6 Z" />)}
    </g>)}
  </>
}

export const ProjectArt = memo(function ProjectArt({ kind }: { kind: Art }) {
  return <div className="illustration" aria-hidden="true" onPointerMove={e => {
    if (e.pointerType !== 'mouse') return
    const el = e.currentTarget
    const box = el.getBoundingClientRect()
    el.style.setProperty('--tilt', ((e.clientX-box.left)/box.width-.5)*18+'deg')
    el.style.setProperty('--pitch', (.5-(e.clientY-box.top)/box.height)*15+'deg')
  }} onPointerLeave={e => {
    e.currentTarget.style.removeProperty('--tilt')
    e.currentTarget.style.removeProperty('--pitch')
  }}>
    <svg viewBox="-270 -190 540 380" fill="none" stroke={kind === 'story' ? 'url(#story-gold)' : 'var(--color-glow)'} strokeWidth="1.2">
      {kind === 'story' && <defs>
        <linearGradient id="story-gold" gradientUnits="userSpaceOnUse" x1="-140" y1="-80" x2="139" y2="92">
          {['var(--color-bronze)','var(--color-light)','var(--color-glow)','var(--color-light)','var(--color-bronze)'].map((stopColor,i) =>
            <stop key={i} offset={i*.25} stopColor={stopColor} />)}
        </linearGradient>
      </defs>}
      {[-1,1].flatMap(x => [-1,1].map(y => <g key={x+','+y} transform={`scale(${x} ${y})`} stroke="var(--color-glow)" strokeOpacity=".8">
        <path d="M179 164H256M236 184V107M236 129a35 35 0 0 0-35 35" strokeWidth=".8"/>
        <path d="M236 147 239 161 253 164 239 167 236 181 233 167 219 164 233 161Z" fill="var(--color-glow)" stroke="none"/>
        <circle cx="236" cy="164" r="9" strokeWidth=".9"/>
      </g>))}
      {kind === 'story' ? <Die/> : kind === 'virtuoso' ? <Sound/> : <Scan/>}
    </svg>
  </div>
})
