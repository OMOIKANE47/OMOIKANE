# Zain Al-Abideen Ali — Portfolio

React 19 + Vite + Tailwind CSS v4.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build into dist/
npm run preview   # serve the production build
```

- `src/App.tsx` — page sections and all text content (projects, experience, stack, contact)
- `src/workGraphic.ts` — generates responsive project architecture diagrams
- `src/index.css` — design tokens, Marcellus and Manrope, and hero styling
- `src/sections.css` — section transitions, project layouts and footer
- `src/ProjectArt.tsx` — original SVG project illustrations
- `public/` — hero and footer art, favicon, standalone copies of the Story Master and Virtuoso diagrams

## Deploy (GitHub Pages)

Push to `main` in a repo named `YOUR-USERNAME.github.io`, then set **Settings → Pages → Source** to **GitHub Actions**. `.github/workflows/deploy.yml` builds and publishes the site on every push.
