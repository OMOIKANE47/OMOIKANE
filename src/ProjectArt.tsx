import { memo } from 'react'

type Art = 'story' | 'virtuoso' | 'mri'
const sequence = (n: number) => Array.from({ length: n }, (_, i) => i)

function Die() {
  return <>
    <g className="orbit" strokeDasharray="1 9" strokeWidth="5">
      <circle r="147" /><circle r="164" strokeDasharray="48 120" strokeWidth="1" />
    </g>
    <path d="M0 -126 110 -63 110 63 0 126 -110 63 -110 -63Z" fill="#260610" />
    <path d="M0 -78 68 39 -68 39Z" fill="#ff344d" fillOpacity=".45" />
    <path d="M0 -126 68 39 110 -63 0 -78 -110 -63 -68 39 0 -126M-110 63 -68 39 0 126 68 39 110 63 0 126Z" fill="#ff153c" fillOpacity=".19" />
    <path d="M0 -126V-78M-110 -63 0 126 110 -63M-110 63 0 -78 110 63" opacity=".54"/>
    <text y="15" textAnchor="middle" fill="#fff5e8" stroke="none" fontFamily="Anton" fontSize="44">20</text>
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
  return <>{[-1,1].map(side => <g key={side} transform={`scale(${side} 1)`}>
    {sequence(23).map(i => <path key={i} transform={`translate(${i*1.65} 0) scale(${1-i*.039})`}
      d="M5 -104 C8 -163 67 -133 78 -96 C105 -96 121 -30 105 -9 C133 16 108 81 85 80 C76 130 23 148 10 110 Q-2 86 13 44 Q27 17 6 -6 Z" />)}
  </g>)}
  <g className="sweep"><path d="M-174 0H174" stroke="white"/><circle cx="174" r="3" fill="white"/></g></>
}

export const ProjectArt = memo(function ProjectArt({ kind }: { kind: Art }) {
  return <div className="illustration" aria-hidden="true" onPointerMove={e => {
    const el = e.currentTarget
    const box = el.getBoundingClientRect()
    el.style.setProperty('--tilt', ((e.clientX-box.left)/box.width-.5)*24+'deg')
    el.style.setProperty('--pitch', (.5-(e.clientY-box.top)/box.height)*18+'deg')
  }} onPointerLeave={e => {
    e.currentTarget.style.removeProperty('--tilt')
    e.currentTarget.style.removeProperty('--pitch')
  }}>
    <svg viewBox="-270 -190 540 380" fill="none" stroke="#ff9a97" strokeWidth="1.2">
      {kind === 'story' ? <Die/> : kind === 'virtuoso' ? <Sound/> : <Scan/>}
    </svg>
    <span>{kind === 'story' ? '01 / Encounter balancing' : kind === 'virtuoso' ? '02 / Lyric generation' : '03 / Synthetic imaging'}</span>
  </div>
})
