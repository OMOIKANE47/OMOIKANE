import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { buildProjectSvg, plans, type ProjectKind } from './src/workGraphic.ts'

// Downloadable SVGs cannot inherit CSS from the page. Resolve their colors at build time.
function exportDiagrams() {
  const css = readFileSync('src/index.css', 'utf8')
  const palette = new Map(Array.from(css.matchAll(/(--color-[\w-]+):\s*(#[a-f\d]{6,8});/gi), m => [m[1], m[2]]))
  for (const kind of Object.keys(plans) as ProjectKind[]) {
    const file = 'public/work-' + (kind === 'story' ? 'story-master' : kind) + '.svg'
    const svg = buildProjectSvg(kind, 'wide').replace(/var\((--color-[\w-]+)\)/g, (_, key) => {
      const color = palette.get(key)
      if (!color) throw new Error('Undefined diagram color ' + key)
      return color
    }) + '\n'
    if (!existsSync(file) || readFileSync(file, 'utf8').replace(/\r\n/g, '\n') !== svg) writeFileSync(file, svg)
  }
}

export default defineConfig({
  // set by the deploy workflow: '/' for user sites, '/repo-name/' for project sites
  base: process.env.BASE_PATH || '/',
  plugins: [react(), tailwindcss(), { name: 'portfolio-diagrams', buildStart: exportDiagrams }],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
})
