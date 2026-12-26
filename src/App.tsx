import { useEffect, useRef, useState } from 'react'
import { Arrow, base, Header, Hero, sections, SocialLinks, Spark } from './Hero'
import { ProjectArt } from './ProjectArt'
import { buildProjectSvg, plans, type ProjectKind } from './workGraphic'

const mono = 'font-mono uppercase tracking-[0.1em]'

function Chapter({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <section id={id} className="chapter" aria-labelledby={id + '-title'}>
      <div className="seam" aria-hidden="true"><Spark /></div>
      <div className="chapterBody">{children}</div>
    </section>
  )
}

function Heading({ index, children }: { index: number; children: React.ReactNode }) {
  const name = sections[index - 1]
  return (
    <div className="chapterTitle reveal">
      <div className="eyebrow" aria-hidden="true">0{index}<i /><Spark /></div>
      <h2 id={name.toLowerCase() + '-title'}>{children}</h2>
    </div>
  )
}

function Materials({ items }: { items: readonly string[] }) {
  return <ul className="materials">{items.map(item => <li key={item}>{item}</li>)}</ul>
}

function spot(e: React.MouseEvent<HTMLElement>) {
  const el = e.currentTarget, r = el.getBoundingClientRect()
  el.style.setProperty('--sx', `${e.clientX - r.left}px`); el.style.setProperty('--sy', `${e.clientY - r.top}px`)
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

type ProjectProps = {
  n: string
  title: string
  sub: string
  problem: string
  craft: string
  outcome: string
  stack: string[]
} & (
  | { art: ProjectKind; status: 'Complete'; nodes: string[]; hot: number[] }
  | { art: 'mri'; status: 'Retired' }
)

function Project(p: ProjectProps) {
  const [expanded, setExpanded] = useState(false)
  const details = p.art === 'mri' ? 'research notes' : 'case study'
  const action = (expanded ? 'Close ' : 'Explore ') + details
  return (
    <article className="project">
      <div className="projectFace reveal">
        <ProjectArt kind={p.art} />
        <div className="projectInfo">
          <div className="edition">Study {["I","II","III"][Number(p.n)-1]} &nbsp; · &nbsp; {p.status}</div>
          <h3>{p.title}</h3>
          <p>{p.outcome}</p>
          <Materials items={p.stack} />
          <button aria-label={action + ' for ' + p.title} aria-expanded={expanded} aria-controls={p.art} onClick={() => setExpanded(!expanded)}>
            {action} <span aria-hidden="true">+</span>
          </button>
        </div>
      </div>
      <div className={'faq-body' + (expanded ? ' open' : '')} id={p.art} inert={!expanded}>
        <div className="overflow-hidden">
          <div className={p.art === 'mri' ? 'case research' : 'case'}>
            <div>
              <h4>{p.sub}</h4>
              <strong>Challenge</strong><p>{p.problem}</p>
              <strong>Approach</strong><p>{p.craft}</p>
            </div>
            {p.art !== 'mri' && <Diagram nodes={p.nodes} fig={`FIG. 0${p.n}`} hot={p.hot} />}
          </div>
          {expanded && p.art !== 'mri' && <DiagramPlate which={p.art} label={p.title + ' architecture'} />}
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
  const [message, setMessage] = useState('Copy')
  const timer = useRef<number | undefined>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  async function copy() {
    try {
      await navigator.clipboard.writeText(text)
      setMessage('Copied')
    } catch {
      setMessage('Select to copy')
    }
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setMessage('Copy'), 2000)
  }
  return <button aria-label={message + ' ' + label} aria-live="polite" onClick={copy}>{message}</button>
}

function Practice() {
  return (
    <Chapter id="practice">
      <div className="practiceIntro">
        <Heading index={1}>My <em>practice</em></Heading>
        <p>B.Sc. in Information Technology Engineering, AI specialization, Arab International University. Arabic (native) and English (proficient).</p>
      </div>
      <div className="lotusFrame" aria-hidden="true">
        <div className="lotus">
          <img loading="lazy" src={base + 'lotus.webp'} alt="" width="1122" height="1402" />
        </div>
        <Spark />
      </div>
      <ul className="disciplines">
        {feats.map(([label, title, description]) => (
          <li key={label} className="reveal">
            <span className="eyebrow">{label}</span>
            <div><h3>{title}</h3><p>{description}</p></div>
          </li>
        ))}
      </ul>
    </Chapter>
  )
}

function Contact() {
  return (
    <footer id="contact" aria-labelledby="contact-title">
      <div className="seam" aria-hidden="true"><Spark /></div>
      <div className="invitation">
        <div className="sword">
          <img src={base + 'sword.webp'} loading="lazy" width="1774" height="887" alt="" />
        </div>
        <div className="contactIntro">
          <Heading index={5}>Get in <em>touch</em></Heading>
          <p>Available for AI engineering, language model projects and research collaborations.</p>
          <a className="btn" href="mailto:zeinali201924@gmail.com">Send an email <Arrow /></a>
        </div>
      </div>
      <div className="directory">
        <div className="signature" aria-hidden="true">
          {'Zain Al-Abideen Ali'.split('').map((letter,i) =>
            <span key={i} style={{ animationRangeStart: `entry ${i * 2}%` }}>{letter}</span>
          )}
        </div>
        <div className="columns">
          <div className="seal">
            <a href="#top" aria-label="Zain Al-Abideen Ali, home"><img src={base + 'solar-z.svg'} alt="" width="72" height="72" /></a>
            <div><h3>AI Engineer</h3><p>Available for work</p><p>Remote &amp; on-site</p></div>
          </div>
          <div><h3>Contact</h3>
            <div><a href="mailto:zeinali201924@gmail.com">zeinali201924@gmail.com</a> <Copy text="zeinali201924@gmail.com" label="email" /></div>
            <div><a href="tel:+963957881908">+963 957 881908</a> <Copy text="+963957881908" label="phone number" /></div>
          </div>
          <div><h3>Explore</h3><nav aria-label="Footer">{sections.slice(0,-1).map(l => <a key={l} href={'#'+l.toLowerCase()}>{l}</a>)}</nav></div>
          <div><h3>Connect</h3><SocialLinks /></div>
        </div>
        <div className="credits">
          <span>© {new Date().getFullYear()} Zain Al-Abideen Ali</span>
          <a href="#top">Back to top <Arrow direction="up" /></a>
        </div>
      </div>
    </footer>
  )
}

export default function App() {
  return (
    <>
      <a className="skip" href="#work">Skip to selected work</a>
      <Header />
      <main>
        <Hero />
        <Practice />
        <Chapter id="work">
          <Heading index={2}>Selected <em>work</em></Heading>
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
          <Project art="mri" status="Retired" n="3" title="MRI Augmentation" sub="Synthetic brain MRI for rare tumors and lesions"
            problem="Rare tumors and lesions are underrepresented in brain MRI datasets, which can make it harder for models to learn to recognize them."
            craft="I explored how a conditional diffusion model could generate synthetic examples of specific tumors and lesions. The project is no longer in active development."
            outcome="During my MICCAI mentorship, I explored whether synthetic brain scans could help address the shortage of training data for rare cases."
            stack={['Diffusion Models', 'Conditional Generation', 'Medical Imaging', 'MRI', 'PyTorch']} />
        </Chapter>

        <Chapter id="experience">
          <Heading index={3}>Experience <em>&amp; research</em></Heading>
          <ol className="timeline">
            {jobs.map(([org, role, date, location, impact]) => (
              <li key={org} className="position reveal">
                <div className="date"><span>{date}</span><span>{location}</span></div>
                <h3>{org}<small>{role}</small></h3>
                <p>{impact}</p>
              </li>
            ))}
          </ol>
        </Chapter>

        <Chapter id="stack">
          <Heading index={4}>Tools <em>&amp; techniques</em></Heading>
          {matrix.map(([cat, items]) => (
            <div key={cat} className="skillLine reveal">
              <h3>{cat}</h3>
              <Materials items={items} />
            </div>
          ))}
        </Chapter>
      </main>
      <Contact />
    </>
  )
}
