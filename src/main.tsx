import { createRoot } from 'react-dom/client'
import { useEffect, useRef, useState, type FormEvent, type ReactNode } from 'react'
import NetworkLab from './NetworkLab'
import { site, skillGroups, projects, learning, focusAreas, services } from './data'
import './index.css'

type Repo = {
  id: number
  name: string
  html_url: string
  description: string | null
  language: string | null
  stargazers_count: number
}

function useReveal() {
  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-reveal]'))
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      nodes.forEach(n => n.classList.add('is-visible'))
      return
    }
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          io.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' })
    nodes.forEach(n => io.observe(n))
    return () => io.disconnect()
  }, [])
}

function Section({ id, index, eyebrow, title, intro, children }: {
  id: string; index: string; eyebrow: string; title: string; intro?: string; children: ReactNode
}) {
  return (
    <section id={id} className="section" aria-labelledby={`${id}-title`}>
      <div className="section-head" data-reveal>
        <p className="section-index"><span className="section-index-num">{index}</span><span className="section-index-line" /><span className="section-index-label">{eyebrow}</span></p>
        <h2 id={`${id}-title`} className="section-title">{title}</h2>
        {intro ? <p className="section-intro">{intro}</p> : null}
      </div>
      {children}
    </section>
  )
}

function IconArrow() {
  return <svg className="icon-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M7 17 17 7M7 7h10v10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
}
function IconGithub() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49v-1.72c-2.78.62-3.37-1.37-3.37-1.37-.46-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.36 1.12 2.94.85.09-.67.35-1.12.64-1.38-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.31.1-2.73 0 0 .84-.27 2.75 1.05A9.36 9.36 0 0 1 12 6.95c.85 0 1.7.12 2.5.35 1.9-1.32 2.74-1.05 2.74-1.05.55 1.42.2 2.47.1 2.73.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9v2.82c0 .27.18.59.69.49A10.02 10.02 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z"/></svg>
}
function IconLinkedin() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M20.45 20.45h-3.55v-5.57c0-1.33-.02-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.47-.9 1.64-1.85 3.37-1.85 3.61 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM3.56 20.45h3.56V9H3.56v11.45Z"/></svg>
}
function IconMail() {
  return <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 6h16v12H4V6Z" stroke="currentColor" strokeWidth="1.6"/><path d="m4 7 8 7 8-7" stroke="currentColor" strokeWidth="1.6"/></svg>
}

function GitHubRepos() {
  const [repos, setRepos] = useState<Repo[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    const cacheKey = 'prince-public-repos-v2'
    try {
      const cached = sessionStorage.getItem(cacheKey)
      if (cached) {
        const parsed = JSON.parse(cached) as { t: number; data: Repo[] }
        if (parsed && Array.isArray(parsed.data) && Date.now() - parsed.t < 1000 * 60 * 10) {
          setRepos(parsed.data)
          return () => controller.abort()
        }
      }
    } catch { /* ignore */ }

    fetch('https://api.github.com/users/iamchairmano2/repos?sort=updated&per_page=6', {
      headers: { Accept: 'application/vnd.github+json' },
      signal: controller.signal,
    })
      .then(r => {
        if (!r.ok) throw new Error(r.status === 403 || r.status === 429 ? 'GitHub is temporarily rate-limiting requests.' : 'Repositories could not be loaded right now.')
        return r.json() as Promise<Repo[]>
      })
      .then(data => {
        const list = Array.isArray(data) ? data.filter(r => r && r.html_url).slice(0, 6) : []
        setRepos(list)
        try { sessionStorage.setItem(cacheKey, JSON.stringify({ t: Date.now(), data: list })) } catch { /* ignore */ }
      })
      .catch(e => { if (e instanceof Error && e.name !== 'AbortError') setError(e.message) })
    return () => controller.abort()
  }, [])

  if (error) return <p className="muted">{error} <a className="inline-link" href={site.github} target="_blank" rel="noopener noreferrer">View GitHub profile <IconArrow /></a></p>
  if (!repos) return <div className="repo-skeletons" aria-live="polite" aria-label="Loading repositories">{[1,2,3].map(i => <div className="repo-skeleton" key={i} />)}</div>
  if (!repos.length) return <p className="muted">No public repositories to show right now.</p>

  return (
    <div className="repo-list">
      {repos.map(repo => (
        <a className="repo-row" href={repo.html_url} key={repo.id} target="_blank" rel="noopener noreferrer">
          <div className="repo-row-main">
            <span className="repo-name">{repo.name}</span>
            <span className="repo-desc">{repo.description || 'Public repository'}</span>
          </div>
          <span className="repo-meta">
            {repo.language ? <span className="repo-lang"><span className="lang-dot" />{repo.language}</span> : null}
            <span className="repo-arrow" aria-hidden="true"><IconArrow /></span>
          </span>
        </a>
      ))}
    </div>
  )
}

function Projects() {
  const [activeTag, setActiveTag] = useState('All')
  const tags = ['All', ...Array.from(new Set(projects.flatMap(p => p.tags)))]
  const visible = projects.filter(p => activeTag === 'All' || p.tags.includes(activeTag))

  return (
    <>
      <div className="filters" aria-label="Filter projects" data-reveal>
        {tags.map(tag => (
          <button
            key={tag}
            type="button"
            className={activeTag === tag ? 'filter is-active' : 'filter'}
            aria-pressed={activeTag === tag}
            onClick={() => setActiveTag(tag)}
          >
            {tag}
          </button>
        ))}
      </div>
      <p className="sr-only" role="status" aria-live="polite">{visible.length} project{visible.length === 1 ? '' : 's'} shown</p>
      <div className="project-grid" data-reveal>
        {visible.map((project, i) => (
          <article className="project-card" key={project.name}>
            <div className="project-top">
              <span className="project-index">{String(i + 1).padStart(2, '0')}</span>
              <span className={`project-status status-${project.status.toLowerCase().replace(/\s+/g, '-')}`}>{project.status}</span>
            </div>
            <h3 className="project-name">{project.name}</h3>
            <p className="project-summary">{project.summary}</p>
            <div className="tag-list">
              {project.tags.map(tag => <span className="tag" key={tag}>{tag}</span>)}
            </div>
            <div className="project-links">
              {project.demo ? (
                <a className="project-link" href={project.demo} target="_blank" rel="noopener noreferrer">
                  <span>Live demo</span><IconArrow />
                </a>
              ) : null}
              {project.repo ? (
                <a className="project-link" href={project.repo} target="_blank" rel="noopener noreferrer">
                  <span>Source code</span><IconArrow />
                </a>
              ) : null}
              {!project.demo && !project.repo ? (
                <span className="project-note">Details available on request</span>
              ) : null}
            </div>
          </article>
        ))}
      </div>

      <div className="github-block" data-reveal>
        <div className="github-block-head">
          <div>
            <p className="eyebrow">From GitHub</p>
            <h3 className="github-block-title">More public work</h3>
            <p className="muted">Recently updated public repositories from my GitHub profile.</p>
          </div>
          <a className="button button-ghost" href={site.github} target="_blank" rel="noopener noreferrer">
            <span>View profile</span><IconArrow />
          </a>
        </div>
        <GitHubRepos />
      </div>
    </>
  )
}

function ContactForm() {
  const configured = (import.meta.env.VITE_FORM_ENDPOINT as string | undefined)?.trim()
  const endpoint = configured && /^https:\/\/formspree\.io\/f\/[A-Za-z0-9]+$/.test(configured) ? configured : undefined
  const [status, setStatus] = useState<{ tone: 'idle' | 'ok' | 'err' | 'info'; text: string }>({ tone: 'idle', text: '' })
  const [busy, setBusy] = useState(false)
  const lastSent = useRef(0)

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const fd = new FormData(form)
    const name = String(fd.get('name') || '').trim()
    const email = String(fd.get('email') || '').trim()
    const subject = String(fd.get('subject') || '').trim().replace(/[\r\n]+/g, ' ')
    const message = String(fd.get('message') || '').trim()
    const gotcha = String(fd.get('_gotcha') || '').trim()

    if (!name || !email || !subject || message.length < 10) {
      setStatus({ tone: 'err', text: 'Please fill in every field. The message needs at least 10 characters.' })
      return
    }
    if (gotcha) {
      form.reset()
      setStatus({ tone: 'ok', text: 'Thanks. Your message has been received.' })
      return
    }

    if (!endpoint) {
      const body = `${message}\n\n${name} (${email})`
      window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
      setStatus({ tone: 'info', text: `Your email app should open with the message. If it doesn't, email ${site.email} directly.` })
      return
    }

    if (Date.now() - lastSent.current < 30_000) {
      setStatus({ tone: 'err', text: 'Please wait a moment before sending another message.' })
      return
    }

    setBusy(true)
    setStatus({ tone: 'info', text: 'Sending your message...' })
    try {
      const payload = new FormData()
      payload.set('name', name)
      payload.set('email', email)
      payload.set('subject', subject)
      payload.set('message', message)
      payload.set('_gotcha', '')
      const res = await fetch(endpoint, { method: 'POST', body: payload, headers: { Accept: 'application/json' }, signal: AbortSignal.timeout(15000) })
      if (!res.ok) throw new Error('send failed')
      lastSent.current = Date.now()
      form.reset()
      setStatus({ tone: 'ok', text: 'Message sent successfully. Thank you for reaching out.' })
    } catch {
      setStatus({ tone: 'err', text: `Your message could not be sent right now. Please try again, or email ${site.email} directly.` })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="contact-form" onSubmit={onSubmit} noValidate>
      <div className="form-row">
        <label className="field">
          <span className="field-label">Name</span>
          <input className="field-input" name="name" type="text" autoComplete="name" required maxLength={100} placeholder="Your name" />
        </label>
        <label className="field">
          <span className="field-label">Email</span>
          <input className="field-input" name="email" type="email" autoComplete="email" required maxLength={254} placeholder="you@example.com" />
        </label>
      </div>
      <label className="field">
        <span className="field-label">Subject</span>
        <input className="field-input" name="subject" type="text" required maxLength={120} placeholder="What would you like to discuss?" />
      </label>
      <label className="field">
        <span className="field-label">Message</span>
        <textarea className="field-input field-textarea" name="message" required minLength={10} maxLength={2000} rows={6} placeholder="Tell me a bit about your project, question, or opportunity..." />
      </label>
      <label className="honeypot" aria-hidden="true" tabIndex={-1}>
        Leave this field empty
        <input name="_gotcha" tabIndex={-1} autoComplete="off" />
      </label>
      <div className="form-actions">
        <button className="button button-primary" type="submit" disabled={busy}>
          <span>{busy ? 'Sending...' : 'Send message'}</span>
          {!busy ? <IconArrow /> : null}
        </button>
        <p className={`form-status form-status-${status.tone}`} role="status" aria-live="polite">{status.text}</p>
      </div>
      <p className="form-note">
        {endpoint
          ? 'Messages are delivered securely via Formspree.'
          : <>This form opens your email app. You can also write to <a className="inline-link" href={`mailto:${site.email}`}>{site.email}</a>.</>}
      </p>
    </form>
  )
}

function App() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  useReveal()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false)
        document.querySelector<HTMLButtonElement>('.menu-toggle')?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [menuOpen])

  const nav = [
    ['about', 'About'],
    ['skills', 'Skills'],
    ['projects', 'Projects'],
    ['education', 'Education'],
    ['contact', 'Contact'],
  ] as const

  const closeMenu = () => setMenuOpen(false)

  return (
    <>
      <a className="skip-link" href="#main">Skip to content</a>
      <div className="site">
        <header className={scrolled ? 'topbar is-scrolled' : 'topbar'}>
          <div className="topbar-inner">
            <a className="brand" href="#home" aria-label="Prince Owusu home" onClick={closeMenu}>
              <span className="brand-mark" aria-hidden="true">
                <span className="brand-mark-dot" />
              </span>
              <span className="brand-name">Prince <span className="brand-accent">Owusu</span></span>
            </a>

            <button
              className={menuOpen ? 'menu-toggle is-open' : 'menu-toggle'}
              type="button"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="site-nav"
              onClick={() => setMenuOpen(v => !v)}
            >
              <span /><span />
            </button>

            <nav id="site-nav" className={menuOpen ? 'nav is-open' : 'nav'} aria-label="Primary">
              <ul className="nav-list">
                {nav.map(([id, label]) => (
                  <li key={id}><a className="nav-link" href={`#${id}`} onClick={closeMenu}><span className="nav-link-slash" aria-hidden="true">/</span>{label}</a></li>
                ))}
              </ul>
              <a className="button button-primary nav-cta" href="#contact" onClick={closeMenu}>
                <span>Get in touch</span><IconArrow />
              </a>
            </nav>
          </div>
        </header>

        <main id="main" tabIndex={-1}>
          <section className="hero" id="home" aria-label="Introduction">
            <div className="hero-bg" aria-hidden="true">
              <div className="hero-grid" />
              <div className="hero-glow hero-glow-a" />
              <div className="hero-glow hero-glow-b" />
            </div>
            <div className="hero-inner">
              <div className="hero-copy" data-reveal>
                <p className="eyebrow hero-eyebrow">
                  <span className="eyebrow-dot" aria-hidden="true" />
                  <span>{site.location}</span>
                  <span className="eyebrow-sep" aria-hidden="true">/</span>
                  <span className="eyebrow-muted">{site.title}</span>
                </p>
                <p className="hero-tag">
                  <span className="hero-tag-prompt" aria-hidden="true">&gt;_</span>
                  building useful systems, one problem at a time
                </p>
                <h1 className="hero-title">
                  <span className="hero-title-line">Prince</span>
                  <span className="hero-title-line hero-title-accent">Owusu<span className="hero-title-dot">.</span></span>
                </h1>
                <p className="hero-lead">
                  I'm an IT student at UPSA who enjoys building practical software, supporting people with technology,
                  and understanding how systems work &mdash; from the interface down to the network.
                </p>
                <div className="hero-actions">
                  <a className="button button-primary" href="#projects"><span>View projects</span><IconArrow /></a>
                  <a className="button button-ghost" href={site.cvUrl} download="Prince-Owusu-CV.pdf"><span>Download CV</span><svg className="icon-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3v12m0 0 4-4m-4 4-4-4M5 19h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg></a>
                </div>
                <div className="hero-meta">
                  <a className="hero-meta-link" href={site.github} target="_blank" rel="noopener noreferrer" aria-label="GitHub profile">
                    <IconGithub /><span>GitHub</span>
                  </a>
                  <a className="hero-meta-link" href={site.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn profile">
                    <IconLinkedin /><span>LinkedIn</span>
                  </a>
                  <span className="hero-meta-divider" aria-hidden="true" />
                  <span className="hero-availability"><span className="availability-dot" aria-hidden="true" />Open to opportunities</span>
                </div>
              </div>

              <div className="hero-panel" data-reveal>
                <div className="terminal-card">
                  <div className="terminal-card-bar">
                    <div className="terminal-dots" aria-hidden="true"><span /><span /><span /></div>
                    <span className="terminal-card-title">prince@portfolio:~</span>
                    <span className="terminal-card-pill">profile.sh</span>
                  </div>
                  <div className="terminal-card-body">
                    <p className="t-line"><span className="t-prompt">$</span> <span className="t-cmd">whoami</span></p>
                    <p className="t-out">Prince Owusu &mdash; Software Developer &amp; IT Support Technician</p>
                    <p className="t-line"><span className="t-prompt">$</span> <span className="t-cmd">cat focus.txt</span></p>
                    <p className="t-out">Web development, networking, IT support, practical problem-solving</p>
                    <p className="t-line"><span className="t-prompt">$</span> <span className="t-cmd">ping -c 1 goals.local</span></p>
                    <p className="t-out t-ok">Reply from goals.local: building useful solutions, learning every day</p>
                    <p className="t-line"><span className="t-prompt">$</span> <span className="t-cmd">location --current</span></p>
                    <p className="t-out">Accra, Ghana</p>
                    <p className="t-line"><span className="t-prompt">$</span> <span className="t-cmd">status</span></p>
                    <p className="t-out t-ok">Ready to learn. Ready to build.<span className="t-cursor" aria-hidden="true">_</span></p>
                  </div>
                </div>
                <div className="hero-stats">
                  <div className="stat">
                    <span className="stat-value">4+</span>
                    <span className="stat-label">Projects built</span>
                  </div>
                  <div className="stat">
                    <span className="stat-value">5</span>
                    <span className="stat-label">Certifications</span>
                  </div>
                  <div className="stat">
                    <span className="stat-value">UPSA</span>
                    <span className="stat-label">IT student</span>
                  </div>
                </div>
              </div>
            </div>
            <a className="scroll-hint" href="#about" aria-label="Scroll to about section">
              <span className="scroll-hint-line" aria-hidden="true" />
              <span>Scroll</span>
            </a>
          </section>

          <NetworkLab />

          <Section id="about" index="01" eyebrow="About" title="A bit about me" intro="I care about technology that works well for real people. I like building, fixing, and understanding the systems behind the screen.">
            <div className="about-layout" data-reveal>
              <div className="about-main">
                <p className="about-text">
                  I'm studying Information Technology at the <strong className="text-bright">University of Professional Studies, Accra (UPSA)</strong>.
                  My interests span software development, web technologies, networking, IT infrastructure, and cybersecurity fundamentals.
                </p>
                <p className="about-text">
                  I enjoy learning by doing: building practical projects, troubleshooting real problems, and picking up the tools and habits that make good technical work reliable.
                  Whether it's a website, a support issue, or a network question, I like getting to the root of it and making it better.
                </p>
                <div className="about-points">
                  <div className="about-point">
                    <span className="about-point-icon" aria-hidden="true">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="m8 9 3 3 5-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/><path d="M12 21a9 9 0 1 0-9-9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
                    </span>
                    <span>Practical, hands-on learning</span>
                  </div>
                  <div className="about-point">
                    <span className="about-point-icon" aria-hidden="true">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M4 7h16M4 12h10M4 17h7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
                    </span>
                    <span>Clear, maintainable work</span>
                  </div>
                  <div className="about-point">
                    <span className="about-point-icon" aria-hidden="true">
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M12 3v3m0 12v3M3 12h3m12 0h3M7 7l2.1 2.1m5.8 5.8L17 17m0-10-2.1 2.1M9.1 14.9 7 17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/><circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.6"/></svg>
                    </span>
                    <span>Curious about how systems connect</span>
                  </div>
                </div>
              </div>
              <div className="about-aside">
                <div className="about-card">
                  <p className="about-card-label">Quick details</p>
                  <dl className="about-dl">
                    <div className="about-dl-row"><dt>Based in</dt><dd>{site.location}</dd></div>
                    <div className="about-dl-row"><dt>Focus</dt><dd>Software &amp; IT Support</dd></div>
                    <div className="about-dl-row"><dt>Education</dt><dd>UPSA, IT (Level 200)</dd></div>
                    <div className="about-dl-row"><dt>Email</dt><dd><a className="inline-link" href={`mailto:${site.email}`}>{site.email}</a></dd></div>
                  </dl>
                </div>
              </div>
            </div>
          </Section>

          <Section id="skills" index="02" eyebrow="Skills" title="Tools & technologies" intro="The technologies I use and keep learning. I focus on solid fundamentals and practical application.">
            <div className="skills-grid" data-reveal>
              {skillGroups.map(group => (
                <article className="skill-card" key={group.name}>
                  <div className="skill-card-top">
                    <h3 className="skill-card-title">{group.name}</h3>
                    <span className="skill-card-count">{String(group.items.length).padStart(2, '0')}</span>
                  </div>
                  <p className="skill-card-note">{group.note}</p>
                  <ul className="skill-tags">
                    {group.items.map(item => <li className="skill-tag" key={item}>{item}</li>)}
                  </ul>
                </article>
              ))}
            </div>
          </Section>

          <Section id="experience" index="03" eyebrow="Experience" title="Areas of focus" intro="Where I'm building experience and what I enjoy working on.">
            <div className="timeline" data-reveal>
              {focusAreas.map(area => (
                <article className="timeline-row" key={area.title}>
                  <p className="timeline-label">{area.label}</p>
                  <div className="timeline-body">
                    <h3 className="timeline-title">{area.title}</h3>
                    <p className="timeline-text">{area.text}</p>
                  </div>
                </article>
              ))}
            </div>
          </Section>

          <Section id="projects" index="04" eyebrow="Projects" title="Selected work" intro="A selection of projects and concepts I've worked on. I link to live demos and source code when they're available.">
            <Projects />
          </Section>

          <Section id="education" index="05" eyebrow="Education" title="Education & training" intro="Formal study and certifications that support my growth in IT and software.">
            <div className="timeline" data-reveal>
              {learning.map(item => (
                <article className="timeline-row" key={item.title}>
                  <p className="timeline-label">{item.label}</p>
                  <div className="timeline-body">
                    <h3 className="timeline-title">{item.title}</h3>
                    <p className="timeline-text">{item.place}</p>
                    {item.verify ? (
                      <a className="inline-link timeline-link" href={item.verify} target="_blank" rel="noopener noreferrer">
                        Verify certificate <IconArrow />
                      </a>
                    ) : null}
                  </div>
                </article>
              ))}
            </div>
          </Section>

          <Section id="services" index="06" eyebrow="Services" title="How I can help" intro="Practical, clear, and reliable help for everyday technology needs.">
            <div className="services-grid" data-reveal>
              {services.map((service, i) => (
                <article className="service-card" key={service.title}>
                  <span className="service-num" aria-hidden="true">0{i + 1}</span>
                  <h3 className="service-title">{service.title}</h3>
                  <p className="service-text">{service.text}</p>
                </article>
              ))}
            </div>
          </Section>

          <Section id="contact" index="07" eyebrow="Contact" title="Let's build something useful" intro="Have a project, a technical question, or an opportunity to discuss? I'd like to hear from you.">
            <div className="contact-layout" data-reveal>
              <div className="contact-info">
                <div className="contact-card">
                  <p className="contact-card-label">Contact details</p>
                  <div className="contact-links">
                    <a className="contact-link" href={`mailto:${site.email}`}>
                      <span className="contact-link-icon"><IconMail /></span>
                      <span className="contact-link-body">
                        <span className="contact-link-label">Email</span>
                        <span className="contact-link-value">{site.email}</span>
                      </span>
                    </a>
                    <a className="contact-link" href={site.whatsapp} target="_blank" rel="noopener noreferrer">
                      <span className="contact-link-icon">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 21a9 9 0 1 0-7.7-4.36L3 21l4.47-1.24A9 9 0 1 0 12 21Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round"/><path d="M9.1 8.8c.2-.44.4-.45.6-.46h.5c.17 0 .4.06.61.48.21.42.73 1.47.79 1.58.07.1.11.23.02.38-.09.16-.13.25-.27.39-.14.13-.3.3-.43.4-.14.12-.29.25-.13.5.16.25.72 1.18 1.55 1.91 1.06.95 1.96 1.24 2.24 1.38.28.14.45.12.61-.07.16-.2.7-.82.89-1.1.19-.28.38-.23.63-.14.26.09 1.63.77 1.91.91.28.14.47.21.54.33.07.12.07.69-.17 1.35-.23.67-1.35 1.3-1.86 1.35-.47.05-.92.21-3.1-.65-2.62-1.03-4.27-3.73-4.4-3.9-.13-.18-1.05-1.4-1.05-2.67 0-1.27.66-1.9.9-2.16Z" fill="currentColor"/></svg>
                      </span>
                      <span className="contact-link-body">
                        <span className="contact-link-label">WhatsApp</span>
                        <span className="contact-link-value">Chat on WhatsApp</span>
                      </span>
                    </a>
                    <a className="contact-link" href={site.linkedin} target="_blank" rel="noopener noreferrer">
                      <span className="contact-link-icon"><IconLinkedin /></span>
                      <span className="contact-link-body">
                        <span className="contact-link-label">LinkedIn</span>
                        <span className="contact-link-value">Connect on LinkedIn</span>
                      </span>
                    </a>
                    <a className="contact-link" href={site.github} target="_blank" rel="noopener noreferrer">
                      <span className="contact-link-icon"><IconGithub /></span>
                      <span className="contact-link-body">
                        <span className="contact-link-label">GitHub</span>
                        <span className="contact-link-value">github.com/iamchairmano2</span>
                      </span>
                    </a>
                  </div>
                </div>
                <div className="contact-note">
                  <p className="contact-note-terminal" aria-hidden="true"><span className="t-prompt">$</span> echo "Let's connect"</p>
                  <p className="contact-note-text">I'm open to internships, entry-level opportunities, freelance work, and collaborations where I can learn and contribute.</p>
                </div>
              </div>
              <ContactForm />
            </div>
          </Section>
        </main>

        <footer className="footer">
          <div className="footer-inner">
            <p className="footer-copy">
              <span className="footer-mark" aria-hidden="true">&gt;_</span>
              <span>&copy; {new Date().getFullYear()} {site.name}</span>
            </p>
            <p className="footer-note">Built with care in Ghana.</p>
            <a className="footer-top" href="#home">Back to top <svg className="icon-arrow" width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 19V5m0 0 5 5m-5-5-5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg></a>
          </div>
        </footer>
      </div>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<App />)
