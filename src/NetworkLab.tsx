import { useEffect, useRef, useState, type FormEvent } from 'react'
import './network.css'

type Line = { kind: 'command' | 'output' | 'success' | 'muted' | 'accent'; text: string }

const intro: Line[] = [
  { kind: 'accent', text: 'NETWORK LAB // SIMULATED TERMINAL' },
  { kind: 'muted', text: 'Safe demo environment. Commands do not touch your device or network.' },
  { kind: 'output', text: 'Type "help" to see available commands.' },
]

const commandHelp = [
  'help       show available commands',
  'whoami     show profile summary',
  'ipconfig   display sample IP configuration',
  'ping       simulate a connectivity check',
  'nslookup   show a sample DNS lookup',
  'tracert    display a sample route trace',
  'netstat    show sample network connections',
  'clear      clear the terminal',
]

function run(raw: string): Line[] {
  const c = raw.trim().toLowerCase()
  if (!c) return []
  if (c === 'help') return commandHelp.map(text => ({ kind: 'output', text }))
  if (c === 'whoami') return [
    { kind: 'success', text: 'prince_owusu' },
    { kind: 'output', text: 'Role: Software Developer & IT Support Technician' },
    { kind: 'output', text: 'Location: Ghana' },
  ]
  if (c === 'ipconfig' || c === 'ipconfig /all') return [
    { kind: 'output', text: 'Ethernet adapter Ethernet0:' },
    { kind: 'output', text: '   Connection-specific DNS Suffix  . : local' },
    { kind: 'output', text: '   IPv4 Address. . . . . . . . . . . : 192.168.1.24 (sample)' },
    { kind: 'output', text: '   Subnet Mask . . . . . . . . . . . : 255.255.255.0' },
    { kind: 'output', text: '   Default Gateway . . . . . . . . . : 192.168.1.1' },
    { kind: 'muted', text: '   (simulated output)' },
  ]
  if (c.startsWith('ping')) {
    const host = c.split(/\s+/)[1] || '8.8.8.8'
    const safe = host.replace(/[^a-z0-9.\-:]/gi, '').slice(0, 40) || '8.8.8.8'
    return [
      { kind: 'output', text: `Pinging ${safe} with 32 bytes of data (simulated):` },
      { kind: 'success', text: `Reply from ${safe}: bytes=32 time=24ms TTL=117` },
      { kind: 'success', text: `Reply from ${safe}: bytes=32 time=22ms TTL=117` },
      { kind: 'success', text: `Reply from ${safe}: bytes=32 time=25ms TTL=117` },
      { kind: 'success', text: `Reply from ${safe}: bytes=32 time=23ms TTL=117` },
      { kind: 'output', text: `Ping statistics for ${safe}: Packets: Sent = 4, Received = 4, Lost = 0 (0% loss)` },
    ]
  }
  if (c.startsWith('nslookup')) {
    const host = c.split(/\s+/)[1] || 'iamchairmano.me'
    const safe = host.replace(/[^a-z0-9.\-]/gi, '').slice(0, 40) || 'iamchairmano.me'
    return [
      { kind: 'output', text: 'Server:  resolver.local (sample)' },
      { kind: 'output', text: 'Address: 192.168.1.1' },
      { kind: 'output', text: '' },
      { kind: 'success', text: `Name:    ${safe}` },
      { kind: 'output', text: 'Address: 203.0.113.10 (sample)' },
      { kind: 'muted', text: 'No live DNS query was made.' },
    ]
  }
  if (c.startsWith('tracert') || c.startsWith('traceroute')) {
    const host = c.split(/\s+/)[1] || 'example.net'
    const safe = host.replace(/[^a-z0-9.\-]/gi, '').slice(0, 40) || 'example.net'
    return [
      { kind: 'output', text: `Tracing route to ${safe} over a maximum of 30 hops (simulated):` },
      { kind: 'output', text: '  1     2 ms     1 ms     2 ms   192.168.1.1' },
      { kind: 'output', text: '  2    12 ms    11 ms    13 ms   10.0.0.1' },
      { kind: 'output', text: '  3    24 ms    23 ms    25 ms   203.0.113.10' },
      { kind: 'success', text: `Trace complete: ${safe} (sample route)` },
    ]
  }
  if (c === 'netstat' || c === 'netstat -an') return [
    { kind: 'output', text: 'Active Connections (sample)' },
    { kind: 'output', text: 'Proto  Local Address          Foreign Address        State' },
    { kind: 'output', text: 'TCP    192.168.1.24:51520     93.184.216.34:443      ESTABLISHED' },
    { kind: 'output', text: 'TCP    192.168.1.24:51521     140.82.121.6:443       ESTABLISHED' },
    { kind: 'output', text: 'TCP    192.168.1.24:51522     203.0.113.10:80        TIME_WAIT' },
    { kind: 'muted', text: 'Sample connections only. No live system data is shown.' },
  ]
  return [{ kind: 'muted', text: `Command not found: ${raw.trim().slice(0, 60)}. Type "help" for demo commands.` }]
}

export default function NetworkLab() {
  const [lines, setLines] = useState<Line[]>(intro)
  const [command, setCommand] = useState('')
  const [live, setLive] = useState(true)
  const outRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!live || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = window.setInterval(() => {
      setLines(cur => {
        if (cur.length > 6) return cur
        return [...cur, { kind: 'success', text: '[ok] demo network status: connected' }]
      })
    }, 3500)
    return () => window.clearInterval(t)
  }, [live])

  useEffect(() => {
    outRef.current?.scrollTo({ top: outRef.current.scrollHeight, behavior: 'smooth' })
  }, [lines])

  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const value = command.trim()
    if (!value) return
    if (value.toLowerCase() === 'clear') {
      setLines([{ kind: 'muted', text: 'Terminal cleared. Type "help" for commands.' }])
      setCommand('')
      return
    }
    setLines(cur => [...cur, { kind: 'command', text: `prince@lab:~$ ${value}` }, ...run(value)])
    setCommand('')
  }

  return (
    <section className="netlab section" id="network-lab" aria-labelledby="network-lab-title">
      <div className="section-head" data-reveal>
        <p className="section-index"><span className="section-index-num">00</span><span className="section-index-line" /><span className="section-index-label">Interactive demo</span></p>
        <h2 id="network-lab-title" className="section-title">Network command lab</h2>
        <p className="section-intro">A small simulated terminal that reflects my interest in networking and troubleshooting. Try a command like <code className="inline-code">ipconfig</code>, <code className="inline-code">ping</code>, or <code className="inline-code">tracert</code>.</p>
      </div>

      <div className="netlab-layout" data-reveal>
        <div className="netlab-terminal">
          <div className="terminal-window">
            <div className="terminal-bar">
              <div className="terminal-lights" aria-hidden="true"><span /><span /><span /></div>
              <span className="terminal-bar-title">network-lab &mdash; bash</span>
              <button type="button" className="terminal-bar-btn" onClick={() => setLive(v => !v)} aria-pressed={live}>
                {live ? 'Pause' : 'Resume'}
              </button>
            </div>
            <div className="terminal-output" ref={outRef} role="log" aria-live="polite" aria-label="Terminal output">
              {lines.map((line, i) => (
                <p className={`term-line term-${line.kind}`} key={`${i}-${line.text}`}>{line.text || '\u00A0'}</p>
              ))}
            </div>
            <form className="terminal-input-row" onSubmit={submit}>
              <label className="terminal-prompt-label" htmlFor="netlab-command">
                <span className="t-prompt">prince@lab:~$</span>
              </label>
              <input
                id="netlab-command"
                className="terminal-input"
                value={command}
                onChange={e => setCommand(e.target.value)}
                autoComplete="off"
                spellCheck={false}
                maxLength={100}
                placeholder="type a command..."
                aria-label="Enter a simulated networking command"
              />
              <button type="submit" className="terminal-run">Run</button>
            </form>
          </div>
          <p className="terminal-footnote">
            <span className="footnote-dot" aria-hidden="true" />
            Demo only &mdash; simulated output. No real commands are executed.
          </p>
        </div>

        <div className="netlab-side">
          <p className="netlab-side-label">Quick commands</p>
          <div className="netlab-chips">
            {['help', 'whoami', 'ipconfig', 'ping 8.8.8.8', 'nslookup', 'tracert', 'netstat', 'clear'].map(cmd => (
              <button
                key={cmd}
                type="button"
                className="netlab-chip"
                onClick={() => {
                  if (cmd === 'clear') { setLines([{ kind: 'muted', text: 'Terminal cleared. Type "help" for commands.' }]); return }
                  setLines(cur => [...cur, { kind: 'command', text: `prince@lab:~$ ${cmd}` }, ...run(cmd)])
                }}
              >
                {cmd}
              </button>
            ))}
          </div>
          <div className="netlab-note">
            <p className="netlab-note-title">Why this is here</p>
            <p className="netlab-note-text">Networking and troubleshooting are part of how I think about technology. This demo shows the kinds of commands I use when diagnosing connectivity and system issues.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
