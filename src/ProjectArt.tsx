import { memo } from 'react'

type Art = 'story' | 'virtuoso' | 'mri'
const sequence = (n: number) => Array.from({ length: n }, (_, i) => i)

function Dial() {
  return <g className="dial" stroke="#e1be7a">
    <circle r="175" strokeOpacity=".35" strokeWidth=".7" />
    <circle r="167" strokeDasharray="1 3.372" strokeWidth="6" strokeOpacity=".75" />
    <circle r="158" strokeWidth=".75" />
    {sequence(12).map(i => <g key={i} transform={`rotate(${i * 30})`}>
      <path d="M0 -179 3 -167 0 -151 -3 -167Z" fill="#e6c587" strokeWidth=".5"/>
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
        <stop stopColor="#e9b172"/><stop offset=".23" stopColor="#a73b3f"/>
        <stop offset=".65" stopColor="#600f21"/><stop offset="1" stopColor="#1f0810"/>
      </linearGradient>
      <pattern id="etch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
        <path d="M0 0V4" stroke="#ffe0a2" strokeWidth=".8" />
      </pattern>
    </defs>
    <Dial/>
    <g stroke="url(#story-gold)" strokeWidth="1.6" strokeLinejoin="round">
      {facets.map((d,i) => <g key={d}>
        <path d={d} fill="url(#garnet)"/>
        <path d={d} fill={i%3 === 1 ? 'url(#etch)' : '#1c0310'} opacity={[.25,.4,.66][i%3]} />
      </g>)}
      <path d="M0 -92 80 46 -80 46Z" fill="#360a16"/>
      <path d="M0 -76 66 38 -66 38Z" strokeWidth=".8" />
    </g>
    <path d="M0 -54 3 -40 10 -37 3 -35 0 -24 -3 -35 -10 -37 -3 -40Z" fill="#e4bd7a" stroke="none"/>
    <text y="23" textAnchor="middle" fill="url(#story-gold)" stroke="none" fontFamily="Marcellus,serif" fontSize="46">20</text>
    <g className="glint" fill="#fff3cd" stroke="none">
      <path d="M-111 -87Q-110 -65 -94 -64Q-110 -63 -111 -41Q-112 -63 -128 -64Q-112 -65 -111 -87"/>
    </g>
  </>
}

function Sound() {
  return <>
    <g stroke="#c89a5c" strokeOpacity=".38" strokeWidth=".75">
      <circle r="148"/><circle r="140" strokeDasharray="1 4" strokeWidth="4"/>
      <path d="M-250 0H250M0 -156V156" strokeDasharray="1 7" />
    </g>
    {[-1,1].map(side => <g key={side} transform={`scale(1 ${side})`}>
      {sequence(32).map(i => {
        const a = i / 31
        const height = 37 + 121*a
        return <path className="wave" key={i}
          stroke={side === 1 ? 'url(#virtuoso-gold)' : '#e19774'}
          opacity={side === 1 ? .9 : .55} strokeWidth={i%8 ? 1 : 1.8}
          style={{animationDelay: (i * -.094 + side * .62) + 's'}}
          d={`M-262 0 C-185 0 -173 ${-height} -111 ${-height*.68} S-32 ${height} 49 ${height*.67} S141 ${-height*1.17} 202 ${-height*.19} Q225 0 262 0`} />
      })}
    </g>)}
    <g fill="#f3d9a5" stroke="none">
      {sequence(55).map(i => {
        const h = 2 + 25*Math.cos(i*.37)**2*Math.sin(i*Math.PI/54)**2
        return <path key={i} d={`M${(i-27)*9} ${-h}l1.5 ${h} -1.5 ${h} -1.5 ${-h}Z`} />
      })}
    </g>
  </>
}

function Scan() {
  // Engraved cerebral folds in a stylised axial view.
  const outline = 'M6 -99Q7 -138 43 -127Q67 -124 76 -98Q98 -93 98 -68Q117 -54 109 -26Q124 -3 110 17Q117 48 94 62Q97 92 70 99Q59 127 32 126Q6 126 7 99L11 55Q17 32 8 13Q1 -10 8 -35Z'
  const folds = [
    'M16 -91Q20 -124 43 -116T63 -85Q60 -74 72 -68',
    'M22 -65Q11 -84 32 -96T50 -81Q34 -77 33 -61T15 -41',
    'M74 -98Q70 -86 82 -81T87 -53Q84 -37 71 -40T53 -58Q53 -65 45 -68',
    'M98 -68Q94 -57 99 -45T85 -23Q63 -16 61 -5',
    'M109 -26Q93 -21 96 -9T90 10Q75 15 77 30',
    'M110 17Q102 5 97 24T72 45Q60 47 62 68',
    'M94 62Q77 50 76 72T52 85Q36 81 36 95T54 104',
    'M70 99Q41 122 24 106T29 74Q44 67 34 49',
    'M16 87Q13 65 23 61M42 -49Q21 -29 25 -15M20 6Q18 20 29 24',
  ]
  return <>
    <Dial/>
    {[-1,1].map(side => <g key={side} transform={`scale(${side} 1)`} strokeLinecap="round">
      <path d={outline} fill="#631e2d" strokeWidth="2" />
      {[.93,.84,.74,.62,.51].map(scale => <path key={scale} d={outline}
        transform={`translate(${(1-scale)*54} 0) scale(${scale})`} strokeOpacity=".23" />)}
      {folds.map(d => <g key={d}>
        <path d={d} stroke="#280812" strokeWidth="8"/>
        <path d={d} strokeWidth="1.6"/>
      </g>)}
      <path d="M16 -26Q43 -58 51 -28Q54 -17 43 -4Q32 15 51 39Q55 66 43 48Q13 25 24 0Q35 -22 16 -26Z" fill="#210912" strokeWidth="1.6"/>
    </g>)}
    <g className="slice">
      <path d="M-137 0H137" stroke="#f8e6bf" strokeWidth=".8"/>
      <path d="M-142 -4l6 4 -6 4M142 -4l-6 4 6 4" fill="#edd6a4"/>
    </g>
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
    <svg viewBox="-270 -190 540 380" fill="none" stroke={`url(#${kind}-gold)`} strokeWidth="1.2">
      <defs>
        <linearGradient id={kind+'-gold'} gradientUnits="userSpaceOnUse" x1="-140" y1="-80" x2="139" y2="92">
          {['#b7894d','#fff0bc','#d09b52','#ffe1a0','#b48953'].map((stopColor,i) =>
            <stop key={i} offset={i*.25} stopColor={stopColor} />)}
        </linearGradient>
      </defs>
      {[-1,1].flatMap(x => [-1,1].map(y => <g key={x+','+y} transform={`scale(${x} ${y})`} stroke="#dbb978" strokeOpacity=".7">
        <path d="M181 178H250V111 M213 178V162H235V140H250" strokeWidth=".8"/>
        <path d="M231 147Q203 150 184 174Q196 148 231 147M220 125Q227 139 231 147Q218 141 220 125" fill="#c69a5e"/>
      </g>))}
      {kind === 'story' ? <Die/> : kind === 'virtuoso' ? <Sound/> : <Scan/>}
    </svg>
  </div>
})
