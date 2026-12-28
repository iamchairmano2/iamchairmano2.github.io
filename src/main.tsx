import NetworkLab from './NetworkLab'
import { createRoot } from 'react-dom/client'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { email, whatsapp, github, linkedin, cvUrl, skills, projects, learning, services, certificateLinks } from './data'
import './index.css'


type Repo = {
  id: number
  name: string
  html_url: string
  description: string | null
  language: string | null
  stargazers_count: number
}

function Section({ id, number, eyebrow, title, children }: {
  id: string
  number: string
  eyebrow?: string
  title: string
  children: ReactNode
}) {
  return (
    <section id={id} className="section">
      <div className="section-index">
        <span>{number}</span>
        <span>{eyebrow ?? title}</span>
      </div>
      <div className="section-content">
        <h2>{title}</h2>
        {children}
      </div>
    </section>
  )
}

function GitHubRepos() {
  const [repos, setRepos] = useState<Repo[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    const cacheKey = 'prince-public-repos-v1'
    try {
      const cached = sessionStorage.getItem(cacheKey)
      if (cached) {
        const parsed = JSON.parse(cached) as Repo[]
        if (Array.isArray(parsed)) {
          setRepos(parsed)
          return () => controller.abort()
        }
      }
    } catch {
      // Ignore unavailable or invalid browser cache.
    }

    fetch('https://api.github.com/users/iamchairmano2/repos?sort=updated&per_page=6', {
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller.signal,
    })
      .then(response => {
        if (!response.ok) throw new Error(response.status === 403 || response.status === 429
          ? 'GitHub is temporarily limiting requests.'
          : 'Repositories could not be loaded right now.')
        return response.json() as Promise<Repo[]>
      })
      .then(data => {
        const publicRepos = Array.isArray(data) ? data.filter(repo => repo && repo.html_url) : []
        setRepos(publicRepos)
        try { sessionStorage.setItem(cacheKey, JSON.stringify(publicRepos)) } catch {
          // Caching is optional.
        }
      })
      .catch(error => {
        if (error instanceof Error && error.name !== 'AbortError') setError(error.message)
      })

    return () => controller.abort()
  }, [])

  if (error) return <p className="muted">{error} <a href={github} target="_blank" rel="noopener noreferrer">Browse GitHub instead</a>.</p>
  if (!repos) return <p className="muted" aria-live="polite">Loading public repositories…</p>
  if (!repos.length) return <p className="muted">No public repositories were found.</p>

  return (
    <div className="repo-list">
      {repos.map(repo => (
        <a className="repo-row" href={repo.html_url} key={repo.id} target="_blank" rel="noopener noreferrer">
          <span>
            <strong>{repo.name}</strong>
            <small>{repo.description || 'Public repository'}</small>
          </span>
          <span className="repo-meta">{repo.language || 'Code'} ↗</span>
        </a>
      ))}
    </div>
  )
}

function Projects() {
  const [activeTag, setActiveTag] = useState('All')
  const [projectRepos, setProjectRepos] = useState<Repo[]>([])
  useEffect(() => {
    const controller = new AbortController()
    fetch('https://api.github.com/users/iamchairmano2/repos?per_page=100', {
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller.signal,
    })
      .then(response => response.ok ? response.json() as Promise<Repo[]> : [])
      .then(data => setProjectRepos(Array.isArray(data) ? data.filter(repo => repo && repo.html_url) : []))
      .catch(() => setProjectRepos([]))
    return () => controller.abort()
  }, [])
  const normalizeRepoName = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, '')
  const tags = ['All', ...new Set(projects.flatMap(project => project.tags))]
  const visibleProjects = projects.filter(project => activeTag === 'All' || project.tags.includes(activeTag))

  return (
    <>
      <div className="filters" aria-label="Filter projects">
        {tags.map(tag => (
          <button
            className={activeTag === tag ? 'filter active' : 'filter'}
            key={tag}
            type="button"
            aria-pressed={activeTag === tag}
            onClick={() => setActiveTag(tag)}
          >
            {tag}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status">{visibleProjects.length} projects shown</p>
      <div className="project-grid">
        {visibleProjects.map((project, index) => {
          const matchingRepo = projectRepos.find(repo => normalizeRepoName(repo.name) === normalizeRepoName(project.name))
          const repoUrl = project.repo || matchingRepo?.html_url
          return (
          <article className="project-card" key={project.name}>
            <div className="project-card-top">
              <span className="project-number">{String(index + 1).padStart(2, '0')}</span>
              <span className="project-mark" aria-hidden="true">↗</span>
            </div>
            <h3>{project.name}</h3>
            <p>{project.text}</p>
            <div className="tag-list">
              {project.tags.map(tag => <span className="tag" key={tag}>{tag}</span>)}
            </div>
            {project.demo || repoUrl ? (
              <p className="card-links">
                {project.demo && <a href={project.demo} target="_blank" rel="noopener noreferrer" aria-label={`${project.name} live demo (opens in a new tab)`}>Live demo ↗</a>}
                {repoUrl && <a href={repoUrl} target="_blank" rel="noopener noreferrer" aria-label={`${project.name} source code (opens in a new tab)`}>GitHub code ↗</a>}
              </p>
            ) : <span className="project-note">Repository link not found yet</span>}
          </article>
          )
        })}
      </div>
      <div className="github-feature">
        <div>
          <p className="eyebrow">FROM MY GITHUB</p>
          <h3>More work, in progress.</h3>
          <p className="muted">A selection of recently updated public repositories.</p>
        </div>
        <a className="text-link" href={github} target="_blank" rel="noopener noreferrer">View GitHub profile ↗</a>
      </div>
      <GitHubRepos />
    </>
  )
}

function ContactForm() {
  const configured = (import.meta.env.VITE_FORM_ENDPOINT as string | undefined)?.trim()
  // Only a Formspree form address is accepted.
  const endpoint = configured && /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(configured) ? configured : undefined
  const [status, setStatus] = useState('')
  const [busy, setBusy] = useState(false)
  const lastSent = useRef(0)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    for (const [key, value] of [...data.entries()]) data.set(key, String(value).trim())
    data.set('subject', String(data.get('subject')).replace(/[\r\n]+/g, ' '))
    if (!data.get('name') || !data.get('subject') || String(data.get('message')).length < 10) {
      setStatus('Please fill in every field. The message needs at least 10 characters.')
      return
    }
    if (String(data.get('_gotcha') || '').trim()) {
      setStatus('Thanks. Your message has been received.')
      form.reset()
      return
    }

    if (!endpoint) {
      window.location.href = `mailto:${email}?subject=${encodeURIComponent(String(data.get('subject')))}&body=${encodeURIComponent(`${data.get('message')}\n\n${data.get('name')} (${data.get('email')})`)}`
      setStatus(`Your email app should open. Press send there, or write to ${email}.`)
      return
    }

    if (Date.now() - lastSent.current < 30_000) {
      setStatus('Please wait 30 seconds before sending another message.')
      return
    }
    lastSent.current = Date.now()
    setBusy(true)
    setStatus('Sending your message…')
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        body: data,
        headers: { Accept: 'application/json' },
        signal: AbortSignal.timeout(15_000),
      })
      if (!response.ok) throw new Error('Message could not be sent.')
      form.reset()
      setStatus('Message sent successfully. Thank you for reaching out.')
    } catch {
      setStatus('Your message was not sent. Please try again later.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="contact-form" onSubmit={submit}>
      <div className="form-row">
        <label>Name<input name="name" autoComplete="name" required maxLength={100} /></label>
        <label>Email<input name="email" type="email" autoComplete="email" required maxLength={254} /></label>
      </div>
      <label>Subject<input name="subject" required maxLength={120} /></label>
      <label>Message<textarea name="message" required minLength={10} maxLength={2000} rows={5} /></label>
      <label className="honeypot" aria-hidden="true">Leave this field empty<input name="_gotcha" tabIndex={-1} autoComplete="off" /></label>
      <div className="form-actions">
        <button className="button button-dark" type="submit" disabled={busy}>{busy ? 'Sending…' : 'Send message ↗'}</button>
        <p className="form-status" role="status" aria-live="polite">{status}</p>
      </div>
    </form>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const navItems = [
    ['about', 'About'],
    ['experience', 'Experience'],
    ['projects', 'Projects'],
    ['education', 'Education'],
    ['contact', 'Contact'],
  ]

  useEffect(() => {
    if (!menuOpen) return
    const close = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setMenuOpen(false)
      document.querySelector<HTMLButtonElement>('.menu-toggle')?.focus()
    }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [menuOpen])

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="site-shell">
        <nav className="topbar" aria-label="Main navigation">
          <a className="brand" href="#home"><span className="brand-dot" />Prince Owusu</a>
          <button
            className="menu-toggle"
            type="button"
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            aria-controls="primary-navigation"
            onClick={() => setMenuOpen(open => !open)}
          >
            <span /><span />
          </button>
          <div id="primary-navigation" className={menuOpen ? 'nav-links open' : 'nav-links'}>
            {navItems.map(([id, label]) => (
              <a href={`#${id}`} key={id} onClick={() => setMenuOpen(false)}>{label}</a>
            ))}
            <a className="nav-contact" href="#contact" onClick={() => setMenuOpen(false)}>Get in touch ↗</a>
          </div>
        </nav>

        <main id="main" tabIndex={-1}>
          <header className="hero" id="home">
            <div className="hero-copy">
              <p className="eyebrow"><span className="status-dot" /> Ghana <span className="eyebrow-separator">/</span> Software Developer &amp; IT Support Technician</p>
              <h1>Prince<br /><em>Owusu.</em></h1>
              <p className="hero-intro">I’m an IT student at UPSA who enjoys building practical software, supporting people with technology, and learning how systems work. I’m focused on growing my skills and creating useful solutions.</p>
              <div className="hero-actions">
                <a className="button button-dark" href="#projects">Explore my work ↗</a>
                <a className="button button-light" href="#contact">Get in touch</a>
                <a className="button button-light" href={cvUrl} download="Prince-Owusu-CV.pdf">Download CV ↓</a>
 
              </div>
              <div className="social-links">
                <a href={github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
                <a href={linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
              </div>
            </div>
            <div className="hero-visual">
              <div className="portrait-frame">
                <img
                  src="https://github.com/iamchairmano2.png?size=640"
                  alt="Prince Owusu"
                  width="640"
                  height="640"
                  fetchPriority="high"
                />
              </div>
              <p className="image-caption">01 / A little introduction</p>
            </div>
          </header>

          <NetworkLab />

          <Section id="about" number="01" eyebrow="About" title="A bit about me">
            <p className="section-lead">I’m studying Information Technology at the University of Professional Studies, Accra (UPSA). I’m interested in software development, web technologies, troubleshooting, networking, IT infrastructure and cybersecurity fundamentals. I enjoy building practical solutions and learning by working through real problems.</p>
            <div className="skill-chips">
              {Object.entries(skills).flatMap(([group, values]) => values.map(skill => (
                <span className="skill-chip" key={`${group}-${skill}`}>{skill}</span>
              )))}
            </div>
          </Section>

          <Section id="experience" number="02" eyebrow="Experience" title="Areas of focus">
            <div className="timeline">
              <article className="timeline-row">
                <p className="timeline-label">Current</p>
                <div><h3>Information Technology Student</h3><p>University of Professional Studies, Accra (UPSA)</p></div>
              </article>
              <article className="timeline-row">
                <p className="timeline-label">Software</p>
                <div><h3>Software &amp; Web Development</h3><p>Building websites and exploring practical software solutions with modern development tools.</p></div>
              </article>
              <article className="timeline-row">
                <p className="timeline-label">IT support</p>
                <div><h3>IT Support &amp; Troubleshooting</h3><p>Interested in computer support, operating systems, networking and practical technical problem-solving.</p></div>
              </article>
            </div>
          </Section>

          <Section id="projects" number="03" eyebrow="Selected work" title="Projects">
            <p className="section-lead section-intro">A selection of projects and concepts I’ve worked on. Project details and repository links are added as they become available.</p>
            <Projects />
          </Section>

          <Section id="education" number="04" eyebrow="Learning" title="Education &amp; training">
            <div className="timeline">
              {learning.map((item, index) => (
                <article className="timeline-row" key={item}>
                  <p className="timeline-label">{index === 0 ? 'Education' : 'Training'}</p>
                  <div>
                    <h3>{item}</h3>
                    {certificateLinks[item] && <a href={certificateLinks[item]} target="_blank" rel="noopener noreferrer" aria-label={`Verify ${item} (opens in a new tab)`}>Verify certificate ↗</a>}
                  </div>
                </article>
              ))}
            </div>
          </Section>

          <Section id="services" number="05" eyebrow="What I do" title="Services">
            <div className="service-grid">
              {services.map((service, index) => (
                <article className="service-card" key={service}>
                  <span>0{index + 1}</span>
                  <h3>{service}</h3>
                  <p>Practical, clear and reliable technology support tailored to the task.</p>
                </article>
              ))}
            </div>
          </Section>

          <Section id="contact" number="06" eyebrow="Say hello" title="Let’s work on something useful.">
            <div className="contact-layout">
              <div className="contact-details">
                <p className="section-lead">Have a project, a technical question or an opportunity to discuss? Send me a message.</p>
                <a href={`mailto:${email}`}>{email}</a>
                <a href={whatsapp} target="_blank" rel="noopener noreferrer">Chat on WhatsApp ↗</a>
                <a href={linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
                <a href={github} target="_blank" rel="noopener noreferrer">GitHub ↗</a>
              </div>
              <ContactForm />
            </div>
          </Section>
        </main>

        <footer className="footer">
          <span>© {new Date().getFullYear()} Prince Owusu</span>
          <span>Designed with care. Built for the web.</span>
          <a href="#home">Back to top ↑</a>
        </footer>
      </div>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
