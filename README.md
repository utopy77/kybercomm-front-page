# KyberComm front page

Single-page site built with Vite, React, TypeScript, Tailwind CSS and three.js.

```bash
npm install
npm run dev      # local server
npm test         # link handover tests
npm run build    # type-check and build into dist/
```

## Before launch

| What | Where |
| --- | --- |
| Contact email (currently `hello@example.com`) | `src/config.ts` |
| LinkedIn URL (link is hidden while empty) | `src/config.ts` |
| Prototype video (an illustration shows until it is set) | add to `public/media/`, set `trackingVideo` in `src/config.ts` |
| Founder photos (initials show until they are set) | add to `public/`, set `photo` in `src/content.ts` |
| Logo (redrawn by hand from a screenshot) | `Logo` in `src/components/ui.tsx`, `public/favicon.svg` |

All page text is in `src/content.ts`.

## Publishing

Every push to `main` runs `.github/workflows/deploy.yml`, which tests, builds and publishes the site to
https://utopy77.github.io/kybercomm-front-page/

To use a custom domain, set it in the repo under Settings > Pages, then change `base` in `vite.config.ts` to `/`
and update the `og:image` URL in `index.html`.

## How the 3D scene works

- `src/scene/link.ts` decides which station holds the laser link. It is pure and tested.
- `src/scene/simulation.ts` advances the orbit, clouds and link once per frame.
- `src/scene/clouds.ts` generates one cloud field. The visible clouds and the "is this station blocked" check both read from it.
- `src/scene/earthTexture.ts` draws the globe from Natural Earth outlines, so no image textures are needed.

Station positions in `src/scene/stations.ts` are illustrative, not real deployments. The orbit height is exaggerated so the laser is visible.
