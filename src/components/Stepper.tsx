import './Stepper.css'
import type { EstadoJugada } from '../data/types'

const STEPS: { key: EstadoJugada; lbl: string }[] = [
  { key: 'borrador', lbl: 'Borrador' },
  { key: 'confirmada', lbl: 'Confirmada' },
  { key: 'pago', lbl: 'Pago' },
  { key: 'verificacion', lbl: 'Verificación' },
  { key: 'pagada', lbl: 'Pagada' },
]

export function Stepper({ estado }: { estado: EstadoJugada }) {
  const currentIdx = STEPS.findIndex((s) => s.key === estado)
  return (
    <div className="stepper">
      {STEPS.map((s, i) => {
        const cls = i < currentIdx ? 'done' : i === currentIdx ? 'current' : ''
        return (
          <div key={s.key} className={`step ${cls}`}>
            <div className="dot" />
            <div className="lbl">{s.lbl}</div>
          </div>
        )
      })}
    </div>
  )
}
