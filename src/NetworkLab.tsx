import { useEffect, useRef, useState, type FormEvent } from 'react'
import './network.css'

type Line = { kind: 'command' | 'output' | 'success' | 'muted'; text: string }

const starterLines: Line[] = [
  { kind: 'muted', text: 'NETWORK LAB // SIMULATION MODE' },
  { kind: 'output', text: 'This terminal uses sample data. It does not run commands on your device.' },
  { kind: 'output', text: 'Type help to see the available demo commands.' },
]

const commandHelp = [
  'help       show available commands',
  'ipconfig   display a sample IP configuration',
  'ping       simulate a connectivity check',
  'nslookup   show a sample DNS lookup',
  'tracert    display a sample route',
  'netstat    show sample network connections',
  'clear      clear the terminal output',
]

function runCommand(raw: string): Line[] {
  const command = raw.trim().toLowerCase()
  if (!command) return []
  if (command === 'help') return commandHelp.map(text => ({ kind: 'output', text }))
  if (command === 'ipconfig' || command === 'ipconfig /all') return [
    { kind: 'output', text: 'Ethernet adapter Ethernet:' },
    { kind: 'output', text: '   IPv4 Address . . . . . . . . . : 192.168.1.24 (sample)' },
    { kind: 'output', text: '   Subnet Mask  . . . . . . . . . : 255.255.255.0' },
    { kind: 'output', text: '   Default Gateway . . . . . . . : 192.168.1.1' },
  ]
  if (command.startsWith('ping')) return [
    { kind: 'output', text: 'Pinging 8.8.8.8 with 32 bytes of data (simulated):' },
    { kind: 'success', text: 'Reply from 8.8.8.8: bytes=32 time=24ms TTL=117' },
    { kind: 'success', text: 'Demo result: 4 sent, 4 received, 0% loss.' },
  ]
  if (command.startsWith('nslookup')) return [
    { kind: 'output', text: 'Server:  resolver.example (sample)' },
    { kind: 'success', text: 'Name resolves successfully in this demonstration.' },
    { kind: 'muted', text: 'No live DNS request was made.' },
  ]
  if (command.startsWith('tracert') || command.startsWith('traceroute')) return [
    { kind: 'output', text: 'Tracing a sample route to example.net:' },
    { kind: 'output', text: '  1    2 ms    192.168.1.1' },
    { kind: 'output', text: '  2   12 ms    10.0.0.1' },
    { kind: 'success', text: '  3   24 ms    example.net (sample route)' },
  ]
  if (command === 'netstat' || command === 'netstat -an') return [
    { kind: 'output', text: 'Proto   Local Address       Foreign Address      State' },
    { kind: 'output', text: 'TCP     192.168.1.24:51520   93.184.216.34:443     ESTABLISHED' },
    { kind: 'muted', text: 'Sample connection only.' },
  ]
  return [{ kind: 'muted', text: `Command not found: ${raw}. Type help for demo commands.` }]
}

export default function NetworkLab() {
  const [lines, setLines] = useState<Line[]>(starterLines)
  const [command, setCommand] = useState('')
  const [running, setRunning] = useState(true)
  const outputRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!running || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = window.setInterval(() => {
      setLines(current => current.length > 3 ? current : [
        ...current,
        { kind: 'success', text: '● Network status: demo environment online' },
      ])
    }, 3200)
    return () => window.clearInterval(timer)
  }, [running])

  useEffect(() => {
    outputRef.current?.scrollTo({ top: outputRef.current.scrollHeight, behavior: 'smooth' })
  }, [lines])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const value = command.trim()
    if (!value) return
    if (value.toLowerCase() === 'clear') {
      setLines([])
      setCommand('')
      return
    }
    setLines(current => [...current, { kind: 'command', text: `$ ${value}` }, ...runCommand(value)])
    setCommand('')
  }

  return (
    <section className="lab" aria-labelledby="lab-title">
      <div className="lab-head">
        <div>
          <p className="terminal-kicker">INTERACTIVE DEMO / 01</p>
          <h2 id="lab-title">Network command terminal</h2>
        </div>
        <span className="terminal-state"><i /> {running ? 'SYSTEM ONLINE' : 'PAUSED'}</span>
      </div>
      <p className="lab-description">Explore common networking commands in a safe, simulated environment.</p>
      <div className="terminal-window">
        <div className="terminal-bar">
          <div className="terminal-lights"><i /><i /><i /></div>
          <span>chairmano@network-lab: ~</span>
          <button type="button" onClick={() => setRunning(value => !value)}>{running ? 'Pause status' : 'Resume status'}</button>
        </div>
        <div className="terminal-output" ref={outputRef} aria-live="polite">
          {lines.map((line, index) => <p className={`terminal-line ${line.kind}`} key={`${index}-${line.text}`}>{line.text}</p>)}
          <p className="terminal-cursor" aria-hidden="true">▌</p>
        </div>
        <form className="terminal-input-row" onSubmit={submit}>
          <label htmlFor="terminal-command">$</label>
          <input
            id="terminal-command"
            ref={inputRef}
            value={command}
            onChange={event => setCommand(event.target.value)}
            autoComplete="off"
            spellCheck={false}
            maxLength={100}
            placeholder="Type a command, e.g. ipconfig"
            aria-label="Enter a simulated networking command"
          />
          <button type="submit">Run ↵</button>
        </form>
      </div>
      <p className="terminal-footnote">Demo only — commands display sample output and never access your computer or network.</p>
    </section>
  )
}
