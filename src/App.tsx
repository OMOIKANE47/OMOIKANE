import { useEffect, useRef, useState } from 'react'
import { buildProjectSvg } from './workGraphic'

const mono = 'font-mono uppercase tracking-[0.1em]'
const D = (ms: number) => ({ '--d': `${ms}ms` }) as React.CSSProperties

function useIn<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [on, setOn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect() } }, { threshold: 0, rootMargin: '0px 0px -5% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return [ref, on] as const
}


function spot(e: React.MouseEvent<HTMLElement>) {
  const el = e.currentTarget, r = el.getBoundingClientRect()
  el.style.setProperty('--sx', `${e.clientX - r.left}px`); el.style.setProperty('--sy', `${e.clientY - r.top}px`)
}
function Rv({ children, className = '', d = 0 }: { children: React.ReactNode; d?: number; className?: string }) {
  const [ref, visible] = useIn<HTMLDivElement>()
  return <div ref={ref} style={D(d)} className={`reveal ${visible ? 'entered' : ''} ${className}`}>{children}</div>
}

function Pill({ children }: { children: React.ReactNode }) {
  return <span className={`${mono} inline-block rounded-full border border-line px-3 py-1 text-[10px] text-fg/80 transition-colors hover:border-glow hover:text-fg`}>{children}</span>
}

function Head({ k, title, note }: { k: string; title: string; note?: string }) {
  return (
    <Rv className="mb-12 md:mb-16">
      <div className={`${mono} mb-5 flex items-center gap-3 text-[11px] text-glow`}><span>{k}</span><span className="h-px w-12 bg-line" /></div>
      <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <h2 className="text-5xl text-fg md:text-[72px]">{title.split(" ").map((w, i) => <span key={i} className="mask mr-[.25em]"><span className="hd" style={D(i * 90)}>{w}</span></span>)}</h2>
        {note && <p className="max-w-sm text-[13px]">{note}</p>}
      </div>
    </Rv>
  )
}

function Diagram({ nodes, fig, hot }: { nodes: string[]; fig: string; hot: number[] }) {
  return (
    <div onMouseMove={spot} className="spot in rounded-2xl border border-line bg-L1/80 p-5 backdrop-blur md:p-7">
      <div className={`${mono} mb-5 flex justify-between text-[10px]`}><span>{fig}</span><span className="text-glow">● red = my work</span></div>
      <ol>
        {nodes.map((n, i) => (
          <li key={n} style={{ '--i': i } as React.CSSProperties} className="node relative flex items-center gap-4 py-2.5">
            {i < nodes.length - 1 && <span className="flow" />}
            <span className={`${mono} grid h-6 w-6 place-items-center rounded-full border text-[9px] ${hot.includes(i) ? 'border-red bg-red text-white' : 'border-line text-mute'}`}>{i + 1}</span>
            <span className="flex-1 rounded-lg border border-line bg-L2 px-3 py-2 text-sm text-fg transition-all hover:translate-x-1 hover:border-glow/60">{n}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

type Status = 'Complete' | 'In process' | 'Retired'
function StatusBadge({ s }: { s: Status }) {
  const tone = s === 'Complete' ? 'border-glow/60 text-fg' : s === 'In process' ? 'border-[#2d4a8a] bg-L3 text-fg' : 'border-line text-mute'
  const dot = s === 'Complete' ? 'bg-glow' : s === 'In process' ? 'bg-[#6f93e6]' : 'border border-mute'
  return (
    <span className={`${mono} inline-flex items-center gap-2 rounded-full border px-3 py-1 text-[10px] ${tone}`}>
      <span className="relative flex h-1.5 w-1.5">
        {s === 'In process' && <span className="absolute h-full w-full animate-ping rounded-full bg-[#6f93e6] opacity-70" />}
        <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />
      </span>
      {s}
    </span>
  )
}

function Project(p: { art: 'story' | 'virtuoso' | 'mri'; status: Status; n: string; title: string; sub: string; nodes: string[]; problem: string; craft: string; outcome: string; stack: string[]; hot?: number[] }) {
  return (
    <Rv>
      <article className="grid grid-cols-12 gap-x-6 gap-y-8 border-t border-line py-14 md:py-20">
        <div className="col-span-12 md:col-span-6">
          <div className="flex flex-wrap items-center gap-3"><span className={`${mono} text-[11px] text-glow`}>#{p.n} Case study</span><StatusBadge s={p.status} /></div>
          <h3 className="mt-5 text-5xl text-fg md:text-[72px]">{p.title}</h3>
          <p className="mt-4 text-sm text-fg/70">{p.sub}</p>
          <div className="mt-8 flex flex-wrap gap-2">{p.stack.map((s) => <Pill key={s}>{s}</Pill>)}</div>
        </div>
        <div className="col-span-12 md:col-span-5 md:col-start-8"><Diagram nodes={p.nodes} fig={`FIG. 0${p.n}`} hot={p.hot ?? [2, 3]} /></div>
        {p.art !== 'mri' && <div className="col-span-12"><DiagramPlate which={p.art} label={`${p.title} architecture`} /></div>}
        <div className="col-span-12 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-3">
          {[['Problem', p.problem], ['Craft', p.craft], ['Outcome', p.outcome]].map(([k, v], i) => (
            <div key={k} onMouseMove={spot} className="cell bg-ink p-6 md:p-8">
              <div className={`${mono} mb-4 text-[11px] ${i === 2 ? 'text-glow' : ''}`}>0{i + 1} — {k}</div>
              <p className="text-[13px] leading-relaxed text-fg/80">{v}</p>
            </div>
          ))}
        </div>
      </article>
    </Rv>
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

function DiagramPlate({ which, label }: { which: 'virtuoso' | 'story'; label: string }) {
  const [wide, setWide] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(min-width: 900px)').matches)
  useEffect(() => {
    const mq = matchMedia('(min-width: 900px)')
    const f = () => setWide(mq.matches)
    mq.addEventListener('change', f)
    return () => mq.removeEventListener('change', f)
  }, [])
  const [ref, live] = useIn<HTMLDivElement>()
  return (
    <div ref={ref} className={`plate relative overflow-x-auto rounded-2xl border border-line bg-[#06060a] ${live ? 'live' : ''}`} aria-label={label}>
      <div className="min-w-[600px] [&>svg]:block [&>svg]:h-auto [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: buildProjectSvg(which, wide ? 'wide' : 'narrow') }} />
    </div>
  )
}

function Copy({ text, label }: { text: string; label: string }) {
  const [ok, setOk] = useState(false)
  return (
    <button onClick={() => { navigator.clipboard?.writeText(text); setOk(true); setTimeout(() => setOk(false), 1500) }}
      className={`${mono} text-[10px] text-glow`}>{ok ? 'Copied' : label}</button>
  )
}

export default function App() {
  const [p, setP] = useState(0)
  const [active, setActive] = useState('')
  const [open, setOpen] = useState(false)
  const art = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // The browser may resolve the initial fragment before React mounts.
    const target = document.getElementById(location.hash.slice(1))
    if (target) {
      target.scrollIntoView({ behavior: 'instant' })
    }
    const sections = document.querySelectorAll('section[id], footer[id]')
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight
      setP(scrollY / Math.max(1, max))
      let current = 'top'
      sections.forEach(section => {
        if (section.getBoundingClientRect().top <= innerHeight * .42) current = section.id
      })
      setActive(scrollY >= max - 2 ? 'contact' : current)
    }
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    update()
    window.addEventListener('keydown', escape)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('keydown', escape)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  const links = ['Practice', 'Work', 'Experience', 'Stack', 'Contact']
  return (
    <div className="min-h-screen bg-ink">
      <header className={p > .003 || open ? 'solid' : ''}>
        <a href="#top" className="brand" onClick={() => setOpen(false)}>
          <svg width="35" height="32" viewBox="0 0 35 32" fill="currentColor" aria-hidden="true">
            <path d="M6 2h29L14 23H4L18 9H0zM0 30l5-5h28l-5 5z"/>
          </svg> Omoikane
        </a>
        <nav id="navigation" className={open ? 'expanded' : ''}>
          {links.map(l => <a key={l} href={`#${l.toLowerCase()}`} aria-current={active === l.toLowerCase() ? 'location' : undefined} onClick={() => setOpen(false)}>{l}</a>)}
        </nav>
        <span className="available"><i />Available for work</span>
        <button aria-controls="navigation" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Close ×' : 'Menu ☰'}</button>
        <div className="progress" style={{ transform: `scaleX(${p})` }} />
      </header>

      <main onClick={() => setOpen(false)}>
        <section id="top" onPointerMove={e => {
          if (e.pointerType === 'mouse' && art.current) {
            art.current.style.setProperty('--x', `${(e.clientX / innerWidth - .5) * -24}px`)
            art.current.style.setProperty('--y', `${(e.clientY / innerHeight - .5) * -16}px`)
          }
        }}>
          <div className="art" ref={art} aria-hidden="true">
            <img src={`${import.meta.env.BASE_URL}athena.png`} alt="" fetchPriority="high" />
            {Array.from({length: 32}, (_, i) => <i key={i} style={{left: (i * 37 % 100) + '%', animationDelay: -i * .71 + 's', animationDuration: 7 + i % 8 + 's'}} />)}
          </div>
          <div className="intro">
            <div className="role fade">AI Engineer</div>
            <h1>{['Zain', 'Al-Abideen Ali'].map((line,i) =>
              <span className="mask" key={line}><span style={D(90+i*130)}>{line}{i === 1 && <b>.</b>}</span></span>
            )}</h1>
            <p className="fade" style={D(380)}>I build AI systems, from fine-tuned language models to machine learning pipelines that run in the cloud.</p>
            <div className="actions fade" style={D(500)}>
              <a className="btn" href="#work">View work <span>↓</span></a>
              <a className="btn" href="#contact">Get in touch <span>↗</span></a>
            </div>
          </div>
          <div className="rail">
            <a href="https://github.com/OMOIKANE47">GitHub ↗</a>
            <a href="https://www.linkedin.com/in/zain-al-abideen-ali-ba225a228">LinkedIn ↗</a>
            <a href="#practice">Scroll to explore <span>↓</span></a>
          </div>
        </section>

      {/* FEATURES */}
      <section id="practice" className="mx-auto max-w-[1440px] px-5 py-24 md:px-8 md:py-36">
        <Head k="01 — Practice" title="What I build" note="B.Sc. in Information Technology Engineering, AI specialization, Arab International University. Arabic (native) and English (proficient)." />
        <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-3">
          {feats.map(([k, t, d], i) => (
            <Rv key={k} d={i * 70} className="bg-ink">
              <div onMouseMove={spot} className="cell h-full p-7 md:p-9">
                <div className={`${mono} text-[11px] text-glow`}>#{i + 1} {k}</div>
                <h3 className="mt-14 text-3xl text-fg md:mt-20">{t}</h3>
                <p className="mt-4 text-[13px]">{d}</p>
              </div>
            </Rv>
          ))}
        </div>
      </section>

      {/* WORK */}
      <section id="work" className="mx-auto max-w-[1440px] scroll-mt-20 px-5 pb-24 md:px-8 md:pb-36">
        <Head k="02 — Work" title="Selected work" note="Three projects, each tagged complete, in process or retired, from problem through approach to outcome." />
        <Project art="story" status="Complete" n="1" title="Story Master" sub="AI-Powered Campaign Builder & Marketplace"
          hot={[1, 2, 3]} nodes={['DM prompt via Laravel web app', 'FastAPI REST layer', 'LoRA GPT-2 / T5 / Flan-T5 + prompt modules', 'PPO · DQN + fuzzy encounter balancer', 'Campaign marketplace']}
          problem="Tabletop D&D campaigns demand constant narrative invention and encounters that stay balanced as players adapt."
          craft="A narrative agent on LoRA fine-tuned GPT-2, T5 and Flan-T5, with PPO and DQN reinforcement learning plus fuzzy logic for dynamic encounter balancing and adaptive difficulty. Served by a FastAPI REST backend with prompt-engineering modules."
          outcome="A campaign builder and marketplace that generates coherent stories and tunes the challenge to the table in real time."
          stack={['LoRA', 'GPT-2', 'T5', 'Flan-T5', 'PPO', 'DQN', 'Fuzzy Logic', 'FastAPI']} />
        <Project art="virtuoso" status="Complete" n="2" title="Virtuoso" sub="AI & Social Media Mobile App"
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
      </section>

      {/* EXPERIENCE */}
      <section id="experience" className="mx-auto max-w-[1440px] scroll-mt-20 px-5 pb-24 md:px-8 md:pb-36">
        <Head k="03 — Experience" title="Experience & research" />
        <div className="overflow-hidden rounded-2xl border border-line">
          <div className="hidden grid-cols-12 gap-x-6 border-b border-line bg-L1 px-6 py-3 md:grid md:px-8">
            {[['Period', 'col-span-2'], ['Organisation', 'col-span-3'], ['Role', 'col-span-2'], ['Impact', 'col-span-5']].map(([h, c]) => <div key={h} className={`${mono} text-[10px] ${c}`}>{h}</div>)}
          </div>
          {jobs.map(([org, role, date, loc, impact]) => (
            <div key={org} onMouseMove={spot} className="cell grid grid-cols-12 gap-x-6 gap-y-3 border-b border-line px-6 py-8 last:border-b-0 md:px-8 md:py-10">
              <div className={`${mono} col-span-12 text-[11px] md:col-span-2`}>{date}</div>
              <div className="col-span-12 md:col-span-3"><h3 className="text-3xl text-fg">{org}</h3><div className={`${mono} mt-2 text-[10px] text-glow`}>{loc}</div></div>
              <div className="col-span-12 text-fg/80 md:col-span-2">{role}</div>
              <p className="col-span-12 md:col-span-5">{impact}</p>
            </div>
          ))}
        </div>
      </section>

      {/* STACK */}
      <section id="stack" className="mx-auto max-w-[1440px] scroll-mt-20 px-5 pb-24 md:px-8 md:pb-36">
        <Head k="04 — Stack" title="Capabilities matrix" />
        <div className="grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-2">
          {matrix.map(([cat, items], i) => (
            <Rv key={cat} d={i * 80} className="bg-ink">
              <div onMouseMove={spot} className="cell h-full p-7 md:p-10">
                <div className={`${mono} flex justify-between text-[11px]`}><span className="text-glow">0{i + 1}</span><span>{items.length} items</span></div>
                <h3 className="mt-10 text-3xl text-fg md:text-4xl">{cat}</h3>
                <div className="mt-6 flex flex-wrap gap-2">{items.map((s) => <Pill key={s}>{s}</Pill>)}</div>
              </div>
            </Rv>
          ))}
        </div>
      </section>

      </main>

      <footer id="contact" className="relative overflow-hidden bg-L1 flex min-h-dvh flex-col">
        <div className="absolute inset-0">
          <img src={`${import.meta.env.BASE_URL}footer-athena.png`} alt="" className="absolute inset-0 h-full w-full object-cover object-center will-change-transform" />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/70 via-ink/10 to-ink/80" />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/30 to-transparent" />
        </div>
        <div className="relative mx-auto flex w-full max-w-[1440px] flex-1 flex-col justify-between px-5 pt-20 md:px-8 md:pt-28">
          <div className="grid grid-cols-12 items-end gap-x-6 gap-y-8">
            <div className="col-span-12 lg:col-span-8">
              <div className={`${mono} text-[11px] text-glow`}>05 — Contact</div>
              <h2 className="mt-6 text-[14vw] text-fg md:text-[96px]">Let's build<span className="text-glow">.</span></h2>
            </div>
            <div className="col-span-12 lg:col-span-4 lg:pb-3">
              <p className="max-w-sm text-sm">Open to AI engineering, LLM systems and research collaborations. Send a note and I will get back to you.</p>
              <a href="mailto:zeinali201924@gmail.com" className={`btn ${mono} mt-6 inline-flex items-center gap-3 rounded-full bg-red px-7 py-4 text-[12px] font-medium text-white hover:bg-glow`}>Send an email <span>→</span></a>
            </div>
          </div>

          <div className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-line backdrop-blur md:grid-cols-12">
            <div onMouseMove={spot} className="cell bg-ink/85 p-6 md:col-span-5 md:p-8">
              <div className={`${mono} flex justify-between text-[11px]`}><span>Email</span><Copy text="zeinali201924@gmail.com" label="Copy" /></div>
              <a href="mailto:zeinali201924@gmail.com" className="disp mt-6 block break-all text-2xl text-fg transition-colors hover:text-glow">zeinali201924@gmail.com</a>
            </div>
            <div onMouseMove={spot} className="cell bg-ink/85 p-6 md:col-span-3 md:p-8">
              <div className={`${mono} flex justify-between text-[11px]`}><span>Phone</span><Copy text="+963 957 881908" label="Copy" /></div>
              <a href="tel:+963957881908" className="disp mt-6 block text-2xl text-fg transition-colors hover:text-glow">+963 957 881908</a>
            </div>
            <div onMouseMove={spot} className="cell bg-ink/85 p-6 md:col-span-4 md:p-8">
              <div className={`${mono} flex justify-between text-[11px]`}><span>LinkedIn</span><span className="text-glow">↗</span></div>
              <a href="https://www.linkedin.com/in/zain-al-abideen-ali-ba225a228" target="_blank" rel="noopener noreferrer" className="disp mt-6 block text-2xl text-fg transition-colors hover:text-glow">/in/zain-al-abideen-ali</a>
            </div>
          </div>

          <div className="select-none pt-10 text-center md:pt-14" aria-hidden>
            <div className="disp text-[11vw] leading-[.95] tracking-tight text-transparent transition-all duration-700 hover:text-red/40 md:text-[112px]" style={{ WebkitTextStroke: '1px rgba(255,255,255,0.28)' }}>Zain Al-Abideen Ali</div>
          </div>

          <div className={`${mono} flex flex-col items-start justify-between gap-4 border-t border-line py-6 text-[10px] md:flex-row md:items-center`}>
            <span>© 2026 Zain Al-Abideen Ali</span>
            <nav className="flex flex-wrap gap-x-6 gap-y-2">{links.map((l) => <a key={l} href={`#${l.toLowerCase()}`} className="text-fg/70 transition-colors hover:text-glow">{l}</a>)}</nav>
            <span className="flex items-center gap-2 text-fg"><span className="h-1.5 w-1.5 rounded-full bg-glow" />Available · Remote & on-site</span>
            <a href="#top" className="flex items-center gap-2 text-fg transition-colors hover:text-glow">Back to top <span>↑</span></a>
          </div>
        </div>
      </footer>
    </div>
  )
}
