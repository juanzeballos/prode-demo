import './PickChip.css'
import type { Pick } from '../data/types'

export function PickChip({
  sigla,
  pick,
  resultado,
}: {
  sigla: string
  pick: Pick
  resultado: Pick | null
}) {
  const cls = resultado === null ? 'pending' : pick === resultado ? 'hit' : 'miss'
  return (
    <span className={`pchip ${cls}`}>
      {sigla} <span className="pk">{pick}</span>
    </span>
  )
}
