# Prode Liga Cañadense — Front-end para demo / presentación

> Especificación **solo de front-end**. Objetivo: una demo navegable de la app para presentarla, **sin backend**, con **datos mockeados**.

## Objetivo

Construir un front-end navegable que muestre el recorrido completo de la app de prode de la Liga Cañadense, listo para presentar (a la comisión de la liga, a usuarios, o como pieza de portfolio). No hay servidor: todo corre en el cliente con datos de ejemplo.

## Stack

- **React + TypeScript** sobre **Vite**.
- **Mobile-first** (la mayoría juega desde el celular). Pensar primero el layout angosto (~380–440px) y que escale en desktop centrado.
- Sin llamadas a API. Datos en archivos/objetos mock en memoria. Estado con `useState`/`useReducer`.
- Routing simple entre pantallas (React Router o un switch de estado).

## Identidad visual (tokens)

Dirección "boleta de papel" para el usuario; el panel del admin usa una variante "libro de registro / ledger" (mismos colores y tipos, layout tabular).

**Colores**
- Papel manila `#F2EBDC`, papel 2 `#E8DDC6`, papel 3 `#DED0B3`
- Tinta negra cálida `#20190F`, tinta suave `#6E6149`
- Dorado de liga `#B58A2B`, dorado brillante `#D9B23E`
- Negro `#1B1610`
- Verde aprobado `#3F6B3A`, rojo rechazo/error `#9A3320`, ámbar verificación/gracia `#9C6B12`

**Tipografías** (Google Fonts)
- **Anton** — masthead y cifras grandes (usar con moderación).
- **Archivo** — cuerpo y nombres de equipos (400–800).
- **Space Mono** — datos de boleta: folio, cuenta regresiva, montos, hashes.

**Lenguaje visual**
- Metáfora de boleta troquelada: masthead negro, perforado, marcas de registro doradas en las esquinas, número de folio en monospace.
- Control L/E/V como segmento de 3 celdas grandes (target para el pulgar); seleccionado = relleno tinta con punto dorado.
- Al elegir un lado, el equipo "ganador" se marca en dorado.
- Cuenta regresiva al deadline siempre visible y tickeando (único elemento con movimiento).
- Panel admin: renglones de libro contable, margen rojo lateral, todo en monospace.

## Pantallas y navegación (recorrido de la demo)

Cuatro pantallas. Flujo sugerido para presentar:

1. **Tarjeta de la fecha** — el usuario carga L/E/V en los 9 partidos → botón **Confirmar** lleva a…
2. **Pago + comprobante** — elige transferencia, ve los datos, **sube el comprobante** (el estado avanza a "en verificación"). Demostrar acá el **anti-duplicado por hash**: subir el mismo archivo dos veces lo rechaza en el acto.
3. **Mis jugadas** — historial del usuario con la jugada recién hecha "en verificación", fechas pasadas con sello de aciertos, y un caso "expirada".
4. **Panel del admin** — cambiar a "modo admin": cola de jugadas en verificación, abrir el comprobante y **aprobar** o **rechazar con motivo** (predefinido y/o texto libre).

Para la demo conviene un acceso directo a las 4 pantallas (tab inferior, menú, o un selector de "modo usuario / modo admin"), además del flujo natural tarjeta → pago.

## Datos mock

- Torneo "Apertura 2026", **Fecha 13**, 3 zonas de 7 equipos (1 libre por zona) → 9 partidos. Equipos reales de la liga (ya están en los mockups).
- Una jugada de ejemplo de $2.000, con su folio.
- Historial de 5 fechas (jugadas, una expirada, una en verificación).
- Cola del admin con 7 jugadas en distintos estados.

## Notas de implementación

- El recorrido y los estados son de **demo**: las transiciones (confirmar, subir comprobante, aprobar/rechazar) se simulan en memoria, no persisten.
- **Único comportamiento real a conservar:** el comprobante se hashea con **SHA-256 sobre el contenido real del archivo** (`crypto.subtle.digest`) y se compara contra los ya usados para rechazar duplicados en el acto. Es el mecanismo de seguridad a mostrar en la presentación.
- Respetar accesibilidad básica: foco visible en controles, `prefers-reduced-motion`, targets grandes en mobile.

---

# Anexo — Mockups de referencia

HTML autocontenido que define el aspecto y la UX exactos de cada pantalla. Tomar de acá la identidad visual y el comportamiento, y **reimplementar en React + TypeScript**. Los datos están hardcodeados a propósito.

## Pantalla 1 — Tarjeta de la fecha

```html
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Prode — Liga Cañadense</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;500;600;700;800&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
<style>
  :root{
    --paper:#F2EBDC;
    --paper-2:#E8DDC6;
    --paper-3:#DED0B3;
    --ink:#20190F;
    --ink-soft:#6E6149;
    --gold:#B58A2B;
    --gold-bright:#D9B23E;
    --line:rgba(32,25,15,.16);
    --line-strong:rgba(32,25,15,.32);
    --black:#1B1610;
    --shadow:0 18px 40px -22px rgba(27,22,16,.55);
  }
  *{box-sizing:border-box;margin:0;padding:0}
  html{-webkit-text-size-adjust:100%}
  body{
    font-family:'Archivo',system-ui,sans-serif;
    background:
      radial-gradient(120% 80% at 50% -10%, #2a2218 0%, #181308 60%, #100c06 100%);
    color:var(--ink);
    min-height:100vh;
    display:flex;
    justify-content:center;
    padding:24px 14px 120px;
    line-height:1.4;
  }

  /* ---------- BOLETA ---------- */
  .boleta{
    width:100%;
    max-width:440px;
    background:var(--paper);
    box-shadow:var(--shadow);
    position:relative;
    /* papel: textura sutil de fibra */
    background-image:
      repeating-linear-gradient(0deg, rgba(32,25,15,.018) 0 1px, transparent 1px 3px);
  }
  /* marcas de registro doradas en las esquinas */
  .boleta::before,.boleta::after{
    content:"";position:absolute;width:14px;height:14px;border:2px solid var(--gold);opacity:.5;
  }
  .boleta::before{top:8px;left:8px;border-right:0;border-bottom:0}
  .boleta::after{top:8px;right:8px;border-left:0;border-bottom:0}

  /* ---------- MASTHEAD (talón negro) ---------- */
  .masthead{
    background:var(--black);
    color:var(--paper);
    padding:20px 20px 18px;
    position:relative;
  }
  .masthead-top{display:flex;align-items:center;gap:13px}
  .escudo{
    width:46px;height:54px;flex:none;
    background:var(--black);
    border:2px solid var(--gold);
    border-radius:6px 6px 22px 22px / 6px 6px 30px 30px;
    display:flex;align-items:center;justify-content:center;
    font-family:'Anton',sans-serif;
    color:var(--gold-bright);
    font-size:21px;letter-spacing:-1px;
    box-shadow:inset 0 0 0 3px var(--black), inset 0 0 0 4px rgba(217,178,62,.35);
  }
  .eyebrow{
    font-family:'Space Mono',monospace;
    font-size:9.5px;letter-spacing:.32em;text-transform:uppercase;
    color:var(--gold-bright);margin-bottom:2px;
  }
  .wordmark{
    font-family:'Anton',sans-serif;
    font-size:38px;line-height:.86;letter-spacing:1px;
    text-transform:uppercase;color:var(--paper);
  }
  .wordmark small{
    display:block;font-family:'Archivo',sans-serif;font-weight:600;
    font-size:10px;letter-spacing:.18em;color:var(--ink-soft);
    color:#b8a87f;margin-top:5px;text-transform:uppercase;
  }
  /* stub: folio + cierre */
  .stub{
    margin-top:16px;
    display:flex;justify-content:space-between;align-items:flex-end;
    font-family:'Space Mono',monospace;
    padding-top:13px;
    border-top:1px dashed rgba(217,178,62,.45);
  }
  .stub .k{font-size:8.5px;letter-spacing:.22em;color:#9b8b63;text-transform:uppercase}
  .stub .folio{font-size:13px;color:var(--paper);letter-spacing:.05em;margin-top:3px}
  .countdown{text-align:right}
  .countdown .timer{
    font-size:16px;font-weight:700;color:var(--gold-bright);letter-spacing:.04em;margin-top:2px;
    font-variant-numeric:tabular-nums;
  }

  /* ---------- PERFORADO ---------- */
  .perf{
    height:18px;background:var(--black);position:relative;
  }
  .perf::after{
    content:"";position:absolute;left:0;right:0;bottom:-1px;height:9px;
    background:
      radial-gradient(circle at 9px 9px, var(--paper) 4px, transparent 4.5px) repeat-x;
    background-size:18px 9px;
  }

  /* ---------- INTRO ---------- */
  .intro{
    padding:16px 20px 4px;
    display:flex;justify-content:space-between;align-items:center;gap:14px;
  }
  .intro p{font-size:11.5px;color:var(--ink-soft);max-width:240px;line-height:1.45}
  .intro p b{color:var(--ink);font-weight:700}
  .progress{
    text-align:right;flex:none;font-family:'Space Mono',monospace;
  }
  .progress .lbl{font-size:8px;letter-spacing:.2em;color:var(--ink-soft);text-transform:uppercase}
  .progress .num{font-size:22px;font-weight:700;color:var(--ink);line-height:1}
  .progress .num span{color:var(--gold)}

  /* ---------- ZONAS / PARTIDOS ---------- */
  .zona{padding:0 20px}
  .zona-head{
    display:flex;align-items:baseline;gap:10px;
    margin:18px 0 8px;
  }
  .zona-tag{
    font-family:'Anton',sans-serif;font-size:14px;letter-spacing:.04em;
    color:var(--ink);text-transform:uppercase;
    background:var(--gold);color:var(--black);
    padding:3px 9px 2px;border-radius:3px;
  }
  .zona-libre{
    font-family:'Space Mono',monospace;font-size:9.5px;letter-spacing:.06em;
    color:var(--ink-soft);text-transform:uppercase;
  }
  .zona-libre b{color:var(--ink);font-weight:700}

  .match{
    border-top:1px solid var(--line);
    padding:11px 0 12px;
  }
  .zona .match:last-child{border-bottom:1px solid var(--line)}
  .teams{
    display:flex;align-items:center;justify-content:space-between;
    gap:10px;margin-bottom:9px;
  }
  .team{
    display:flex;align-items:center;gap:8px;flex:1;min-width:0;
  }
  .team.away{flex-direction:row-reverse;text-align:right}
  .crest{
    width:24px;height:24px;flex:none;border-radius:5px;
    background:var(--paper-3);border:1px solid var(--line-strong);
    font-family:'Anton',sans-serif;font-size:10px;color:var(--ink);
    display:flex;align-items:center;justify-content:center;letter-spacing:-.5px;
  }
  .team .name{
    font-weight:600;font-size:13px;color:var(--ink);
    overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
    transition:color .15s;
  }
  .vs{
    font-family:'Space Mono',monospace;font-size:9px;color:var(--ink-soft);
    flex:none;letter-spacing:.1em;
  }
  /* lado ganador marcado */
  .team.win .name{color:var(--gold);font-weight:800}
  .team.win .crest{border-color:var(--gold);background:#f6edcf;color:var(--gold)}

  /* control L E V */
  .lev{
    display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;
  }
  .opt{
    appearance:none;border:1.5px solid var(--line-strong);
    background:transparent;color:var(--ink);
    font-family:'Space Mono',monospace;font-weight:700;font-size:15px;
    padding:11px 0 9px;border-radius:5px;cursor:pointer;
    letter-spacing:.02em;position:relative;
    transition:background .12s,color .12s,border-color .12s,transform .05s;
  }
  .opt .cap{
    display:block;font-family:'Archivo',sans-serif;font-weight:600;
    font-size:8px;letter-spacing:.12em;text-transform:uppercase;
    color:var(--ink-soft);margin-top:2px;
  }
  .opt:hover{background:rgba(32,25,15,.05)}
  .opt:focus-visible{outline:3px solid var(--gold-bright);outline-offset:2px}
  .opt.sel{
    background:var(--ink);color:var(--paper);border-color:var(--ink);
  }
  .opt.sel .cap{color:#cdbf9f}
  .opt.sel::after{
    content:"";position:absolute;top:5px;right:5px;width:6px;height:6px;
    border-radius:50%;background:var(--gold-bright);
  }
  .opt:active{transform:translateY(1px)}

  /* ---------- BARRA INFERIOR ---------- */
  .footer{
    position:fixed;left:0;right:0;bottom:0;
    display:flex;justify-content:center;pointer-events:none;
    padding:0 14px 14px;
  }
  .footer-inner{
    width:100%;max-width:440px;pointer-events:auto;
    background:var(--black);color:var(--paper);
    border-radius:12px;box-shadow:0 -2px 30px -8px rgba(0,0,0,.6);
    padding:13px 15px;
    display:flex;align-items:center;gap:12px;
  }
  .monto{flex:none}
  .monto .lbl{font-family:'Space Mono',monospace;font-size:8px;letter-spacing:.18em;color:#9b8b63;text-transform:uppercase}
  .monto .val{font-family:'Anton',sans-serif;font-size:22px;color:var(--gold-bright);line-height:1}
  .actions{display:flex;gap:9px;flex:1;justify-content:flex-end}
  .btn{
    font-family:'Archivo',sans-serif;font-weight:700;font-size:12.5px;
    border-radius:8px;padding:11px 15px;cursor:pointer;border:1.5px solid transparent;
    letter-spacing:.01em;transition:transform .05s,opacity .15s,background .15s;
  }
  .btn:active{transform:translateY(1px)}
  .btn:focus-visible{outline:3px solid var(--gold-bright);outline-offset:2px}
  .btn-ghost{background:transparent;color:var(--paper);border-color:rgba(242,235,220,.3)}
  .btn-ghost:hover{background:rgba(242,235,220,.08)}
  .btn-primary{background:var(--gold);color:var(--black)}
  .btn-primary:hover{background:var(--gold-bright)}
  .btn-primary:disabled{opacity:.4;cursor:not-allowed}

  /* nota bajo el control de envío, dentro de la boleta */
  .closing-note{
    padding:14px 20px 22px;text-align:center;
    font-family:'Space Mono',monospace;font-size:9.5px;letter-spacing:.04em;
    color:var(--ink-soft);
    border-top:1px dashed var(--line-strong);margin-top:8px;
  }

  /* toast */
  .toast{
    position:fixed;left:50%;bottom:86px;transform:translateX(-50%) translateY(20px);
    background:var(--ink);color:var(--paper);font-size:12.5px;font-weight:600;
    padding:11px 18px;border-radius:30px;box-shadow:var(--shadow);
    opacity:0;pointer-events:none;transition:opacity .25s,transform .25s;z-index:50;
    border:1px solid var(--gold);
  }
  .toast.show{opacity:1;transform:translateX(-50%) translateY(0)}

  @media (prefers-reduced-motion: reduce){
    *{transition:none!important}
  }
  @media (max-width:360px){
    .wordmark{font-size:33px}
    .opt{font-size:14px}
  }
</style>
</head>
<body>

<div class="boleta">
  <!-- MASTHEAD -->
  <div class="masthead">
    <div class="masthead-top">
      <div class="escudo">LCF</div>
      <div>
        <div class="eyebrow">Liga Cañadense de Fútbol</div>
        <div class="wordmark">Prode<small>Pronóstico Oficial · Primera</small></div>
      </div>
    </div>
    <div class="stub">
      <div>
        <div class="k">Apertura 2026 · Fecha 13</div>
        <div class="folio">N° 0013-0427</div>
      </div>
      <div class="countdown">
        <div class="k">Cierra en</div>
        <div class="timer" id="timer">--d --:--:--</div>
      </div>
    </div>
  </div>
  <div class="perf"></div>

  <!-- INTRO -->
  <div class="intro">
    <p>Marcá tu pronóstico en cada partido. <b>L</b> gana el local, <b>E</b> empate, <b>V</b> gana el visitante.</p>
    <div class="progress">
      <div class="lbl">Cargados</div>
      <div class="num"><span id="done">0</span>/9</div>
    </div>
  </div>

  <!-- ZONAS -->
  <div id="zonas"></div>

  <div class="closing-note">
    Podés guardar el borrador y volver antes del cierre.<br>La jugada se confirma con el pago.
  </div>
</div>

<!-- BARRA INFERIOR -->
<div class="footer">
  <div class="footer-inner">
    <div class="monto">
      <div class="lbl">Valor</div>
      <div class="val">$2.000</div>
    </div>
    <div class="actions">
      <button class="btn btn-ghost" id="saveBtn">Guardar borrador</button>
      <button class="btn btn-primary" id="confirmBtn" disabled>Confirmar jugada</button>
    </div>
  </div>
</div>

<div class="toast" id="toast">Borrador guardado</div>

<script>
  // Fecha 13 — equipos y zonas reales (Liga Cañadense, Primera Apertura 2026)
  const ZONAS = [
    { tag:"Zona 1", libre:"San Jerónimo", partidos:[
      { l:["Carcarañá","CAR"],          v:["Cosmopolita","COS"] },
      { l:["Campaña","CAM"],            v:["Correa","COR"] },
      { l:["El Porvenir del Norte","POR"], v:["Def. Sportsman","SPM"] },
    ]},
    { tag:"Zona 2", libre:"Unión C.S.D.", partidos:[
      { l:["Sport C. Cañadense","SCC"], v:["Barraca","BAR"] },
      { l:["Defensores","DEF"],         v:["América","AME"] },
      { l:["Everton/Olimpia","EVE"],    v:["N.O. Boys","NOB"] },
    ]},
    { tag:"Zona 3", libre:"Almafuerte", partidos:[
      { l:["Williams Kemmis","WK"],     v:["Unión Tortugas","UT"] },
      { l:["Sportivo A. Club","SAC"],   v:["Belgrano A.C.","BEL"] },
      { l:["Montes de Oca","MDO"],      v:["Argentino A. Club","ARG"] },
    ]},
  ];

  const TOTAL = 9;
  const picks = {}; // id -> 'L'|'E'|'V'
  const zonasEl = document.getElementById('zonas');

  let idx = 0;
  ZONAS.forEach(z=>{
    const sec = document.createElement('div');
    sec.className = 'zona';
    sec.innerHTML = `<div class="zona-head">
        <span class="zona-tag">${z.tag}</span>
        <span class="zona-libre">Libre · <b>${z.libre}</b></span>
      </div>`;
    z.partidos.forEach(p=>{
      const id = 'm'+(idx++);
      const row = document.createElement('div');
      row.className = 'match';
      row.dataset.id = id;
      row.innerHTML = `
        <div class="teams">
          <div class="team home">
            <span class="crest">${p.l[1]}</span>
            <span class="name">${p.l[0]}</span>
          </div>
          <span class="vs">vs</span>
          <div class="team away">
            <span class="crest">${p.v[1]}</span>
            <span class="name">${p.v[0]}</span>
          </div>
        </div>
        <div class="lev">
          <button class="opt" data-pick="L">L<span class="cap">Local</span></button>
          <button class="opt" data-pick="E">E<span class="cap">Empate</span></button>
          <button class="opt" data-pick="V">V<span class="cap">Visita</span></button>
        </div>`;
      sec.appendChild(row);
    });
    zonasEl.appendChild(sec);
  });

  // selección L/E/V
  zonasEl.addEventListener('click', e=>{
    const opt = e.target.closest('.opt');
    if(!opt) return;
    const row = opt.closest('.match');
    const id = row.dataset.id;
    const pick = opt.dataset.pick;

    row.querySelectorAll('.opt').forEach(o=>o.classList.remove('sel'));
    opt.classList.add('sel');
    picks[id] = pick;

    // marcar lado ganador
    const home = row.querySelector('.team.home');
    const away = row.querySelector('.team.away');
    home.classList.toggle('win', pick==='L');
    away.classList.toggle('win', pick==='V');

    updateProgress();
  });

  function updateProgress(){
    const done = Object.keys(picks).length;
    document.getElementById('done').textContent = done;
    document.getElementById('confirmBtn').disabled = done < TOTAL;
  }

  // guardar borrador
  const toast = document.getElementById('toast');
  let toastT;
  document.getElementById('saveBtn').addEventListener('click', ()=>{
    toast.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(()=>toast.classList.remove('show'), 1800);
  });
  document.getElementById('confirmBtn').addEventListener('click', ()=>{
    if(document.getElementById('confirmBtn').disabled) return;
    toast.textContent = 'Vas al pago →';
    toast.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(()=>{ toast.classList.remove('show'); toast.textContent='Borrador guardado'; }, 1800);
  });

  // cuenta regresiva (demo: 2d 14h desde ahora)
  const deadline = Date.now() + (2*24*3600 + 14*3600 + 32*60 + 8)*1000;
  const timerEl = document.getElementById('timer');
  function tick(){
    let s = Math.max(0, Math.floor((deadline - Date.now())/1000));
    const d = Math.floor(s/86400); s-=d*86400;
    const h = Math.floor(s/3600);  s-=h*3600;
    const m = Math.floor(s/60);    s-=m*60;
    const pad = n=>String(n).padStart(2,'0');
    timerEl.textContent = `${d}d ${pad(h)}:${pad(m)}:${pad(s)}`;
  }
  tick(); setInterval(tick, 1000);

  updateProgress();
</script>
</body>
</html>
```

## Pantalla 2 — Pago + subida de comprobante

```html
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Pago de la jugada — Prode Liga Cañadense</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;500;600;700;800&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
<style>
  :root{
    --paper:#F2EBDC;--paper-2:#E8DDC6;--paper-3:#DED0B3;
    --ink:#20190F;--ink-soft:#6E6149;--gold:#B58A2B;--gold-bright:#D9B23E;
    --line:rgba(32,25,15,.16);--line-strong:rgba(32,25,15,.32);
    --black:#1B1610;--shadow:0 18px 40px -22px rgba(27,22,16,.55);
    --green:#3F6B3A;--red:#9A3320;
  }
  *{box-sizing:border-box;margin:0;padding:0}
  body{
    font-family:'Archivo',system-ui,sans-serif;
    background:radial-gradient(120% 80% at 50% -10%, #2a2218 0%, #181308 60%, #100c06 100%);
    color:var(--ink);min-height:100vh;display:flex;justify-content:center;
    padding:24px 14px 40px;line-height:1.4;
  }
  .boleta{
    width:100%;max-width:440px;background:var(--paper);box-shadow:var(--shadow);position:relative;
    background-image:repeating-linear-gradient(0deg, rgba(32,25,15,.018) 0 1px, transparent 1px 3px);
  }
  .boleta::before,.boleta::after{content:"";position:absolute;width:14px;height:14px;border:2px solid var(--gold);opacity:.5}
  .boleta::before{top:8px;left:8px;border-right:0;border-bottom:0}
  .boleta::after{top:8px;right:8px;border-left:0;border-bottom:0}

  /* masthead */
  .masthead{background:var(--black);color:var(--paper);padding:18px 20px}
  .masthead-top{display:flex;align-items:center;gap:12px}
  .escudo{
    width:42px;height:50px;flex:none;background:var(--black);border:2px solid var(--gold);
    border-radius:6px 6px 22px 22px/6px 6px 30px 30px;display:flex;align-items:center;justify-content:center;
    font-family:'Anton',sans-serif;color:var(--gold-bright);font-size:19px;letter-spacing:-1px;
  }
  .eyebrow{font-family:'Space Mono',monospace;font-size:9px;letter-spacing:.3em;text-transform:uppercase;color:var(--gold-bright);margin-bottom:3px}
  .title{font-family:'Anton',sans-serif;font-size:23px;line-height:.9;text-transform:uppercase;color:var(--paper)}
  .stub{margin-top:14px;padding-top:12px;border-top:1px dashed rgba(217,178,62,.45);display:flex;justify-content:space-between;font-family:'Space Mono',monospace}
  .stub .k{font-size:8px;letter-spacing:.2em;color:#9b8b63;text-transform:uppercase}
  .stub .v{font-size:12px;color:var(--paper);margin-top:3px}
  .stub .right{text-align:right}

  /* stepper máquina de estados */
  .stepper{display:flex;padding:14px 14px 4px;gap:0;background:var(--paper-2)}
  .step{flex:1;text-align:center;position:relative}
  .step .dot{
    width:16px;height:16px;border-radius:50%;border:2px solid var(--line-strong);background:var(--paper);
    margin:0 auto 5px;display:flex;align-items:center;justify-content:center;font-size:9px;color:var(--paper);
  }
  .step .lbl{font-family:'Space Mono',monospace;font-size:7.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--ink-soft)}
  .step::before{content:"";position:absolute;top:7px;left:-50%;width:100%;height:2px;background:var(--line-strong);z-index:0}
  .step:first-child::before{display:none}
  .step.done .dot{background:var(--gold);border-color:var(--gold)}
  .step.done .dot::after{content:"✓";color:var(--black);font-size:9px;font-weight:700}
  .step.done .lbl{color:var(--ink)}
  .step.current .dot{background:var(--black);border-color:var(--black);box-shadow:0 0 0 3px rgba(181,138,43,.35)}
  .step.current .lbl{color:var(--ink);font-weight:700}

  .body{padding:18px 20px}
  .sec-label{font-family:'Space Mono',monospace;font-size:9px;letter-spacing:.22em;text-transform:uppercase;color:var(--ink-soft);margin-bottom:9px}

  /* resumen jugada */
  .resumen{border:1px solid var(--line);background:rgba(32,25,15,.025);padding:13px 14px;margin-bottom:18px}
  .resumen-top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:9px}
  .resumen-top .picks{font-family:'Space Mono',monospace;font-size:13px;font-weight:700;letter-spacing:.05em}
  .resumen-top .picks span{color:var(--gold)}
  .resumen-top .monto{font-family:'Anton',sans-serif;font-size:24px;color:var(--ink);line-height:1}
  .picks-grid{display:flex;flex-wrap:wrap;gap:5px}
  .chip{
    font-family:'Space Mono',monospace;font-size:10px;font-weight:700;
    border:1px solid var(--line-strong);border-radius:4px;padding:3px 7px;background:var(--paper);
    display:flex;align-items:center;gap:5px;
  }
  .chip b{color:var(--ink);background:var(--ink);color:var(--paper);border-radius:2px;padding:0 4px}

  /* métodos */
  .methods{display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:8px}
  .method{
    border:1.5px solid var(--line-strong);border-radius:7px;padding:12px;cursor:pointer;background:transparent;
    text-align:left;transition:border-color .15s,background .15s;position:relative;
  }
  .method:focus-visible{outline:3px solid var(--gold-bright);outline-offset:2px}
  .method.sel{border-color:var(--ink);background:rgba(32,25,15,.04)}
  .method.sel::after{content:"●";position:absolute;top:9px;right:11px;color:var(--gold);font-size:11px}
  .method .mname{font-weight:700;font-size:13px;color:var(--ink);margin-bottom:2px}
  .method .mnote{font-size:10px;color:var(--ink-soft)}
  .method .mnote.free{color:var(--green);font-weight:600}

  /* datos transferencia */
  .transfer{margin-top:14px}
  .data-row{
    display:flex;justify-content:space-between;align-items:center;gap:10px;
    border-bottom:1px dashed var(--line);padding:9px 0;
  }
  .data-row .k{font-family:'Space Mono',monospace;font-size:9px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink-soft)}
  .data-row .v{font-family:'Space Mono',monospace;font-size:12.5px;color:var(--ink);font-weight:700;display:flex;align-items:center;gap:8px}
  .copy{
    border:1px solid var(--line-strong);background:var(--paper);border-radius:4px;cursor:pointer;
    font-family:'Space Mono',monospace;font-size:8px;letter-spacing:.1em;text-transform:uppercase;
    padding:3px 6px;color:var(--ink-soft);transition:all .12s;
  }
  .copy:hover{background:var(--ink);color:var(--paper);border-color:var(--ink)}
  .copy.ok{background:var(--green);color:#fff;border-color:var(--green)}

  /* upload */
  .upload-wrap{margin-top:18px}
  .dropzone{
    border:2px dashed var(--line-strong);border-radius:9px;padding:24px 16px;text-align:center;cursor:pointer;
    background:rgba(32,25,15,.02);transition:border-color .15s,background .15s;
  }
  .dropzone:hover{border-color:var(--gold);background:rgba(181,138,43,.06)}
  .dropzone .ic{font-size:26px;margin-bottom:8px;color:var(--ink-soft)}
  .dropzone .dz-title{font-weight:700;font-size:13px;color:var(--ink);margin-bottom:3px}
  .dropzone .dz-sub{font-size:10.5px;color:var(--ink-soft);font-family:'Space Mono',monospace}
  .hint{font-size:10px;color:var(--ink-soft);text-align:center;margin-top:9px;font-style:italic}

  /* resultado upload */
  .uresult{margin-top:14px;border-radius:9px;padding:14px;display:none}
  .uresult.show{display:block}
  .uresult.ok{background:rgba(63,107,58,.1);border:1.5px solid var(--green)}
  .uresult.dup{background:rgba(154,51,32,.09);border:1.5px solid var(--red)}
  .ur-head{display:flex;align-items:center;gap:9px;margin-bottom:8px}
  .ur-badge{font-family:'Space Mono',monospace;font-size:9px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;padding:3px 8px;border-radius:4px}
  .uresult.ok .ur-badge{background:var(--green);color:#fff}
  .uresult.dup .ur-badge{background:var(--red);color:#fff}
  .ur-title{font-weight:700;font-size:13px}
  .uresult.ok .ur-title{color:var(--green)}
  .uresult.dup .ur-title{color:var(--red)}
  .ur-body{font-size:11.5px;color:var(--ink);line-height:1.5}
  .ur-file{font-family:'Space Mono',monospace;font-size:10.5px;color:var(--ink-soft);margin-top:8px;word-break:break-all}
  .ur-file b{color:var(--ink)}
  .ur-hash{font-family:'Space Mono',monospace;font-size:10px;color:var(--ink-soft);margin-top:4px;word-break:break-all}
  .ur-hash b{color:var(--gold)}
  .relink{display:inline-block;margin-top:10px;font-size:11px;color:var(--ink);text-decoration:underline;cursor:pointer;background:none;border:none;font-family:inherit}

  .footer-note{padding:16px 20px 22px;border-top:1px dashed var(--line-strong);text-align:center;font-family:'Space Mono',monospace;font-size:9.5px;color:var(--ink-soft);line-height:1.6}
</style>
</head>
<body>
<div class="boleta">
  <div class="masthead">
    <div class="masthead-top">
      <div class="escudo">LCF</div>
      <div>
        <div class="eyebrow">Liga Cañadense · Prode</div>
        <div class="title">Pago de la jugada</div>
      </div>
    </div>
    <div class="stub">
      <div><div class="k">Jugada</div><div class="v">N° 0013-0427</div></div>
      <div class="right"><div class="k">Apertura 2026</div><div class="v">Fecha 13</div></div>
    </div>
  </div>

  <!-- máquina de estados -->
  <div class="stepper" id="stepper">
    <div class="step done"><div class="dot"></div><div class="lbl">Borrador</div></div>
    <div class="step done"><div class="dot"></div><div class="lbl">Confirmada</div></div>
    <div class="step current" id="st-pago"><div class="dot"></div><div class="lbl">Pago</div></div>
    <div class="step" id="st-verif"><div class="dot"></div><div class="lbl">Verificación</div></div>
    <div class="step" id="st-pagada"><div class="dot"></div><div class="lbl">Pagada</div></div>
  </div>

  <div class="body">
    <!-- resumen -->
    <div class="resumen">
      <div class="resumen-top">
        <div class="picks">9/9 <span>pronósticos</span></div>
        <div class="monto">$2.000</div>
      </div>
      <div class="picks-grid">
        <span class="chip">CAR <b>L</b></span>
        <span class="chip">CAM <b>E</b></span>
        <span class="chip">POR <b>L</b></span>
        <span class="chip">SCC <b>L</b></span>
        <span class="chip">DEF <b>V</b></span>
        <span class="chip">EVE <b>E</b></span>
        <span class="chip">WK <b>L</b></span>
        <span class="chip">SAC <b>V</b></span>
        <span class="chip">MDO <b>L</b></span>
      </div>
    </div>

    <!-- método -->
    <div class="sec-label">Elegí cómo pagar</div>
    <div class="methods">
      <button class="method sel" data-m="transfer" id="m-transfer">
        <div class="mname">Transferencia</div>
        <div class="mnote free">Sin comisión</div>
      </button>
      <button class="method" data-m="mp" id="m-mp">
        <div class="mname">MercadoPago</div>
        <div class="mnote">Tarjeta · con comisión</div>
      </button>
    </div>

    <!-- transferencia -->
    <div class="transfer" id="transferBox">
      <div class="data-row">
        <span class="k">Alias</span>
        <span class="v">PRODE.LCF.CAÑADA <button class="copy" data-copy="PRODE.LCF.CAÑADA">Copiar</button></span>
      </div>
      <div class="data-row">
        <span class="k">CVU</span>
        <span class="v">0000003100098765432101 <button class="copy" data-copy="0000003100098765432101">Copiar</button></span>
      </div>
      <div class="data-row">
        <span class="k">Titular</span>
        <span class="v">Liga Cañadense F.</span>
      </div>
      <div class="data-row">
        <span class="k">Importe</span>
        <span class="v">$2.000 <button class="copy" data-copy="2000">Copiar</button></span>
      </div>

      <div class="upload-wrap">
        <div class="sec-label" style="margin-top:6px">Adjuntá el comprobante</div>
        <div class="dropzone" id="dropzone" tabindex="0" role="button" aria-label="Subir comprobante">
          <div class="ic">⬆</div>
          <div class="dz-title">Tocá para subir el comprobante</div>
          <div class="dz-sub">JPG · PNG · PDF · hasta 5 MB</div>
        </div>
        <input type="file" id="fileInput" accept="image/png,image/jpeg,application/pdf" hidden>
        <div class="hint">Al adjuntarlo, tu jugada pasa a verificación. Probá subir el mismo archivo dos veces para ver el control anti-duplicado.</div>

        <!-- resultado -->
        <div class="uresult" id="uresult">
          <div class="ur-head">
            <span class="ur-badge" id="urBadge"></span>
            <span class="ur-title" id="urTitle"></span>
          </div>
          <div class="ur-body" id="urBody"></div>
          <div class="ur-file" id="urFile"></div>
          <div class="ur-hash" id="urHash"></div>
          <button class="relink" id="relink">Subir otro comprobante</button>
        </div>
      </div>
    </div>
  </div>

  <div class="footer-note" id="footerNote">
    Comprobante visible solo para vos y la organización.<br>
    Lo verificamos y te avisamos cuando quede confirmado.
  </div>
</div>

<script>
  // ---- método de pago ----
  const transferBox = document.getElementById('transferBox');
  document.querySelectorAll('.method').forEach(b=>{
    b.addEventListener('click', ()=>{
      document.querySelectorAll('.method').forEach(x=>x.classList.remove('sel'));
      b.classList.add('sel');
      transferBox.style.display = b.dataset.m==='transfer' ? 'block' : 'none';
    });
  });

  // ---- copiar ----
  document.querySelectorAll('.copy').forEach(btn=>{
    btn.addEventListener('click', async ()=>{
      try{ await navigator.clipboard.writeText(btn.dataset.copy); }catch(e){}
      const t = btn.textContent; btn.textContent='Copiado'; btn.classList.add('ok');
      setTimeout(()=>{ btn.textContent=t; btn.classList.remove('ok'); }, 1300);
    });
  });

  // ---- anti-duplicado por hash (SHA-256 real del archivo) ----
  const usedHashes = new Set();      // en backend: tabla pago.comprobante_hash con UNIQUE
  const dz = document.getElementById('dropzone');
  const input = document.getElementById('fileInput');
  const ures = document.getElementById('uresult');

  dz.addEventListener('click', ()=>input.click());
  dz.addEventListener('keydown', e=>{ if(e.key==='Enter'||e.key===' '){ e.preventDefault(); input.click(); }});
  document.getElementById('relink').addEventListener('click', ()=>input.click());
  input.addEventListener('change', handleFile);

  async function handleFile(){
    const file = input.files[0];
    if(!file) return;

    // validación tipo / tamaño
    const okType = ['image/png','image/jpeg','application/pdf'].includes(file.type);
    if(!okType){ return showResult('dup','Formato no permitido','Solo se aceptan JPG, PNG o PDF.', file, null); }
    if(file.size > 5*1024*1024){ return showResult('dup','Archivo muy grande','El comprobante supera los 5 MB.', file, null); }

    // hash del contenido
    const buf = await file.arrayBuffer();
    const digest = await crypto.subtle.digest('SHA-256', buf);
    const hash = [...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('');

    if(usedHashes.has(hash)){
      // DUPLICADO → se cancela en el acto, la jugada NO avanza
      showResult('dup','Comprobante duplicado',
        'Este comprobante ya fue usado en otra jugada. No se puede adjuntar el mismo dos veces. Tu jugada sigue pendiente de pago.',
        file, hash);
      setState('pago');
    }else{
      usedHashes.add(hash);
      showResult('ok','Comprobante recibido',
        'Tu jugada pasó a <b>verificación</b>. La organización va a confirmar el pago y te avisamos.',
        file, hash);
      setState('verif');
    }
  }

  function showResult(kind, title, body, file, hash){
    ures.className = 'uresult show ' + kind;
    document.getElementById('urBadge').textContent = kind==='ok' ? 'En verificación' : 'Rechazado';
    document.getElementById('urTitle').textContent = title;
    document.getElementById('urBody').innerHTML = body;
    document.getElementById('urFile').innerHTML = file ? `Archivo: <b>${file.name}</b> · ${(file.size/1024).toFixed(0)} KB` : '';
    document.getElementById('urHash').innerHTML = hash ? `Hash SHA-256: <b>${hash.slice(0,24)}…</b>` : '';
    input.value='';
  }

  function setState(s){
    const pago=document.getElementById('st-pago'), verif=document.getElementById('st-verif');
    if(s==='verif'){
      pago.classList.remove('current'); pago.classList.add('done');
      verif.classList.add('current');
    }else{
      pago.classList.add('current'); pago.classList.remove('done');
      verif.classList.remove('current');
    }
  }
</script>
</body>
</html>
```

## Pantalla 3 — Panel del admin (ledger)

```html
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Panel — Prode Liga Cañadense</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;500;600;700;800&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
<style>
  :root{
    --paper:#F2EBDC;--paper-2:#E8DDC6;--paper-3:#DED0B3;
    --ink:#20190F;--ink-soft:#6E6149;--gold:#B58A2B;--gold-bright:#D9B23E;
    --line:rgba(32,25,15,.16);--line-strong:rgba(32,25,15,.3);
    --black:#1B1610;--shadow:0 18px 40px -22px rgba(27,22,16,.55);
    --green:#3F6B3A;--red:#9A3320;--amber:#9C6B12;
  }
  *{box-sizing:border-box;margin:0;padding:0}
  body{
    font-family:'Archivo',system-ui,sans-serif;
    background:radial-gradient(120% 80% at 50% -10%, #2a2218 0%, #181308 60%, #100c06 100%);
    color:var(--ink);min-height:100vh;display:flex;justify-content:center;
    padding:24px 14px 40px;line-height:1.4;
  }
  .ledger{
    width:100%;max-width:560px;background:var(--paper);box-shadow:var(--shadow);position:relative;
    /* renglones de libro contable */
    background-image:repeating-linear-gradient(0deg, transparent 0 33px, rgba(32,25,15,.04) 33px 34px);
  }
  /* margen rojo del libro contable */
  .ledger::before{content:"";position:absolute;top:0;bottom:0;left:42px;width:1px;background:rgba(154,51,32,.25)}

  /* head */
  .head{background:var(--black);color:var(--paper);padding:16px 20px;display:flex;align-items:center;gap:12px;position:relative;z-index:1}
  .escudo{
    width:38px;height:46px;flex:none;background:var(--black);border:2px solid var(--gold);
    border-radius:5px 5px 20px 20px/5px 5px 28px 28px;display:flex;align-items:center;justify-content:center;
    font-family:'Anton',sans-serif;color:var(--gold-bright);font-size:16px;letter-spacing:-1px;
  }
  .eyebrow{font-family:'Space Mono',monospace;font-size:9px;letter-spacing:.3em;text-transform:uppercase;color:var(--gold-bright);margin-bottom:2px}
  .title{font-family:'Anton',sans-serif;font-size:21px;line-height:.9;text-transform:uppercase}
  .head .right{margin-left:auto;text-align:right;font-family:'Space Mono',monospace}
  .head .right .k{font-size:8px;letter-spacing:.2em;color:#9b8b63;text-transform:uppercase}
  .head .right .v{font-size:12px;color:var(--paper);margin-top:2px}

  /* filtros */
  .tabs{display:flex;gap:0;background:var(--paper-2);border-bottom:1px solid var(--line-strong);position:relative;z-index:1;overflow-x:auto}
  .tab{
    flex:none;border:none;background:transparent;cursor:pointer;padding:11px 14px;
    font-family:'Space Mono',monospace;font-size:10px;letter-spacing:.08em;text-transform:uppercase;
    color:var(--ink-soft);border-bottom:2px solid transparent;white-space:nowrap;
  }
  .tab:hover{color:var(--ink)}
  .tab.active{color:var(--ink);border-bottom-color:var(--gold);font-weight:700}
  .tab .badge{
    display:inline-block;background:var(--red);color:#fff;font-size:9px;border-radius:9px;
    padding:0 5px;margin-left:5px;font-weight:700;
  }
  .tab.active .badge{background:var(--ink)}

  /* lista */
  .list{padding:6px 18px 18px 54px;position:relative;z-index:1}
  .row{
    border-bottom:1px solid var(--line);padding:13px 0;display:flex;align-items:center;gap:12px;
  }
  .row.hidden{display:none}
  .who{flex:1;min-width:0}
  .who .name{font-weight:700;font-size:13.5px;color:var(--ink)}
  .who .meta{font-family:'Space Mono',monospace;font-size:9.5px;color:var(--ink-soft);margin-top:3px;letter-spacing:.03em}
  .who .meta .dot{color:var(--line-strong);margin:0 5px}
  .amount{font-family:'Anton',sans-serif;font-size:18px;color:var(--ink);flex:none}
  .state{flex:none;text-align:right;min-width:96px}
  .state-chip{
    font-family:'Space Mono',monospace;font-size:8.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;
    padding:3px 7px;border-radius:4px;display:inline-block;
  }
  .s-verif{background:rgba(156,107,18,.15);color:var(--amber);border:1px solid rgba(156,107,18,.4)}
  .s-pend{background:rgba(32,25,15,.06);color:var(--ink-soft);border:1px solid var(--line-strong)}
  .s-pagada{background:rgba(63,107,58,.13);color:var(--green);border:1px solid rgba(63,107,58,.4)}
  .grace{display:block;font-family:'Space Mono',monospace;font-size:8px;color:var(--amber);margin-top:4px;letter-spacing:.04em}
  .act{
    flex:none;border:1.5px solid var(--ink);background:var(--ink);color:var(--paper);
    border-radius:6px;padding:8px 12px;cursor:pointer;font-family:'Archivo',sans-serif;font-weight:700;font-size:11px;
    transition:opacity .12s,transform .05s;
  }
  .act:hover{background:#2c2418}
  .act:active{transform:translateY(1px)}
  .act:focus-visible{outline:3px solid var(--gold-bright);outline-offset:2px}
  .act.ghost{background:transparent;color:var(--ink)}

  /* modal comprobante */
  .overlay{position:fixed;inset:0;background:rgba(16,12,6,.6);display:none;align-items:center;justify-content:center;padding:18px;z-index:40}
  .overlay.show{display:flex}
  .modal{background:var(--paper);max-width:380px;width:100%;box-shadow:var(--shadow);position:relative;max-height:92vh;overflow:auto}
  .modal-head{background:var(--black);color:var(--paper);padding:13px 16px;display:flex;align-items:center;justify-content:space-between}
  .modal-head .mt{font-family:'Anton',sans-serif;font-size:15px;text-transform:uppercase}
  .modal-head .mc{font-family:'Space Mono',monospace;font-size:11px;color:var(--gold-bright)}
  .close{background:none;border:none;color:var(--paper);font-size:20px;cursor:pointer;line-height:1}
  .modal-body{padding:16px}
  .modal-meta{display:flex;justify-content:space-between;font-family:'Space Mono',monospace;font-size:10px;color:var(--ink-soft);margin-bottom:12px}
  .modal-meta b{color:var(--ink)}

  /* mock comprobante bancario */
  .receipt{
    border:1px solid var(--line-strong);border-radius:8px;background:#fff;padding:16px;margin-bottom:14px;
    font-family:'Space Mono',monospace;
  }
  .receipt .rbank{display:flex;justify-content:space-between;align-items:center;border-bottom:1px solid #eee;padding-bottom:10px;margin-bottom:10px}
  .receipt .rbank .bk{font-family:'Archivo',sans-serif;font-weight:800;font-size:13px;color:#1a3a6b;letter-spacing:.02em}
  .receipt .ok{color:var(--green);font-size:10px;font-weight:700}
  .receipt .ramount{font-family:'Archivo',sans-serif;font-weight:800;font-size:26px;color:#111;margin:6px 0 12px}
  .rline{display:flex;justify-content:space-between;font-size:10.5px;padding:4px 0;color:#444}
  .rline .rk{color:#999}
  .hashline{font-family:'Space Mono',monospace;font-size:9.5px;color:var(--ink-soft);background:rgba(181,138,43,.1);border:1px solid rgba(181,138,43,.3);border-radius:5px;padding:7px 9px;margin-bottom:14px;word-break:break-all}
  .hashline b{color:var(--gold)}
  .modal-actions{display:flex;gap:9px}
  .modal-actions .act{flex:1;text-align:center;padding:11px}
  .act.approve{background:var(--green);border-color:var(--green)}
  .act.approve:hover{background:#345a2f}
  .act.reject{background:transparent;color:var(--red);border-color:var(--red)}
  .act.reject:hover{background:rgba(154,51,32,.08)}

  /* motivo rechazo */
  .reject-box{margin-top:13px;display:none}
  .reject-box.show{display:block}
  .reject-box label{font-family:'Space Mono',monospace;font-size:9px;letter-spacing:.15em;text-transform:uppercase;color:var(--ink-soft);display:block;margin-bottom:6px}
  .reasons{display:flex;flex-direction:column;gap:6px;margin-bottom:10px}
  .reason{text-align:left;border:1.5px solid var(--line-strong);background:transparent;border-radius:6px;padding:9px 11px;cursor:pointer;font-size:11.5px;color:var(--ink);transition:all .12s}
  .reason:hover{border-color:var(--red)}
  .reason.sel{border-color:var(--red);background:rgba(154,51,32,.07);font-weight:700}
  .reject-text{margin-bottom:10px}
  .reject-text textarea{
    width:100%;border:1.5px solid var(--line-strong);border-radius:6px;background:var(--paper);
    font-family:'Archivo',sans-serif;font-size:12px;color:var(--ink);padding:9px 10px;resize:vertical;min-height:56px;
  }
  .reject-text textarea:focus{outline:none;border-color:var(--red)}
  .reject-text textarea::placeholder{color:var(--ink-soft)}

  .toast{
    position:fixed;left:50%;bottom:24px;transform:translateX(-50%) translateY(20px);
    background:var(--ink);color:var(--paper);font-size:12.5px;font-weight:600;padding:11px 18px;border-radius:30px;
    box-shadow:var(--shadow);opacity:0;pointer-events:none;transition:all .25s;z-index:60;border:1px solid var(--gold);
  }
  .toast.show{opacity:1;transform:translateX(-50%) translateY(0)}

  @media (prefers-reduced-motion: reduce){*{transition:none!important}}
  @media (max-width:480px){
    .ledger::before{left:0;display:none}
    .list{padding-left:18px}
    .amount{display:none}
  }
</style>
</head>
<body>
<div class="ledger">
  <div class="head">
    <div class="escudo">LCF</div>
    <div>
      <div class="eyebrow">Liga Cañadense · Prode</div>
      <div class="title">Panel · Jugadas</div>
    </div>
    <div class="right">
      <div class="k">Fecha 13 · cierra en</div>
      <div class="v">2d 14:31</div>
    </div>
  </div>

  <div class="tabs" id="tabs">
    <button class="tab active" data-f="verif">En verificación <span class="badge" id="bVerif">3</span></button>
    <button class="tab" data-f="pend">Pendiente pago</button>
    <button class="tab" data-f="pagada">Pagadas</button>
    <button class="tab" data-f="all">Todas</button>
  </div>

  <div class="list" id="list"></div>
</div>

<!-- modal -->
<div class="overlay" id="overlay">
  <div class="modal">
    <div class="modal-head">
      <div class="mt">Comprobante</div>
      <div style="display:flex;align-items:center;gap:12px">
        <span class="mc" id="mFolio">N° —</span>
        <button class="close" id="closeModal" aria-label="Cerrar">×</button>
      </div>
    </div>
    <div class="modal-body">
      <div class="modal-meta">
        <span id="mWho"></span>
        <span>Declara: <b id="mAmount"></b></span>
      </div>
      <div class="receipt">
        <div class="rbank"><span class="bk" id="rBank">Banco Macro</span><span class="ok">✓ Enviada</span></div>
        <div class="ramount" id="rAmount">$2.000,00</div>
        <div class="rline"><span class="rk">Para</span><span>Liga Cañadense F.</span></div>
        <div class="rline"><span class="rk">CVU destino</span><span>···432101</span></div>
        <div class="rline"><span class="rk">Operación</span><span id="rOp">#48820315</span></div>
        <div class="rline"><span class="rk">Fecha</span><span id="rDate">Hoy 19:42</span></div>
      </div>
      <div class="hashline">Hash SHA-256: <b id="mHash">a3f1…9c2b</b> · sin coincidencias</div>

      <div class="modal-actions">
        <button class="act approve" id="approveBtn">Aprobar pago</button>
        <button class="act reject" id="rejectToggle">Rechazar</button>
      </div>

      <div class="reject-box" id="rejectBox">
        <label>Motivo del rechazo</label>
        <div class="reasons" id="reasons">
          <button class="reason">Comprobante ilegible</button>
          <button class="reason">El monto no coincide</button>
          <button class="reason">No encuentro la transferencia</button>
          <button class="reason">Datos del destino incorrectos</button>
        </div>
        <div class="reject-text">
          <label>Detalle (opcional)</label>
          <textarea id="rejectText" placeholder="Aclaración para el usuario. Ej: el comprobante figura a nombre de otra persona y el monto es de $1.500."></textarea>
        </div>
        <button class="act reject" id="confirmReject" style="width:100%">Confirmar rechazo y avisar</button>
      </div>
    </div>
  </div>
</div>

<div class="toast" id="toast"></div>

<script>
  // datos demo
  const JUGADAS = [
    {id:'0013-0427', who:'Juan Pérez',     meta:'@juanp · transferencia', amount:2000, state:'verif', t:'hace 3 min',  grace:false, bank:'Banco Macro',    op:'#48820315', hash:'a3f1b07e44d29c2b'},
    {id:'0013-0419', who:'Lucía Gómez',    meta:'@lugomez · transferencia',amount:2000, state:'verif', t:'hace 11 min', grace:false, bank:'Banco Galicia',  op:'#77120944', hash:'9d22ac0188fe4471'},
    {id:'0013-0402', who:'Marcelo Ruiz',   meta:'@mruiz · transferencia',  amount:2000, state:'verif', t:'hace 26 min', grace:true,  bank:'Banco Nación',  op:'#10298833', hash:'5e88f3b9c0a17d60'},
    {id:'0013-0431', who:'Sofía Díaz',     meta:'@sofidiaz · —',           amount:2000, state:'pend',  t:'hace 1 min',  grace:false},
    {id:'0013-0430', who:'Pablo Sosa',     meta:'@psosa · —',              amount:2000, state:'pend',  t:'hace 8 min',  grace:false},
    {id:'0013-0388', who:'Andrea Luna',    meta:'@aluna · MercadoPago',    amount:2000, state:'pagada',t:'hace 1 h',    grace:false},
    {id:'0013-0377', who:'Diego Funes',    meta:'@dfunes · transferencia', amount:2000, state:'pagada',t:'hace 2 h',    grace:false},
  ];

  const list = document.getElementById('list');
  const toast = document.getElementById('toast');
  let toastT, current=null;

  function chip(state){
    if(state==='verif') return '<span class="state-chip s-verif">En verificación</span>';
    if(state==='pend')  return '<span class="state-chip s-pend">Pendiente</span>';
    return '<span class="state-chip s-pagada">Pagada</span>';
  }

  function render(){
    list.innerHTML='';
    JUGADAS.forEach(j=>{
      const row=document.createElement('div');
      row.className='row'; row.dataset.state=j.state; row.dataset.id=j.id;
      row.innerHTML=`
        <div class="who">
          <div class="name">${j.who}</div>
          <div class="meta">N° ${j.id}<span class="dot">·</span>${j.meta}<span class="dot">·</span>${j.t}</div>
        </div>
        <div class="amount">$${j.amount.toLocaleString('es-AR')}</div>
        <div class="state">
          ${chip(j.state)}
          ${j.grace?'<span class="grace">⏱ en período de gracia</span>':''}
        </div>
        ${j.state==='verif'?'<button class="act" data-open="'+j.id+'">Ver</button>':''}`;
      list.appendChild(row);
    });
    applyFilter(currentFilter);
    document.getElementById('bVerif').textContent = JUGADAS.filter(j=>j.state==='verif').length;
  }

  // filtros
  let currentFilter='verif';
  document.getElementById('tabs').addEventListener('click', e=>{
    const t=e.target.closest('.tab'); if(!t) return;
    document.querySelectorAll('.tab').forEach(x=>x.classList.remove('active'));
    t.classList.add('active'); currentFilter=t.dataset.f; applyFilter(currentFilter);
  });
  function applyFilter(f){
    document.querySelectorAll('.row').forEach(r=>{
      r.classList.toggle('hidden', f!=='all' && r.dataset.state!==f);
    });
  }

  // abrir comprobante
  const overlay=document.getElementById('overlay');
  list.addEventListener('click', e=>{
    const b=e.target.closest('[data-open]'); if(!b) return;
    current=JUGADAS.find(j=>j.id===b.dataset.open);
    document.getElementById('mFolio').textContent='N° '+current.id;
    document.getElementById('mWho').textContent=current.who;
    document.getElementById('mAmount').textContent='$'+current.amount.toLocaleString('es-AR');
    document.getElementById('rBank').textContent=current.bank;
    document.getElementById('rAmount').textContent='$'+current.amount.toLocaleString('es-AR')+',00';
    document.getElementById('rOp').textContent=current.op;
    document.getElementById('mHash').textContent=current.hash+'…';
    document.getElementById('rejectBox').classList.remove('show');
    document.querySelectorAll('.reason').forEach(r=>r.classList.remove('sel'));
    document.getElementById('rejectText').value='';
    overlay.classList.add('show');
  });
  function closeModal(){ overlay.classList.remove('show'); }
  document.getElementById('closeModal').addEventListener('click', closeModal);
  overlay.addEventListener('click', e=>{ if(e.target===overlay) closeModal(); });

  // aprobar (idempotente: si ya está pagada, no hace nada)
  document.getElementById('approveBtn').addEventListener('click', ()=>{
    if(!current || current.state==='pagada'){ closeModal(); return; }
    current.state='pagada';
    showToast('Pago aprobado · '+current.who+' avisado');
    closeModal(); render();
  });

  // rechazar
  document.getElementById('rejectToggle').addEventListener('click', ()=>{
    document.getElementById('rejectBox').classList.toggle('show');
  });
  document.getElementById('reasons').addEventListener('click', e=>{
    const r=e.target.closest('.reason'); if(!r) return;
    document.querySelectorAll('.reason').forEach(x=>x.classList.remove('sel'));
    r.classList.add('sel');
  });
  document.getElementById('confirmReject').addEventListener('click', ()=>{
    const sel=document.querySelector('.reason.sel');
    const txt=document.getElementById('rejectText').value.trim();
    if(!sel && !txt){ showToast('Elegí un motivo o escribí un detalle'); return; }
    if(!current) return;
    // motivo = preset + detalle libre (cualquiera de los dos alcanza)
    const motivo = [sel?sel.textContent:'', txt].filter(Boolean).join(' — ');
    current.state='pend'; // vuelve a pendiente de pago para que el usuario re-suba
    showToast('Rechazada: '+motivo.toLowerCase());
    closeModal(); render();
  });

  function showToast(msg){
    toast.textContent=msg; toast.classList.add('show');
    clearTimeout(toastT); toastT=setTimeout(()=>toast.classList.remove('show'),2000);
  }

  render();
</script>
</body>
</html>
```

## Pantalla 4 — Mis jugadas (historial)

```html
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Mis jugadas — Prode Liga Cañadense</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;500;600;700;800&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
<style>
  :root{
    --paper:#F2EBDC;--paper-2:#E8DDC6;--paper-3:#DED0B3;
    --ink:#20190F;--ink-soft:#6E6149;--gold:#B58A2B;--gold-bright:#D9B23E;
    --line:rgba(32,25,15,.16);--line-strong:rgba(32,25,15,.3);
    --black:#1B1610;--shadow:0 18px 40px -22px rgba(27,22,16,.55);
    --green:#3F6B3A;--red:#9A3320;--amber:#9C6B12;
  }
  *{box-sizing:border-box;margin:0;padding:0}
  body{
    font-family:'Archivo',system-ui,sans-serif;
    background:radial-gradient(120% 80% at 50% -10%, #2a2218 0%, #181308 60%, #100c06 100%);
    color:var(--ink);min-height:100vh;display:flex;justify-content:center;
    padding:24px 14px 40px;line-height:1.4;
  }
  .wrap{width:100%;max-width:440px}

  /* masthead */
  .masthead{
    background:var(--black);color:var(--paper);padding:18px 20px;box-shadow:var(--shadow);position:relative;
  }
  .masthead::before,.masthead::after{content:"";position:absolute;width:13px;height:13px;border:2px solid var(--gold);opacity:.5;top:8px}
  .masthead::before{left:8px;border-right:0;border-bottom:0}
  .masthead::after{right:8px;border-left:0;border-bottom:0}
  .masthead-top{display:flex;align-items:center;gap:12px}
  .escudo{
    width:40px;height:48px;flex:none;background:var(--black);border:2px solid var(--gold);
    border-radius:5px 5px 20px 20px/5px 5px 28px 28px;display:flex;align-items:center;justify-content:center;
    font-family:'Anton',sans-serif;color:var(--gold-bright);font-size:17px;letter-spacing:-1px;
  }
  .eyebrow{font-family:'Space Mono',monospace;font-size:9px;letter-spacing:.3em;text-transform:uppercase;color:var(--gold-bright);margin-bottom:2px}
  .title{font-family:'Anton',sans-serif;font-size:24px;line-height:.9;text-transform:uppercase}

  /* banda temporada */
  .season{
    display:flex;background:var(--paper-2);box-shadow:var(--shadow);
  }
  .season .cell{flex:1;padding:13px 14px;text-align:center;border-right:1px solid var(--line)}
  .season .cell:last-child{border-right:0}
  .season .k{font-family:'Space Mono',monospace;font-size:8px;letter-spacing:.16em;text-transform:uppercase;color:var(--ink-soft);margin-bottom:4px}
  .season .v{font-family:'Anton',sans-serif;font-size:23px;color:var(--ink);line-height:1}
  .season .v.gold{color:var(--gold)}
  .season .v small{font-size:12px;color:var(--ink-soft)}

  /* lista de stubs */
  .stubs{margin-top:14px;display:flex;flex-direction:column;gap:12px}
  .stub{
    background:var(--paper);box-shadow:var(--shadow);position:relative;overflow:hidden;
    background-image:repeating-linear-gradient(0deg, rgba(32,25,15,.018) 0 1px, transparent 1px 3px);
  }
  /* talón izquierdo perforado */
  .stub-row{display:flex;align-items:stretch;cursor:pointer}
  .stub-tab{
    flex:none;width:54px;background:var(--black);color:var(--gold-bright);
    display:flex;flex-direction:column;align-items:center;justify-content:center;padding:10px 0;position:relative;
  }
  .stub-tab .ft{font-family:'Space Mono',monospace;font-size:7.5px;letter-spacing:.12em;color:#9b8b63;text-transform:uppercase}
  .stub-tab .fn{font-family:'Anton',sans-serif;font-size:26px;line-height:.85;color:var(--gold-bright)}
  .stub-tab::after{
    content:"";position:absolute;right:-1px;top:0;bottom:0;width:2px;
    background:radial-gradient(circle at 1px 4px, var(--paper) 1.6px, transparent 2px) repeat-y;
    background-size:2px 8px;
  }
  .stub-main{flex:1;padding:13px 14px;min-width:0}
  .stub-head{display:flex;justify-content:space-between;align-items:baseline;gap:10px}
  .stub-folio{font-family:'Space Mono',monospace;font-size:9.5px;color:var(--ink-soft);letter-spacing:.04em}
  .stub-monto{font-family:'Space Mono',monospace;font-size:11px;color:var(--ink);font-weight:700}
  .stub-mid{display:flex;align-items:center;gap:10px;margin-top:9px}
  .state-chip{
    font-family:'Space Mono',monospace;font-size:8.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;
    padding:3px 7px;border-radius:4px;display:inline-block;
  }
  .s-verif{background:rgba(156,107,18,.15);color:var(--amber);border:1px solid rgba(156,107,18,.4)}
  .s-pagada{background:rgba(63,107,58,.13);color:var(--green);border:1px solid rgba(63,107,58,.4)}
  .s-pend{background:rgba(32,25,15,.06);color:var(--ink-soft);border:1px solid var(--line-strong)}
  .s-exp{background:transparent;color:var(--ink-soft);border:1px dashed var(--line-strong);text-decoration:line-through}
  .stub-aciertos{font-family:'Space Mono',monospace;font-size:10.5px;color:var(--ink-soft)}
  .stub-aciertos b{color:var(--ink);font-weight:700}
  .expand-ic{margin-left:auto;color:var(--ink-soft);font-size:12px;transition:transform .2s}
  .stub.open .expand-ic{transform:rotate(180deg)}

  /* sello de aciertos (fechas jugadas) */
  .sello{
    position:absolute;top:10px;right:10px;
    border:2px solid rgba(154,51,32,.55);color:rgba(154,51,32,.7);border-radius:6px;
    padding:3px 8px 2px;transform:rotate(-9deg);font-family:'Space Mono',monospace;
    text-align:center;line-height:1;pointer-events:none;
  }
  .sello .n{font-size:17px;font-weight:700}
  .sello .l{font-size:6.5px;letter-spacing:.14em;text-transform:uppercase;margin-top:2px}
  .sello.hi{border-color:rgba(63,107,58,.6);color:rgba(63,107,58,.75)}

  /* detalle expandible */
  .detail{display:none;border-top:1px dashed var(--line-strong);padding:12px 14px 14px;background:rgba(32,25,15,.02)}
  .stub.open .detail{display:block}
  .detail-label{font-family:'Space Mono',monospace;font-size:8.5px;letter-spacing:.18em;text-transform:uppercase;color:var(--ink-soft);margin-bottom:9px}
  .picks-grid{display:flex;flex-wrap:wrap;gap:5px}
  .pchip{
    font-family:'Space Mono',monospace;font-size:10px;font-weight:700;
    border:1px solid var(--line-strong);border-radius:4px;padding:3px 6px;background:var(--paper);
    display:flex;align-items:center;gap:5px;
  }
  .pchip .pk{background:var(--ink);color:var(--paper);border-radius:2px;padding:0 4px}
  .pchip.hit{border-color:var(--green);background:rgba(63,107,58,.08)}
  .pchip.hit .pk{background:var(--green)}
  .pchip.miss{border-color:rgba(154,51,32,.4);opacity:.7}
  .pchip.miss .pk{background:var(--red)}
  .pchip.pending .pk{background:var(--ink-soft)}
  .detail-note{font-family:'Space Mono',monospace;font-size:9px;color:var(--ink-soft);margin-top:10px;line-height:1.5}
  .detail-note.reject{color:var(--red)}

  @media (prefers-reduced-motion: reduce){*{transition:none!important}}
</style>
</head>
<body>
<div class="wrap">
  <div class="masthead">
    <div class="masthead-top">
      <div class="escudo">LCF</div>
      <div>
        <div class="eyebrow">Liga Cañadense · Prode</div>
        <div class="title">Mis jugadas</div>
      </div>
    </div>
  </div>

  <div class="season">
    <div class="cell"><div class="k">Temporada</div><div class="v">Apertura<small> '26</small></div></div>
    <div class="cell"><div class="k">Puntos</div><div class="v gold">38</div></div>
    <div class="cell"><div class="k">Posición</div><div class="v">12°<small>/124</small></div></div>
    <div class="cell"><div class="k">Jugadas</div><div class="v">5</div></div>
  </div>

  <div class="stubs" id="stubs"></div>
</div>

<script>
  // L=local, E=empate, V=visita. r = resultado real (para fechas jugadas). null = aún sin jugar.
  const JUGADAS = [
    { fecha:13, folio:'0013-0427', monto:2000, state:'verif',
      note:'En verificación · subiste el comprobante hace 3 min.',
      picks:[['CAR','L',null],['CAM','E',null],['POR','L',null],['SCC','L',null],['DEF','V',null],['EVE','E',null],['WK','L',null],['SAC','V',null],['MDO','L',null]] },

    { fecha:12, folio:'0012-0381', monto:2000, state:'pagada', aciertos:7,
      picks:[['CAR','L','L'],['COS','V','V'],['CAM','E','E'],['SCC','L','L'],['DEF','L','E'],['EVE','V','V'],['WK','L','L'],['SAC','E','V'],['MDO','L','L']] },

    { fecha:11, folio:'0011-0356', monto:2000, state:'pagada', aciertos:5,
      picks:[['POR','L','E'],['COR','V','V'],['CAM','L','L'],['BAR','V','V'],['AME','E','L'],['NOB','L','L'],['UT','E','V'],['BEL','L','L'],['ARG','V','E']] },

    { fecha:10, folio:'0010-0312', monto:2000, state:'exp',
      note:'Expirada · no llegó el pago antes del cierre.',
      picks:[['CAR','L',null],['COS','E',null],['POR','V',null],['SCC','L',null],['DEF','L',null],['EVE','E',null],['WK','V',null],['SAC','L',null],['MDO','E',null]] },

    { fecha:9, folio:'0009-0288', monto:2000, state:'pagada', aciertos:6,
      picks:[['COR','L','L'],['CAM','V','V'],['POR','E','E'],['BAR','L','V'],['DEF','L','L'],['NOB','E','E'],['WK','L','L'],['UT','V','L'],['ARG','L','L']] },
  ];

  const cap = {L:'Local',E:'Empate',V:'Visita'};
  const stubs = document.getElementById('stubs');

  JUGADAS.forEach((j,i)=>{
    const played = typeof j.aciertos==='number';
    const stub=document.createElement('div');
    stub.className='stub';

    // chip estado
    let chip='';
    if(j.state==='verif') chip='<span class="state-chip s-verif">En verificación</span>';
    else if(j.state==='pagada') chip='<span class="state-chip s-pagada">Pagada</span>';
    else if(j.state==='pend') chip='<span class="state-chip s-pend">Pendiente</span>';
    else if(j.state==='exp') chip='<span class="state-chip s-exp">Expirada</span>';

    // sello
    let sello='';
    if(played){
      const hi = j.aciertos>=6 ? ' hi' : '';
      sello=`<div class="sello${hi}"><div class="n">${j.aciertos}/9</div><div class="l">Aciertos</div></div>`;
    }

    // mid: aciertos o estado
    let mid = played
      ? `<span class="stub-aciertos"><b>${j.aciertos}</b> de 9 aciertos</span>`
      : `<span class="stub-aciertos">9 pronósticos cargados</span>`;

    // picks
    const pchips = j.picks.map(([t,p,r])=>{
      let cls='pending';
      if(r!==null) cls = (p===r) ? 'hit' : 'miss';
      return `<span class="pchip ${cls}">${t} <span class="pk">${p}</span></span>`;
    }).join('');

    let note='';
    if(j.note) note=`<div class="detail-note${j.state==='exp'?' reject':''}">${j.note}</div>`;

    stub.innerHTML=`
      <div class="stub-row">
        <div class="stub-tab"><div class="ft">Fecha</div><div class="fn">${j.fecha}</div></div>
        <div class="stub-main">
          <div class="stub-head">
            <span class="stub-folio">N° ${j.folio}</span>
            <span class="stub-monto">$${j.monto.toLocaleString('es-AR')}</span>
          </div>
          <div class="stub-mid">${chip}${mid}<span class="expand-ic">▾</span></div>
        </div>
        ${sello}
      </div>
      <div class="detail">
        <div class="detail-label">${played?'Tus pronósticos · acierto / fallo':'Tus pronósticos'}</div>
        <div class="picks-grid">${pchips}</div>
        ${note}
      </div>`;

    stub.querySelector('.stub-row').addEventListener('click', ()=>stub.classList.toggle('open'));
    stubs.appendChild(stub);
  });
</script>
</body>
</html>
```
