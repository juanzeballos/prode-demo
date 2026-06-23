# Prode Liga Cañadense — Demo front-end

Demo navegable (sin backend, datos mock) de la app de prode de la Liga Cañadense.

## Correr

```bash
npm install
npm run dev
```

Abrir `http://localhost:5173/`.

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

```bash
npm run test
```
