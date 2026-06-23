# Diseño — Prode Liga Cañadense · Front-end para demo

> Fecha: 2026-06-22
> Estado: aprobado por el usuario, listo para plan de implementación.

## Objetivo

Construir un front-end navegable que muestre el recorrido completo de la app de
prode de la Liga Cañadense, listo para presentar. **Sin backend**: todo corre en
el cliente con datos mockeados en memoria. La fuente de verdad de aspecto y UX
son los 4 mockups HTML del anexo de `prode-frontend-demo.md`, que se
reimplementan en React + TypeScript.

## Stack

- **Vite + React + TypeScript**.
- **Mobile-first**: layout angosto (~380–440px) que escala centrado en desktop.
- Sin librerías de routing ni de estado externas. Navegación por `useState` en un
  componente shell.
- Google Fonts (Anton, Archivo, Space Mono) cargadas por `<link>` en `index.html`.
- Proyecto nuevo en `F:\Proyectos\prode-demo`; se inicializa git.

## Arquitectura y estructura

Componentes reutilizables con tokens CSS centralizados. Cada pantalla reimplementa
fielmente su mockup apoyándose en componentes y tokens compartidos.

```
src/
  theme/tokens.css        # variables CSS :root (paper, ink, gold, green, red, amber, line, shadow)
  theme/global.css        # reset, body/fondo radial, fuentes, @media prefers-reduced-motion
  data/mock.ts            # ZONAS+equipos, jugada en curso, historial usuario, cola admin, deadline — tipados
  lib/hash.ts             # sha256(file) real con crypto.subtle.digest (único comportamiento real)
  state/useDemoState.ts   # estado en memoria: picks, método de pago, estado de jugada, hashes usados, cola admin
  components/             # Boleta, Masthead, Escudo, Perf, Countdown, Toast, Stepper,
                          # Zona, MatchRow, LevControl, StateChip, PickChip, Stub, Receipt, ...
  screens/
    TarjetaScreen.tsx
    PagoScreen.tsx
    MisJugadasScreen.tsx
    AdminPanelScreen.tsx
  shell/AppShell.tsx      # tab bar inferior + toggle modo admin + render de pantalla activa
  App.tsx
  main.tsx
```

### Principios

- Tokens y CSS calcados de los mockups (boleta troquelada, perforado, ledger con
  margen rojo, sellos de aciertos).
- Componentes con una sola responsabilidad y props bien definidas; una pantalla no
  necesita conocer el interior de otra.

## Navegación (tab inferior + toggle admin)

- **Modo usuario**: tab bar inferior persistente con dos pestañas:
  **Jugar** (Tarjeta) y **Mis jugadas**.
- El flujo natural **Tarjeta → Confirmar → Pago** ocurre dentro de "Jugar":
  Pago es una sub-vista (con header para volver), no una tab fija. Tras aceptar el
  comprobante, un botón lleva a **Mis jugadas**.
- La barra de acción de la Tarjeta (Valor $2.000 + Guardar borrador / Confirmar
  jugada) se apila **encima** de la tab bar para no chocar visualmente en mobile.
- **Toggle "modo admin"** en el header: cambia toda la shell al **Panel admin**
  (layout ledger, ancho propio, max 560px), con una forma visible de volver a modo
  usuario.

Estado de navegación modelado con un `useState` discriminado en `AppShell`:
`{ mode: 'user' | 'admin', userView: 'tarjeta' | 'pago' | 'misJugadas' }`.

## Modelo de estado (en memoria, no persiste)

Hook `useDemoState` (o `useReducer`) que mantiene:

- `picks`: mapa de los 9 partidos → `'L' | 'E' | 'V'`. Progreso (`n/9`) habilita
  Confirmar cuando llega a 9.
- `jugadaEstado`: máquina de estados de la jugada en curso:
  `borrador → confirmada → pago → verificacion → pagada`. El Stepper de la pantalla
  de Pago refleja este estado.
- `metodoPago`: `'transfer' | 'mp'`.
- `usedHashes: Set<string>`: hashes de comprobantes ya usados, para el
  anti-duplicado. Compartido a nivel app.
- Cola del admin: lista de jugadas con su estado; `aprobar` → `pagada`,
  `rechazar(motivo)` → vuelve a `pendiente`. Transiciones simuladas en memoria.

Las transiciones (confirmar, subir comprobante, aprobar/rechazar) **no persisten**:
al recargar, vuelve al estado inicial de la demo.

## Comportamiento real a conservar

`lib/hash.ts` calcula **SHA-256 sobre el contenido real del archivo** con
`crypto.subtle.digest('SHA-256', arrayBuffer)`. En la pantalla de Pago:

1. Se valida tipo (`image/png`, `image/jpeg`, `application/pdf`) y tamaño (≤ 5 MB).
2. Se calcula el hash del archivo.
3. Si el hash ya está en `usedHashes` → **rechazo en el acto** (la jugada sigue
   pendiente de pago, el Stepper no avanza). Si es nuevo → se agrega al set, la
   jugada pasa a **verificación**.

Es el mecanismo de seguridad a mostrar en la presentación; subir el mismo archivo
dos veces debe rechazarlo.

## Datos mock

- Torneo **Apertura 2026, Fecha 13**, 3 zonas de 7 equipos (1 libre por zona) → 9
  partidos. Equipos reales tomados de los mockups.
- Jugada de ejemplo de **$2.000** con folio `N° 0013-0427`.
- Historial de **5 fechas** en Mis jugadas: una en verificación (folio 0013-0427,
  compartido con la cola admin), tres pagadas con sello de aciertos, una expirada.
- Cola del admin con **7 jugadas** en distintos estados (3 en verificación, 2
  pendientes de pago, 2 pagadas), con datos de comprobante bancario mock y hash.
- `deadline` de la Fecha 13 para el countdown (≈ 2d 14h desde el arranque de la demo).

## Mapeo pantalla → mockup

| Pantalla | Mockup | Notas |
|---|---|---|
| TarjetaScreen | Pantalla 1 | Zonas/partidos, control L/E/V, marca lado ganador, progreso n/9, countdown, footer de acción, toast guardar/confirmar |
| PagoScreen | Pantalla 2 | Stepper, resumen de picks, métodos (transfer/MP), datos de transferencia con copiar, dropzone + hash anti-duplicado |
| MisJugadasScreen | Pantalla 4 | Banda de temporada (puntos/posición/jugadas), stubs expandibles con picks hit/miss/pending, sellos de aciertos, casos verificación y expirada |
| AdminPanelScreen | Pantalla 3 | Ledger con margen rojo, tabs/filtros con badge, filas de jugadas, modal de comprobante, aprobar / rechazar con motivo (preset + texto libre) |

## Accesibilidad

- Foco visible en controles (`:focus-visible` con outline dorado, como los mockups).
- Targets grandes en mobile (control L/E/V, botones).
- `@media (prefers-reduced-motion: reduce)` desactiva transiciones.
- Countdown es el único elemento con movimiento.

## Fuera de alcance (YAGNI)

- Sin backend, sin persistencia, sin autenticación real.
- Sin integración real de MercadoPago (solo selección de método).
- Sin URLs compartibles ni router (navegación por estado).
- Sin tests automatizados de UI más allá de lo necesario para validar `hash.ts`
  y la lógica de estado (se define en el plan de implementación).
