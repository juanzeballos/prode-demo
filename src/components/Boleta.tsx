import './Boleta.css'
import type { ReactNode } from 'react'

export function Boleta({ children }: { children: ReactNode }) {
  return <div className="boleta">{children}</div>
}
