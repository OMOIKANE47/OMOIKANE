/** Fixed, local content for the inline and downloadable architecture plates. */
type Stage = {
  title: string
  glyph: string
  rows: [title: string, detail: string, contribution?: boolean][]
}
type Plan = {
  title: string
  stages: [Stage, Stage, Stage]
  notes: [string, string][]
}

const book = 'M0 -8Q-4 -13 -14 -11V10Q-4 8 0 13Q4 8 14 10V-11Q4 -13 0 -8V13'
const server = 'M-14 -12H14V-2H-14ZM-14 2H14V12H-14ZM-9 -7H-5M-9 7H-5'
const star = 'M0 -15L4 -4L15 0L4 4L0 15L-4 4L-15 0L-4 -4ZM-10 -10L10 10M10 -10L-10 10'
const signal = 'M-14 -3V3M-7 -8V8M0 -15V15M7 -10V10M14 -4V4'
const phone = 'M-8 -14H8V14H-8ZM-3 10H3M-3 -10H3'
const frames = 'M-13 12H6V-7H-13ZM-8 -12H12V7M-9 7L-4 1L0 5L3 2'
const target = 'M0 -16V-6M0 16V6M-16 0H-6M16 0H6M0 -11A11 11 0 1 1 0 11A11 11 0 1 1 0 -11'

const story: Plan = {
  title: 'Story Master',
  stages: [
    { title: 'Laravel web app', glyph: book, rows: [
      ['Campaign builder', 'Dungeon Master prompts'],
      ['Marketplace', 'Accounts, reviews and tickets'],
    ] },
    { title: 'FastAPI', glyph: server, rows: [
      ['REST endpoints', 'One per AI module', true],
      ['Campaign chatbot', 'Prompt modules for consistency', true],
    ] },
    { title: 'AI modules', glyph: star, rows: [
      ['Narrative generation', 'LoRA · GPT-2, T5, Flan-T5', true],
      ['Encounter balancing', 'PPO, DQN and fuzzy logic', true],
      ['Image generation', 'Character art and maps'],
    ] },
  ],
  notes: [
    ['Storytelling', 'I fine-tuned GPT-2 medium, T5-base and Flan-T5 on D&D data using LoRA. Dungeon Masters compared the results with the base models for immersion, creativity and adherence to the rules.'],
    ['Encounter balancing', 'I compared PPO and DQN with fuzzy rewards in Monte Carlo combat simulations. PPO performed better on the smaller encounter templates.'],
    ['Deployment', 'I exposed the models through FastAPI and wrote prompts to keep the chatbot consistent. Limited compute led us to use the Qwen3-30B-A3B API in the final build.'],
  ],
}

const virtuoso: Plan = {
  title: 'Virtuoso',
  stages: [
    { title: 'React Native', glyph: phone, rows: [
      ['Mobile app', 'Prompts, music and lyrics', true],
      ['Social features', 'Posts, likes, comments, friends', true],
    ] },
    { title: 'Laravel API', glyph: server, rows: [
      ['Accounts', 'Authentication'],
      ['Shared content', 'Posts and media files'],
    ] },
    { title: 'Flask AI server', glyph: signal, rows: [
      ['Text to music', 'MusicGen-Melody · LoRA'],
      ['Lyric generation', 'GPT-2 · top-k 50', true],
      ['Genre classification', 'ResNet50 and SVM'],
    ] },
  ],
  notes: [
    ['Data pipeline', 'I collected around 4,290 songs using yt-dlp and the Spotify and Genius APIs. Storage limits meant I kept 1,443 songs with their lyrics.'],
    ['Lyrics model', 'I fine-tuned GPT-2 on the Genius lyrics dataset with Hugging Face and tracked experiments in W&B. The available T4 GPU could handle 10,000 samples.'],
    ['Social features', 'I designed posts with music and photos, likes, comments and friend requests so people could share and collaborate on songs.'],
  ],
}

const mri: Plan = {
  title: 'MRI Augmentation',
  stages: [
    { title: 'Source images', glyph: frames, rows: [
      ['Brain MRI scans', 'Existing imaging dataset'],
      ['Rare cases', 'Tumors and lesions'],
    ] },
    { title: 'Conditioning', glyph: target, rows: [
      ['Target finding', 'Tumor or lesion type', true],
      ['Conditional diffusion', 'Synthetic image generation', true],
    ] },
    { title: 'Augmentation', glyph: frames, rows: [
      ['Synthetic MRI', 'Images of rare cases', true],
      ['Training set', 'Original and synthetic scans'],
    ] },
  ],
  notes: [],
}

export const plans = { story, virtuoso, mri }
export type ProjectKind = keyof typeof plans
const escapeText = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

export function buildProjectSvg(which: ProjectKind, layout: 'wide' | 'narrow') {
  const plan = plans[which]
  const wide = layout === 'wide'
  const width = wide ? 1080 : 340
  const gap = 48
  const panels = plan.stages.map((stage, i) => {
    const height = 87 + stage.rows.length * 64
    const y = wide ? (320-height)/2 : 18 + plan.stages.slice(0,i).reduce((sum,s) => sum + 87 + s.rows.length*64 + gap,0)
    return { ...stage, height, x:wide ? 24 + i*(312+gap) : 14, y }
  })
  const height = wide ? 320 : panels[2].y + panels[2].height + 18
  const legend = which === 'mri' ? 'Research focus' : 'My work'
  const content = panels.map(({x,y,height:h,title,glyph,rows}, i) => {
    const blocks = rows.map(([name,detail,mine],j) => `
      <g transform="translate(14 ${72 + j*64})">
        <rect width="284" height="56" fill="${mine ? '#471520' : '#211815'}" stroke="${mine ? '#b79057' : '#58453a'}"/>
        ${mine ? '<path d="M12 28l4 -6 4 6 -4 6Z" fill="#ecc984"/>' : ''}
        <text x="30" y="23" font-size="16" fill="#fff3db">${escapeText(name)}</text>
        <text x="30" y="43" font-size="13" fill="#dac8b1">${escapeText(detail)}</text>
      </g>`).join('')
    const link = wide ? 'M312 0h48' : `M156 ${h}v48`
    const connector = i === 2 ? '' : `
      <g transform="translate(0 ${wide ? h/2 : 0})" fill="none" stroke="#d6af6b" stroke-width="1.5">
        <path d="${link}"/>
        <path d="${wide ? 'M351 -5l8 5 -8 5' : `M151 ${h+39}l5 8 5 -8`}"/>
        ${which !== 'mri' && (i === 0 || which === 'virtuoso') ? `<path d="${wide ? 'M321 -5l-8 5 8 5' : `M151 ${h+9}l5 -8 5 8`}"/>` : ''}
      </g>`
    return `<g transform="translate(${x} ${y})">
      <path d="M0 10L10 0H302L312 10V${h-10}L302 ${h}H10L0 ${h-10}Z" fill="#160f0e" stroke="#846843"/>
      <path d="${glyph}" transform="translate(33 35)" fill="none" stroke="#dfbd80" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.6"/>
      <text x="62" y="42" font-size="21" font-family="Marcellus,Georgia,serif" fill="#f1d29a">${escapeText(title)}</text>
      ${blocks}${connector}
    </g>`
  }).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height+38}" role="img" aria-labelledby="${which}-title" font-family="'Manrope Variable',Arial,sans-serif">
    <title id="${which}-title">${plan.title} architecture</title>
    <desc>${panels.map(s=>s.title + ' — ' + s.rows.map(row=>row[0] + ' (' + row[1] + ')').join(', ')).join('. ')}</desc>
    <rect width="100%" height="100%" fill="#100b0b"/>
    ${content}
    <path d="M${wide?24:14} ${height+10}l4 -6 4 6 -4 6Z" fill="#ecc984"/>
    <text x="${wide?42:32}" y="${height+15}" font-size="14" fill="#e1c08b">${legend}</text>
  </svg>`.replace(/^ +$/gm, '')
}
