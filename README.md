# Zain Al-Abideen Ali — Portfolio

A single-page AI engineering portfolio built with React 19, TypeScript, Vite and Tailwind CSS v4.

<a href="docs/desktop.webp"><img src="docs/desktop.webp" alt="Desktop introduction with the sun mask and eye-star" width="75%"></a>
<a href="docs/mobile.webp"><img src="docs/mobile.webp" alt="Phone layout with the illustration above the introduction" width="21.65%"></a>

## Local development

```bash
npm ci
npm run dev         # http://localhost:5173
npm run typecheck
npm run build       # TypeScript checks and production build in dist/
npm run preview     # Serve the production build
```

## Editing the portfolio

- `src/Hero.tsx` contains the introduction, navigation, social links and scroll progress.
- `src/App.tsx` contains practice areas, projects, experience, tools and contact details.
- `src/index.css` sets the black, burgundy and gold palette, the locally hosted fonts and the responsive opening scene.
- `src/sections.css` styles the other sections, expandable case studies and scroll animation. The site honors the system reduced-motion preference.
- `src/ProjectArt.tsx` draws the three project illustrations. `src/workGraphic.ts` renders the two responsive architecture diagrams.
- `public/solar-z.svg` is the full monogram. `public/solar-icon.svg` is the simplified browser icon.
- `public/sun-mask.webp`, `public/lotus.webp` and `public/sword.webp` are the opening, practice and contact paintings. The eye glow is positioned relative to the original aspect ratio of the opening image.

## GitHub Pages

The [deployment workflow](.github/workflows/deploy.yml) uses Node.js 22. Pushing to `main` builds and deploys to GitHub Pages with the project base path `/OMOIKANE/`. Pull request branches leave the published site unchanged.

To preview the Pages path locally in PowerShell, run the following from the repository directory.

```powershell
$env:BASE_PATH = '/OMOIKANE/'
npm run build
npm run preview
```

Open the local preview URL with `/OMOIKANE/` appended. Check the mobile menu, section links, case studies and contact links before merging.
