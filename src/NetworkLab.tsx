import { useEffect, useRef, useState } from 'react'
import './network.css'

const steps = [
  'ticket   Laptop cannot reach the internet',
  '$ ipconfig            169.254.x.x, no DHCP lease',
  '$ check switch port   link light is off',
  '> reseat cable        link is up',
  '$ ipconfig /renew     192.168.1.24',
  '$ ping 8.8.8.8        reply received. Ticket closed',
]
const nodes = [
  { x: 180, y: 34, name: 'Internet' }, { x: 180, y: 108, name: 'Router' }, { x: 180, y: 182, name: 'Switch' },
  { x: 48, y: 262, name: 'Server' }, { x: 136, y: 262, name: 'PC' }, { x: 224, y: 262, name: 'Wi-Fi' }, { x: 312, y: 262, name: 'Laptop' },
]
const links = ['M180 34V108', 'M180 108V182', 'M180 182L48 262', 'M180 182L136 262', 'M180 182L224 262', 'M180 182L312 262']

export default function NetworkLab() {
  const svg = useRef<SVGSVGElement>(null)
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const fixed = step >= 3

  useEffect(() => {
    if (!playing) { svg.current?.pauseAnimations(); return }
    svg.current?.unpauseAnimations()
    const timer = window.setInterval(() => setStep(s => (s + 1) % steps.length), 2200)
    return () => window.clearInterval(timer)
  }, [playing])

  return (
    <section className="lab" aria-labelledby="lab-title">
      <div className="lab-head">
        <h2 id="lab-title">Network and IT support lab</h2>
        <button type="button" onClick={() => setPlaying(p => !p)}>{playing ? 'Pause' : 'Play'} animation</button>
      </div>
      <p>A simulated support ticket, from fault to fix.</p>
      <div className="lab-grid">
        <svg ref={svg} viewBox="0 0 360 300" role="img" aria-label={`Network diagram. The laptop connection is ${fixed ? 'working' : 'down'}.`}>
          {links.map((d, i) => <path key={d} d={d} className={i === 5 && !fixed ? 'link down' : 'link'} />)}
          {links.map((d, i) => (i < 5 || fixed) && (
            <circle key={d} r="4" className="packet">
              <animateMotion dur="2s" begin={`${i * 0.3}s`} repeatCount="indefinite" path={d} />
            </circle>
          ))}
          {nodes.map((n, i) => (
            <g key={n.name} className={i === 6 && !fixed ? 'node down' : 'node'}>
              <rect x={n.x - 36} y={n.y - 17} width="72" height="34" rx="6" />
              <text x={n.x} y={n.y + 4}>{n.name}</text>
            </g>
          ))}
        </svg>
        <ol className="lab-log">
          {steps.slice(0, playing ? step + 1 : steps.length).map(line => <li key={line}>{line}</li>)}
        </ol>
      </div>
    </section>
  )
}
