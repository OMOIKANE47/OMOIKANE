import { useEffect, useRef } from 'react'

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

export function useNavigation() {
  const curtain = useRef<HTMLDivElement>(null)
  const running = useRef<Animation[]>([])

  useEffect(() => {
    const observer = new IntersectionObserver(entries=>{
      for (const entry of entries) {
        if (entry.isIntersecting) entry.target.classList.add('present')
        else entry.target.classList.remove('present')
      }
    }, { rootMargin:'0px 0px -3% 0px' })
    const targets = document.querySelectorAll('.chapterTitle, .cell, .projectFace, .position, .skillLine, .contactIntro, .columns')
    targets.forEach(el=>observer.observe(el))
    const initial = document.getElementById(location.hash.slice(1))
    if (initial) initial.scrollIntoView({behavior:'instant'})
    const stop = () => {
      running.current.forEach(a=>a.cancel())
      running.current=[]
    }
    window.addEventListener('popstate',stop)
    return () => {
      observer.disconnect()
      stop()
      window.removeEventListener('popstate',stop)
    }
  }, [])

  async function navigate(event:React.MouseEvent<HTMLElement>) {
    if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button!==0) return
    const link = event.target instanceof Element && event.target.closest<HTMLAnchorElement>('a[href^="#"]')
    if (!link) return
    const target = document.getElementById(link.hash.slice(1))
    const panel = curtain.current
    if (!target || !panel) return
    for (const el of document.querySelectorAll('.faq-body')) {
      for (const transition of el.getAnimations()) transition.finish()
    }
    if (reduced() || !panel.animate) return
    event.preventDefault()
    if (running.current.length) return
    const direction = target.getBoundingClientRect().top > 0 ? 1 : -1
    const timing = {duration:360, easing:'cubic-bezier(.64,0,.24,1)', fill:'both' as const}
    const offscreen = (d:number)=>`translate3d(0,${d*110}%,0)`
    const sweep = panel.animate([{ transform:offscreen(direction) }, { transform:'translate3d(0,0,0)' }], timing)
    const flare = panel.firstElementChild!.animate([
      {transform:'rotate(-60deg) scale(.3)',opacity:0},
      {transform:'rotate(0deg) scale(1)',opacity:1,offset:.49},
      {transform:'rotate(80deg) scale(.4)',opacity:0},
    ], {duration:780, easing:'ease-in-out'})
    const animations = [sweep,flare]
    running.current = animations
    try {
      await sweep.finished
      if (running.current !== animations) return
      if (location.hash !== link.hash) history.pushState(null,'',link.hash)
      target.scrollIntoView({behavior:'instant'})
      target.focus({preventScroll:true})
      const out = panel.animate([{transform:'translate3d(0,0,0)'},{transform:offscreen(-direction)}],
        {...timing,duration:480,easing:'cubic-bezier(.67,.01,.16,1)'})
      animations.push(out)
      await out.finished
    } catch (error) {
      // Browser back/forward can interrupt the curtain at either stage.
      if (!(error instanceof DOMException && error.name==='AbortError')) throw error
    } finally {
      animations.forEach(a=>a.cancel())
      if (running.current === animations) running.current=[]
    }
  }

  return { curtain, navigate }
}
