import { useEffect, useRef, useState } from 'react'

export const sections = ['Practice', 'Work', 'Experience', 'Stack', 'Contact']
export const base = import.meta.env.BASE_URL

export function Spark() {
  return (
    <svg aria-hidden="true" viewBox="-16 -16 32 32" fill="currentColor" className="spark">
      <path d="M0-16 2-4 9-9 4-2 16 0 4 2 9 9 2 4 0 16-2 4-9 9-4 2-16 0-4-2-9-9-2-4Z" />
    </svg>
  )
}

export function Arrow({ direction = 'out' }: { direction?: 'out' | 'down' | 'up' }) {
  return (
    <svg className={'arrow ' + direction} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45">
      <path d="M12 2v19M5 14l7 7 7-7" />
    </svg>
  )
}

export function SocialLinks() {
  return (
    <div className="social">
      <a href="https://github.com/OMOIKANE47">GitHub <Arrow /></a>
      <a href="https://www.linkedin.com/in/zain-al-abideen-ali-ba225a228">LinkedIn <Arrow /></a>
    </div>
  )
}

// Read the stationary section edges together. The art moves independently of
// the anchor targets, including after a case study changes the page height.
function usePageProgress() {
  const [active, setActive] = useState('top')
  const progress = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const chapters = [...document.querySelectorAll<HTMLElement>('section[id], footer[id]')]
    const previous = chapters.map(() => -1)
    let frame = 0

    const update = () => {
      frame = 0
      const height = window.innerHeight
      const max = Math.max(1, document.documentElement.scrollHeight - height)
      const y = Math.max(0, Math.min(window.scrollY, max))
      const tops = chapters.map(chapter => chapter.getBoundingClientRect().top)
      let current = 'top'

      if (progress.current) {
        progress.current.style.transform = `translateX(${(y / max - 1) * 100}%)`
        progress.current.toggleAttribute('data-scrolled', y > 24)
        progress.current.toggleAttribute('data-end', y > max - 24)
      }
      tops.forEach((top, index) => {
        if (top <= height * .38) current = chapters[index].id
        if (!index) return
        const enter = Math.min(1, Math.max(0, 1 - top / height))
        if (previous[index] === enter) return
        previous[index] = enter
        chapters[index].style.setProperty('--enter', String(enter))
        if (index === 1) chapters[0].style.setProperty('--leave', String(enter))
      })
      setActive(y >= max - 2 ? 'contact' : current)
    }

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const resize = new ResizeObserver(schedule)
    resize.observe(document.body)
    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    return () => {
      resize.disconnect()
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      cancelAnimationFrame(frame)
    }
  }, [])
  return { active, progress }
}

// An anchor uses the page height at click time. Finish a resizing case study
// before the browser measures the section below it for smooth scrolling.
function settleCaseStudies(event: React.MouseEvent<HTMLElement>) {
  if (!(event.target instanceof Element) || !event.target.closest('a[href^="#"]')) return
  for (const panel of document.querySelectorAll('.faq-body')) {
    for (const transition of panel.getAnimations()) transition.finish()
  }
}

export function Header() {
  const { active, progress } = usePageProgress()
  const [open, setOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
  const close = () => setOpen(false)
  useEffect(() => {
    if (!open) return
    // On touch devices, tapping a button need not give it keyboard focus.
    const dismiss = (e: PointerEvent) => {
      if (e.target instanceof Node && !header.current?.contains(e.target)) setOpen(false)
    }
    const desktop = matchMedia('(min-width: 901px)')
    const onResize = () => setOpen(false)
    document.addEventListener('pointerdown', dismiss)
    desktop.addEventListener('change', onResize)
    return () => {
      document.removeEventListener('pointerdown', dismiss)
      desktop.removeEventListener('change', onResize)
    }
  }, [open])
  return (
    <header
      ref={header}
      className={open ? 'menuOpen' : ''}
      onClickCapture={settleCaseStudies}
      onBlur={e => { if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) close() }}
      onKeyDown={e => {
        if (open && e.key === 'Escape') {
          close()
          menuButton.current?.focus()
        }
      }}
    >
      <div className="mast">
        <a href="#top" className="brand" onClick={close} aria-label="Zain Al-Abideen Ali, home">
          <img src={base + 'solar-z.svg'} alt="" width="56" height="56" />
          <span>Zain Al-Abideen Ali</span>
        </a>
        <button ref={menuButton} className="menu" aria-controls="navigation" aria-expanded={open} onClick={() => setOpen(!open)}>
          {open ? 'Close' : 'Menu'} <span aria-hidden="true" />
        </button>
        <nav id="navigation" aria-label="Main">
          {sections.map(label => {
            const id = label.toLowerCase()
            return <a key={id} href={'#' + id} aria-current={active === id ? 'location' : undefined} onClick={close}>{label}</a>
          })}
        </nav>
        <a className="available" href="#contact" onClick={close}><i />Available for work</a>
      </div>
      <div className="progress" ref={progress} aria-hidden="true"><Spark /></div>
    </header>
  )
}

function SunMask() {
  return (
    <div className="sky" aria-hidden="true">
      <div className="painting">
        <img src={base + 'sun-mask.webp'} alt="" fetchPriority="high" width="1672" height="941" />
        <div className="starlight" />
        <div className="sparks"><Spark /><Spark /><Spark /><Spark /><Spark /></div>
      </div>
    </div>
  )
}

export function Hero() {
  return (
    <section id="top" aria-labelledby="name">
      <SunMask />
      <div className="heroBody">
        <div className="intro">
          <div className="eyebrow role"><Spark />Artificial Intelligence Engineer</div>
          <h1 id="name" aria-label="Zain Al-Abideen Ali">
            <span><span>Zain</span></span>
            <span><span>Al-Abideen Ali</span></span>
          </h1>
          <p>I design and build AI systems, from fine-tuning language models to deploying them in the cloud.</p>
          <div className="actions">
            <a className="btn" href="#work">Selected work <Arrow direction="down" /></a>
            <a className="btn secondary" href="#contact">Contact me <Arrow /></a>
          </div>
        </div>
      </div>
      <div className="rail">
        <SocialLinks />
        <span className="thread"><Spark /></span>
        <a className="explore" href="#practice">Scroll to explore <Arrow direction="down" /></a>
      </div>
    </section>
  )
}
