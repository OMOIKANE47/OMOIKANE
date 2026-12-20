/* Work-section explainer: Virtuoso + Story Master.
   Pure string builder so the same artwork ships inline in the page and as a standalone .svg file.
   Colours, fonts, radii and icon style are the portfolio's existing tokens. */

const C = {
  frame: '#100c0c', panel: '#170f0e', l2: '#221919', navy: '#38111b',
  red: '#8f1d30', glow: '#d6ae6e', fg: '#f2f0f0', mute: '#8d8d98', body: '#a4a4ae',
}
const F = {
  disp: "Cormorant Garamond, 'Arial Narrow', sans-serif",
  sans: "'Manrope Variable', system-ui, sans-serif",
  mono: "'Manrope Variable', ui-monospace, monospace",
}
const LINE = 'stroke="#ffffff" stroke-opacity="0.11"'
const PW = 740

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

function t(x: number, y: number, s: string, o: { size: number; font: string; fill: string; weight?: number; anchor?: string; ls?: number; op?: number; id?: string }) {
  return `<text${o.id ? ` id="${o.id}"` : ''} x="${x}" y="${y}" font-family="${o.font}" font-size="${o.size}" font-weight="${o.weight ?? 400}" fill="${o.fill}"${o.op ? ` fill-opacity="${o.op}"` : ''}${o.ls ? ` letter-spacing="${o.ls}"` : ''}${o.anchor ? ` text-anchor="${o.anchor}"` : ''}>${esc(s)}</text>`
}
const mono = (x: number, y: number, s: string, fill = C.mute, size = 10, id?: string) => t(x, y, s.toUpperCase(), { size, font: F.mono, fill, ls: 1.2, id })

function wrap(s: string, max: number) {
  const out: string[] = []
  let cur = ''
  for (const w of s.split(' ')) {
    if ((cur + ' ' + w).trim().length > max) { out.push(cur); cur = w } else cur = (cur + ' ' + w).trim()
  }
  if (cur) out.push(cur)
  return out
}

/* 24px grid line icons, 1.6 stroke, round caps: same family as the page's inline icons */
const ICONS: Record<string, string> = {
  note: '<path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="18" cy="16" r="3"/>',
  wave: '<path class="eqb" d="M3 10v4"/><path class="eqb" style="animation-delay:.2s" d="M7 6v12"/><path class="eqb" style="animation-delay:.4s" d="M11 3v18"/><path class="eqb" style="animation-delay:.6s" d="M15 7v10"/><path class="eqb" style="animation-delay:.8s" d="M19 9v6"/><path class="eqb" style="animation-delay:1s" d="M22 11v2"/>',
  d20: '<path d="M12 2l9 5.2v9.6L12 22l-9-5.2V7.2z"/><path d="M12 7l5 8.7H7z"/><path d="M12 2v5M21 7.2l-4 8.5M3 7.2l4 8.5M12 22l5-6.3M12 22l-5-6.3"/>',
  scroll: '<path d="M6 3h12v14a3 3 0 0 0 3 3H9a3 3 0 0 1-3-3z"/><path d="M6 3a2 2 0 0 0-2 2v2h2M10 8h5M10 12h5"/>',
  phone: '<rect x="7" y="2" width="10" height="20" rx="2.5"/><path d="M11 18h2"/>',
  server: '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01"/>',
  chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.5a3.5 3.5 0 0 1 0 7M18 14.4c2 .8 3.5 2.6 3.5 5.6"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 17l-5-5-9 8"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/>',
  sliders: '<path d="M4 7h8M18 7h2M4 17h2M12 17h8"/><circle cx="15" cy="7" r="2.2"/><circle cx="9" cy="17" r="2.2"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  store: '<path d="M3 9l1.5-5h15L21 9M3 9v11h18V9M3 9h18M9 20v-6h6v6"/>',
}
const icon = (id: string, name: string, x: number, y: number, size: number, stroke = C.glow) =>
  `<g id="${id}" transform="translate(${x} ${y}) scale(${size / 24})" fill="none" stroke="${stroke}" stroke-width="${(1.6 * 24) / size > 1.6 ? 1.6 : 1.6}" stroke-linecap="round" stroke-linejoin="round"><g class="ico" style="animation-delay:${((x * 7 + y) % 40) / 10}s">${ICONS[name]}</g></g>`

const box = (id: string, x: number, y: number, w: number, h: number, o: { fill?: string; op?: number; rx?: number; glow?: boolean; cls?: string; delay?: number } = {}) =>
  `<rect id="${id}"${(o.cls ?? (o.glow ? 'pulse' : '')) ? ` class="${o.cls ?? 'pulse'}"` : ''} style="animation-delay:${(o.delay ?? ((x * 3 + y) % 30) / 10)}s" x="${x}" y="${y}" width="${w}" height="${h}" rx="${o.rx ?? 10}" fill="${o.fill ?? C.l2}"${o.op ? ` fill-opacity="${o.op}"` : ''} ${o.glow ? `stroke="${C.glow}" stroke-opacity="0.5"` : LINE}/>`

let dotN = 0
let riseN = 0
const rise = () => `class="rise" style="--d:${(riseN++ * 80) % 1200}ms"`
const dot = (path: string) => {
  const b = ((dotN++ % 5) * 0.7).toFixed(2)
  const mk = (r: number, op: number, delay: number) =>
    `<circle class="dot" r="${r}" fill="${C.glow}" opacity="0"><animateMotion dur="3.6s" begin="${(+b + delay).toFixed(2)}s" repeatCount="indefinite" path="${path}" calcMode="spline" keyPoints="0;1" keyTimes="0;1" keySplines=".37 0 .63 1"/><animate attributeName="opacity" dur="3.6s" begin="${(+b + delay).toFixed(2)}s" repeatCount="indefinite" values="0;${op};${op};0" keyTimes="0;.25;.75;1"/></circle>`
  return mk(3.8, 1, 0) + mk(2.8, 0.5, 0.12) + mk(2, 0.28, 0.24) + mk(1.4, 0.14, 0.36)
}
/* orbiting light + soft sweep for highlighted containers */
const fx = (id: string, x: number, y: number, w: number, h: number, rx: number, delay = 0) =>
  `<g id="${id}-fx" pointer-events="none"><clipPath id="${id}-clip"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}"/></clipPath>
  <g clip-path="url(#${id}-clip)"><rect x="${x - 140}" y="${y}" width="140" height="${h}" fill="url(#sweep)"><animateTransform attributeName="transform" type="translate" from="0 0" to="${w + 140} 0" dur="6s" begin="${delay}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;1" keySplines=".4 0 .2 1"/></rect></g>
  <rect class="orbit" x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" pathLength="100" fill="none" stroke="${C.glow}" stroke-width="1.6" stroke-linecap="round" style="animation-delay:${delay}s"/></g>`
function arrowH(id: string, x1: number, x2: number, y: number, both = false) {
  const head = (x: number, d: number) => `M${x - 6 * d} ${y - 4}L${x} ${y}L${x - 6 * d} ${y + 4}`
  return `<g id="${id}" fill="none" stroke="${C.glow}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path class="fl" d="M${x1} ${y}H${x2}" stroke-opacity="0.75"/><path d="${head(x2, 1)}${both ? head(x1, -1) : ''}"/>${dot(`M${x1} ${y}H${x2}`)}</g>`
}
function arrowV(id: string, x: number, y1: number, y2: number, both = false) {
  const head = (y: number, d: number) => `M${x - 4} ${y - 6 * d}L${x} ${y}L${x + 4} ${y - 6 * d}`
  return `<g id="${id}" fill="none" stroke="${C.glow}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path class="fl" d="M${x} ${y1}V${y2}" stroke-opacity="0.75"/><path d="${head(y2, y2 >= y1 ? 1 : -1)}${both ? head(y1, y2 >= y1 ? -1 : 1) : ''}"/>${dot(`M${x} ${y1}V${y2}${both ? `V${y1}` : ''}`)}</g>`
}

function pills(id: string, x0: number, y0: number, tags: string[]) {
  let x = x0, y = y0, out = ''
  for (const tag of tags) {
    const w = Math.round(tag.length * 7.3 + 26)
    if (x + w > x0 + PW) { x = x0; y += 32 }
    out += `<g id="${id}-${tag.toLowerCase().replace(/[^a-z0-9]+/g, '-')}"><rect x="${x}" y="${y}" width="${w}" height="24" rx="12" fill="${C.l2}" ${LINE}/>${mono(x + 13, y + 16, tag, C.fg, 10)}</g>`
    x += w + 8
  }
  return { svg: `<g id="${id}">${out}</g>`, bottom: y + 24 }
}

function bullets(id: string, x: number, y0: number, items: [string, string][]) {
  let y = y0, out = ''
  items.forEach(([label, body], i) => {
    const lines = wrap(`${label}: ${body}`, 84)
    const spans = lines.map((ln, k) => {
      const inner = k === 0 && ln.startsWith(label + ':')
        ? `<tspan font-weight="600" fill="${C.fg}">${esc(label)}:</tspan>${esc(ln.slice(label.length + 1))}`
        : esc(ln)
      return `<tspan x="${x + 20}" dy="${k === 0 ? 0 : 20}">${inner}</tspan>`
    }).join('')
    out += `<g id="${id}-${i + 1}"><circle cx="${x + 5}" cy="${y - 5}" r="3" fill="${C.glow}"/><text x="${x + 20}" y="${y}" font-family="${F.sans}" font-size="14.5" fill="${C.body}">${spans}</text></g>`
    y += lines.length * 20 + 12
  })
  return `<g id="${id}">${out}</g>`
}

type Panel = { key: string; index: string; title: string; desc: string; tags: string[]; icons: [string, string]; bullets: [string, string][]; role: string; flow: (ox: number, fy: number) => string }

function module(id: string, ico: string, x: number, y: number, w: number, title: string, sub?: string, delay = 0) {
  return `<g id="${id}">${box(id + '-box', x, y, w, 36, { rx: 8, cls: 'seq', delay })}${icon(id + '-icon', ico, x + 12, y + 8, 20)}` +
    (sub ? t(x + 44, y + 16, title, { size: 14, font: F.sans, fill: C.fg, weight: 500 }) + t(x + 44, y + 29, sub, { size: 9.5, font: F.mono, fill: C.mute }) : t(x + 44, y + 23, title, { size: 14, font: F.sans, fill: C.fg, weight: 500 })) + '</g>'
}

/* module card: "mine" = highlighted outline + bright text, team = muted */
function mod(id: string, ico: string, x: number, y: number, w: number, title: string, sub: string, mine: boolean) {
  return `<g id="${id}" ${rise()}>${box(id + '-box', x, y, w, 36, { rx: 8, glow: mine })}${icon(id + '-icon', ico, x + 12, y + 8, 20, mine ? C.glow : C.mute)}${t(x + 44, y + 16, title, { size: 14, font: F.sans, fill: mine ? C.fg : C.body, weight: 500 })}${t(x + 44, y + 29, sub, { size: 9.5, font: F.mono, fill: C.mute })}</g>`
}
const legend = (x: number, y: number) =>
  `<g id="legend"><rect x="${x}" y="${y - 9}" width="10" height="10" rx="3" fill="${C.glow}" fill-opacity=".25" stroke="${C.glow}" stroke-opacity=".8"/>${mono(x + 18, y, 'My work', C.fg, 9.5)}<rect x="${x + 100}" y="${y - 9}" width="10" height="10" rx="3" fill="${C.l2}" ${LINE}/>${mono(x + 118, y, 'Team', C.mute, 9.5)}</g>`

const virtuoso: Panel = {
  key: 'virtuoso', index: '01 — Mobile app · Feb 2025', title: 'Virtuoso',
  desc: 'A mobile app where AI creates music and lyrics and a community shares them.',
  tags: ['React Native', 'Laravel', 'Flask', 'GPT-2', 'Web scraping'], icons: ['note', 'wave'],
  bullets: [
    ['Data pipeline', 'built scrapers with yt-dlp, the Spotify API and the Genius API; crawled about 4,290 full songs and used 1,443 with their lyrics because of file size'],
    ['Lyrics model', 'fine-tuned GPT-2 on the Genius lyrics dataset with Hugging Face, top-k 50 sampling and W&B tracking; 10,000 samples fit the free T4 GPU'],
    ['Social layer', 'designed posts with music and photos, likes, comments and friend requests so users can share and collaborate on AI-generated music'],
  ],
  role: 'AI engineer: scraping pipelines, GPT-2 lyrics, social layer, mobile app',
  flow: (ox, fy) => `<g id="virtuoso-flow">
    <g id="virtuoso-node-app" ${rise()}>${box('virtuoso-app-box', ox, fy, 130, 92, { rx: 12, glow: true })}${icon('virtuoso-app-icon', 'phone', ox + 53, fy + 10, 24)}${t(ox + 65, fy + 60, 'Mobile app', { size: 14, font: F.sans, fill: C.fg, weight: 500, anchor: 'middle' })}${t(ox + 65, fy + 76, 'REACT NATIVE', { size: 9.5, font: F.mono, fill: C.mute, anchor: 'middle' })}</g>
    <g id="virtuoso-node-backend" ${rise()}>${box('virtuoso-backend-box', ox + 170, fy, 130, 92, { rx: 12 })}${icon('virtuoso-backend-icon', 'server', ox + 223, fy + 10, 24, C.mute)}${t(ox + 235, fy + 60, 'Laravel API', { size: 14, font: F.sans, fill: C.body, weight: 500, anchor: 'middle' })}${t(ox + 235, fy + 76, 'AUTH · POSTS · FILES', { size: 9.5, font: F.mono, fill: C.mute, anchor: 'middle' })}</g>
    ${arrowH('virtuoso-arrow-app-backend', ox + 130, ox + 170, fy + 46, true)}
    ${arrowH('virtuoso-arrow-backend-ai', ox + 300, ox + 340, fy + 46, true)}
    <g id="virtuoso-node-ai" ${rise()}>${box('virtuoso-ai-box', ox + 340, fy, 360, 160, { fill: C.navy, op: 0.55, rx: 12, cls: 'breathe' })}${fx('virtuoso-ai', ox + 340, fy, 360, 160, 12)}${icon('virtuoso-ai-icon', 'chip', ox + 356, fy + 10, 18)}${mono(ox + 382, fy + 23, 'Flask AI server', C.glow, 10)}
      ${mod('virtuoso-model-music', 'note', ox + 356, fy + 38, 328, 'Text-to-music', 'MusicGen-Melody · LoRA', false)}
      ${mod('virtuoso-model-lyrics', 'scroll', ox + 356, fy + 78, 328, 'Lyrics generation', 'GPT-2 fine-tune · top-k 50', true)}
      ${mod('virtuoso-model-genre', 'wave', ox + 356, fy + 118, 328, 'Genre classifier', 'ResNet50 + SVM', false)}</g>
    ${arrowV('virtuoso-arrow-backend-social', ox + 235, fy + 92, fy + 130, true)}
    <g id="virtuoso-node-social" ${rise()}>${box('virtuoso-social-box', ox, fy + 130, 300, 64, { glow: true })}${fx('virtuoso-social', ox, fy + 130, 300, 64, 10, 2)}${icon('virtuoso-social-icon', 'users', ox + 14, fy + 140, 22)}${mono(ox + 46, fy + 156, 'Social layer', C.glow, 10)}${t(ox + 14, fy + 181, 'Posts · likes · comments · friends', { size: 13, font: F.sans, fill: C.body })}</g>
    ${arrowV('virtuoso-arrow-pipeline-ai', ox + 520, fy + 186, fy + 160)}
    ${mod('virtuoso-pipeline', 'list', ox + 340, fy + 186, 360, 'Scraping pipeline', 'YT-DLP · SPOTIFY API · GENIUS API', true)}
    ${legend(ox, fy + 214)}
  </g>`,
}

const story: Panel = {
  key: 'story-master', index: '02 — Web platform · Jun 2025', title: 'Story Master',
  desc: 'AI tools that help Dungeon Masters build, balance and sell tabletop campaigns.',
  tags: ['LoRA fine-tuning', 'PPO / DQN + Fuzzy Logic', 'Prompt engineering', 'FastAPI', 'Laravel'], icons: ['d20', 'scroll'],
  bullets: [
    ['Storytelling models', 'fine-tuned GPT-2 medium, T5-base and Flan-T5 with LoRA on D&D data, then rated against the base models by Dungeon Masters for immersion, creativity and rules'],
    ['Encounter balancing', 'compared PPO and DQN with fuzzy-logic rewards over Monte-Carlo combat simulation; PPO handled the small encounter templates better'],
    ['Serving and chatbot', 'wrapped the models in a FastAPI REST backend, with prompt-engineering modules that keep the chatbot consistent; with limited compute the final build calls a Qwen3-30B-A3B API'],
  ],
  role: 'AI engineer: LoRA fine-tuning, PPO/DQN balancer, FastAPI backend, prompt modules',
  flow: (ox, fy) => {
    const rows: [string, string, string, string, boolean][] = [
      ['story', 'scroll', 'Story & content generation', 'LoRA · GPT-2 · T5 · FLAN-T5', true],
      ['chatbot', 'chat', 'Campaign chatbot', 'PROMPT MODULES · CONSISTENCY', true],
      ['balancer', 'sliders', 'Encounter balancer', 'PPO · DQN + FUZZY LOGIC', true],
      ['image', 'image', 'Image generation', 'CHARACTER ART · MAPS', false],
    ]
    return `<g id="story-master-flow">
    <g id="story-master-node-web" ${rise()}>${box('story-master-web-box', ox, fy, 170, 196, { rx: 12 })}${icon('story-master-web-icon', 'store', ox + 16, fy + 14, 22, C.mute)}${mono(ox + 46, fy + 30, 'Laravel web app', C.mute, 10)}${['Marketplace', 'Accounts · roles', 'Reviews · tickets'].map((s, i) => `<g id="story-master-web-${i + 1}">${box(`story-master-web-${i + 1}-box`, ox + 14, fy + 52 + i * 44, 142, 34, { rx: 8 })}${t(ox + 26, fy + 74 + i * 44, s, { size: 12.5, font: F.sans, fill: C.body })}</g>`).join('')}</g>
    ${arrowH('story-master-arrow-web-api', ox + 170, ox + 206, fy + 98, true)}
    <g id="story-master-node-api" ${rise()}>${box('story-master-api-box', ox + 206, fy + 40, 130, 116, { fill: C.navy, op: 0.55, rx: 12, glow: true })}${fx('story-master-api', ox + 206, fy + 40, 130, 116, 12, 1)}${icon('story-master-api-icon', 'server', ox + 220, fy + 54, 22)}${t(ox + 220, fy + 100, 'FastAPI', { size: 15, font: F.sans, fill: C.fg, weight: 500 })}${t(ox + 220, fy + 120, 'REST endpoints', { size: 11.5, font: F.sans, fill: C.body })}${t(ox + 220, fy + 136, 'per AI module', { size: 11.5, font: F.sans, fill: C.body })}</g>
    ${arrowH('story-master-arrow-api-ai', ox + 336, ox + 372, fy + 98)}
    <g id="story-master-node-ai" ${rise()}>${box('story-master-ai-box', ox + 372, fy, 328, 196, { fill: C.navy, op: 0.55, rx: 12, cls: 'breathe' })}${fx('story-master-ai', ox + 372, fy, 328, 196, 12)}${icon('story-master-ai-icon', 'chip', ox + 388, fy + 10, 18)}${mono(ox + 414, fy + 23, 'AI modules', C.glow, 10)}
      ${rows.map(([k, ic, ti, su, me], i) => mod(`story-master-module-${k}`, ic, ox + 388, fy + 38 + i * 40, 296, ti, su, me)).join('')}</g>
    ${legend(ox, fy + 214)}
  </g>`
  },
}

/* One project plate. Wide: big flow diagram on top, three bullets in columns, role line. Narrow: same content stacked at 1:1. */
export function buildProjectSvg(which: 'virtuoso' | 'story', layout: 'wide' | 'narrow', standalone = false) {
  dotN = 0; riseN = 0
  const p = which === 'virtuoso' ? virtuoso : story
  const wide = layout === 'wide'
  const W = wide ? 1600 : 800
  const H = wide ? 800 : 680
  const k = p.key
  const head = (x: number, y: number, right: number) =>
    `<g id="${k}-header">${mono(x, y, p.index, C.glow, wide ? 12 : 11, `${k}-index`)}<g id="${k}-icons">${p.icons.map((ic, i) =>
      `<g id="${k}-icon-chip-${i + 1}">${box(`${k}-chip-${i + 1}`, right - 88 + i * 48, y - 24, 40, 40)}${icon(`${k}-chip-${i + 1}-icon`, ic, right - 88 + i * 48 + 9, y - 15, 22)}</g>`).join('')}</g></g>`
  const role = (x: number, y: number, w: number) =>
    `<g id="${k}-role"><path d="M${x} ${y - 32}H${x + w}" ${LINE}/>${mono(x, y, 'My role:', C.glow, 11)}${t(x + 78, y, p.role.replace(/^AI engineer: /, 'AI engineer — '), { size: wide ? 16 : 14.5, font: F.sans, fill: C.fg })}</g>`

  let body: string
  if (wide) {
    const s = 1.9
    const fw = 700 * s
    const cols = p.bullets.map(([label, text], i) => {
      const x = 60 + i * 520
      const lines = wrap(`${label}: ${text}`, 50)
      const spans = lines.map((ln, n) => `<tspan x="${x + 20}" dy="${n === 0 ? 0 : 24}">${n === 0 ? `<tspan font-weight="600" fill="${C.fg}">${esc(label)}:</tspan>${esc(ln.slice(label.length + 1))}` : esc(ln)}</tspan>`).join('')
      return `<g id="${k}-bullet-${i + 1}"><circle cx="${x + 5}" cy="${590 - 5}" r="3" fill="${C.glow}"/><text x="${x + 20}" y="590" font-family="${F.sans}" font-size="17" fill="${C.body}">${spans}</text></g>`
    }).join('')
    body = `${head(60, 52, 1540)}
<g id="${k}-flow-scaled" transform="translate(${(W - fw) / 2} 96) scale(${s})">${p.flow(0, 0)}</g>
<path id="divider" d="M60 530H1540" ${LINE}/>
<g id="${k}-bullets">${cols}</g>
${role(60, 752, 1480)}`
  } else {
    body = `${head(50, 50, 750)}
<g id="${k}-flow-scaled" transform="translate(50 92)">${p.flow(0, 0)}</g>
${bullets(`${k}-bullets`, 50, 372, p.bullets)}
${role(50, 640, 700)}`
  }
  const anim = `<defs><linearGradient id="sweep" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#d6ae6e" stop-opacity="0"/><stop offset=".5" stop-color="#d6ae6e" stop-opacity=".16"/><stop offset="1" stop-color="#d6ae6e" stop-opacity="0"/></linearGradient></defs><style>
.fl{stroke-dasharray:4 8;stroke-linecap:round;animation:dash 1.8s linear infinite}
@keyframes dash{to{stroke-dashoffset:-12}}
.breathe{animation:breathe 5s ease-in-out infinite}
@keyframes breathe{0%,100%{stroke:#fff;stroke-opacity:.11}50%{stroke:#d6ae6e;stroke-opacity:.5}}
.seq{animation:seq 6s cubic-bezier(.4,0,.2,1) infinite}
@keyframes seq{0%,30%,100%{stroke:#fff;stroke-opacity:.11}8%,18%{stroke:#d6ae6e;stroke-opacity:.9}}
.orbit{stroke-dasharray:12 88;animation:orbit 9s linear infinite;opacity:.9}
.pulse{animation:pulse 4.4s ease-in-out infinite}
@keyframes pulse{0%,100%{stroke:#d6ae6e;stroke-opacity:.32}50%{stroke:#d6ae6e;stroke-opacity:.85}}
@keyframes orbit{to{stroke-dashoffset:-100}}
.ico{animation:ico 3.6s ease-in-out infinite}
@keyframes ico{0%,100%{opacity:.7}50%{opacity:1}}
.eqb{transform-box:fill-box;transform-origin:center;animation:eq 1.5s ease-in-out infinite}
@keyframes eq{0%,100%{transform:scaleY(1)}50%{transform:scaleY(.4)}}
@media (prefers-reduced-motion:reduce){.fl,.breathe,.seq,.orbit,.ico,.eqb,.pulse{animation:none}.dot{display:none}}
</style>`
  const style = anim + (standalone ? `<style>@import url('https://fonts.googleapis.com/css2?family=Cormorant Garamond:wght@500&amp;family=Hanken+Grotesk:wght@400;500;600&amp;family=JetBrains+Mono:wght@400;500&amp;display=swap');</style>` : '')
  dotN = 0
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-labelledby="${k}-svg-title">
<title id="${k}-svg-title">${esc(p.title)}: architecture and what I built</title>
${style}<g id="${k}-graphic"><rect id="frame" width="${W}" height="${H}" fill="${C.frame}"/>${body}</g></svg>`
}
