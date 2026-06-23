import { useState } from 'react'
import './AdminPanelScreen.css'
import { StateChip } from '../components/StateChip'
import { Toast } from '../components/Toast'
import type { DemoState, Action } from '../state/demoReducer'
import type { JugadaAdmin } from '../data/types'

const FILTROS = [
  { f: 'verif', label: 'En verificación' },
  { f: 'pend', label: 'Pendiente pago' },
  { f: 'pagada', label: 'Pagadas' },
  { f: 'all', label: 'Todas' },
] as const

const REASONS = [
  'Comprobante ilegible',
  'El monto no coincide',
  'No encuentro la transferencia',
  'Datos del destino incorrectos',
]

export function AdminPanelScreen({
  state,
  dispatch,
}: {
  state: DemoState
  dispatch: React.Dispatch<Action>
}) {
  const [filtro, setFiltro] = useState<string>('verif')
  const [openId, setOpenId] = useState<string | null>(null)
  const [showReject, setShowReject] = useState(false)
  const [reason, setReason] = useState<string | null>(null)
  const [detalle, setDetalle] = useState('')
  const [toast, setToast] = useState<{ msg: string; show: boolean }>({ msg: '', show: false })

  const queue = state.adminQueue
  const verifCount = queue.filter((j) => j.state === 'verif').length
  const current = queue.find((j) => j.id === openId) ?? null

  function flash(msg: string) {
    setToast({ msg, show: true })
    setTimeout(() => setToast((t) => ({ ...t, show: false })), 2000)
  }
  function openModal(j: JugadaAdmin) {
    setOpenId(j.id); setShowReject(false); setReason(null); setDetalle('')
  }
  function close() { setOpenId(null) }

  function approve() {
    if (!current) return
    dispatch({ type: 'ADMIN_APPROVE', id: current.id })
    flash(`Pago aprobado · ${current.who} avisado`)
    close()
  }
  function confirmReject() {
    if (!current) return
    const motivo = [reason ?? '', detalle.trim()].filter(Boolean).join(' — ')
    if (!motivo) { flash('Elegí un motivo o escribí un detalle'); return }
    dispatch({ type: 'ADMIN_REJECT', id: current.id, motivo })
    flash(`Rechazada: ${motivo.toLowerCase()}`)
    close()
  }

  return (
    <div className="ledger">
      <div className="head">
        <div className="escudo">LCF</div>
        <div>
          <div className="eyebrow">Liga Cañadense · Prode</div>
          <div className="title">Panel · Jugadas</div>
        </div>
        <div className="right">
          <div className="k">Fecha 13 · cierra en</div>
          <div className="v">2d 14:31</div>
        </div>
      </div>

      <div className="tabs">
        {FILTROS.map((t) => (
          <button key={t.f} className={`tab${filtro === t.f ? ' active' : ''}`} onClick={() => setFiltro(t.f)}>
            {t.label}
            {t.f === 'verif' && <span className="badge">{verifCount}</span>}
          </button>
        ))}
      </div>

      <div className="list">
        {queue.map((j) => {
          const hidden = filtro !== 'all' && j.state !== filtro
          return (
            <div className={`row${hidden ? ' hidden' : ''}`} key={j.id}>
              <div className="who">
                <div className="name">{j.who}</div>
                <div className="meta">N° {j.id}<span className="dot">·</span>{j.meta}<span className="dot">·</span>{j.t}</div>
              </div>
              <div className="amount">${j.amount.toLocaleString('es-AR')}</div>
              <div className="state">
                <StateChip state={j.state} />
                {j.grace && <span className="grace">⏱ en período de gracia</span>}
              </div>
              {j.state === 'verif' && <button className="act" onClick={() => openModal(j)}>Ver</button>}
            </div>
          )
        })}
      </div>

      {current && (
        <div className="overlay show" onClick={(e) => { if (e.target === e.currentTarget) close() }}>
          <div className="modal">
            <div className="modal-head">
              <div className="mt">Comprobante</div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span className="mc">N° {current.id}</span>
                <button className="close" aria-label="Cerrar" onClick={close}>×</button>
              </div>
            </div>
            <div className="modal-body">
              <div className="modal-meta">
                <span>{current.who}</span>
                <span>Declara: <b>${current.amount.toLocaleString('es-AR')}</b></span>
              </div>
              <div className="receipt">
                <div className="rbank"><span className="bk">{current.bank}</span><span className="ok">✓ Enviada</span></div>
                <div className="ramount">${current.amount.toLocaleString('es-AR')},00</div>
                <div className="rline"><span className="rk">Para</span><span>Liga Cañadense F.</span></div>
                <div className="rline"><span className="rk">CVU destino</span><span>···432101</span></div>
                <div className="rline"><span className="rk">Operación</span><span>{current.op}</span></div>
                <div className="rline"><span className="rk">Fecha</span><span>Hoy 19:42</span></div>
              </div>
              <div className="hashline">Hash SHA-256: <b>{current.hash}…</b> · sin coincidencias</div>

              <div className="modal-actions">
                <button className="act approve" onClick={approve}>Aprobar pago</button>
                <button className="act reject" onClick={() => setShowReject((v) => !v)}>Rechazar</button>
              </div>

              {showReject && (
                <div className="reject-box show">
                  <label>Motivo del rechazo</label>
                  <div className="reasons">
                    {REASONS.map((r) => (
                      <button key={r} className={`reason${reason === r ? ' sel' : ''}`} onClick={() => setReason(r)}>{r}</button>
                    ))}
                  </div>
                  <div className="reject-text">
                    <label>Detalle (opcional)</label>
                    <textarea value={detalle} onChange={(e) => setDetalle(e.target.value)}
                      placeholder="Aclaración para el usuario. Ej: el comprobante figura a nombre de otra persona y el monto es de $1.500." />
                  </div>
                  <button className="act reject" style={{ width: '100%' }} onClick={confirmReject}>Confirmar rechazo y avisar</button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <Toast message={toast.msg} show={toast.show} />
    </div>
  )
}
