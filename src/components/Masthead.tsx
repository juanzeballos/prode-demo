import './Masthead.css'
import type { ReactNode } from 'react'

export function Escudo({ size = 'md' }: { size?: 'sm' | 'md' }) {
  return <div className={`escudo escudo-${size}`}>LCF</div>
}

export function Masthead({
  eyebrow,
  title,
  variant = 'wordmark',
  children,
  perf = false,
}: {
  eyebrow: string
  title: ReactNode
  variant?: 'wordmark' | 'title'
  children?: ReactNode // stub (folio / countdown / etc.)
  perf?: boolean
}) {
  return (
    <>
      <div className="masthead">
        <div className="masthead-top">
          <Escudo />
          <div>
            <div className="eyebrow">{eyebrow}</div>
            <div className={variant}>{title}</div>
          </div>
        </div>
        {children}
      </div>
      {perf && <div className="perf" />}
    </>
  )
}
