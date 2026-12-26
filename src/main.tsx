import { createRoot } from 'react-dom/client'
import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { email, github, linkedin, skills, projects, learning, services } from './data'
import './index.css'

const btn = 'inline-block px-5 py-3 font-semibold border-2 border-blue-500 hover:bg-blue-600'
const whatsapp = 'https://wa.me/233543588234'
const S = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <section id={id} className="grid gap-6 border-t border-blue-900 py-16 md:grid-cols-[14rem_minmax(0,1fr)]"><h2 className="text-3xl font-bold leading-tight">{title}</h2><div>{children}</div></section>
)

type Repo = { id: number; name: string; html_url: string; description: string | null; language: string | null }
function Repos() {
  const [repos, set] = useState<Repo[]>()
  const [error, setError] = useState('')
  useEffect(() => {
    try { const c = JSON.parse(sessionStorage.getItem('repos') ?? 'null'); if (c) return set(c) } catch { /* no cache */ }
    fetch('https://api.github.com/users/iamchairmano2/repos?sort=updated&per_page=6')
      .then(r => { if (!r.ok) throw new Error(r.status === 403 || r.status === 429 ? 'GitHub rate limit reached.' : 'Could not load repositories.'); return r.json() })
      .then((d: Repo[]) => { set(d); try { sessionStorage.setItem('repos', JSON.stringify(d)) } catch { /* ignore */ } })
      .catch((e: Error) => setError(e.message))
  }, [])
  if (error) return <p>{error} <a className="underline" href={github}>View them on GitHub</a>.</p>
  if (!repos) return <p>Loading repositories…</p>
  if (!repos.length) return <p>No public repositories yet.</p>
  return <ul className="space-y-3">{repos.map(r => <li key={r.id}><a className="text-sky-300 underline" href={r.html_url} rel="noopener noreferrer" target="_blank">{r.name}</a> <span className="text-slate-400">{r.language}</span><p>{r.description}</p></li>)}</ul>
}

function Projects() {
  const [tag, setTag] = useState('All')
  return <>
    <div className="mb-4 flex flex-wrap gap-2">{['All', ...new Set(projects.flatMap(p => p.tags))].map(t => <button key={t} aria-pressed={t === tag} onClick={() => setTag(t)} className="border-b-2 border-transparent py-2 pr-2 aria-pressed:border-blue-500 aria-pressed:text-sky-300">{t}</button>)}</div>
    <div className="divide-y divide-blue-950">{projects.filter(p => tag === 'All' || p.tags.includes(tag)).map(p => <article key={p.name} className="py-5"><h3 className="text-2xl font-semibold">{p.name}</h3><p className="text-slate-300">{p.text}</p></article>)}</div>
  </>
}

function Terminal() {
  const [log, setLog] = useState<string[]>(['Type help and press Enter.'])
  const answers: Record<string, string> = {
    help: 'help, about, skills, projects, github, contact, clear',
    about: 'Prince Owusu, software developer and IT support technician in Ghana.',
    skills: Object.values(skills).flat().join(', '),
    projects: projects.map(p => p.name).join(', '), github, contact: email,
  }
  const run = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const input = e.currentTarget.elements.namedItem('cmd') as HTMLInputElement
    const c = input.value.trim().toLowerCase(); input.value = ''
    setLog(l => c === 'clear' ? [] : [...l, '$ ' + c, Object.hasOwn(answers, c) ? answers[c] : 'Unknown command. Type help.'])
  }
  return <form onSubmit={run} className="border-l-4 border-blue-500 bg-[#0b1634] p-5 font-mono text-sm">
    <div aria-live="polite" className="max-h-60 overflow-auto break-words">{log.map((l, i) => <p key={i}>{l}</p>)}</div>
    <label className="mt-2 flex gap-2">$<input name="cmd" aria-label="Terminal command" autoComplete="off" autoCapitalize="none" className="min-w-0 flex-1 bg-transparent" /></label>
  </form>
}

function Contact() {
  const endpoint = import.meta.env.VITE_FORM_ENDPOINT as string | undefined
  const [status, set] = useState('')
  const send = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget, data = new FormData(form)
    if (!endpoint) { location.href = `mailto:${email}?subject=${encodeURIComponent(String(data.get('subject')))}&body=${encodeURIComponent(`${data.get('message')}\n\n${data.get('name')} (${data.get('email')})`)}`; return set('Your email app should open. Press send there.') }
    set('Sending…')
    try { const r = await fetch(endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } }); if (!r.ok) throw 0; form.reset(); set('Message sent.') }
    catch { set('Not sent. Please email me directly.') }
  }
  const field = 'mt-1 w-full rounded-md border border-blue-900 bg-[#0b1634] p-3'
  return <form onSubmit={send} className="max-w-lg space-y-3">
    {['name', 'email', 'subject'].map(n => <label key={n} className="block capitalize">{n}<input name={n} type={n === 'email' ? 'email' : 'text'} required maxLength={120} className={field} /></label>)}
    <label className="block">Message<textarea name="message" required minLength={10} maxLength={2000} rows={5} className={field} /></label>
    <input name="_gotcha" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
    <button className={btn}>{endpoint ? 'Send message' : 'Write email'}</button><p role="status">{status}</p>
  </form>
}

createRoot(document.getElementById('root')!).render(<div className="mx-auto max-w-5xl px-5">
  <nav className="flex flex-wrap gap-x-4 gap-y-1 py-4 text-sm">{['about', 'skills', 'projects', 'photos', 'education', 'services', 'contact'].map(i => <a key={i} href={'#' + i} className="py-2 capitalize hover:text-sky-300">{i}</a>)}</nav>
  <main>
    <header className="grid items-end gap-10 py-14 lg:grid-cols-[1.3fr_1fr]"><div>
      <img src="https://github.com/iamchairmano2.png?size=400" alt="Portrait of Prince Owusu" width={160} height={160} className="mb-6 h-40 w-40 rounded-full border-4 border-blue-500 object-cover" />
      <h1 className="text-7xl font-extrabold leading-[0.9] tracking-tight sm:text-9xl">Prince<br />Owusu</h1>
      <p className="mt-3 text-xl text-sky-300">Software Developer &amp; IT Support Technician</p>
      <p className="mt-4 text-slate-300">Building technology. Solving problems. Creating possibilities. Based in Accra, I build websites and fix computers.</p>
      <div className="mt-8 flex flex-wrap gap-3"><a className={btn + ' bg-blue-600'} href="#projects">View my projects</a><a className={btn} href="#contact">Contact me</a><a className={btn} href={whatsapp}>WhatsApp me</a></div>
      <p className="mt-6 flex gap-5 underline"><a href={github}>GitHub</a><a href={linkedin}>LinkedIn</a></p></div>
      <Terminal />
    </header>
    <S id="about" title="About me"><p>I’m an IT student at UPSA in Accra who builds websites and software. I’m interested in web technologies, troubleshooting, networking, IT infrastructure and cybersecurity fundamentals, and I like turning everyday problems into working tools.</p></S>
    <S id="skills" title="Skills"><dl className="grid gap-4 sm:grid-cols-2">{Object.entries(skills).map(([k, v]) => <div key={k}><dt className="font-semibold text-sky-300">{k}</dt><dd>{v.join(', ')}</dd></div>)}</dl></S>
    <S id="projects" title="Projects"><Projects /><h3 className="mb-3 mt-8 text-lg font-semibold">Recently updated on GitHub</h3><Repos /></S>
    <S id="photos" title="Photos"><div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">{['Prince in a black suit', 'Prince taking a selfie by a door'].map((alt, i) => <img key={alt} src={`/photos/${i + 1}.jpg`} alt={alt} loading="lazy" className="h-96 w-full bg-[#0b1634] object-contain" />)}</div></S>
    <S id="education" title="Education and certifications"><ul className="list-disc space-y-2 pl-5">{learning.map(x => <li key={x}>{x}</li>)}</ul></S>
    <S id="services" title="Services"><ul className="list-disc pl-5">{services.map(x => <li key={x}>{x}</li>)}</ul></S>
    <S id="contact" title="Contact"><ul className="mb-8 space-y-2 break-words text-lg underline"><li><a href={whatsapp}>Chat with me on WhatsApp</a></li><li><a href={"mailto:" + email}>{email}</a></li><li><a href={linkedin}>LinkedIn: Prince Owusu</a></li></ul><Contact /></S>
  </main>
</div>)
