import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
// The CSP would block Vite's inline dev script, so it is only kept in production builds.
const devCsp = { name: 'dev-no-csp', apply: 'serve' as const, transformIndexHtml: (html: string) => html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, '') }
export default defineConfig({ base: '/', plugins: [react(), tailwind(), devCsp] })
