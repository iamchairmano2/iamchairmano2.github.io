# Portfolio update notes

## Design and interaction
- Dark graphite terminal-inspired theme with green/cyan accents.
- Responsive navigation and project cards retained.
- Existing transitions and smooth scrolling retained.
- Interactive networking terminal supports `help`, `ipconfig`, `ping`, `nslookup`, `tracert`, `netstat`, and `clear`.
- Terminal output is simulated sample data. It does not execute operating-system commands or inspect a visitor's device.

## Privacy and security
- Removed the email address and WhatsApp number from the public frontend source.
- Restored the downloadable CV at `public/cv.pdf`. The PDF may contain contact details, so review its contents before publishing if you want those details private.
- Removed the location field from structured metadata.
- Kept the existing restrictive Content Security Policy meta tag. GitHub Pages does not provide custom response headers through this project, and directives such as `frame-ancestors` must be delivered as HTTP headers rather than a meta tag.
- GitHub Pages is a static host: browser code and public links are always visible to visitors. Never put passwords, API secrets, private keys, or other credentials in frontend files or `VITE_*` variables.
- The contact form only sends when `VITE_FORM_ENDPOINT` is configured as a Formspree form endpoint. Configure it as a GitHub Actions repository variable named `VITE_FORM_ENDPOINT`. Formspree should provide server-side spam controls/rate limiting; client-side checks are not a security boundary.
- The hero section includes a Download CV button that downloads `Prince-Owusu-CV.pdf`.

## Deploy
1. Extract the ZIP and open the project folder in VS Code.
2. Run `npm ci` and `npm run build`.
3. Commit and push to the `main` branch. The included GitHub Actions workflow builds and deploys GitHub Pages.
4. In GitHub repository Settings -> Secrets and variables -> Actions -> Variables, add `VITE_FORM_ENDPOINT` if you want the contact form to send messages.

## GitHub project links
The four portfolio project descriptions did not include verified individual repository URLs in the supplied source. The existing live GitHub repository list remains available below the project cards. Add a `repo: 'https://github.com/iamchairmano2/REPOSITORY'` property to a project in `src/data.ts` only after confirming the matching public repository.
