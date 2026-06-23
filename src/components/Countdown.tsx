import { useEffect, useState } from 'react'
import { DEADLINE_OFFSET_MS } from '../data/mock'

function format(ms: number): string {
  let s = Math.max(0, Math.floor(ms / 1000))
  const d = Math.floor(s / 86400); s -= d * 86400
  const h = Math.floor(s / 3600); s -= h * 3600
  const m = Math.floor(s / 60); s -= m * 60
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d}d ${pad(h)}:${pad(m)}:${pad(s)}`
}

export function Countdown() {
  const [deadline] = useState(() => Date.now() + DEADLINE_OFFSET_MS)
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(id)
  }, [])
  return <span style={{ fontVariantNumeric: 'tabular-nums' }}>{format(deadline - now)}</span>
}
