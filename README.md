# Prince Owusu — Portfolio

Personal portfolio website for **Prince Owusu** (Software Developer & IT Support Technician).

Live site: [https://iamchairmano.me](https://iamchairmano.me)  
GitHub: [https://github.com/iamchairmano2](https://github.com/iamchairmano2)

## Overview

This is a single-page portfolio built with **React + TypeScript + Vite**. It includes:

- A dark, terminal/network-inspired hero and visual system
- About, Skills, Experience, Projects, Education, Services, and Contact sections
- A simulated interactive network command terminal (safe demo; no real commands are executed)
- Project cards with real GitHub/demo links where available
- GitHub public repository feed (loaded from the public GitHub API)
- Downloadable CV (`public/cv.pdf`)
- Contact form with Formspree support and `mailto:` fallback
- Responsive layout, keyboard-friendly navigation, and SEO metadata

## Tech stack

- React 19
- TypeScript (strict)
- Vite 8
- CSS (custom) + Tailwind v4 Vite plugin (available in the build)
- GitHub Actions for GitHub Pages deployment

## Getting started

```bash
npm ci
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

`npm run build` runs TypeScript type-checking (`tsc --noEmit`) and then creates a production build in `dist/`.

## Editing content

Most site content is in [`src/data.ts`](./src/data.ts):

- Name/title/contact links
- Skills
- Projects (including `repo` and `demo` links)
- Education/training entries
- Services

## Contact form

The contact form is functional in two modes:

1. **Formspree mode (recommended):** set a GitHub Actions repository variable named `VITE_FORM_ENDPOINT` to your Formspree form URL (format: `https://formspree.io/f/xxxxxxxx`). The build injects it at deploy time.
2. **Fallback mode:** when no endpoint is configured, the form opens the visitor's email app with a prefilled message to `littleprim81@gmail.com`.

Notes:
- The frontend validates the endpoint format and only accepts Formspree form endpoints.
- Client-side checks (honeypot/throttle) are convenience measures only. Real spam/rate protection should be configured in Formspree.

## CV

The CV download button uses [`public/cv.pdf`](./public/cv.pdf). Replace that file to update the downloadable CV.

## Deployment (GitHub Pages)

This project includes a GitHub Pages workflow at [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml).

1. Push the repository to the `main` branch.
2. In GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. (Optional) In **Settings → Secrets and variables → Actions → Variables**, add:
   - `VITE_FORM_ENDPOINT` = your Formspree form endpoint
4. The workflow installs dependencies, runs `npm audit --audit-level=high`, builds, and deploys `dist/`.

The Vite base path is set to `/` for the custom domain/root deployment.

## Security & privacy notes

- No private API keys or secrets are stored in the source. Do not put secrets in `VITE_*` variables (they are public in the browser bundle).
- Contact details (email/WhatsApp) are intentionally public on this site, as requested.
- The network terminal is a **simulation** only. It does not execute OS commands or access visitor systems.
- External links use `rel="noopener noreferrer"`.
- The site includes a restrictive CSP meta tag in `index.html`. GitHub Pages does not support custom response headers; for header-level controls (e.g. `frame-ancestors`), use a host/CDN that supports headers.
- Dependency and action updates are managed by Dependabot (`.github/dependabot.yml`).

## Project structure

```text
.
├── .github/workflows/deploy.yml
├── public/
│   ├── cv.pdf
│   ├── favicon.svg
│   ├── logo.png
│   ├── robots.txt
│   └── sitemap.xml
├── src/
│   ├── data.ts          # Editable content/config
│   ├── index.css        # Global styles
│   ├── main.tsx         # App UI
│   ├── network.css      # Network lab styles
│   └── NetworkLab.tsx   # Simulated terminal demo
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```
