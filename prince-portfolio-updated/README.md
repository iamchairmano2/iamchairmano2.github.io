# Prince Owusu — Portfolio

A responsive personal portfolio for Prince Owusu, built with React, TypeScript, Vite and Tailwind CSS.

## Design

The interface uses a warm paper / off-white palette, charcoal typography, fine neutral borders and restrained olive-green accents. It intentionally avoids neon gradients, glassmorphism and generic AI-style colour effects.

The separate personal photo gallery has been removed. The hero keeps one profile image sourced from the public GitHub avatar.

## Run locally

```bash
npm ci
npm run dev
```

## Production build

```bash
npm run build
npm run preview
```

## Deploy to GitHub Pages

Repository: `iamchairmano2.github.io`

1. Push the project to the `main` branch.
2. In GitHub, open **Settings → Pages**.
3. Set the build and deployment source to **GitHub Actions**.
4. The included workflow builds and deploys the site.

The Vite base path is `/` because this is a user-site repository (`iamchairmano2.github.io`).

## Contact form

Without `VITE_FORM_ENDPOINT`, the form opens the visitor's default email application using a prefilled message. To accept form submissions directly, configure a trusted form provider and add its endpoint as the GitHub Actions variable `VITE_FORM_ENDPOINT`.

Do not put private API keys in frontend environment variables. Values prefixed with `VITE_` are included in the browser bundle and are public.

## Update content

Edit `src/data.ts` to update your email, links, skills, projects, training and services.

## Security notes

- React escapes rendered text by default.
- The app does not contain private API keys or credentials.
- The contact form uses browser validation, length limits and a honeypot field. A form provider or backend must provide server-side spam controls and rate limiting.
- The GitHub API integration only reads public repositories and handles loading, errors and browser-session caching.
- The Content Security Policy is delivered as a meta policy. GitHub Pages does not provide custom response headers for this site; configure additional headers through a suitable hosting layer if needed.
- No website can be guaranteed vulnerability-free. Review dependencies and test the deployed site periodically.
