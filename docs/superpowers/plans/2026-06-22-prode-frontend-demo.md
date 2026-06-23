# Prode Liga Cañadense — Front-end Demo · Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Construir un front-end navegable (sin backend, datos mock en memoria) que muestre el recorrido completo de la app de prode de la Liga Cañadense para una presentación.

**Architecture:** Vite + React + TypeScript, mobile-first. Navegación por estado (`useState`) en un `AppShell` con tab bar inferior (modo usuario) y toggle a modo admin. Tokens CSS centralizados y componentes reutilizables. Lógica de estado en un reducer puro y testeable; el SHA-256 de comprobantes es real (`crypto.subtle`). Las 4 pantallas reimplementan los mockups HTML del anexo de `prode-frontend-demo.md`.

**Tech Stack:** Vite, React 18, TypeScript, Vitest (tests de lógica), CSS plano con variables, Google Fonts (Anton/Archivo/Space Mono).

**Fuente de verdad visual:** `prode-frontend-demo.md` en la raíz del repo contiene los 4 mockups HTML completos (CSS + datos). Cuando un task diga "portar el CSS de la Pantalla N", copiar el bloque `<style>` de esa pantalla, adaptando `class=` → `className=` y la lógica del `<script>` a handlers de React.

---

## Notas para quien implementa

- **TDD** aplica a la lógica pura: `lib/hash.ts`, `data/mock.ts` (validación de forma), y el reducer en `state/`. Las pantallas/visuales se validan corriendo el dev server y mirando en el navegador (no hay tests de snapshot).
- **DRY:** los tokens van una sola vez en `theme/tokens.css`; ningún componente redefine colores.
- **YAGNI:** sin router, sin persistencia, sin auth, sin integración real de pagos.
- **Commits frecuentes:** un commit por task como mínimo.
- El repo ya tiene git inicializado y un commit con el diseño. Trabajar sobre esa raíz: `F:\Proyectos\prode-demo`.

---

## File Structure

```
index.html                     # fonts + root div
src/
  main.tsx                     # bootstrap React, importa global.css
  App.tsx                      # provee estado de demo + render de AppShell
  theme/tokens.css             # :root variables (paper, ink, gold, green, red, amber, line, shadow)
  theme/global.css             # reset, body fondo radial, fuentes, prefers-reduced-motion
  lib/hash.ts                  # sha256(blob) con crypto.subtle  [TDD]
  data/types.ts                # tipos: Pick, Zona, Partido, JugadaHistorial, JugadaAdmin, EstadoJugada
  data/mock.ts                 # ZONAS, historial usuario, cola admin, DEADLINE_MS  [TDD de forma]
  state/demoReducer.ts         # reducer puro + initialState + tipos de Action  [TDD]
  state/useDemoState.ts        # hook que envuelve useReducer
  components/
    Boleta.tsx / Boleta.css
    Masthead.tsx / Masthead.css        # incluye Escudo
    Countdown.tsx                      # usa DEADLINE_MS, único con movimiento
    Toast.tsx / Toast.css
    StateChip.tsx / StateChip.css      # verif/pend/pagada/exp
    PickChip.tsx                       # chip de pronóstico (hit/miss/pending)
    Stepper.tsx / Stepper.css          # máquina de estados de pago
  screens/
    TarjetaScreen.tsx / TarjetaScreen.css
    PagoScreen.tsx / PagoScreen.css
    MisJugadasScreen.tsx / MisJugadasScreen.css
    AdminPanelScreen.tsx / AdminPanelScreen.css
  shell/
    AppShell.tsx / AppShell.css        # tab bar inferior + toggle admin
vitest.config.ts
```

---

### Task 1: Scaffold del proyecto Vite + React + TS

**Files:**
- Create: todo el scaffold de Vite (`package.json`, `tsconfig*.json`, `vite.config.ts`, `index.html`, `src/main.tsx`, `src/App.tsx`, etc.)

- [ ] **Step 1: Crear el scaffold con Vite en la raíz actual**

El proyecto debe vivir en la raíz (`F:\Proyectos\prode-demo`), que ya tiene `prode-frontend-demo.md`, `docs/` y `.git`. Scaffoldear en un temporal y mover, para no chocar con archivos existentes.

Run (PowerShell):
```powershell
npm create vite@latest prode-app -- --template react-ts
Move-Item prode-app\* . -Force
Move-Item prode-app\.gitignore . -Force -ErrorAction SilentlyContinue
Remove-Item prode-app -Recurse -Force
npm install
```

- [ ] **Step 2: Verificar que el dev server arranca**

Run: `npm run dev`
Expected: Vite imprime `Local: http://localhost:5173/`. Abrir y ver la página default de Vite+React. Cortar con Ctrl+C.

- [ ] **Step 3: Verificar el build de tipos**

Run: `npm run build`
Expected: termina sin errores de TypeScript y genera `dist/`.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: scaffold Vite + React + TS"
```

---

### Task 2: Tokens y estilos globales

**Files:**
- Create: `src/theme/tokens.css`
- Create: `src/theme/global.css`
- Modify: `src/main.tsx` (importar los CSS, quitar el CSS default)
- Delete: `src/App.css`, `src/index.css` (CSS default de Vite)

- [ ] **Step 1: Crear `src/theme/tokens.css`**

```css
:root {
  --paper: #F2EBDC;
  --paper-2: #E8DDC6;
  --paper-3: #DED0B3;
  --ink: #20190F;
  --ink-soft: #6E6149;
  --gold: #B58A2B;
  --gold-bright: #D9B23E;
  --line: rgba(32, 25, 15, .16);
  --line-strong: rgba(32, 25, 15, .32);
  --black: #1B1610;
  --shadow: 0 18px 40px -22px rgba(27, 22, 16, .55);
  --green: #3F6B3A;
  --red: #9A3320;
  --amber: #9C6B12;
}
```

- [ ] **Step 2: Crear `src/theme/global.css`**

```css
* { box-sizing: border-box; margin: 0; padding: 0; }
html { -webkit-text-size-adjust: 100%; }
body {
  font-family: 'Archivo', system-ui, sans-serif;
  background: radial-gradient(120% 80% at 50% -10%, #2a2218 0%, #181308 60%, #100c06 100%);
  color: var(--ink);
  min-height: 100vh;
  line-height: 1.4;
}
button { font-family: inherit; }
@media (prefers-reduced-motion: reduce) {
  * { transition: none !important; animation: none !important; }
}
```

- [ ] **Step 3: Reescribir `src/main.tsx`**

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './theme/tokens.css'
import './theme/global.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

- [ ] **Step 4: Borrar CSS default y dejar App.tsx mínimo**

Run (PowerShell):
```powershell
Remove-Item src\App.css, src\index.css -ErrorAction SilentlyContinue
```

Reescribir `src/App.tsx` como placeholder temporal:
```tsx
export default function App() {
  return <div style={{ color: 'var(--paper)', padding: 24 }}>Prode demo — en construcción</div>
}
```

- [ ] **Step 5: Cargar las fonts en `index.html`**

Dentro de `<head>` de `index.html`, antes de `</head>`, agregar:
```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;500;600;700;800&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
```
Y cambiar `<title>` a `Prode — Liga Cañadense`.

- [ ] **Step 6: Verificar**

Run: `npm run dev`
Expected: fondo radial oscuro, texto "Prode demo — en construcción" en color papel. Sin errores en consola.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: tokens, estilos globales y fonts"
```

---

### Task 3: Configurar Vitest

**Files:**
- Create: `vitest.config.ts`
- Modify: `package.json` (script `test`)

- [ ] **Step 1: Instalar Vitest**

Run: `npm install -D vitest`
Expected: se agrega a devDependencies.

- [ ] **Step 2: Crear `vitest.config.ts`**

`crypto.subtle` y `Blob` están disponibles en el entorno Node de Vitest (Node 20+), así que usamos environment `node`.

```ts
import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
  },
})
```

- [ ] **Step 3: Agregar script de test en `package.json`**

En `"scripts"` agregar:
```json
"test": "vitest run"
```

- [ ] **Step 4: Verificar que Vitest corre (sin tests aún)**

Run: `npm run test`
Expected: Vitest arranca y reporta "No test files found" (exit 0 o mensaje informativo). Eso confirma que la config carga.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: configurar Vitest"
```

---

### Task 4: `lib/hash.ts` — SHA-256 real (TDD)

**Files:**
- Test: `src/lib/hash.test.ts`
- Create: `src/lib/hash.ts`

- [ ] **Step 1: Escribir el test que falla**

`src/lib/hash.test.ts`:
```ts
import { describe, it, expect } from 'vitest'
import { sha256 } from './hash'

describe('sha256', () => {
  it('calcula el SHA-256 del contenido de un blob', async () => {
    const blob = new Blob(['abc'], { type: 'text/plain' })
    const hash = await sha256(blob)
    expect(hash).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad',
    )
  })

  it('blobs con el mismo contenido producen el mismo hash', async () => {
    const a = await sha256(new Blob(['mismo contenido']))
    const b = await sha256(new Blob(['mismo contenido']))
    expect(a).toBe(b)
  })

  it('blobs con contenido distinto producen hashes distintos', async () => {
    const a = await sha256(new Blob(['uno']))
    const b = await sha256(new Blob(['dos']))
    expect(a).not.toBe(b)
  })
})
```

- [ ] **Step 2: Correr el test para verque falla**

Run: `npm run test -- hash`
Expected: FAIL — `sha256` no existe / no se puede importar.

- [ ] **Step 3: Implementar `src/lib/hash.ts`**

```ts
/**
 * Calcula el SHA-256 (hex) sobre el contenido real del archivo.
 * Único comportamiento "real" de la demo: alimenta el control anti-duplicado.
 */
export async function sha256(file: Blob): Promise<string> {
  const buf = await file.arrayBuffer()
  const digest = await crypto.subtle.digest('SHA-256', buf)
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}
```

- [ ] **Step 4: Correr el test para verificar que pasa**

Run: `npm run test -- hash`
Expected: PASS (3 tests).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: sha256 real de comprobantes con crypto.subtle"
```

---

### Task 5: Tipos y datos mock

**Files:**
- Create: `src/data/types.ts`
- Create: `src/data/mock.ts`
- Test: `src/data/mock.test.ts`

- [ ] **Step 1: Crear `src/data/types.ts`**

```ts
export type Pick = 'L' | 'E' | 'V'

export type EstadoJugada =
  | 'borrador'
  | 'confirmada'
  | 'pago'
  | 'verificacion'
  | 'pagada'

export type EstadoAdmin = 'verif' | 'pend' | 'pagada'

/** [nombre, sigla] */
export type Equipo = [string, string]

export interface Partido {
  id: string
  local: Equipo
  visita: Equipo
}

export interface Zona {
  tag: string
  libre: string
  partidos: Partido[]
}

/** Una fila del historial del usuario (Mis jugadas). */
export interface JugadaHistorial {
  fecha: number
  folio: string
  monto: number
  /** 'verif' | 'pagada' | 'pend' | 'exp' (estado mostrado en el chip) */
  state: 'verif' | 'pagada' | 'pend' | 'exp'
  /** presente solo en fechas ya jugadas */
  aciertos?: number
  note?: string
  /** [sigla, pronostico, resultadoReal|null] */
  picks: [string, Pick, Pick | null][]
}

/** Una fila de la cola del admin. */
export interface JugadaAdmin {
  id: string
  who: string
  meta: string
  amount: number
  state: EstadoAdmin
  t: string
  grace: boolean
  bank?: string
  op?: string
  hash?: string
}
```

- [ ] **Step 2: Crear `src/data/mock.ts`**

Datos tomados literalmente de los mockups de `prode-frontend-demo.md` (Pantallas 1, 3 y 4). El folio `0013-0427` se comparte entre la jugada en curso, la primera de la cola admin y la jugada "en verificación" del historial.

```ts
import type { Zona, JugadaHistorial, JugadaAdmin } from './types'

/** Deadline de la Fecha 13 para el countdown: ~2d 14h 32m 8s desde el arranque. */
export const DEADLINE_OFFSET_MS = (2 * 24 * 3600 + 14 * 3600 + 32 * 60 + 8) * 1000

export const VALOR_JUGADA = 2000
export const FOLIO_ACTUAL = '0013-0427'

export const ZONAS: Zona[] = [
  {
    tag: 'Zona 1',
    libre: 'San Jerónimo',
    partidos: [
      { id: 'm0', local: ['Carcarañá', 'CAR'], visita: ['Cosmopolita', 'COS'] },
      { id: 'm1', local: ['Campaña', 'CAM'], visita: ['Correa', 'COR'] },
      { id: 'm2', local: ['El Porvenir del Norte', 'POR'], visita: ['Def. Sportsman', 'SPM'] },
    ],
  },
  {
    tag: 'Zona 2',
    libre: 'Unión C.S.D.',
    partidos: [
      { id: 'm3', local: ['Sport C. Cañadense', 'SCC'], visita: ['Barraca', 'BAR'] },
      { id: 'm4', local: ['Defensores', 'DEF'], visita: ['América', 'AME'] },
      { id: 'm5', local: ['Everton/Olimpia', 'EVE'], visita: ['N.O. Boys', 'NOB'] },
    ],
  },
  {
    tag: 'Zona 3',
    libre: 'Almafuerte',
    partidos: [
      { id: 'm6', local: ['Williams Kemmis', 'WK'], visita: ['Unión Tortugas', 'UT'] },
      { id: 'm7', local: ['Sportivo A. Club', 'SAC'], visita: ['Belgrano A.C.', 'BEL'] },
      { id: 'm8', local: ['Montes de Oca', 'MDO'], visita: ['Argentino A. Club', 'ARG'] },
    ],
  },
]

export const TOTAL_PARTIDOS = 9

export const HISTORIAL: JugadaHistorial[] = [
  {
    fecha: 13, folio: '0013-0427', monto: 2000, state: 'verif',
    note: 'En verificación · subiste el comprobante hace 3 min.',
    picks: [
      ['CAR', 'L', null], ['CAM', 'E', null], ['POR', 'L', null],
      ['SCC', 'L', null], ['DEF', 'V', null], ['EVE', 'E', null],
      ['WK', 'L', null], ['SAC', 'V', null], ['MDO', 'L', null],
    ],
  },
  {
    fecha: 12, folio: '0012-0381', monto: 2000, state: 'pagada', aciertos: 7,
    picks: [
      ['CAR', 'L', 'L'], ['COS', 'V', 'V'], ['CAM', 'E', 'E'],
      ['SCC', 'L', 'L'], ['DEF', 'L', 'E'], ['EVE', 'V', 'V'],
      ['WK', 'L', 'L'], ['SAC', 'E', 'V'], ['MDO', 'L', 'L'],
    ],
  },
  {
    fecha: 11, folio: '0011-0356', monto: 2000, state: 'pagada', aciertos: 5,
    picks: [
      ['POR', 'L', 'E'], ['COR', 'V', 'V'], ['CAM', 'L', 'L'],
      ['BAR', 'V', 'V'], ['AME', 'E', 'L'], ['NOB', 'L', 'L'],
      ['UT', 'E', 'V'], ['BEL', 'L', 'L'], ['ARG', 'V', 'E'],
    ],
  },
  {
    fecha: 10, folio: '0010-0312', monto: 2000, state: 'exp',
    note: 'Expirada · no llegó el pago antes del cierre.',
    picks: [
      ['CAR', 'L', null], ['COS', 'E', null], ['POR', 'V', null],
      ['SCC', 'L', null], ['DEF', 'L', null], ['EVE', 'E', null],
      ['WK', 'V', null], ['SAC', 'L', null], ['MDO', 'E', null],
    ],
  },
  {
    fecha: 9, folio: '0009-0288', monto: 2000, state: 'pagada', aciertos: 6,
    picks: [
      ['COR', 'L', 'L'], ['CAM', 'V', 'V'], ['POR', 'E', 'E'],
      ['BAR', 'L', 'V'], ['DEF', 'L', 'L'], ['NOB', 'E', 'E'],
      ['WK', 'L', 'L'], ['UT', 'V', 'L'], ['ARG', 'L', 'L'],
    ],
  },
]

export const COLA_ADMIN: JugadaAdmin[] = [
  { id: '0013-0427', who: 'Juan Pérez', meta: '@juanp · transferencia', amount: 2000, state: 'verif', t: 'hace 3 min', grace: false, bank: 'Banco Macro', op: '#48820315', hash: 'a3f1b07e44d29c2b' },
  { id: '0013-0419', who: 'Lucía Gómez', meta: '@lugomez · transferencia', amount: 2000, state: 'verif', t: 'hace 11 min', grace: false, bank: 'Banco Galicia', op: '#77120944', hash: '9d22ac0188fe4471' },
  { id: '0013-0402', who: 'Marcelo Ruiz', meta: '@mruiz · transferencia', amount: 2000, state: 'verif', t: 'hace 26 min', grace: true, bank: 'Banco Nación', op: '#10298833', hash: '5e88f3b9c0a17d60' },
  { id: '0013-0431', who: 'Sofía Díaz', meta: '@sofidiaz · —', amount: 2000, state: 'pend', t: 'hace 1 min', grace: false },
  { id: '0013-0430', who: 'Pablo Sosa', meta: '@psosa · —', amount: 2000, state: 'pend', t: 'hace 8 min', grace: false },
  { id: '0013-0388', who: 'Andrea Luna', meta: '@aluna · MercadoPago', amount: 2000, state: 'pagada', t: 'hace 1 h', grace: false },
  { id: '0013-0377', who: 'Diego Funes', meta: '@dfunes · transferencia', amount: 2000, state: 'pagada', t: 'hace 2 h', grace: false },
]
```

- [ ] **Step 3: Escribir test de forma de los datos**

`src/data/mock.test.ts`:
```ts
import { describe, it, expect } from 'vitest'
import { ZONAS, TOTAL_PARTIDOS, HISTORIAL, COLA_ADMIN, FOLIO_ACTUAL } from './mock'

describe('mock data', () => {
  it('hay 3 zonas con 3 partidos cada una = 9', () => {
    expect(ZONAS).toHaveLength(3)
    const total = ZONAS.reduce((n, z) => n + z.partidos.length, 0)
    expect(total).toBe(TOTAL_PARTIDOS)
    expect(total).toBe(9)
  })

  it('cada partido tiene id único', () => {
    const ids = ZONAS.flatMap((z) => z.partidos.map((p) => p.id))
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('el historial tiene 5 jugadas e incluye una expirada y una en verificación', () => {
    expect(HISTORIAL).toHaveLength(5)
    expect(HISTORIAL.some((j) => j.state === 'exp')).toBe(true)
    expect(HISTORIAL.some((j) => j.state === 'verif')).toBe(true)
  })

  it('la cola admin tiene 7 jugadas y 3 en verificación', () => {
    expect(COLA_ADMIN).toHaveLength(7)
    expect(COLA_ADMIN.filter((j) => j.state === 'verif')).toHaveLength(3)
  })

  it('el folio actual está en historial y en la cola admin', () => {
    expect(HISTORIAL.some((j) => j.folio === FOLIO_ACTUAL)).toBe(true)
    expect(COLA_ADMIN.some((j) => j.id === FOLIO_ACTUAL)).toBe(true)
  })
})
```

- [ ] **Step 4: Correr el test**

Run: `npm run test -- mock`
Expected: PASS (5 tests).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: tipos y datos mock del prode (fecha 13)"
```

---

### Task 6: Reducer de estado de la demo (TDD)

**Files:**
- Create: `src/state/demoReducer.ts`
- Test: `src/state/demoReducer.test.ts`
- Create: `src/state/useDemoState.ts`

- [ ] **Step 1: Escribir los tests que fallan**

`src/state/demoReducer.test.ts`:
```ts
import { describe, it, expect } from 'vitest'
import { demoReducer, initialState } from './demoReducer'

describe('demoReducer', () => {
  it('SET_PICK guarda el pronóstico de un partido', () => {
    const s = demoReducer(initialState, { type: 'SET_PICK', matchId: 'm0', pick: 'L' })
    expect(s.picks.m0).toBe('L')
  })

  it('progreso = cantidad de partidos con pick', () => {
    let s = initialState
    s = demoReducer(s, { type: 'SET_PICK', matchId: 'm0', pick: 'L' })
    s = demoReducer(s, { type: 'SET_PICK', matchId: 'm1', pick: 'E' })
    expect(Object.keys(s.picks)).toHaveLength(2)
  })

  it('SET_METHOD cambia el método de pago', () => {
    const s = demoReducer(initialState, { type: 'SET_METHOD', metodo: 'mp' })
    expect(s.metodo).toBe('mp')
  })

  it('SUBMIT_RECEIPT con hash nuevo pasa a verificación y registra el hash', () => {
    const s = demoReducer(initialState, { type: 'SUBMIT_RECEIPT', hash: 'abc', fileName: 'comp.jpg', fileSize: 1024 })
    expect(s.jugadaEstado).toBe('verificacion')
    expect(s.usedHashes).toContain('abc')
    expect(s.lastUpload?.kind).toBe('ok')
  })

  it('SUBMIT_RECEIPT con hash repetido se rechaza y NO avanza el estado', () => {
    let s = demoReducer(initialState, { type: 'SUBMIT_RECEIPT', hash: 'abc', fileName: 'a.jpg', fileSize: 10 })
    s = demoReducer(s, { type: 'SUBMIT_RECEIPT', hash: 'abc', fileName: 'b.jpg', fileSize: 20 })
    expect(s.lastUpload?.kind).toBe('dup')
    expect(s.jugadaEstado).toBe('verificacion') // sigue como estaba tras el primer upload válido
    expect(s.usedHashes.filter((h) => h === 'abc')).toHaveLength(1)
  })

  it('ADMIN_APPROVE marca la jugada como pagada', () => {
    const s = demoReducer(initialState, { type: 'ADMIN_APPROVE', id: '0013-0427' })
    const j = s.adminQueue.find((x) => x.id === '0013-0427')
    expect(j?.state).toBe('pagada')
  })

  it('ADMIN_APPROVE es idempotente sobre una jugada ya pagada', () => {
    let s = demoReducer(initialState, { type: 'ADMIN_APPROVE', id: '0013-0388' })
    s = demoReducer(s, { type: 'ADMIN_APPROVE', id: '0013-0388' })
    const j = s.adminQueue.find((x) => x.id === '0013-0388')
    expect(j?.state).toBe('pagada')
  })

  it('ADMIN_REJECT devuelve la jugada a pendiente de pago', () => {
    const s = demoReducer(initialState, { type: 'ADMIN_REJECT', id: '0013-0427', motivo: 'Comprobante ilegible' })
    const j = s.adminQueue.find((x) => x.id === '0013-0427')
    expect(j?.state).toBe('pend')
  })
})
```

- [ ] **Step 2: Correr los tests para ver que fallan**

Run: `npm run test -- demoReducer`
Expected: FAIL — no se puede importar `demoReducer` / `initialState`.

- [ ] **Step 3: Implementar `src/state/demoReducer.ts`**

```ts
import type { Pick, EstadoJugada, JugadaAdmin } from '../data/types'
import { COLA_ADMIN } from '../data/mock'

export interface UploadResult {
  kind: 'ok' | 'dup' | 'invalid'
  title: string
  body: string
  fileName: string
  fileSize: number
  hash: string | null
}

export interface DemoState {
  picks: Record<string, Pick>
  metodo: 'transfer' | 'mp'
  jugadaEstado: EstadoJugada
  usedHashes: string[]
  lastUpload: UploadResult | null
  adminQueue: JugadaAdmin[]
}

export type Action =
  | { type: 'SET_PICK'; matchId: string; pick: Pick }
  | { type: 'CONFIRM' }
  | { type: 'SET_METHOD'; metodo: 'transfer' | 'mp' }
  | { type: 'SUBMIT_RECEIPT'; hash: string; fileName: string; fileSize: number }
  | { type: 'SUBMIT_INVALID'; reason: string; fileName: string; fileSize: number }
  | { type: 'RESET_UPLOAD' }
  | { type: 'ADMIN_APPROVE'; id: string }
  | { type: 'ADMIN_REJECT'; id: string; motivo: string }

export const initialState: DemoState = {
  picks: {},
  metodo: 'transfer',
  jugadaEstado: 'pago', // la demo de pago arranca con la jugada ya confirmada
  usedHashes: [],
  lastUpload: null,
  adminQueue: COLA_ADMIN.map((j) => ({ ...j })),
}

export function demoReducer(state: DemoState, action: Action): DemoState {
  switch (action.type) {
    case 'SET_PICK':
      return { ...state, picks: { ...state.picks, [action.matchId]: action.pick } }

    case 'CONFIRM':
      return { ...state, jugadaEstado: 'pago' }

    case 'SET_METHOD':
      return { ...state, metodo: action.metodo }

    case 'SUBMIT_INVALID':
      return {
        ...state,
        lastUpload: {
          kind: 'invalid',
          title: 'Archivo no válido',
          body: action.reason,
          fileName: action.fileName,
          fileSize: action.fileSize,
          hash: null,
        },
      }

    case 'SUBMIT_RECEIPT': {
      if (state.usedHashes.includes(action.hash)) {
        return {
          ...state,
          lastUpload: {
            kind: 'dup',
            title: 'Comprobante duplicado',
            body: 'Este comprobante ya fue usado en otra jugada. No se puede adjuntar el mismo dos veces. Tu jugada sigue pendiente de pago.',
            fileName: action.fileName,
            fileSize: action.fileSize,
            hash: action.hash,
          },
        }
      }
      return {
        ...state,
        jugadaEstado: 'verificacion',
        usedHashes: [...state.usedHashes, action.hash],
        lastUpload: {
          kind: 'ok',
          title: 'Comprobante recibido',
          body: 'Tu jugada pasó a verificación. La organización va a confirmar el pago y te avisamos.',
          fileName: action.fileName,
          fileSize: action.fileSize,
          hash: action.hash,
        },
      }
    }

    case 'RESET_UPLOAD':
      return { ...state, lastUpload: null }

    case 'ADMIN_APPROVE':
      return {
        ...state,
        adminQueue: state.adminQueue.map((j) =>
          j.id === action.id ? { ...j, state: 'pagada' } : j,
        ),
      }

    case 'ADMIN_REJECT':
      return {
        ...state,
        adminQueue: state.adminQueue.map((j) =>
          j.id === action.id ? { ...j, state: 'pend' } : j,
        ),
      }

    default:
      return state
  }
}
```

- [ ] **Step 4: Correr los tests para verificar que pasan**

Run: `npm run test -- demoReducer`
Expected: PASS (8 tests).

- [ ] **Step 5: Crear el hook `src/state/useDemoState.ts`**

```ts
import { useReducer } from 'react'
import { demoReducer, initialState } from './demoReducer'

export function useDemoState() {
  const [state, dispatch] = useReducer(demoReducer, initialState)
  return { state, dispatch }
}
```

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: reducer de estado de la demo (picks, pago, hash, admin)"
```

---

### Task 7: Componentes compartidos — Boleta, Masthead, Countdown, Toast

**Files:**
- Create: `src/components/Boleta.tsx`, `src/components/Boleta.css`
- Create: `src/components/Masthead.tsx`, `src/components/Masthead.css`
- Create: `src/components/Countdown.tsx`
- Create: `src/components/Toast.tsx`, `src/components/Toast.css`

- [ ] **Step 1: Crear `Boleta` (contenedor de papel con marcas de registro)**

`src/components/Boleta.css` — portar de la Pantalla 1 las reglas de `.boleta` (textura de fibra y marcas doradas `::before`/`::after`). Renombrar la clase a `.boleta` igual:
```css
.boleta {
  width: 100%;
  max-width: 440px;
  background: var(--paper);
  box-shadow: var(--shadow);
  position: relative;
  background-image: repeating-linear-gradient(0deg, rgba(32, 25, 15, .018) 0 1px, transparent 1px 3px);
}
.boleta::before, .boleta::after {
  content: ""; position: absolute; width: 14px; height: 14px;
  border: 2px solid var(--gold); opacity: .5;
}
.boleta::before { top: 8px; left: 8px; border-right: 0; border-bottom: 0; }
.boleta::after { top: 8px; right: 8px; border-left: 0; border-bottom: 0; }
```

`src/components/Boleta.tsx`:
```tsx
import './Boleta.css'
import type { ReactNode } from 'react'

export function Boleta({ children }: { children: ReactNode }) {
  return <div className="boleta">{children}</div>
}
```

- [ ] **Step 2: Crear `Masthead` (talón negro con escudo + folio + countdown)**

`src/components/Masthead.css` — portar de la Pantalla 1 las reglas de `.masthead`, `.masthead-top`, `.escudo`, `.eyebrow`, `.wordmark`, `.stub`, `.perf` y el countdown (`.countdown`, `.timer`, `.k`, `.folio`). Mantener nombres de clase.

`src/components/Masthead.tsx` — recibe los textos por props para reusarse en varias pantallas:
```tsx
import './Masthead.css'
import type { ReactNode } from 'react'

export function Escudo({ size = 'md' }: { size?: 'sm' | 'md' }) {
  return <div className={`escudo escudo-${size}`}>LCF</div>
}

export function Masthead({
  eyebrow,
  title,
  children,
  perf = false,
}: {
  eyebrow: string
  title: ReactNode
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
            <div className="wordmark">{title}</div>
          </div>
        </div>
        {children}
      </div>
      {perf && <div className="perf" />}
    </>
  )
}
```
Nota: agregar en `Masthead.css` variantes `.escudo-sm`/`.escudo-md` con los tamaños de los mockups (md ≈ 46×54, sm ≈ 38×46).

- [ ] **Step 3: Crear `Countdown` (único elemento con movimiento)**

`src/components/Countdown.tsx`:
```tsx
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
```

- [ ] **Step 4: Crear `Toast`**

`src/components/Toast.css` — portar de la Pantalla 1 las reglas de `.toast` y `.toast.show`.

`src/components/Toast.tsx`:
```tsx
import './Toast.css'

export function Toast({ message, show }: { message: string; show: boolean }) {
  return <div className={`toast${show ? ' show' : ''}`}>{message}</div>
}
```

- [ ] **Step 5: Verificar que compila**

Run: `npm run build`
Expected: sin errores de TypeScript.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: componentes compartidos (Boleta, Masthead, Countdown, Toast)"
```

---

### Task 8: Componentes de estado compartidos — StateChip, PickChip, Stepper

**Files:**
- Create: `src/components/StateChip.tsx`, `src/components/StateChip.css`
- Create: `src/components/PickChip.tsx`, `src/components/PickChip.css`
- Create: `src/components/Stepper.tsx`, `src/components/Stepper.css`

- [ ] **Step 1: Crear `StateChip`**

Usado en Mis jugadas y Panel admin. `src/components/StateChip.css` — portar las reglas `.state-chip`, `.s-verif`, `.s-pend`, `.s-pagada`, `.s-exp` (están en las Pantallas 3 y 4; unificar en un solo archivo).

`src/components/StateChip.tsx`:
```tsx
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
```

- [ ] **Step 2: Crear `PickChip`**

Chip de pronóstico para Mis jugadas (hit/miss/pending). `src/components/PickChip.css` — portar `.pchip`, `.pchip .pk`, `.pchip.hit`, `.pchip.miss`, `.pchip.pending` de la Pantalla 4.

`src/components/PickChip.tsx`:
```tsx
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
```

- [ ] **Step 3: Crear `Stepper`**

Máquina de estados de la pantalla de Pago. `src/components/Stepper.css` — portar `.stepper`, `.step`, `.step .dot`, `.step .lbl`, `.step::before`, `.step.done`, `.step.current` de la Pantalla 2.

`src/components/Stepper.tsx`:
```tsx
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
```

- [ ] **Step 4: Verificar que compila**

Run: `npm run build`
Expected: sin errores.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: StateChip, PickChip y Stepper"
```

---

### Task 9: TarjetaScreen (Pantalla 1)

**Files:**
- Create: `src/screens/TarjetaScreen.tsx`, `src/screens/TarjetaScreen.css`
- Modify: `src/App.tsx` (montar la pantalla para verla)

- [ ] **Step 1: Portar el CSS de la Pantalla 1**

`src/screens/TarjetaScreen.css` — portar de la Pantalla 1 las reglas que NO estén ya en componentes compartidos: `.intro`, `.progress`, `.zona`, `.zona-head`, `.zona-tag`, `.zona-libre`, `.match`, `.teams`, `.team`, `.crest`, `.vs`, `.team.win`, `.lev`, `.opt`, `.opt .cap`, `.opt.sel`, `.closing-note`, y la barra inferior `.footer`/`.footer-inner`/`.monto`/`.actions`/`.btn`/`.btn-ghost`/`.btn-primary`. (Masthead/Boleta/Toast ya vienen de componentes.)

- [ ] **Step 2: Implementar `TarjetaScreen.tsx`**

Recibe `state` y `dispatch`, más callbacks de navegación. Marca el lado ganador según el pick. El footer de acción se renderiza acá pero el AppShell lo ubica encima de la tab bar (Task 13 ajusta el `bottom`).

```tsx
import { useState } from 'react'
import './TarjetaScreen.css'
import { Boleta } from '../components/Boleta'
import { Masthead, Escudo } from '../components/Masthead'
import { Countdown } from '../components/Countdown'
import { Toast } from '../components/Toast'
import { ZONAS, TOTAL_PARTIDOS, VALOR_JUGADA, FOLIO_ACTUAL } from '../data/mock'
import type { Pick } from '../data/types'
import type { DemoState, Action } from '../state/demoReducer'

export function TarjetaScreen({
  state,
  dispatch,
  onConfirm,
}: {
  state: DemoState
  dispatch: React.Dispatch<Action>
  onConfirm: () => void
}) {
  const [toast, setToast] = useState<{ msg: string; show: boolean }>({ msg: '', show: false })
  const done = Object.keys(state.picks).length
  const completo = done >= TOTAL_PARTIDOS

  function flashToast(msg: string) {
    setToast({ msg, show: true })
    setTimeout(() => setToast((t) => ({ ...t, show: false })), 1800)
  }

  return (
    <>
      <Boleta>
        <Masthead eyebrow="Liga Cañadense de Fútbol" title={<>Prode<small>Pronóstico Oficial · Primera</small></>} perf>
          <div className="stub">
            <div>
              <div className="k">Apertura 2026 · Fecha 13</div>
              <div className="folio">N° {FOLIO_ACTUAL}</div>
            </div>
            <div className="countdown">
              <div className="k">Cierra en</div>
              <div className="timer"><Countdown /></div>
            </div>
          </div>
        </Masthead>

        <div className="intro">
          <p>Marcá tu pronóstico en cada partido. <b>L</b> gana el local, <b>E</b> empate, <b>V</b> gana el visitante.</p>
          <div className="progress">
            <div className="lbl">Cargados</div>
            <div className="num"><span>{done}</span>/{TOTAL_PARTIDOS}</div>
          </div>
        </div>

        {ZONAS.map((z) => (
          <div className="zona" key={z.tag}>
            <div className="zona-head">
              <span className="zona-tag">{z.tag}</span>
              <span className="zona-libre">Libre · <b>{z.libre}</b></span>
            </div>
            {z.partidos.map((p) => {
              const pick = state.picks[p.id]
              return (
                <div className="match" key={p.id}>
                  <div className="teams">
                    <div className={`team home${pick === 'L' ? ' win' : ''}`}>
                      <span className="crest">{p.local[1]}</span>
                      <span className="name">{p.local[0]}</span>
                    </div>
                    <span className="vs">vs</span>
                    <div className={`team away${pick === 'V' ? ' win' : ''}`}>
                      <span className="crest">{p.visita[1]}</span>
                      <span className="name">{p.visita[0]}</span>
                    </div>
                  </div>
                  <div className="lev">
                    {(['L', 'E', 'V'] as Pick[]).map((opt) => (
                      <button
                        key={opt}
                        className={`opt${pick === opt ? ' sel' : ''}`}
                        onClick={() => dispatch({ type: 'SET_PICK', matchId: p.id, pick: opt })}
                      >
                        {opt}
                        <span className="cap">{opt === 'L' ? 'Local' : opt === 'E' ? 'Empate' : 'Visita'}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        ))}

        <div className="closing-note">
          Podés guardar el borrador y volver antes del cierre.<br />La jugada se confirma con el pago.
        </div>
      </Boleta>

      <div className="footer">
        <div className="footer-inner">
          <div className="monto">
            <div className="lbl">Valor</div>
            <div className="val">${VALOR_JUGADA.toLocaleString('es-AR')}</div>
          </div>
          <div className="actions">
            <button className="btn btn-ghost" onClick={() => flashToast('Borrador guardado')}>Guardar borrador</button>
            <button className="btn btn-primary" disabled={!completo} onClick={onConfirm}>Confirmar jugada</button>
          </div>
        </div>
      </div>

      <Toast message={toast.msg} show={toast.show} />
    </>
  )
}
```
Nota: `Escudo` se importa por si se usa en otra parte; si TS marca import sin uso, quitarlo.

- [ ] **Step 3: Montar en `App.tsx` para verificar visualmente**

```tsx
import { useDemoState } from './state/useDemoState'
import { TarjetaScreen } from './screens/TarjetaScreen'

export default function App() {
  const { state, dispatch } = useDemoState()
  return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '24px 14px 120px' }}>
      <TarjetaScreen state={state} dispatch={dispatch} onConfirm={() => alert('→ pago')} />
    </div>
  )
}
```

- [ ] **Step 4: Verificar en el navegador**

Run: `npm run dev`
Expected: la tarjeta se ve igual al mockup de la Pantalla 1: masthead negro, countdown tickeando, 3 zonas con 9 partidos, control L/E/V que marca el lado ganador en dorado, contador `n/9`, botón "Confirmar jugada" se habilita al cargar los 9. "Guardar borrador" muestra el toast.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: pantalla Tarjeta de la fecha"
```

---

### Task 10: PagoScreen (Pantalla 2) — incluye el anti-duplicado real

**Files:**
- Create: `src/screens/PagoScreen.tsx`, `src/screens/PagoScreen.css`
- Modify: `src/App.tsx` (montar para verificar)

- [ ] **Step 1: Portar el CSS de la Pantalla 2**

`src/screens/PagoScreen.css` — portar de la Pantalla 2 todo lo que no esté en componentes: `.masthead`/`.stub` propios (o reusar Masthead), `.body`, `.sec-label`, `.resumen`, `.resumen-top`, `.picks-grid`, `.chip`, `.methods`, `.method`, `.transfer`, `.data-row`, `.copy`, `.upload-wrap`, `.dropzone`, `.hint`, `.uresult` (+ `.ok`/`.dup`), `.ur-head`, `.ur-badge`, `.ur-title`, `.ur-body`, `.ur-file`, `.ur-hash`, `.relink`, `.footer-note`. El `.stepper` ya viene del componente Stepper.

- [ ] **Step 2: Implementar `PagoScreen.tsx`**

El flujo de archivo: valida tipo/tamaño → si inválido `SUBMIT_INVALID`; si válido calcula `sha256` y despacha `SUBMIT_RECEIPT`. El reducer decide ok/dup. El resumen de picks muestra los pronósticos cargados (o los del mockup si la demo entró directo a pago).

```tsx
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
      <Masthead eyebrow="Liga Cañadense · Prode" title="Pago de la jugada">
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
            <div className="data-row"><span className="k">Importe</span><span className="v">${VALOR_JUGADA.toLocaleString('es-AR')} <button className="copy" onClick={(e) => copy('2000', e.currentTarget)}>Copiar</button></span></div>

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
```
Nota: el `dangerouslySetInnerHTML` es seguro acá porque los textos vienen de constantes del reducer, no de input del usuario.

- [ ] **Step 3: Montar en `App.tsx` para verificar**

Reemplazar el render temporal por:
```tsx
import { PagoScreen } from './screens/PagoScreen'
// ...
<PagoScreen state={state} dispatch={dispatch} onVerificado={() => alert('→ mis jugadas')} />
```

- [ ] **Step 4: Verificar el comportamiento real en el navegador**

Run: `npm run dev`
Expected:
- Stepper muestra Borrador/Confirmada hechos, "Pago" actual.
- Métodos transfer/MP se seleccionan; al elegir MP se ocultan los datos de transferencia.
- Botones "Copiar" copian y muestran "Copiado".
- Subir un archivo JPG/PNG/PDF nuevo → resultado verde "Comprobante recibido", el Stepper avanza a "Verificación", se muestra el hash.
- **Subir el MISMO archivo otra vez → resultado rojo "Comprobante duplicado"** y el Stepper NO retrocede (la jugada ya estaba en verificación tras el primer upload). Subir un archivo distinto vuelve a aceptar.
- Un archivo > 5 MB o de tipo no permitido → mensaje de archivo no válido.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: pantalla de Pago con anti-duplicado SHA-256 real"
```

---

### Task 11: MisJugadasScreen (Pantalla 4)

**Files:**
- Create: `src/screens/MisJugadasScreen.tsx`, `src/screens/MisJugadasScreen.css`
- Modify: `src/App.tsx` (montar para verificar)

- [ ] **Step 1: Portar el CSS de la Pantalla 4**

`src/screens/MisJugadasScreen.css` — portar de la Pantalla 4 lo que no esté en componentes: `.wrap`, `.masthead` (con sus `::before/::after`), `.season` (+ `.cell`/`.k`/`.v`/`.gold`), `.stubs`, `.stub`, `.stub-row`, `.stub-tab` (+ `::after`), `.stub-main`, `.stub-head`, `.stub-folio`, `.stub-monto`, `.stub-mid`, `.stub-aciertos`, `.expand-ic`, `.stub.open`, `.sello` (+ `.hi`), `.detail`, `.detail-label`, `.detail-note` (+ `.reject`). `.state-chip`/`.s-*` y `.pchip` ya vienen de componentes (no redefinirlos acá).

- [ ] **Step 2: Implementar `MisJugadasScreen.tsx`**

```tsx
import { useState } from 'react'
import './MisJugadasScreen.css'
import { StateChip } from '../components/StateChip'
import { PickChip } from '../components/PickChip'
import { HISTORIAL } from '../data/mock'

export function MisJugadasScreen() {
  const [open, setOpen] = useState<string | null>(null)

  return (
    <div className="wrap">
      <div className="masthead">
        <div className="masthead-top">
          <div className="escudo">LCF</div>
          <div>
            <div className="eyebrow">Liga Cañadense · Prode</div>
            <div className="title">Mis jugadas</div>
          </div>
        </div>
      </div>

      <div className="season">
        <div className="cell"><div className="k">Temporada</div><div className="v">Apertura<small> '26</small></div></div>
        <div className="cell"><div className="k">Puntos</div><div className="v gold">38</div></div>
        <div className="cell"><div className="k">Posición</div><div className="v">12°<small>/124</small></div></div>
        <div className="cell"><div className="k">Jugadas</div><div className="v">5</div></div>
      </div>

      <div className="stubs">
        {HISTORIAL.map((j) => {
          const played = typeof j.aciertos === 'number'
          const isOpen = open === j.folio
          return (
            <div className={`stub${isOpen ? ' open' : ''}`} key={j.folio}>
              <div className="stub-row" onClick={() => setOpen(isOpen ? null : j.folio)}>
                <div className="stub-tab"><div className="ft">Fecha</div><div className="fn">{j.fecha}</div></div>
                <div className="stub-main">
                  <div className="stub-head">
                    <span className="stub-folio">N° {j.folio}</span>
                    <span className="stub-monto">${j.monto.toLocaleString('es-AR')}</span>
                  </div>
                  <div className="stub-mid">
                    <StateChip state={j.state} />
                    <span className="stub-aciertos">
                      {played ? <><b>{j.aciertos}</b> de 9 aciertos</> : '9 pronósticos cargados'}
                    </span>
                    <span className="expand-ic">▾</span>
                  </div>
                </div>
                {played && (
                  <div className={`sello${(j.aciertos ?? 0) >= 6 ? ' hi' : ''}`}>
                    <div className="n">{j.aciertos}/9</div>
                    <div className="l">Aciertos</div>
                  </div>
                )}
              </div>
              <div className="detail">
                <div className="detail-label">{played ? 'Tus pronósticos · acierto / fallo' : 'Tus pronósticos'}</div>
                <div className="picks-grid">
                  {j.picks.map(([sigla, pick, res], i) => (
                    <PickChip key={i} sigla={sigla} pick={pick} resultado={res} />
                  ))}
                </div>
                {j.note && <div className={`detail-note${j.state === 'exp' ? ' reject' : ''}`}>{j.note}</div>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Montar en `App.tsx` para verificar**

```tsx
import { MisJugadasScreen } from './screens/MisJugadasScreen'
// ...
<MisJugadasScreen />
```

- [ ] **Step 4: Verificar en el navegador**

Run: `npm run dev`
Expected: banda de temporada (puntos 38, posición 12°/124, 5 jugadas), 5 stubs con talón de fecha. Tocar un stub lo expande mostrando los pronósticos con hit (verde) / miss (rojo) / pending. La jugada Fecha 13 aparece "En verificación", la Fecha 10 "Expirada" tachada, las pagadas con sello de aciertos (dorado-verde si ≥6).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: pantalla Mis jugadas (historial)"
```

---

### Task 12: AdminPanelScreen (Pantalla 3)

**Files:**
- Create: `src/screens/AdminPanelScreen.tsx`, `src/screens/AdminPanelScreen.css`
- Modify: `src/App.tsx` (montar para verificar)

- [ ] **Step 1: Portar el CSS de la Pantalla 3**

`src/screens/AdminPanelScreen.css` — portar de la Pantalla 3: `.ledger` (+ `::before` margen rojo), `.head` (+ escudo/eyebrow/title/right), `.tabs`, `.tab` (+ `.active`/`.badge`), `.list`, `.row` (+ `.hidden`), `.who` (+ `.name`/`.meta`/`.dot`), `.amount`, `.state`, `.grace`, `.act` (+ `.ghost`), `.overlay` (+ `.show`), `.modal` (+ head/body/meta), `.receipt` (+ `.rbank`/`.ramount`/`.rline`), `.hashline`, `.modal-actions`, `.act.approve`/`.act.reject`, `.reject-box` (+ `.show`), `.reasons`, `.reason` (+ `.sel`), `.reject-text`, `.toast`. `.state-chip`/`.s-*` ya vienen del componente StateChip (no redefinir).

- [ ] **Step 2: Implementar `AdminPanelScreen.tsx`**

```tsx
import { useState } from 'react'
import './AdminPanelScreen.css'
import { StateChip } from '../components/StateChip'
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

      <div className={`toast${toast.show ? ' show' : ''}`}>{toast.msg}</div>
    </div>
  )
}
```

- [ ] **Step 3: Montar en `App.tsx` para verificar**

```tsx
import { AdminPanelScreen } from './screens/AdminPanelScreen'
// ...
<AdminPanelScreen state={state} dispatch={dispatch} />
```

- [ ] **Step 4: Verificar en el navegador**

Run: `npm run dev`
Expected: ledger con margen rojo, tabs con badge "3" en verificación, 7 filas filtrables. "Ver" abre el modal con comprobante bancario mock + hash. "Aprobar pago" mueve la jugada a Pagada (badge baja a 2) y muestra toast. "Rechazar" despliega motivos preset + textarea; "Confirmar rechazo" requiere motivo o detalle, vuelve la jugada a Pendiente y muestra toast.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: panel del admin (ledger, aprobar/rechazar)"
```

---

### Task 13: AppShell — navegación tab inferior + toggle admin

**Files:**
- Create: `src/shell/AppShell.tsx`, `src/shell/AppShell.css`
- Modify: `src/App.tsx` (usar AppShell)
- Modify: `src/screens/TarjetaScreen.css` (ajustar `bottom` del footer para no tapar la tab bar)

- [ ] **Step 1: Crear `AppShell.css`**

Tab bar inferior fija (modo usuario) y barra superior con toggle admin. Mantener el look de boleta (negro/dorado). Estructura sugerida:
```css
.shell { display: flex; justify-content: center; padding: 14px 14px 96px; }
.shell.admin { padding-bottom: 24px; }
.shell-inner { width: 100%; max-width: 440px; }
.shell.admin .shell-inner { max-width: 560px; }

/* barra superior con toggle de modo */
.modebar {
  position: fixed; top: 0; left: 0; right: 0; z-index: 30;
  display: flex; justify-content: center; padding: 8px 14px;
}
.modebar-inner {
  width: 100%; max-width: 560px; display: flex; justify-content: flex-end; gap: 8px;
}
.mode-toggle {
  font-family: 'Space Mono', monospace; font-size: 10px; letter-spacing: .08em;
  text-transform: uppercase; padding: 7px 12px; border-radius: 8px; cursor: pointer;
  border: 1.5px solid rgba(217,178,62,.5); background: rgba(27,22,16,.7); color: var(--gold-bright);
}
.mode-toggle.on { background: var(--gold); color: var(--black); border-color: var(--gold); }

/* tab bar inferior (solo modo usuario) */
.tabbar {
  position: fixed; left: 0; right: 0; bottom: 0; z-index: 20;
  display: flex; justify-content: center; padding: 0 14px 14px; pointer-events: none;
}
.tabbar-inner {
  width: 100%; max-width: 440px; pointer-events: auto;
  background: var(--black); border-radius: 12px; display: flex; overflow: hidden;
  box-shadow: 0 -2px 30px -8px rgba(0,0,0,.6);
}
.tabbar button {
  flex: 1; background: transparent; border: 0; color: #b8a87f; cursor: pointer;
  font-family: 'Archivo', sans-serif; font-weight: 700; font-size: 12px; padding: 13px 0;
}
.tabbar button.active { color: var(--gold-bright); }
```
Nota: con la tab bar visible (modo usuario en Tarjeta), el `.footer` de la Tarjeta debe sentarse encima. En `TarjetaScreen.css` cambiar el `.footer { bottom: 0 }` por `bottom: 64px` (alto de la tab bar) para que ambos convivan.

- [ ] **Step 2: Implementar `AppShell.tsx`**

```tsx
import { useState } from 'react'
import './AppShell.css'
import { useDemoState } from '../state/useDemoState'
import { TarjetaScreen } from '../screens/TarjetaScreen'
import { PagoScreen } from '../screens/PagoScreen'
import { MisJugadasScreen } from '../screens/MisJugadasScreen'
import { AdminPanelScreen } from '../screens/AdminPanelScreen'

type UserView = 'tarjeta' | 'pago' | 'misJugadas'

export function AppShell() {
  const { state, dispatch } = useDemoState()
  const [mode, setMode] = useState<'user' | 'admin'>('user')
  const [view, setView] = useState<UserView>('tarjeta')

  return (
    <>
      <div className="modebar">
        <div className="modebar-inner">
          <button className={`mode-toggle${mode === 'admin' ? ' on' : ''}`} onClick={() => setMode(mode === 'admin' ? 'user' : 'admin')}>
            {mode === 'admin' ? '← Modo usuario' : 'Modo admin'}
          </button>
        </div>
      </div>

      <div className={`shell${mode === 'admin' ? ' admin' : ''}`}>
        <div className="shell-inner">
          {mode === 'admin' ? (
            <AdminPanelScreen state={state} dispatch={dispatch} />
          ) : view === 'tarjeta' ? (
            <TarjetaScreen state={state} dispatch={dispatch} onConfirm={() => { dispatch({ type: 'CONFIRM' }); setView('pago') }} />
          ) : view === 'pago' ? (
            <PagoScreen state={state} dispatch={dispatch} onVerificado={() => setView('misJugadas')} />
          ) : (
            <MisJugadasScreen />
          )}
        </div>
      </div>

      {mode === 'user' && view !== 'pago' && (
        <div className="tabbar">
          <div className="tabbar-inner">
            <button className={view === 'tarjeta' ? 'active' : ''} onClick={() => setView('tarjeta')}>Jugar</button>
            <button className={view === 'misJugadas' ? 'active' : ''} onClick={() => setView('misJugadas')}>Mis jugadas</button>
          </div>
        </div>
      )}
    </>
  )
}
```

- [ ] **Step 3: Simplificar `App.tsx`**

```tsx
import { AppShell } from './shell/AppShell'

export default function App() {
  return <AppShell />
}
```
Quitar de `App.tsx` los `padding`/wrappers temporales (ahora los maneja `.shell`). Quitar también de cada Screen cualquier wrapper de centrado temporal si quedó (el centrado lo da `.shell-inner`).

- [ ] **Step 4: Verificar el recorrido completo**

Run: `npm run dev`
Expected:
- Arranca en **Jugar** (Tarjeta) con tab bar inferior (Jugar / Mis jugadas) y el footer de acción encima.
- Cargar 9 picks → "Confirmar jugada" lleva a **Pago** (sin tab bar durante el pago).
- Subir comprobante nuevo → verificación; "Ver mis jugadas →" lleva a **Mis jugadas** (tab bar de vuelta).
- Subir el mismo comprobante dos veces → rechazo anti-duplicado.
- Toggle **Modo admin** → Panel ledger ancho; aprobar/rechazar funciona; "← Modo usuario" vuelve.

- [ ] **Step 5: Build de verificación**

Run: `npm run build`
Expected: sin errores de TypeScript.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: AppShell con navegación (tab inferior + toggle admin)"
```

---

### Task 14: Pase final — tests, build y limpieza

**Files:**
- Modify: cualquier import sin uso que TS/Vite señale.
- Create: `README.md` (cómo correr la demo).

- [ ] **Step 1: Correr toda la suite de tests**

Run: `npm run test`
Expected: PASS — hash (3), mock (5), demoReducer (8). Total 16.

- [ ] **Step 2: Build limpio**

Run: `npm run build`
Expected: sin errores ni warnings de TypeScript (resolver imports sin uso si aparecen).

- [ ] **Step 3: Crear `README.md`**

```markdown
# Prode Liga Cañadense — Demo front-end

Demo navegable (sin backend, datos mock) de la app de prode de la Liga Cañadense.

## Correr

\`\`\`bash
npm install
npm run dev
\`\`\`

## Recorrido

1. **Jugar** — cargá L/E/V en los 9 partidos y confirmá.
2. **Pago** — elegí transferencia, mirá los datos, subí el comprobante. Probá subir el
   mismo archivo dos veces para ver el control anti-duplicado por hash SHA-256.
3. **Mis jugadas** — historial con la jugada en verificación, fechas con aciertos y una expirada.
4. **Modo admin** (toggle arriba a la derecha) — cola de verificación, aprobar / rechazar con motivo.

## Notas

- Todo el estado es en memoria: al recargar vuelve al estado inicial de la demo.
- Único comportamiento "real": el comprobante se hashea con SHA-256 sobre su contenido
  (`crypto.subtle.digest`) para rechazar duplicados.

## Tests

\`\`\`bash
npm run test
\`\`\`
```

- [ ] **Step 4: Commit final**

```bash
git add -A
git commit -m "docs: README de la demo + pase final"
```

---

## Self-Review (cobertura del spec)

- **Stack (Vite+React+TS, mobile-first, sin router, fonts)** → Tasks 1, 2.
- **Estructura/tokens/componentes reutilizables** → Tasks 2, 7, 8.
- **Navegación tab inferior + toggle admin, Pago como sub-vista** → Task 13.
- **Modelo de estado en memoria (picks, máquina de estados, usedHashes, cola admin)** → Task 6.
- **SHA-256 real anti-duplicado** → Tasks 4 (función), 10 (integración UI).
- **Datos mock (Fecha 13, 9 partidos, historial 5, cola admin 7, folio compartido)** → Task 5.
- **Pantalla 1 Tarjeta** → Task 9. **Pantalla 2 Pago** → Task 10. **Pantalla 4 Mis jugadas** → Task 11. **Pantalla 3 Admin** → Task 12.
- **Accesibilidad (focus-visible, targets grandes, prefers-reduced-motion, countdown único en movimiento)** → Tasks 2 (global), 7 (Countdown), y CSS portado en cada pantalla.

Sin placeholders pendientes. Tipos consistentes: `DemoState`/`Action` (Task 6) usados igual en Tasks 9–13; `Pick`/estados de `data/types.ts` (Task 5) usados en todo el árbol; prop `onVerificado` unificado entre Task 10 y Task 13.
