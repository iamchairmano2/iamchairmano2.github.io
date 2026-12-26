# Portfolio
Run: `npm ci`, `npm run dev`. Build: `npm run build`.
Deploy: push to `main` of `iamchairmano2.github.io`; set Settings > Pages > Source to GitHub Actions; custom domain `iamchairmano.me`.
Contact form: without setup it opens an email app. To send from the page, create a Formspree form and add its URL as the Actions variable `VITE_FORM_ENDPOINT`.
Content: edit `src/data.ts`.
Security: React escapes output, CSP meta tag, no secrets. GitHub Pages cannot set custom headers; spam protection and rate limits depend on the form provider.
