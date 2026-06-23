# Prode Liga Cañadense — UI "Modo fácil" (accesible) en rama aparte

> Instrucción para Code: implementar una **versión alternativa de la interfaz** ("modo fácil"), **en una rama separada**, para poder comparar las dos opciones y decidir cuál dejar.

## Qué hacer

Tenemos ya implementada la UI en su versión actual (dirección "boleta"). Queremos una **segunda versión, más simple e intuitiva** de las pantallas del usuario, pensada para que la entienda cualquiera (incluidas personas mayores o que nunca jugaron un prode online).

**No reemplaces la UI actual.** Trabajá en una **rama nueva** para que queden las dos versiones y se puedan comparar:

```
git checkout -b ui/modo-facil
```

En esa rama, reimplementá estas **tres pantallas** en su versión "modo fácil" (mantené el backend, los datos y la lógica iguales; solo cambia la capa de UI/UX):

1. **Tarjeta de la fecha** (carga de pronósticos)
2. **Pago + comprobante**
3. **Mis jugadas** (historial)

**No incluir el panel del administrador** en este cambio: por ahora se deja como está.

Al terminar, dejá la rama lista para revisar contra la versión actual (idealmente un PR o al menos instrucciones para levantar ambas) y que decidamos cuál adoptar.

## Filosofía de la versión "modo fácil"

La estética se mantiene (misma piel de boleta, mismos colores y tipografías), pero **la decoración vive en el marco y los controles quedan limpios, grandes y obvios**. Principios aplicados:

- **Nombres, no códigos.** Los botones dicen "Gana Carcarañá / Empate / Gana Cosmopolita", no "L / E / V". La letra puede quedar como guiño, pero la palabra manda.
- **Un paso a la vez.** En la carga, se muestra **un partido por pantalla** con "Partido 3 de 9" y barra de progreso, en vez de los 9 amontonados.
- **Texto grande y alto contraste.** Cuerpo desde 17px, botones desde 18px, targets táctiles de 44–66px. El dorado solo como acento o sobre fondo oscuro (no para texto chico sobre papel). Lo seleccionado es tinta sobre papel, bien contrastado.
- **Lenguaje llano, cero tecnicismo.** "Subí la foto del comprobante", "Cierra el sábado a las 14:00 (faltan 2d 14h)". Nada de "upload", "deadline", "hash".
- **Feedback que grita y es reversible.** Lo elegido se rellena con un ✓ imposible de no ver; siempre se puede volver atrás y cambiar; una pantalla de **revisión** antes de confirmar.
- **Pasos numerados en el pago** (1. Transferí · 2. Sacá la foto · 3. Subila) con alias copiable de un toque y mensajes de tranquilidad ("no vas a perder tu jugada").
- **Iconos siempre con texto**, nunca solos.
- **Ayuda de primera vez:** un "¿Cómo se juega?" con un ejemplo.
- Accesibilidad: foco visible, `aria-expanded` en lo plegable, `prefers-reduced-motion`.

## Identidad visual (tokens, sin cambios)

- Papel manila `#F2EBDC`, papel 2 `#E8DDC6`, papel 3 `#DED0B3`.
- Tinta `#20190F`, tinta suave `#5d513c`. Dorado `#B58A2B` / `#D9B23E`. Negro `#1B1610`.
- Verde `#2f6b30` (ok/pagada), rojo `#9A3320` (error/no entró), ámbar `#8a5e10` (en revisión).
- Tipografías: **Anton** (masthead/cifras), **Archivo** (cuerpo), **Space Mono** (datos puntuales: alias, folio, contador).

## Lógica a conservar igual que en la versión actual

- El comprobante se hashea con **SHA-256 sobre el contenido real del archivo** y se rechaza el duplicado en el acto (respaldo en backend con `UNIQUE` sobre `pago.comprobante_hash`). En modo fácil el mensaje es en lenguaje llano: "Este comprobante ya lo usaste".
- Validación de tipo (JPG/PNG/PDF) y tamaño (≤5 MB).
- Las transiciones de estado y reglas de negocio no cambian; solo cambia cómo se ven y se explican.

---

# Anexo — Mockups de referencia (modo fácil)

HTML autocontenido que define el aspecto y la UX de cada pantalla en modo fácil. Reimplementar en React + TypeScript.

## Pantalla 1 — Tarjeta de la fecha (carga guiada)

```html
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Prode — Modo fácil</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;500;600;700;800&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
<style>
  :root{
    --paper:#F2EBDC;--paper-2:#E8DDC6;--paper-3:#DED0B3;
    --ink:#20190F;--ink-soft:#5d513c;--gold:#B58A2B;--gold-bright:#D9B23E;
    --line:rgba(32,25,15,.2);--line-strong:rgba(32,25,15,.4);
    --black:#1B1610;--shadow:0 18px 40px -22px rgba(27,22,16,.55);
    --green:#2f6b30;--red:#9A3320;
  }
  *{box-sizing:border-box;margin:0;padding:0}
  body{
    font-family:'Archivo',system-ui,sans-serif;font-size:17px;
    background:radial-gradient(120% 80% at 50% -10%, #2a2218 0%, #181308 60%, #100c06 100%);
    color:var(--ink);min-height:100vh;display:flex;justify-content:center;
    padding:20px 12px 40px;line-height:1.5;
  }
  .boleta{width:100%;max-width:460px;background:var(--paper);box-shadow:var(--shadow);position:relative;display:flex;flex-direction:column}
  .boleta::before,.boleta::after{content:"";position:absolute;width:14px;height:14px;border:2px solid var(--gold);opacity:.55;top:8px}
  .boleta::before{left:8px;border-right:0;border-bottom:0}
  .boleta::after{right:8px;border-left:0;border-bottom:0}

  /* masthead */
  .masthead{background:var(--black);color:var(--paper);padding:18px 20px 16px}
  .masthead-top{display:flex;align-items:center;gap:13px}
  .escudo{
    width:48px;height:56px;flex:none;border:2px solid var(--gold);
    border-radius:6px 6px 22px 22px/6px 6px 30px 30px;display:flex;align-items:center;justify-content:center;
    font-family:'Anton',sans-serif;color:var(--gold-bright);font-size:22px;letter-spacing:-1px;
  }
  .eyebrow{font-family:'Space Mono',monospace;font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:var(--gold-bright);margin-bottom:3px}
  .wordmark{font-family:'Anton',sans-serif;font-size:34px;line-height:.9;text-transform:uppercase;color:var(--paper)}
  /* aviso de cierre en palabras */
  .cierre{
    margin-top:15px;padding-top:13px;border-top:1px dashed rgba(217,178,62,.45);
    display:flex;justify-content:space-between;align-items:center;gap:12px;
  }
  .cierre .txt{font-size:15px;color:#e7dcc0}
  .cierre .txt b{color:var(--gold-bright);font-weight:700}
  .cierre .timer{font-family:'Space Mono',monospace;font-size:14px;color:#cdbf9f;flex:none;font-variant-numeric:tabular-nums}

  /* barra de progreso */
  .progress-wrap{padding:16px 20px 4px}
  .progress-top{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:9px}
  .progress-top .step{font-weight:800;font-size:18px;color:var(--ink)}
  .progress-top .step b{color:var(--gold)}
  .help-btn{background:none;border:1.5px solid var(--line-strong);border-radius:20px;padding:6px 13px;font-size:13px;font-weight:700;color:var(--ink);cursor:pointer;font-family:inherit}
  .help-btn:hover{background:rgba(32,25,15,.05)}
  .help-btn:focus-visible{outline:3px solid var(--gold-bright);outline-offset:2px}
  .bar{height:10px;background:var(--paper-3);border-radius:6px;overflow:hidden;border:1px solid var(--line)}
  .bar-fill{height:100%;background:var(--gold);width:0;transition:width .3s}

  /* ----- pantalla de juego (un partido) ----- */
  .play{padding:18px 20px 8px;flex:1}
  .zona-label{font-family:'Space Mono',monospace;font-size:13px;letter-spacing:.08em;text-transform:uppercase;color:var(--ink-soft);text-align:center;margin-bottom:14px}
  .matchup{
    display:flex;align-items:center;justify-content:center;gap:14px;margin-bottom:6px;
  }
  .mt{display:flex;flex-direction:column;align-items:center;gap:7px;flex:1;max-width:140px}
  .crest{
    width:54px;height:54px;border-radius:12px;background:var(--paper-3);border:2px solid var(--line-strong);
    display:flex;align-items:center;justify-content:center;font-family:'Anton',sans-serif;font-size:18px;color:var(--ink);
  }
  .mt .nm{font-weight:700;font-size:16px;text-align:center;line-height:1.2;color:var(--ink)}
  .mt .role{font-size:12px;color:var(--ink-soft)}
  .mvs{font-family:'Anton',sans-serif;font-size:20px;color:var(--ink-soft)}

  .question{text-align:center;font-size:20px;font-weight:800;color:var(--ink);margin:18px 0 14px}

  .choices{display:flex;flex-direction:column;gap:12px}
  .choice{
    width:100%;min-height:66px;display:flex;align-items:center;gap:14px;cursor:pointer;
    background:var(--paper);border:2.5px solid var(--line-strong);border-radius:14px;padding:12px 16px;
    font-family:inherit;text-align:left;transition:background .12s,border-color .12s,transform .05s;
  }
  .choice:hover{background:rgba(32,25,15,.04);border-color:var(--ink-soft)}
  .choice:focus-visible{outline:3px solid var(--gold-bright);outline-offset:3px}
  .choice:active{transform:scale(.99)}
  .choice .ic{
    width:42px;height:42px;flex:none;border-radius:10px;background:var(--paper-3);border:1.5px solid var(--line);
    display:flex;align-items:center;justify-content:center;font-family:'Anton',sans-serif;font-size:15px;color:var(--ink);
  }
  .choice .lbl{flex:1}
  .choice .lbl .big{font-size:19px;font-weight:800;color:var(--ink);line-height:1.15}
  .choice .lbl .sub{font-size:13px;color:var(--ink-soft)}
  .choice .check{
    width:30px;height:30px;flex:none;border-radius:50%;border:2px solid var(--line-strong);
    display:flex;align-items:center;justify-content:center;color:transparent;font-size:17px;font-weight:700;
  }
  /* elegido: que grite */
  .choice.sel{background:var(--ink);border-color:var(--ink)}
  .choice.sel .big,.choice.sel .sub{color:var(--paper)}
  .choice.sel .sub{color:#cdbf9f}
  .choice.sel .ic{background:var(--gold);border-color:var(--gold);color:var(--black)}
  .choice.sel .check{background:var(--gold-bright);border-color:var(--gold-bright);color:var(--black)}

  /* navegación */
  .nav{display:flex;gap:12px;padding:18px 20px 6px}
  .nav .back{flex:none;background:transparent;border:2px solid var(--line-strong);border-radius:12px;padding:14px 18px;font-size:16px;font-weight:700;color:var(--ink);cursor:pointer;font-family:inherit}
  .nav .back:hover{background:rgba(32,25,15,.05)}
  .nav .back:disabled{opacity:.35;cursor:not-allowed}
  .nav .next{flex:1;background:var(--gold);border:2px solid var(--gold);border-radius:12px;padding:14px;font-size:17px;font-weight:800;color:var(--black);cursor:pointer;font-family:inherit;transition:background .12s}
  .nav .next:hover{background:var(--gold-bright)}
  .nav .next:disabled{background:var(--paper-3);border-color:var(--line);color:var(--ink-soft);cursor:not-allowed}
  .nav .back:focus-visible,.nav .next:focus-visible{outline:3px solid var(--gold-bright);outline-offset:2px}
  .nudge{text-align:center;font-size:14px;color:var(--ink-soft);padding:4px 20px 0;min-height:22px}

  /* ----- pantalla de revisión ----- */
  .review{padding:18px 20px 8px;display:none}
  .review.show{display:block}
  .play.hide,.nav.hide,.nudge.hide{display:none}
  .review h2{font-family:'Anton',sans-serif;font-size:26px;text-transform:uppercase;color:var(--ink);text-align:center;margin-bottom:4px}
  .review .lead{text-align:center;font-size:15px;color:var(--ink-soft);margin-bottom:16px}
  .rev-item{display:flex;align-items:center;gap:12px;padding:12px 0;border-bottom:1px solid var(--line)}
  .rev-item .rn{font-family:'Space Mono',monospace;font-size:13px;color:var(--ink-soft);flex:none;width:22px}
  .rev-item .rmid{flex:1;min-width:0}
  .rev-item .rgame{font-size:13px;color:var(--ink-soft)}
  .rev-item .rpick{font-size:16px;font-weight:800;color:var(--ink);margin-top:1px}
  .rev-item .change{flex:none;background:none;border:1.5px solid var(--line-strong);border-radius:18px;padding:7px 14px;font-size:13px;font-weight:700;color:var(--ink);cursor:pointer;font-family:inherit}
  .rev-item .change:hover{background:rgba(32,25,15,.05)}
  .rev-item .change:focus-visible{outline:3px solid var(--gold-bright);outline-offset:2px}

  .reassure{background:var(--paper-2);border:1px solid var(--line);border-radius:12px;padding:13px 15px;margin:18px 0 6px;font-size:14px;color:var(--ink);display:flex;gap:10px;align-items:flex-start}
  .reassure .ri{font-size:18px;flex:none}

  /* barra confirmar */
  .footer{padding:16px 20px 22px;border-top:1px dashed var(--line-strong);display:none;align-items:center;gap:14px}
  .footer.show{display:flex}
  .footer .monto .l{font-size:13px;color:var(--ink-soft)}
  .footer .monto .v{font-family:'Anton',sans-serif;font-size:30px;color:var(--ink);line-height:1}
  .footer .confirm{flex:1;background:var(--green);border:2px solid var(--green);border-radius:14px;padding:16px;font-size:18px;font-weight:800;color:#fff;cursor:pointer;font-family:inherit}
  .footer .confirm:hover{background:#27542a}
  .footer .confirm:focus-visible{outline:3px solid var(--gold-bright);outline-offset:2px}

  /* ayuda */
  .overlay{position:fixed;inset:0;background:rgba(16,12,6,.62);display:none;align-items:center;justify-content:center;padding:18px;z-index:40}
  .overlay.show{display:flex}
  .modal{background:var(--paper);max-width:380px;width:100%;border-radius:14px;box-shadow:var(--shadow);overflow:hidden}
  .modal-head{background:var(--black);color:var(--paper);padding:15px 18px;display:flex;justify-content:space-between;align-items:center}
  .modal-head .mt{font-family:'Anton',sans-serif;font-size:19px;text-transform:uppercase}
  .modal-head .close{background:none;border:none;color:var(--paper);font-size:26px;cursor:pointer;line-height:1}
  .modal-body{padding:18px;font-size:15px;line-height:1.6;color:var(--ink)}
  .modal-body p{margin-bottom:12px}
  .modal-body b{color:var(--ink)}
  .ej{background:var(--paper-2);border:1px solid var(--line);border-radius:10px;padding:13px;margin:6px 0 14px}
  .ej .ej-game{font-size:14px;color:var(--ink-soft);margin-bottom:9px}
  .ej .ej-choice{display:flex;align-items:center;gap:10px;background:var(--ink);color:var(--paper);border-radius:10px;padding:10px 13px}
  .ej .ej-choice .ic{width:32px;height:32px;border-radius:8px;background:var(--gold);color:var(--black);display:flex;align-items:center;justify-content:center;font-family:'Anton',sans-serif}
  .ej .ej-choice .t b{display:block;font-size:16px}
  .ej .ej-choice .t span{font-size:12px;color:#cdbf9f}
  .modal-body .got{width:100%;background:var(--gold);border:none;border-radius:12px;padding:14px;font-size:16px;font-weight:800;color:var(--black);cursor:pointer;font-family:inherit}

  @media (prefers-reduced-motion:reduce){*{transition:none!important}}
</style>
</head>
<body>
<div class="boleta">
  <div class="masthead">
    <div class="masthead-top">
      <div class="escudo">LCF</div>
      <div>
        <div class="eyebrow">Liga Cañadense</div>
        <div class="wordmark">Prode</div>
      </div>
    </div>
    <div class="cierre">
      <div class="txt">Cierra el <b>sábado a las 14:00</b></div>
      <div class="timer" id="timer">faltan 2d 14h</div>
    </div>
  </div>

  <div class="progress-wrap">
    <div class="progress-top">
      <div class="step" id="stepTxt">Partido <b>1</b> de 9</div>
      <button class="help-btn" id="helpBtn">¿Cómo se juega?</button>
    </div>
    <div class="bar"><div class="bar-fill" id="barFill"></div></div>
  </div>

  <!-- JUEGO -->
  <div class="play" id="play">
    <div class="zona-label" id="zonaLabel">Zona 1</div>
    <div class="matchup">
      <div class="mt"><div class="crest" id="cL">CAR</div><div class="nm" id="nL">Carcarañá</div><div class="role">Local</div></div>
      <div class="mvs">vs</div>
      <div class="mt"><div class="crest" id="cV">COS</div><div class="nm" id="nV">Cosmopolita</div><div class="role">Visitante</div></div>
    </div>
    <div class="question">¿Quién gana este partido?</div>
    <div class="choices">
      <button class="choice" data-pick="L" id="chL">
        <span class="ic" id="icL">CAR</span>
        <span class="lbl"><span class="big" id="bigL">Gana Carcarañá</span><span class="sub">Equipo local</span></span>
        <span class="check">✓</span>
      </button>
      <button class="choice" data-pick="E">
        <span class="ic">=</span>
        <span class="lbl"><span class="big">Empate</span><span class="sub">Ninguno gana</span></span>
        <span class="check">✓</span>
      </button>
      <button class="choice" data-pick="V" id="chV">
        <span class="ic" id="icV">COS</span>
        <span class="lbl"><span class="big" id="bigV">Gana Cosmopolita</span><span class="sub">Equipo visitante</span></span>
        <span class="check">✓</span>
      </button>
    </div>
  </div>

  <div class="nudge" id="nudge"></div>
  <div class="nav" id="nav">
    <button class="back" id="backBtn" disabled>← Atrás</button>
    <button class="next" id="nextBtn" disabled>Siguiente →</button>
  </div>

  <!-- REVISIÓN -->
  <div class="review" id="review">
    <h2>Revisá tu jugada</h2>
    <div class="lead">Mirá que esté todo bien. Podés cambiar lo que quieras.</div>
    <div id="revList"></div>
    <div class="reassure">
      <span class="ri">🔒</span>
      <span>Al confirmar, te vamos a pedir el pago. Si elegís transferencia, no se cobra comisión. <b>No vas a perder tu jugada.</b></span>
    </div>
  </div>

  <div class="footer" id="footer">
    <div class="monto"><div class="l">Lo que sale</div><div class="v">$2.000</div></div>
    <button class="confirm" id="confirmBtn">Confirmar y pagar</button>
  </div>
</div>

<!-- AYUDA -->
<div class="overlay" id="overlay">
  <div class="modal">
    <div class="modal-head"><span class="mt">¿Cómo se juega?</span><button class="close" id="closeHelp" aria-label="Cerrar">×</button></div>
    <div class="modal-body">
      <p>Es muy fácil. Te vamos a mostrar <b>los 9 partidos de la fecha, uno por uno</b>.</p>
      <p>En cada uno, tocás quién pensás que va a ganar, o si va a salir empate:</p>
      <div class="ej">
        <div class="ej-game">Ejemplo · Carcarañá vs Cosmopolita</div>
        <div class="ej-choice">
          <span class="ic">CAR</span>
          <span class="t"><b>Gana Carcarañá</b><span>así se ve cuando elegís uno</span></span>
        </div>
      </div>
      <p>Cuando termines los 9, vas a poder <b>revisar todo y cambiar lo que quieras</b> antes de confirmar. Recién ahí se paga.</p>
      <button class="got" id="gotIt">¡Entendido, a jugar!</button>
    </div>
  </div>
</div>

<script>
  const PARTIDOS=[
    {zona:"Zona 1", l:["Carcarañá","CAR"], v:["Cosmopolita","COS"]},
    {zona:"Zona 1", l:["Campaña","CAM"],   v:["Correa","COR"]},
    {zona:"Zona 1", l:["El Porvenir","POR"],v:["Def. Sportsman","SPM"]},
    {zona:"Zona 2", l:["Sport Cañadense","SCC"], v:["Barraca","BAR"]},
    {zona:"Zona 2", l:["Defensores","DEF"], v:["América","AME"]},
    {zona:"Zona 2", l:["Everton/Olimpia","EVE"], v:["N.O. Boys","NOB"]},
    {zona:"Zona 3", l:["Williams Kemmis","WK"], v:["Unión Tortugas","UT"]},
    {zona:"Zona 3", l:["Sportivo A.C.","SAC"], v:["Belgrano","BEL"]},
    {zona:"Zona 3", l:["Montes de Oca","MDO"], v:["Argentino A.C.","ARG"]},
  ];
  const TOTAL=PARTIDOS.length;
  const picks=new Array(TOTAL).fill(null);
  let i=0;

  const $=id=>document.getElementById(id);
  const play=$('play'), nav=$('nav'), nudge=$('nudge'), review=$('review'), footer=$('footer');

  function renderMatch(){
    const p=PARTIDOS[i];
    $('zonaLabel').textContent=p.zona+' · Partido '+(i+1);
    $('cL').textContent=p.l[1]; $('nL').textContent=p.l[0];
    $('cV').textContent=p.v[1]; $('nV').textContent=p.v[0];
    $('icL').textContent=p.l[1]; $('bigL').textContent='Gana '+p.l[0];
    $('icV').textContent=p.v[1]; $('bigV').textContent='Gana '+p.v[0];

    // marcar elección previa
    document.querySelectorAll('.choice').forEach(c=>{
      c.classList.toggle('sel', c.dataset.pick===picks[i]);
    });

    $('stepTxt').innerHTML='Partido <b>'+(i+1)+'</b> de '+TOTAL;
    $('barFill').style.width=(picks.filter(Boolean).length/TOTAL*100)+'%';
    $('backBtn').disabled = i===0;
    $('nextBtn').disabled = !picks[i];
    $('nextBtn').textContent = i===TOTAL-1 ? 'Revisar mi jugada →' : 'Siguiente →';
    nudge.textContent = picks[i] ? '' : 'Tocá una opción para continuar';
  }

  // elegir
  document.querySelectorAll('.choice').forEach(c=>{
    c.addEventListener('click',()=>{
      picks[i]=c.dataset.pick;
      document.querySelectorAll('.choice').forEach(x=>x.classList.toggle('sel',x===c));
      $('nextBtn').disabled=false;
      nudge.textContent='';
      $('barFill').style.width=(picks.filter(Boolean).length/TOTAL*100)+'%';
    });
  });

  $('nextBtn').addEventListener('click',()=>{
    if(!picks[i]) return;
    if(i<TOTAL-1){ i++; renderMatch(); window.scrollTo({top:0,behavior:'smooth'}); }
    else showReview();
  });
  $('backBtn').addEventListener('click',()=>{
    if(review.classList.contains('show')){ hideReview(); return; }
    if(i>0){ i--; renderMatch(); }
  });

  function pickText(idx){
    const p=PARTIDOS[idx], k=picks[idx];
    if(k==='L') return 'Gana '+p.l[0];
    if(k==='V') return 'Gana '+p.v[0];
    return 'Empate';
  }

  function showReview(){
    const list=$('revList'); list.innerHTML='';
    PARTIDOS.forEach((p,idx)=>{
      const row=document.createElement('div'); row.className='rev-item';
      row.innerHTML=`<span class="rn">${idx+1}</span>
        <span class="rmid"><span class="rgame">${p.l[0]} vs ${p.v[0]}</span>
        <span class="rpick">${pickText(idx)}</span></span>
        <button class="change" data-go="${idx}">Cambiar</button>`;
      list.appendChild(row);
    });
    list.querySelectorAll('.change').forEach(b=>{
      b.addEventListener('click',()=>{ i=parseInt(b.dataset.go); hideReview(); renderMatch(); window.scrollTo({top:0,behavior:'smooth'}); });
    });
    play.classList.add('hide'); nav.classList.remove('hide'); nudge.classList.add('hide');
    review.classList.add('show'); footer.classList.add('show');
    $('backBtn').disabled=false; $('nextBtn').style.display='none';
    $('stepTxt').innerHTML='Tu jugada · <b>'+TOTAL+'</b> partidos';
    $('barFill').style.width='100%';
  }
  function hideReview(){
    review.classList.remove('show'); footer.classList.remove('show');
    play.classList.remove('hide'); nudge.classList.remove('hide');
    $('nextBtn').style.display='';
  }

  $('confirmBtn').addEventListener('click',()=>{
    $('confirmBtn').textContent='¡Listo! Vamos al pago…';
    setTimeout(()=>{ $('confirmBtn').textContent='Confirmar y pagar'; }, 1800);
  });

  // ayuda
  $('helpBtn').addEventListener('click',()=>$('overlay').classList.add('show'));
  $('closeHelp').addEventListener('click',()=>$('overlay').classList.remove('show'));
  $('gotIt').addEventListener('click',()=>$('overlay').classList.remove('show'));
  $('overlay').addEventListener('click',e=>{ if(e.target===$('overlay')) $('overlay').classList.remove('show'); });

  // reloj en palabras
  const deadline=Date.now()+(2*86400+14*3600)*1000;
  function tick(){
    let s=Math.max(0,Math.floor((deadline-Date.now())/1000));
    const d=Math.floor(s/86400); s-=d*86400; const h=Math.floor(s/3600);
    $('timer').textContent = d>0 ? `faltan ${d}d ${h}h` : `faltan ${h}h`;
  }
  tick(); setInterval(tick,60000);

  renderMatch();
</script>
</body>
</html>
```

## Pantalla 2 — Pagar tu jugada (pasos numerados)

```html
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Pagar tu jugada — Modo fácil</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;500;600;700;800&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
<style>
  :root{
    --paper:#F2EBDC;--paper-2:#E8DDC6;--paper-3:#DED0B3;
    --ink:#20190F;--ink-soft:#5d513c;--gold:#B58A2B;--gold-bright:#D9B23E;
    --line:rgba(32,25,15,.2);--line-strong:rgba(32,25,15,.4);
    --black:#1B1610;--shadow:0 18px 40px -22px rgba(27,22,16,.55);
    --green:#2f6b30;--red:#9A3320;
  }
  *{box-sizing:border-box;margin:0;padding:0}
  body{
    font-family:'Archivo',system-ui,sans-serif;font-size:17px;
    background:radial-gradient(120% 80% at 50% -10%, #2a2218 0%, #181308 60%, #100c06 100%);
    color:var(--ink);min-height:100vh;display:flex;justify-content:center;
    padding:20px 12px 40px;line-height:1.5;
  }
  .boleta{width:100%;max-width:460px;background:var(--paper);box-shadow:var(--shadow);position:relative}
  .boleta::before,.boleta::after{content:"";position:absolute;width:14px;height:14px;border:2px solid var(--gold);opacity:.55;top:8px}
  .boleta::before{left:8px;border-right:0;border-bottom:0}
  .boleta::after{right:8px;border-left:0;border-bottom:0}

  .masthead{background:var(--black);color:var(--paper);padding:18px 20px 16px}
  .masthead-top{display:flex;align-items:center;gap:13px}
  .escudo{width:48px;height:56px;flex:none;border:2px solid var(--gold);border-radius:6px 6px 22px 22px/6px 6px 30px 30px;display:flex;align-items:center;justify-content:center;font-family:'Anton',sans-serif;color:var(--gold-bright);font-size:22px;letter-spacing:-1px}
  .eyebrow{font-family:'Space Mono',monospace;font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:var(--gold-bright);margin-bottom:3px}
  .wordmark{font-family:'Anton',sans-serif;font-size:30px;line-height:.9;text-transform:uppercase;color:var(--paper)}

  .body{padding:18px 20px 8px}

  /* resumen */
  .resumen{background:var(--paper-2);border:1px solid var(--line);border-radius:12px;padding:15px;display:flex;justify-content:space-between;align-items:center;margin-bottom:20px}
  .resumen .l{font-size:14px;color:var(--ink-soft)}
  .resumen .big{font-size:17px;font-weight:800;color:var(--ink);margin-top:2px}
  .resumen .monto{font-family:'Anton',sans-serif;font-size:34px;color:var(--ink);line-height:1}

  .h{font-size:19px;font-weight:800;color:var(--ink);margin-bottom:12px}

  /* métodos */
  .methods{display:flex;flex-direction:column;gap:11px;margin-bottom:8px}
  .method{
    width:100%;text-align:left;cursor:pointer;background:var(--paper);border:2.5px solid var(--line-strong);
    border-radius:14px;padding:15px 16px;font-family:inherit;display:flex;align-items:center;gap:13px;
    transition:border-color .12s,background .12s;
  }
  .method:hover{border-color:var(--ink-soft)}
  .method:focus-visible{outline:3px solid var(--gold-bright);outline-offset:3px}
  .method .mic{width:44px;height:44px;flex:none;border-radius:11px;background:var(--paper-3);border:1.5px solid var(--line);display:flex;align-items:center;justify-content:center;font-size:22px}
  .method .mt{flex:1}
  .method .mt .name{font-size:18px;font-weight:800;color:var(--ink)}
  .method .mt .note{font-size:14px;color:var(--ink-soft)}
  .method .mt .note.free{color:var(--green);font-weight:700}
  .method .badge{flex:none;background:var(--green);color:#fff;font-size:12px;font-weight:700;border-radius:20px;padding:4px 11px}
  .method .radio{width:26px;height:26px;flex:none;border-radius:50%;border:2.5px solid var(--line-strong);display:flex;align-items:center;justify-content:center;color:transparent;font-size:15px;font-weight:700}
  .method.sel{border-color:var(--ink);background:#fff}
  .method.sel .radio{background:var(--ink);border-color:var(--ink);color:var(--gold-bright)}

  /* pasos */
  .steps{margin-top:22px}
  .step{display:flex;gap:14px;padding-bottom:20px;position:relative}
  .step:not(:last-child)::before{content:"";position:absolute;left:18px;top:40px;bottom:0;width:2px;background:var(--line)}
  .step .n{width:38px;height:38px;flex:none;border-radius:50%;background:var(--ink);color:var(--paper);display:flex;align-items:center;justify-content:center;font-family:'Anton',sans-serif;font-size:18px;z-index:1}
  .step .sc{flex:1;padding-top:5px}
  .step .st{font-size:17px;font-weight:800;color:var(--ink);margin-bottom:4px}
  .step .sd{font-size:15px;color:var(--ink-soft)}

  /* fila de dato copiable */
  .data{background:var(--paper-2);border:1px solid var(--line);border-radius:10px;padding:11px 13px;margin-top:10px;display:flex;align-items:center;justify-content:space-between;gap:10px}
  .data .dl{font-size:13px;color:var(--ink-soft)}
  .data .dv{font-family:'Space Mono',monospace;font-size:16px;font-weight:700;color:var(--ink);word-break:break-all}
  .copy{flex:none;background:var(--ink);color:var(--paper);border:none;border-radius:9px;padding:11px 15px;font-size:14px;font-weight:700;cursor:pointer;font-family:inherit;min-height:44px}
  .copy:hover{background:#2c2418}
  .copy.ok{background:var(--green)}
  .copy:focus-visible{outline:3px solid var(--gold-bright);outline-offset:2px}

  /* subir */
  .upload{width:100%;background:var(--gold);border:2px solid var(--gold);border-radius:14px;padding:18px;font-size:18px;font-weight:800;color:var(--black);cursor:pointer;font-family:inherit;display:flex;align-items:center;justify-content:center;gap:10px;margin-top:10px}
  .upload:hover{background:var(--gold-bright)}
  .upload:focus-visible{outline:3px solid var(--ink);outline-offset:2px}
  .upload .uic{font-size:22px}

  /* resultado */
  .result{margin-top:14px;border-radius:13px;padding:16px;display:none;align-items:flex-start;gap:12px}
  .result.show{display:flex}
  .result.ok{background:rgba(47,107,48,.1);border:2px solid var(--green)}
  .result.bad{background:rgba(154,51,32,.09);border:2px solid var(--red)}
  .result .ric{font-size:24px;flex:none;line-height:1.1}
  .result .rt{font-size:17px;font-weight:800;margin-bottom:3px}
  .result.ok .rt{color:var(--green)}
  .result.bad .rt{color:var(--red)}
  .result .rd{font-size:15px;color:var(--ink)}
  .result .relink{margin-top:8px;background:none;border:none;color:var(--ink);text-decoration:underline;font-size:15px;font-weight:700;cursor:pointer;font-family:inherit;padding:0}

  .reassure{background:var(--paper-2);border:1px solid var(--line);border-radius:12px;padding:14px;margin-top:8px;font-size:15px;color:var(--ink);display:flex;gap:11px;align-items:flex-start}
  .reassure .ri{font-size:20px;flex:none}

  .footer{padding:16px 20px 24px;text-align:center;font-size:14px;color:var(--ink-soft);border-top:1px dashed var(--line-strong);margin-top:10px}
  @media (prefers-reduced-motion:reduce){*{transition:none!important}}
</style>
</head>
<body>
<div class="boleta">
  <div class="masthead">
    <div class="masthead-top">
      <div class="escudo">LCF</div>
      <div><div class="eyebrow">Liga Cañadense</div><div class="wordmark">Pagar tu jugada</div></div>
    </div>
  </div>

  <div class="body">
    <div class="resumen">
      <div><div class="l">Tu jugada</div><div class="big">Fecha 13 · 9 partidos</div></div>
      <div class="monto">$2.000</div>
    </div>

    <div class="h">¿Cómo querés pagar?</div>
    <div class="methods">
      <button class="method sel" data-m="transfer" id="mTransfer">
        <span class="mic">🏦</span>
        <span class="mt"><span class="name">Transferencia</span><span class="note free">Sin costo extra</span></span>
        <span class="badge">Recomendado</span>
        <span class="radio">✓</span>
      </button>
      <button class="method" data-m="mp" id="mMp">
        <span class="mic">💳</span>
        <span class="mt"><span class="name">Tarjeta</span><span class="note">Con MercadoPago · tiene un costo extra</span></span>
        <span class="radio">✓</span>
      </button>
    </div>

    <div id="transferSteps">
      <div class="steps">
        <div class="step">
          <div class="n">1</div>
          <div class="sc">
            <div class="st">Hacé la transferencia</div>
            <div class="sd">Mandá <b>$2.000</b> a este alias desde tu banco o billetera:</div>
            <div class="data">
              <div><div class="dl">Alias</div><div class="dv">PRODE.LCF.CAÑADA</div></div>
              <button class="copy" data-copy="PRODE.LCF.CAÑADA">Copiar</button>
            </div>
          </div>
        </div>
        <div class="step">
          <div class="n">2</div>
          <div class="sc">
            <div class="st">Sacale una foto al comprobante</div>
            <div class="sd">Cuando termines la transferencia, sacá una foto o una captura de pantalla del comprobante.</div>
          </div>
        </div>
        <div class="step">
          <div class="n">3</div>
          <div class="sc">
            <div class="st">Subí esa foto acá</div>
            <div class="sd">Así sabemos que ya pagaste y confirmamos tu jugada.</div>
            <button class="upload" id="uploadBtn"><span class="uic">📷</span> Subir la foto del comprobante</button>
            <input type="file" id="fileInput" accept="image/png,image/jpeg,application/pdf" hidden>

            <div class="result" id="result">
              <span class="ric" id="rIc"></span>
              <div><div class="rt" id="rT"></div><div class="rd" id="rD"></div>
                <button class="relink" id="relink">Subir otra foto</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="reassure">
        <span class="ri">🔒</span>
        <span>Tu foto es privada: solo la ve la organización para confirmar el pago. Cuando lo revisemos, <b>te avisamos. Tu jugada no se pierde.</b></span>
      </div>
    </div>
  </div>

  <div class="footer">¿Algún problema? Escribinos y te ayudamos.</div>
</div>

<script>
  const $=id=>document.getElementById(id);
  // método
  document.querySelectorAll('.method').forEach(b=>{
    b.addEventListener('click',()=>{
      document.querySelectorAll('.method').forEach(x=>x.classList.remove('sel'));
      b.classList.add('sel');
      $('transferSteps').style.display = b.dataset.m==='transfer' ? 'block' : 'none';
    });
  });
  // copiar
  document.querySelectorAll('.copy').forEach(btn=>{
    btn.addEventListener('click',async()=>{
      try{ await navigator.clipboard.writeText(btn.dataset.copy);}catch(e){}
      const t=btn.textContent; btn.textContent='¡Copiado!'; btn.classList.add('ok');
      setTimeout(()=>{btn.textContent=t;btn.classList.remove('ok');},1400);
    });
  });
  // subir + anti-duplicado real (SHA-256)
  const usedHashes=new Set();
  const input=$('fileInput'), result=$('result');
  $('uploadBtn').addEventListener('click',()=>input.click());
  $('relink').addEventListener('click',()=>input.click());
  input.addEventListener('change',async()=>{
    const file=input.files[0]; if(!file) return;
    const okType=['image/png','image/jpeg','application/pdf'].includes(file.type);
    if(!okType){ return show('bad','⚠️','Ese archivo no sirve','Subí una foto (JPG o PNG) o un PDF del comprobante.'); }
    if(file.size>5*1024*1024){ return show('bad','⚠️','La foto es muy pesada','Probá con una foto más liviana (menos de 5 MB).'); }
    const buf=await file.arrayBuffer();
    const digest=await crypto.subtle.digest('SHA-256',buf);
    const hash=[...new Uint8Array(digest)].map(b=>b.toString(16).padStart(2,'0')).join('');
    if(usedHashes.has(hash)){
      show('bad','🚫','Este comprobante ya lo usaste','Parece la misma foto de otra jugada. Subí el comprobante de esta transferencia.');
    }else{
      usedHashes.add(hash);
      show('ok','✅','¡Listo! Recibimos tu comprobante','Lo vamos a revisar y te avisamos cuando quede confirmado. Tu jugada quedó guardada.');
    }
    input.value='';
  });
  function show(kind,ic,t,d){
    result.className='result show '+kind;
    $('rIc').textContent=ic; $('rT').textContent=t; $('rD').textContent=d;
  }
</script>
</body>
</html>
```

## Pantalla 3 — Mis jugadas (historial)

```html
<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Mis jugadas — Modo fácil</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Anton&family=Archivo:wght@400;500;600;700;800&family=Space+Mono:wght@400;700&display=swap" rel="stylesheet">
<style>
  :root{
    --paper:#F2EBDC;--paper-2:#E8DDC6;--paper-3:#DED0B3;
    --ink:#20190F;--ink-soft:#5d513c;--gold:#B58A2B;--gold-bright:#D9B23E;
    --line:rgba(32,25,15,.2);--line-strong:rgba(32,25,15,.4);
    --black:#1B1610;--shadow:0 18px 40px -22px rgba(27,22,16,.55);
    --green:#2f6b30;--red:#9A3320;--amber:#8a5e10;
  }
  *{box-sizing:border-box;margin:0;padding:0}
  body{
    font-family:'Archivo',system-ui,sans-serif;font-size:17px;
    background:radial-gradient(120% 80% at 50% -10%, #2a2218 0%, #181308 60%, #100c06 100%);
    color:var(--ink);min-height:100vh;display:flex;justify-content:center;
    padding:20px 12px 40px;line-height:1.5;
  }
  .wrap{width:100%;max-width:460px}

  .masthead{background:var(--black);color:var(--paper);padding:18px 20px;box-shadow:var(--shadow);position:relative}
  .masthead::before,.masthead::after{content:"";position:absolute;width:13px;height:13px;border:2px solid var(--gold);opacity:.55;top:8px}
  .masthead::before{left:8px;border-right:0;border-bottom:0}
  .masthead::after{right:8px;border-left:0;border-bottom:0}
  .masthead-top{display:flex;align-items:center;gap:13px}
  .escudo{width:46px;height:54px;flex:none;border:2px solid var(--gold);border-radius:6px 6px 22px 22px/6px 6px 30px 30px;display:flex;align-items:center;justify-content:center;font-family:'Anton',sans-serif;color:var(--gold-bright);font-size:20px;letter-spacing:-1px}
  .eyebrow{font-family:'Space Mono',monospace;font-size:11px;letter-spacing:.22em;text-transform:uppercase;color:var(--gold-bright);margin-bottom:3px}
  .wordmark{font-family:'Anton',sans-serif;font-size:30px;line-height:.9;text-transform:uppercase;color:var(--paper)}

  /* resumen de temporada en palabras */
  .season{background:var(--paper-2);box-shadow:var(--shadow);padding:16px 20px;border-bottom:1px solid var(--line)}
  .season .row{display:flex;align-items:center;gap:12px}
  .season .pos{font-family:'Anton',sans-serif;font-size:40px;color:var(--gold);line-height:.85}
  .season .txt{font-size:16px;color:var(--ink)}
  .season .txt b{font-weight:800}
  .season .sub{font-size:14px;color:var(--ink-soft);margin-top:2px}

  .list{margin-top:14px;display:flex;flex-direction:column;gap:12px}
  .card{background:var(--paper);box-shadow:var(--shadow);border-radius:12px;overflow:hidden}
  .card-row{display:flex;align-items:center;gap:13px;padding:16px;cursor:pointer;width:100%;border:none;background:none;font-family:inherit;text-align:left}
  .card-row:focus-visible{outline:3px solid var(--gold-bright);outline-offset:-3px}
  .fecha{width:56px;height:56px;flex:none;background:var(--black);border-radius:11px;display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--gold-bright)}
  .fecha .ft{font-family:'Space Mono',monospace;font-size:9px;letter-spacing:.1em;text-transform:uppercase;color:#9b8b63}
  .fecha .fn{font-family:'Anton',sans-serif;font-size:26px;line-height:.8}
  .cmid{flex:1;min-width:0}
  .status{display:inline-flex;align-items:center;gap:7px;font-size:16px;font-weight:800}
  .status .si{font-size:18px}
  .s-ok{color:var(--green)} .s-wait{color:var(--amber)} .s-exp{color:var(--ink-soft)}
  .cmid .extra{font-size:14px;color:var(--ink-soft);margin-top:3px}
  .chev{flex:none;color:var(--ink-soft);font-size:18px;transition:transform .2s}
  .card.open .chev{transform:rotate(180deg)}

  .detail{display:none;padding:0 16px 16px;border-top:1px solid var(--line)}
  .card.open .detail{display:block}
  .detail .dl{font-size:13px;color:var(--ink-soft);text-transform:uppercase;letter-spacing:.06em;margin:14px 0 10px}
  .pick{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--line)}
  .pick:last-child{border-bottom:none}
  .pick .pg{flex:1;font-size:15px;color:var(--ink)}
  .pick .pr{font-size:15px;font-weight:700;color:var(--ink)}
  .pick .pm{flex:none;font-size:18px;width:24px;text-align:center}
  .pick.hit .pm{color:var(--green)} .pick.miss .pm{color:var(--red)}
  .pick.miss{opacity:.65}
  .note{font-size:14px;color:var(--ink-soft);margin-top:12px;line-height:1.5}
  .note.warn{color:var(--red)}

  @media (prefers-reduced-motion:reduce){*{transition:none!important}}
</style>
</head>
<body>
<div class="wrap">
  <div class="masthead">
    <div class="masthead-top">
      <div class="escudo">LCF</div>
      <div><div class="eyebrow">Liga Cañadense</div><div class="wordmark">Mis jugadas</div></div>
    </div>
  </div>

  <div class="season">
    <div class="row">
      <div class="pos">12°</div>
      <div>
        <div class="txt">Vas <b>12° entre 124 jugadores</b></div>
        <div class="sub">38 puntos en lo que va del Apertura 2026 · 5 jugadas</div>
      </div>
    </div>
  </div>

  <div class="list" id="list"></div>
</div>

<script>
  // estado: 'verif' (en revisión) | 'pagada' | 'exp' (no pagó a tiempo)
  const JUGADAS=[
    { fecha:13, state:'verif',
      note:'Subiste el comprobante hace un rato. Lo estamos revisando y te avisamos.',
      picks:[['Carcarañá vs Cosmopolita','Gana Carcarañá',null],['Campaña vs Correa','Empate',null],['El Porvenir vs Sportsman','Gana El Porvenir',null],['Sport Cañadense vs Barraca','Gana Sport Cañadense',null],['Defensores vs América','Gana América',null],['Everton vs N.O. Boys','Empate',null],['Williams Kemmis vs U. Tortugas','Gana Williams Kemmis',null],['Sportivo vs Belgrano','Gana Belgrano',null],['Montes de Oca vs Argentino','Gana Montes de Oca',null]] },

    { fecha:12, state:'pagada', aciertos:7,
      picks:[['Carcarañá vs Cosmopolita','Gana Carcarañá',true],['Cosmopolita vs Correa','Gana Correa',true],['Campaña vs Correa','Empate',true],['Sport C. vs Barraca','Gana Sport C.',true],['Defensores vs América','Gana Defensores',false],['Everton vs N.O. Boys','Gana N.O. Boys',true],['Williams K. vs Tortugas','Gana Williams K.',true],['Sportivo vs Belgrano','Empate',false],['Montes de Oca vs Argentino','Gana Montes de Oca',true]] },

    { fecha:11, state:'pagada', aciertos:5,
      picks:[['El Porvenir vs Sportsman','Gana El Porvenir',false],['Correa vs Campaña','Gana Campaña',true],['Campaña vs Correa','Gana Campaña',true],['Barraca vs América','Gana América',true],['América vs N.O. Boys','Empate',false],['N.O. Boys vs Unión','Gana N.O. Boys',true],['Tortugas vs Belgrano','Gana Belgrano',false],['Belgrano vs Argentino','Gana Belgrano',true],['Argentino vs Almafuerte','Empate',false]] },

    { fecha:10, state:'exp',
      note:'No llegó el pago antes del cierre, así que esta jugada no entró. ¡La próxima pagá antes del sábado!',
      picks:[['Carcarañá vs Cosmopolita','Gana Carcarañá',null],['Campaña vs Correa','Empate',null],['El Porvenir vs Sportsman','Gana Sportsman',null],['Sport C. vs Barraca','Gana Sport C.',null],['Defensores vs América','Gana Defensores',null],['Everton vs N.O. Boys','Empate',null],['Williams K. vs Tortugas','Gana Tortugas',null],['Sportivo vs Belgrano','Gana Sportivo',null],['Montes de Oca vs Argentino','Empate',null]] },
  ];

  const list=document.getElementById('list');

  JUGADAS.forEach(j=>{
    const played=typeof j.aciertos==='number';
    const card=document.createElement('div'); card.className='card';

    let status,extra;
    if(j.state==='verif'){ status='<span class="status s-wait"><span class="si">⏳</span> En revisión</span>'; extra='Esperando que confirmemos tu pago'; }
    else if(j.state==='pagada'){ status='<span class="status s-ok"><span class="si">✅</span> Pagada</span>'; extra='Acertaste <b>'+j.aciertos+' de 9</b> partidos'; }
    else { status='<span class="status s-exp"><span class="si">⌛</span> No entró</span>'; extra='No se pagó a tiempo'; }

    const picksHtml=j.picks.map(([g,r,hit])=>{
      let cls='', mark='';
      if(hit===true){ cls='hit'; mark='✔'; }
      else if(hit===false){ cls='miss'; mark='✘'; }
      return `<div class="pick ${cls}"><span class="pg">${g}</span><span class="pr">${r}</span><span class="pm">${mark}</span></div>`;
    }).join('');

    const note = j.note ? `<div class="note ${j.state==='exp'?'warn':''}">${j.note}</div>` : '';

    card.innerHTML=`
      <button class="card-row" aria-expanded="false">
        <div class="fecha"><div class="ft">Fecha</div><div class="fn">${j.fecha}</div></div>
        <div class="cmid">${status}<div class="extra">${extra}</div></div>
        <div class="chev">▾</div>
      </button>
      <div class="detail">
        <div class="dl">${played?'Tus pronósticos (✔ acertaste · ✘ erraste)':'Tus pronósticos'}</div>
        ${picksHtml}
        ${note}
      </div>`;

    const btn=card.querySelector('.card-row');
    btn.addEventListener('click',()=>{
      const open=card.classList.toggle('open');
      btn.setAttribute('aria-expanded',open);
    });
    list.appendChild(card);
  });
</script>
</body>
</html>
```
