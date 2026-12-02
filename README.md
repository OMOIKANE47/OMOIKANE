# Zain Al-Abideen Ali — Portfolio

React 19 + Vite + Tailwind CSS v4.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build into dist/
npm run preview   # serve the production build
```

- `src/App.tsx` — page sections and all text content (projects, experience, stack, contact)
- `src/workGraphic.ts` — generates the Story Master and Virtuoso architecture diagrams (SVG strings)
- `src/index.css` — design tokens (oxblood palette, Oswald / Hanken Grotesk / JetBrains Mono) and animations
- `public/` — hero and footer art, favicon, standalone copies of the two diagrams

## Deploy (GitHub Pages)

Push to `main` in a repo named `YOUR-USERNAME.github.io`, then set **Settings → Pages → Source** to **GitHub Actions**. `.github/workflows/deploy.yml` builds and publishes the site on every push.
