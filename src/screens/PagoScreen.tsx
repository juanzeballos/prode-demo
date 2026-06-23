import { useRef } from 'react'
import './PagoScreen.css'
import { Boleta } from '../components/Boleta'
import { Masthead } from '../components/Masthead'
import { Stepper } from '../components/Stepper'
import { sha256 } from '../lib/hash'
import { ZONAS, VALOR_JUGADA, FOLIO_ACTUAL, TOTAL_PARTIDOS } from '../data/mock'
import type { DemoState, Action } from '../state/demoReducer'
import type { Pick } from '../data/types'

const ACCEPTED = ['image/png', 'image/jpeg', 'application/pdf']
const MAX_BYTES = 5 * 1024 * 1024

// resumen de picks: si el usuario cargó la tarjeta usamos su selección;
// si no, mostramos la jugada de ejemplo del mockup.
const EJEMPLO: Record<string, Pick> = {
  m0: 'L', m1: 'E', m2: 'L', m3: 'L', m4: 'V', m5: 'E', m6: 'L', m7: 'V', m8: 'L',
}

export function PagoScreen({
  state,
  dispatch,
  onVerificado,
}: {
  state: DemoState
  dispatch: React.Dispatch<Action>
  onVerificado: () => void
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const picks = Object.keys(state.picks).length === TOTAL_PARTIDOS ? state.picks : EJEMPLO
  const partidos = ZONAS.flatMap((z) => z.partidos)

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!ACCEPTED.includes(file.type)) {
      dispatch({ type: 'SUBMIT_INVALID', reason: 'Solo se aceptan JPG, PNG o PDF.', fileName: file.name, fileSize: file.size })
      return
    }
    if (file.size > MAX_BYTES) {
      dispatch({ type: 'SUBMIT_INVALID', reason: 'El comprobante supera los 5 MB.', fileName: file.name, fileSize: file.size })
      return
    }
    const hash = await sha256(file)
    dispatch({ type: 'SUBMIT_RECEIPT', hash, fileName: file.name, fileSize: file.size })
  }

  async function copy(text: string, btn: HTMLButtonElement) {
    try { await navigator.clipboard.writeText(text) } catch { /* clipboard no disponible en demo */ }
    const prev = btn.textContent
    btn.textContent = 'Copiado'; btn.classList.add('ok')
    setTimeout(() => { btn.textContent = prev; btn.classList.remove('ok') }, 1300)
  }

  const up = state.lastUpload

  return (
    <Boleta>
      <Masthead eyebrow="Liga Cañadense · Prode" title="Pago de la jugada" variant="title">
        <div className="stub">
          <div><div className="k">Jugada</div><div className="v">N° {FOLIO_ACTUAL}</div></div>
          <div className="right"><div className="k">Apertura 2026</div><div className="v">Fecha 13</div></div>
        </div>
      </Masthead>

      <Stepper estado={state.jugadaEstado} />

      <div className="body">
        <div className="resumen">
          <div className="resumen-top">
            <div className="picks">9/9 <span>pronósticos</span></div>
            <div className="monto">${VALOR_JUGADA.toLocaleString('es-AR')}</div>
          </div>
          <div className="picks-grid">
            {partidos.map((p) => (
              <span className="chip" key={p.id}>{p.local[1]} <b>{picks[p.id]}</b></span>
            ))}
          </div>
        </div>

        <div className="sec-label">Elegí cómo pagar</div>
        <div className="methods">
          <button className={`method${state.metodo === 'transfer' ? ' sel' : ''}`} onClick={() => dispatch({ type: 'SET_METHOD', metodo: 'transfer' })}>
            <div className="mname">Transferencia</div>
            <div className="mnote free">Sin comisión</div>
          </button>
          <button className={`method${state.metodo === 'mp' ? ' sel' : ''}`} onClick={() => dispatch({ type: 'SET_METHOD', metodo: 'mp' })}>
            <div className="mname">MercadoPago</div>
            <div className="mnote">Tarjeta · con comisión</div>
          </button>
        </div>

        {state.metodo === 'transfer' && (
          <div className="transfer">
            <div className="data-row"><span className="k">Alias</span><span className="v">PRODE.LCF.CAÑADA <button className="copy" onClick={(e) => copy('PRODE.LCF.CAÑADA', e.currentTarget)}>Copiar</button></span></div>
            <div className="data-row"><span className="k">CVU</span><span className="v">0000003100098765432101 <button className="copy" onClick={(e) => copy('0000003100098765432101', e.currentTarget)}>Copiar</button></span></div>
            <div className="data-row"><span className="k">Titular</span><span className="v">Liga Cañadense F.</span></div>
            <div className="data-row"><span className="k">Importe</span><span className="v">${VALOR_JUGADA.toLocaleString('es-AR')} <button className="copy" onClick={(e) => copy('10000', e.currentTarget)}>Copiar</button></span></div>

            <div className="upload-wrap">
              <div className="sec-label" style={{ marginTop: 6 }}>Adjuntá el comprobante</div>
              <div className="dropzone" tabIndex={0} role="button" aria-label="Subir comprobante"
                onClick={() => inputRef.current?.click()}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); inputRef.current?.click() } }}>
                <div className="ic">⬆</div>
                <div className="dz-title">Tocá para subir el comprobante</div>
                <div className="dz-sub">JPG · PNG · PDF · hasta 5 MB</div>
              </div>
              <input ref={inputRef} type="file" accept="image/png,image/jpeg,application/pdf" hidden onChange={onFile} />
              <div className="hint">Al adjuntarlo, tu jugada pasa a verificación. Probá subir el mismo archivo dos veces para ver el control anti-duplicado.</div>

              {up && (
                <div className={`uresult show ${up.kind === 'ok' ? 'ok' : 'dup'}`}>
                  <div className="ur-head">
                    <span className="ur-badge">{up.kind === 'ok' ? 'En verificación' : 'Rechazado'}</span>
                    <span className="ur-title">{up.title}</span>
                  </div>
                  <div className="ur-body" dangerouslySetInnerHTML={{ __html: up.body }} />
                  <div className="ur-file">Archivo: <b>{up.fileName}</b> · {(up.fileSize / 1024).toFixed(0)} KB</div>
                  {up.hash && <div className="ur-hash">Hash SHA-256: <b>{up.hash.slice(0, 24)}…</b></div>}
                  <button className="relink" onClick={() => inputRef.current?.click()}>Subir otro comprobante</button>
                  {up.kind === 'ok' && <button className="relink" style={{ marginLeft: 16 }} onClick={onVerificado}>Ver mis jugadas →</button>}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="footer-note">
        Comprobante visible solo para vos y la organización.<br />
        Lo verificamos y te avisamos cuando quede confirmado.
      </div>
    </Boleta>
  )
}
