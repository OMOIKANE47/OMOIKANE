# Zain Al-Abideen Ali — Portfolio

React 19, Vite and Tailwind CSS v4. OMOIKANE is the navigation title. On desktop the bronze sun figure stands before a burgundy velvet curtain. Smaller screens use the abstract sun from the browser tab. The original owl on books closes the contact section.

[Desktop preview](docs/desktop.webp) · [Mobile preview](docs/mobile.webp)

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check + production build into dist/
npm run preview   # serve the production build
```

- `src/App.tsx` — page sections and all text content (projects, experience, stack, contact)
- `src/workGraphic.ts` — generates responsive project architecture diagrams
- `src/index.css` — shared color palette for the site, inline SVGs and diagrams, Marcellus and Manrope, and hero styling
- `src/sections.css` — section transitions, project layouts and footer
- `src/ProjectArt.tsx` — original SVG project illustrations
- `public/` — solar.svg for the favicon and mobile introduction, sun.webp for the desktop introduction, athenas-owl.webp for contact and standalone copies of the Story Master and Virtuoso diagrams. Vite regenerates these SVGs from the shared palette when the server starts or the site builds

## Deploy (GitHub Pages)

The workflow in .github/workflows/deploy.yml builds and publishes the main branch to GitHub Pages. To test the project path locally, set BASE_PATH to /OMOIKANE/ before running npm run build and npm run preview.
