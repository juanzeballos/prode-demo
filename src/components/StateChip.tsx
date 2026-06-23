import './StateChip.css'

const LABELS: Record<string, string> = {
  verif: 'En verificación',
  pend: 'Pendiente',
  pagada: 'Pagada',
  exp: 'Expirada',
}

export function StateChip({ state }: { state: 'verif' | 'pend' | 'pagada' | 'exp' }) {
  return <span className={`state-chip s-${state}`}>{LABELS[state]}</span>
}
