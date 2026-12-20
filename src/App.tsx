import { ProjectArt } from './ProjectArt'
import { useEffect, useRef, useState } from 'react'
import { buildProjectSvg, plans, type ProjectKind } from './workGraphic'

const mono = 'font-mono uppercase tracking-[0.1em]'
const D = (ms: number) => ({ '--d': `${ms}ms` }) as React.CSSProperties

// Keep the anchor itself stationary. Only its inner surface moves.
function Chapter({ id, children }: { id: string; children: React.ReactNode }) {
  return <section id={id} className="chapter">
    <div className="sheet">
      <Seam />
      <div className="chapterBody">{children}</div>
    </div>
  </section>
}

function Seam() {
  return <div className="seam" aria-hidden="true">
    <svg viewBox="-50 -50 100 100" fill="none" stroke="currentColor">
      <circle r="46" strokeDasharray="1 3.014" strokeWidth="5" />
      <circle r="40" />
      <g className="compass">
        {[0,45,90,135].map(angle => <path key={angle} transform={`rotate(${angle})`} d="M0 -36 5 0 0 36 -5 0Z" fill="currentColor" />)}
        <circle r="6" fill="#430f1a" />
      </g>
    </svg>
  </div>
}

function spot(e: React.MouseEvent<HTMLElement>) {
  const el = e.currentTarget, r = el.getBoundingClientRect()
  el.style.setProperty('--sx', `${e.clientX - r.left}px`); el.style.setProperty('--sy', `${e.clientY - r.top}px`)
}
function Pill({ children }: { children: React.ReactNode }) {
  return <span className={`${mono} inline-block material text-[11px] text-fg/80 transition-colors hover:border-glow hover:text-fg`}>{children}</span>
}

function Head({ k, title, note }: { k: string; title: string; note?: string }) {
  return (
    <div className="chapterTitle mb-12 md:mb-16">
      <div className={`${mono} mb-5 flex items-center gap-3 text-[11px] text-glow`}><span>{k}</span><span className="h-px w-12 bg-line" /></div>
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <h2 className="text-fg">{title}</h2>
        {note && <p className="max-w-sm text-[13px]">{note}</p>}
      </div>
    </div>
  )
}

function Diagram({ nodes, fig, hot }: { nodes: string[]; fig: string; hot: number[] }) {
  return (
    <div onMouseMove={spot} className="spot in rounded-sm border border-line bg-L1/80 p-5 backdrop-blur md:p-7">
      <div className={`${mono} mb-5 flex justify-between text-[10px]`}><span>{fig}</span><span className="text-glow">Highlighted steps are my work</span></div>
      <ol>
        {nodes.map((n, i) => (
          <li key={n} style={{ '--i': i } as React.CSSProperties} className="node relative flex items-center gap-4 py-2.5">
            {i < nodes.length - 1 && <span className="flow" />}
            <span className={`${mono} grid h-6 w-6 place-items-center rounded-full border text-[9px] ${hot.includes(i) ? 'border-glow bg-red text-white' : 'border-line text-mute'}`}>{i + 1}</span>
            <span className="flex-1 rounded-sm border border-line bg-L2 px-3 py-2 text-sm text-fg transition-all hover:translate-x-1 hover:border-glow/60">{n}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

type Status = 'Complete' | 'In process' | 'Retired'
function Project(p: { art: ProjectKind; status: Status; n: string; title: string; sub: string; nodes: string[]; problem: string; craft: string; outcome: string; stack: string[]; hot?: number[] }) {
  const [expanded, setExpanded] = useState(false)
  const plate = expanded && <DiagramPlate which={p.art} label={p.title + ' architecture'} />
  return (
    <article className="project">
      <div className="projectFace">
        <ProjectArt kind={p.art} />
        <div className="projectInfo">
          <div className="edition">Study {["I","II","III"][Number(p.n)-1]} &nbsp; · &nbsp; {p.status}</div>
          <h3>{p.title}</h3>
          <p>{p.outcome}</p>
          <div className="flex flex-wrap gap-2">{p.stack.map(s => <Pill key={s}>{s}</Pill>)}</div>
          <div className="projectActions">
            <button aria-expanded={expanded} aria-controls={p.art} onClick={() => setExpanded(!expanded)}>
              {expanded ? 'Close case study' : 'Explore case study'} <span aria-hidden="true">+</span>
            </button>
            {p.art === 'mri' && <a href={`${import.meta.env.BASE_URL}work-mri.svg`} target="_blank" rel="noopener">
              View SVG diagram <span aria-hidden="true">↗</span>
            </a>}
          </div>
        </div>
      </div>
      <div className={'faq-body' + (expanded ? ' open' : '')} id={p.art} inert={!expanded}>
        <div className="overflow-hidden">
          {p.art === 'mri' && plate}
          <div className="case">
            <div>
              <h4>{p.sub}</h4>
              <strong>Challenge</strong><p>{p.problem}</p>
              <strong>Approach</strong><p>{p.craft}</p>
            </div>
            <Diagram nodes={p.nodes} fig={`FIG. 0${p.n}`} hot={p.hot ?? [1, 2, 3]} />
          </div>
          {p.art !== 'mri' && plate}
        </div>
      </div>
    </article>
  )
}

const jobs = [
  ['Growth Wizzards', 'Freelance AI Engineer', '02/2026 — Now', 'Remote', 'Internal AI system and end-to-end pipeline design aligned with the EU AI Act; workflow automation, documentation and responsible-AI guidelines.'],
  ['MICCAI', 'Research Mentee', '08/2025 — 01/2026', 'Remote', 'Medical imaging AI research: synthetic MRI generation with diffusion models to address data scarcity.'],
  ['Stema Pro', 'Python Instructor', '06/2025 — 09/2025', 'Damascus', 'Project-based Python instruction and algorithmic problem-solving; talks on realistic uses and limits of AI in education; curriculum and assessment design.'],
]

const feats = [
  ['Model', 'NLP & Machine Learning', 'Classical ML algorithms through to transformer fine-tuning, built for dependable outputs.'],
  ['Fine-tune', 'LLM Fine-Tuning', 'LoRA adaptation of GPT-2, T5 and Flan-T5 for narrative and lyric generation.'],
  ['Reinforce', 'Reinforcement Learning', 'PPO and DQN with fuzzy logic for adaptive difficulty and balancing.'],
  ['Automate', 'Workflow Automation', 'Agent and pipeline design with CrewAI, prompt engineering and documentation.'],
  ['Deploy', 'AI Cloud Infrastructure', 'Containerised, Linux-based services behind FastAPI, ready for the cloud.'],
  ['Generate', 'Diffusion Research', 'Synthetic medical imagery with diffusion models, via ComfyUI and PyTorch.'],
]

const matrix = [
  ['Languages', ['Python', 'C#', 'C++', 'Java']],
  ['Frameworks & Libraries', ['PyTorch', 'TensorFlow', 'CrewAI', 'Laravel', 'ASP.NET', 'React', 'Flutter']],
  ['Tools & Platforms', ['ComfyUI', 'Docker', 'Linux OS', 'Canva']],
  ['ML / AI Specialties', ['ML Algorithms', 'LLM Fine-Tuning', 'Reinforcement Learning', 'Prompt Engineering']],
] as const

function DiagramPlate({ which, label }: { which: ProjectKind; label: string }) {
  const notes = plans[which].notes
  const [wide, setWide] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(min-width: 900px)').matches)
  useEffect(() => {
    const mq = matchMedia('(min-width: 900px)')
    const f = () => setWide(mq.matches)
    mq.addEventListener('change', f)
    return () => mq.removeEventListener('change', f)
  }, [])
  return (
    <figure className="plate">
      <figcaption>{label}</figcaption>
      <div dangerouslySetInnerHTML={{ __html: buildProjectSvg(which, wide ? 'wide' : 'narrow') }} />
      {notes.length > 0 && <div className="notes">
        {notes.map(([heading, detail]) => <div key={heading}><h5>{heading}</h5><p>{detail}</p></div>)}
      </div>}
    </figure>
  )
}

function Copy({ text, label }: { text: string; label: string }) {
  const [message, setMessage] = useState(label)
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setMessage('Copied')
    } catch {
      setMessage('Select to copy')
    }
    setTimeout(() => setMessage(label), 2000)
  }
  return <button aria-live="polite" onClick={copy}>{message}</button>
}

export default function App() {
  const progress = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState('')
  const [open, setOpen] = useState(false)
  const art = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('section[id], footer[id]'))
    const last = sections.map(() => -1)
    const update = () => {
      const height = innerHeight
      const max = document.documentElement.scrollHeight - height
      const scroll = window.scrollY
      // Read all geometry before writing styles. Each boundary controls both neighbours.
      const offsets = sections.map(section => section.getBoundingClientRect().top)
      let current = 'top'
      if (progress.current) {
        progress.current.style.transform = `scaleX(${scroll / Math.max(1, max)})`
        progress.current.toggleAttribute('data-scrolled', scroll > 24)
      }
      offsets.forEach((top, index) => {
        if (top <= height * .42) current = sections[index].id
        if (!index) return
        const fraction = Math.min(1, Math.max(0, 1 - top / height))
        if (last[index] === fraction) return
        last[index] = fraction
        sections[index].style.setProperty('--enter', String(fraction))
        sections[index - 1].style.setProperty('--leave', String(fraction))
      })
      setActive(scroll >= max - 2 ? 'contact' : current)
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    const resize = new ResizeObserver(update)
    resize.observe(document.body)
    update()
    window.addEventListener('keydown', escape)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      resize.disconnect()
      window.removeEventListener('keydown', escape)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  const links = ['Practice', 'Work', 'Experience', 'Stack', 'Contact']
  return (
    <div className="min-h-screen bg-ink">
      <header className={open ? 'solid' : undefined}>
        <a href="#top" className="brand" onClick={() => setOpen(false)}>
          <img src={`${import.meta.env.BASE_URL}owl.svg`} alt="" width="44" height="44" /> Zain Al-Abideen Ali
        </a>
        <nav id="navigation" className={open ? 'expanded' : ''}>
          {links.map(l => <a key={l} href={`#${l.toLowerCase()}`} aria-current={active === l.toLowerCase() ? 'location' : undefined} onClick={() => setOpen(false)}>{l}</a>)}
        </nav>
        <span className="available"><i />Available for work</span>
        <button aria-controls="navigation" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Close ×' : 'Menu ☰'}</button>
        <div className="progress" ref={progress} />
      </header>

      <main onClick={() => setOpen(false)}>
        <section id="top">
        <div className="heroPanel" onPointerMove={e => {
          if (e.pointerType === 'mouse' && art.current) {
            art.current.style.setProperty('--x', `${(e.clientX / innerWidth - .5) * -24}px`)
            art.current.style.setProperty('--y', `${(e.clientY / innerHeight - .5) * -16}px`)
          }
        }}>
          <div className="art" ref={art} aria-hidden="true">
            <img src={`${import.meta.env.BASE_URL}pallas.webp`} alt="" fetchPriority="high" onLoad={e => e.currentTarget.classList.add('loaded')} />

          </div>
          <div className="intro">
            <div className="role fade">Artificial Intelligence Engineer</div>
            <h1 aria-label="Zain Al-Abideen Ali">{['Zain', 'Al-Abideen Ali'].map((line,i) =>
              <span className="mask" key={line}><span style={D(90+i*130)}>{line}</span></span>
            )}</h1>
            <p className="fade" style={D(380)}>I design and build AI systems, from fine-tuning language models to deploying them in the cloud.</p>
            <div className="actions fade" style={D(500)}>
              <a className="btn" href="#work">Selected work <span>↓</span></a>
              <a className="btn" href="#contact">Contact me <span>↗</span></a>
            </div>
          </div>
          <div className="rail">
            <a href="https://github.com/OMOIKANE47">GitHub ↗</a>
            <a href="https://www.linkedin.com/in/zain-al-abideen-ali-ba225a228">LinkedIn ↗</a>
            <a href="#practice">Scroll to explore <span>↓</span></a>
          </div>
        </div>
        </section>

      {/* FEATURES */}
      <Chapter id="practice">
        <Head k="I   /   Practice" title="My practice" note="B.Sc. in Information Technology Engineering, AI specialization, Arab International University. Arabic (native) and English (proficient)." />
        <div className="disciplines">
          {feats.map(([k, t, d]) => (
            <div key={k} className="bg-ink">
              <div onMouseMove={spot} className="cell h-full p-7 md:p-9">
                <div className={`${mono} text-[11px] text-glow`}>{k}</div>
                <h3 className="mt-14 text-3xl text-fg md:mt-20">{t}</h3>
                <p className="mt-4 text-[13px]">{d}</p>
              </div>
            </div>
          ))}
        </div>
      </Chapter>

      {/* WORK */}
      <Chapter id="work">
        <Head k="II   /   Work" title="Selected work" />
        <Project art="story" status="Complete" n="1" title="Story Master" sub="AI-Powered Campaign Builder & Marketplace"
          hot={[1, 2, 3]} nodes={['DM prompt via Laravel web app', 'FastAPI REST layer', 'LoRA GPT-2 / T5 / Flan-T5 + prompt modules', 'PPO · DQN + fuzzy encounter balancer', 'Campaign marketplace']}
          problem="Tabletop D&D campaigns demand constant narrative invention and encounters that stay balanced as players adapt."
          craft="A narrative agent on LoRA fine-tuned GPT-2, T5 and Flan-T5, with PPO and DQN reinforcement learning plus fuzzy logic for dynamic encounter balancing and adaptive difficulty. Served by a FastAPI REST backend with prompt-engineering modules."
          outcome="A campaign builder and marketplace that generates coherent stories and tunes the challenge to the table in real time."
          stack={['LoRA', 'GPT-2', 'T5', 'Flan-T5', 'PPO', 'DQN', 'Fuzzy Logic', 'FastAPI']} />
        <Project art="virtuoso" status="Complete" n="2" title="Virtuoso" sub="Music creation and sharing"
          hot={[0, 2, 4]} nodes={['Scrapers: yt-dlp · Spotify · Genius', 'Song and lyric corpus', 'GPT-2 lyrics fine-tune', 'Flask AI server behind Laravel API', 'React Native app + social layer']}
          problem="Making music takes time, skill and money, and social platforms offer no easy way to create AI-generated music and share it."
          craft="Custom web-scraping pipelines build the lyric corpus, GPT-2 is fine-tuned for lyric generation, and sharing and collaboration features sit inside a mobile-first interface."
          outcome="A mobile-first app where users turn a text prompt into music and lyrics, then post it, get likes and comments, and add friends."
          stack={['Web Scraping', 'GPT-2', 'Fine-Tuning', 'React Native', 'Social Layer']} />
        <Project art="mri" status="Retired" n="3" title="MRI Augmentation" sub="Conditional Diffusion-based Brain MRI Augmentation for Rare Tumor and Lesion Synthesis"
          nodes={['Brain MRI scans', 'Tumor / lesion conditioning', 'Conditional diffusion model', 'Synthetic MRI', 'Augmented dataset']}
          problem="Rare brain tumors and lesions are scarce in medical imaging datasets, which limits how well models can learn to detect them."
          craft="A conditional diffusion model that generates synthetic brain MRI images of rare tumor and lesion types, used to augment training data."
          outcome="Explored synthetic brain MRI generation to build a larger, more balanced dataset for rare cases, building on the diffusion research started with MICCAI. No longer in active development."
          stack={['Diffusion Models', 'Conditional Generation', 'Medical Imaging', 'MRI', 'PyTorch']} />
      </Chapter>

      {/* EXPERIENCE */}
      <Chapter id="experience">
        <Head k="III   /   Experience" title="Experience & research" />
        <div className="timeline">
          {jobs.map(([org, role, date, loc, impact]) => (
            <div key={org} className="position">
              <div>{date}<br/>{loc}</div>
              <h3>{org}<small>{role}</small></h3>
              <p>{impact}</p>
            </div>
          ))}
        </div>
      </Chapter>

      {/* STACK */}
      <Chapter id="stack">
        <Head k="IV   /   Stack" title="Tools & techniques" />
        {matrix.map(([cat, items]) => (
          <div key={cat} className="skillLine">
            <h3>{cat}</h3>
            <div className="flex flex-wrap gap-2">{items.map(s => <Pill key={s}>{s}</Pill>)}</div>
          </div>
        ))}
      </Chapter>

      </main>

      <footer id="contact" onMouseMove={spot}>
        <Seam />
        <div className="invitation">
          <img className="portrait" src={`${import.meta.env.BASE_URL}athenas-owl.webp`} loading="lazy" alt="" />
          <div className="contactIntro">
            <div className={mono}>V   /   Contact</div>
            <h2>Get in touch</h2>
            <p>Available for AI engineering, language model projects and research collaborations.</p>
            <a className="btn" href="mailto:zeinali201924@gmail.com">Send an email <span>↗</span></a>
          </div>
        </div>
        <div className="directory">
          <div className="signature" aria-hidden="true">
            {'Zain Al-Abideen Ali'.split('').map((letter,i) => <span key={i} style={{ animationRangeStart: `entry ${i*2}%` }}>{letter}</span>)}
          </div>
          <div className="columns">
            <div><h3>AI Engineer</h3><p>Available for work</p><p>Remote &amp; on-site</p></div>
            <div><h3>Contact</h3>
              <div><a href="mailto:zeinali201924@gmail.com">zeinali201924@gmail.com</a> <Copy text="zeinali201924@gmail.com" label="Copy" /></div>
              <div><a href="tel:+963957881908">+963 957 881908</a> <Copy text="+963 957 881908" label="Copy" /></div>
            </div>
            <div><h3>Explore</h3><nav>{links.slice(0,-1).map(l => <a key={l} href={'#'+l.toLowerCase()}>{l}</a>)}</nav></div>
            <div><h3>Connect</h3>
              <a href="https://github.com/OMOIKANE47">GitHub ↗</a>
              <a href="https://www.linkedin.com/in/zain-al-abideen-ali-ba225a228">LinkedIn ↗</a>
            </div>
          </div>
          <div className="credits"><span>© 2026 Zain Al-Abideen Ali</span><a href="#top">Back to top ↑</a></div>
        </div>
      </footer>
    </div>
  )
}
