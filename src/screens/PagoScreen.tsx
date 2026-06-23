import { useRef, useState } from 'react'
import './facilBase.css'
import './PagoScreen.css'
import { sha256 } from '../lib/hash'
import { VALOR_JUGADA, TOTAL_PARTIDOS } from '../data/mock'
import type { DemoState, Action } from '../state/demoReducer'

const ACCEPTED = ['image/png', 'image/jpeg', 'application/pdf']
const MAX_BYTES = 5 * 1024 * 1024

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
  // los errores de tipo/tamaño son validación de UI; el duplicado (lógica real) vive en el reducer
  const [localErr, setLocalErr] = useState<{ title: string; desc: string } | null>(null)

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!ACCEPTED.includes(file.type)) {
      setLocalErr({ title: 'Ese archivo no sirve', desc: 'Subí una foto (JPG o PNG) o un PDF del comprobante.' })
      dispatch({ type: 'RESET_UPLOAD' })
      return
    }
    if (file.size > MAX_BYTES) {
      setLocalErr({ title: 'La foto es muy pesada', desc: 'Probá con una foto más liviana (menos de 5 MB).' })
      dispatch({ type: 'RESET_UPLOAD' })
      return
    }
    setLocalErr(null)
    const hash = await sha256(file)
    dispatch({ type: 'SUBMIT_RECEIPT', hash, fileName: file.name, fileSize: file.size })
  }

  async function copy(text: string, btn: HTMLButtonElement) {
    try { await navigator.clipboard.writeText(text) } catch { /* clipboard no disponible en demo */ }
    const prev = btn.textContent
    btn.textContent = '¡Copiado!'; btn.classList.add('ok')
    setTimeout(() => { btn.textContent = prev; btn.classList.remove('ok') }, 1400)
  }

  const up = state.lastUpload
  const ok = !localErr && up?.kind === 'ok'
  const dup = !localErr && up?.kind === 'dup'

  return (
    <div className="facil">
      <div className="boleta">
        <div className="masthead">
          <div className="masthead-top">
            <div className="escudo">LCF</div>
            <div><div className="eyebrow">Liga Cañadense</div><div className="wordmark">Pagar tu jugada</div></div>
          </div>
        </div>

        <div className="body">
          <div className="resumen">
            <div><div className="l">Tu jugada</div><div className="big">Fecha 13 · {TOTAL_PARTIDOS} partidos</div></div>
            <div className="monto">${VALOR_JUGADA.toLocaleString('es-AR')}</div>
          </div>

          <div className="h">¿Cómo querés pagar?</div>
          <div className="methods">
            <button className={`method${state.metodo === 'transfer' ? ' sel' : ''}`} onClick={() => dispatch({ type: 'SET_METHOD', metodo: 'transfer' })}>
              <span className="mic">🏦</span>
              <span className="mt"><span className="name">Transferencia</span><span className="note free">Sin costo extra</span></span>
              <span className="badge">Recomendado</span>
              <span className="radio">✓</span>
            </button>
            <button className={`method${state.metodo === 'mp' ? ' sel' : ''}`} onClick={() => dispatch({ type: 'SET_METHOD', metodo: 'mp' })}>
              <span className="mic">💳</span>
              <span className="mt"><span className="name">Tarjeta</span><span className="note">Con MercadoPago · tiene un costo extra</span></span>
              <span className="radio">✓</span>
            </button>
          </div>

          {state.metodo === 'transfer' && (
            <div>
              <div className="steps">
                <div className="step">
                  <div className="n">1</div>
                  <div className="sc">
                    <div className="st">Hacé la transferencia</div>
                    <div className="sd">Mandá <b>${VALOR_JUGADA.toLocaleString('es-AR')}</b> a este alias desde tu banco o billetera:</div>
                    <div className="data">
                      <div><div className="dl">Alias</div><div className="dv">PRODE.LCF.CAÑADA</div></div>
                      <button className="copy" onClick={(e) => copy('PRODE.LCF.CAÑADA', e.currentTarget)}>Copiar</button>
                    </div>
                  </div>
                </div>
                <div className="step">
                  <div className="n">2</div>
                  <div className="sc">
                    <div className="st">Sacale una foto al comprobante</div>
                    <div className="sd">Cuando termines la transferencia, sacá una foto o una captura de pantalla del comprobante.</div>
                  </div>
                </div>
                <div className="step">
                  <div className="n">3</div>
                  <div className="sc">
                    <div className="st">Subí esa foto acá</div>
                    <div className="sd">Así sabemos que ya pagaste y confirmamos tu jugada.</div>
                    <button className="upload" onClick={() => inputRef.current?.click()}><span className="uic">📷</span> Subir la foto del comprobante</button>
                    <input ref={inputRef} type="file" accept="image/png,image/jpeg,application/pdf" hidden onChange={onFile} />

                    {(localErr || ok || dup) && (
                      <div className={`result show ${ok ? 'ok' : 'bad'}`}>
                        <span className="ric">{ok ? '✅' : localErr ? '⚠️' : '🚫'}</span>
                        <div>
                          <div className="rt">
                            {ok ? '¡Listo! Recibimos tu comprobante' : localErr ? localErr.title : 'Este comprobante ya lo usaste'}
                          </div>
                          <div className="rd">
                            {ok
                              ? 'Lo vamos a revisar y te avisamos cuando quede confirmado. Tu jugada quedó guardada.'
                              : localErr
                                ? localErr.desc
                                : 'Parece la misma foto de otra jugada. Subí el comprobante de esta transferencia.'}
                          </div>
                          <button className="relink" onClick={() => inputRef.current?.click()}>Subir otra foto</button>
                          {ok && <button className="relink" style={{ marginLeft: 18 }} onClick={onVerificado}>Ver mis jugadas →</button>}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="reassure">
                <span className="ri">🔒</span>
                <span>Tu foto es privada: solo la ve la organización para confirmar el pago. Cuando lo revisemos, <b>te avisamos. Tu jugada no se pierde.</b></span>
              </div>
            </div>
          )}
        </div>

        <div className="pay-footer">¿Algún problema? Escribinos y te ayudamos.</div>
      </div>
    </div>
  )
}
