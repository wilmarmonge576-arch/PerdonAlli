const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => [...document.querySelectorAll(sel)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Pestañas ---------- */
const tabs = $$('.tab');
const panels = $$('.panel');
const panelsEl = $('#panels');

function actual() {
  return tabs.findIndex(t => t.getAttribute('aria-selected') === 'true');
}

function activar(i, enfocar = false) {
  if (i < 0 || i >= tabs.length) return;
  tabs.forEach((t, j) => {
    const on = j === i;
    t.setAttribute('aria-selected', on);
    t.tabIndex = on ? 0 : -1;
    panels[j].classList.toggle('active', on);
  });
  if (enfocar) tabs[i].focus();
  tabs[i].scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
}

tabs.forEach((t, i) => t.addEventListener('click', () => activar(i)));

$('#tablist').addEventListener('keydown', (e) => {
  const i = actual();
  if (e.key === 'ArrowRight') { e.preventDefault(); activar((i + 1) % tabs.length, true); }
  if (e.key === 'ArrowLeft')  { e.preventDefault(); activar((i - 1 + tabs.length) % tabs.length, true); }
  if (e.key === 'Home') { e.preventDefault(); activar(0, true); }
  if (e.key === 'End')  { e.preventDefault(); activar(tabs.length - 1, true); }
});

$$('[data-ir]').forEach((b) => {
  b.addEventListener('click', () => activar(Number(b.dataset.ir)));
});

/* Deslizar a los lados */
let x0 = null, y0 = null;
panelsEl.addEventListener('touchstart', (e) => {
  x0 = e.touches[0].clientX;
  y0 = e.touches[0].clientY;
}, { passive: true });

panelsEl.addEventListener('touchend', (e) => {
  if (x0 === null) return;
  const dx = e.changedTouches[0].clientX - x0;
  const dy = e.changedTouches[0].clientY - y0;
  x0 = null;
  if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) {
    activar(actual() + (dx < 0 ? 1 : -1));
  }
}, { passive: true });

/* ---------- Disco giratorio original ---------- */
const vinilo = $('#vinilo');
const cancion = $('#cancion');
const viniloTxt = $('#vinilo-txt');

function setSonando(on) {
  vinilo.setAttribute('aria-pressed', on);
  viniloTxt.textContent = on ? 'Tocá otra vez para pausar' : 'Tocá el disco para escucharla';
}

vinilo.addEventListener('click', () => {
  if (!cancion.paused) {
    cancion.pause();
    setSonando(false);
    return;
  }
  cancion.play()
    .then(() => setSonando(true))
    .catch(() => {
      viniloTxt.textContent = 'Poné el archivo idiota.mp3 en esta misma carpeta';
    });
});

cancion.addEventListener('ended', () => setSonando(false));
cancion.addEventListener('error', () => {
  viniloTxt.textContent = 'Poné el archivo idiota.mp3 en esta misma carpeta';
});

/* ---------- Pregunta final ---------- */
const subs = {
  pregunta: $('#pregunta'),
  si: $('#respuesta-si'),
  no: $('#respuesta-no')
};

/* Canciones de respuesta: "Sí" y "No" */
const audioRespuesta = {
  si: $('#cancion-si'),
  no: $('#cancion-no')
};

/* Disco extra: aparece al tocar Sí o No */
const viniloExtra = $('#vinilo2');
const viniloExtraWrap = $('#vinilo-extra-wrap');
const viniloExtraTxt = $('#vinilo2-txt');
let respuestaActiva = null;

function setSonandoExtra(on) {
  viniloExtra.setAttribute('aria-pressed', on);
  viniloExtraTxt.textContent = on ? 'Tocá otra vez para pausar' : 'Tocá el disco para escucharla';
}

function mostrar(clave) {
  Object.entries(subs).forEach(([k, el]) => el.classList.toggle('active', k === clave));

  // Parar el disco original, el disco extra y las canciones de respuesta
  cancion.pause();
  setSonando(false);
  Object.values(audioRespuesta).forEach((a) => {
    a.pause();
    a.currentTime = 0;
  });
  setSonandoExtra(false);

  // Mostrar el disco extra solo si la respuesta tiene canción
  respuestaActiva = audioRespuesta[clave] ? clave : null;
  viniloExtraWrap.hidden = !respuestaActiva;

  if (respuestaActiva) {
    audioRespuesta[respuestaActiva].play()
      .then(() => setSonandoExtra(true))
      .catch(() => {});
  }
}

function lluviaDeCorazones() {
  if (reduce) return;
  for (let i = 0; i < 14; i++) {
    setTimeout(() => {
      const h = document.createElement('span');
      h.className = 'float';
      h.textContent = '♥';
      h.style.left = (Math.random() * 100) + 'vw';
      h.style.fontSize = (14 + Math.random() * 16) + 'px';
      document.body.appendChild(h);
      h.animate([
        { transform: 'translateY(0)', opacity: 1 },
        { transform: `translateY(-${100 + Math.random() * 40}vh)`, opacity: 0 }
      ], { duration: 2600 + Math.random() * 1600, easing: 'ease-out' })
        .onfinish = () => h.remove();
    }, i * 160);
  }
}

$('#btn-si').addEventListener('click', () => {
  mostrar('si');
  lluviaDeCorazones();
});
$('#btn-no').addEventListener('click', () => mostrar('no'));
$('#btn-volver').addEventListener('click', () => mostrar('pregunta'));

/* Click en el disco extra: pausa o reanuda la canción de la respuesta */
viniloExtra.addEventListener('click', () => {
  if (!respuestaActiva) return;
  const a = audioRespuesta[respuestaActiva];

  if (!a.paused) {
    a.pause();
    setSonandoExtra(false);
    return;
  }
  a.play()
    .then(() => setSonandoExtra(true))
    .catch(() => {
      viniloExtraTxt.textContent = 'No pude reproducir la canción';
    });
});

Object.values(audioRespuesta).forEach((a) => {
  a.addEventListener('ended', () => setSonandoExtra(false));
});

/* ---------- Jardín de lirios ---------- */
// Cada lirio tiene su tamaño, su retraso y su tono, así florecen en momentos distintos.
const lirios = [
  { w: 96,  delay: 0.0, tono: 0,   mt: 40 },
  { w: 136, delay: 0.9, tono: -12, mt: 0 },
  { w: 164, delay: 0.3, tono: 8,   mt: 0 },
  { w: 118, delay: 1.5, tono: -22, mt: 30 },
  { w: 84,  delay: 0.6, tono: 14,  mt: 60 }
];

function lirioSVG() {
  return `
  <svg viewBox="0 0 300 380" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <path d="M150 150 C146 220 156 290 150 378" fill="none" stroke="#6f8f6a" stroke-width="5" stroke-linecap="round"/>
    <path d="M150 300 C120 290 104 268 102 240 C130 248 146 266 150 300 Z" fill="#7d9e73"/>
    <path d="M150 330 C176 318 194 296 198 268 C170 278 154 300 150 330 Z" fill="#7d9e73"/>
    <g transform="translate(150 150)">
      ${[0, 60, 120, 180, 240, 300].map(a =>
        `<g transform="rotate(${a})"><path class="pet" d="M0 0 C-30 -28 -28 -84 0 -104 C28 -84 30 -28 0 0 Z" fill="#f6e9ec" stroke="#d9a0a0" stroke-width="1.5"/></g>`
      ).join('')}
      ${[30, 90, 150, 210, 270, 330].map(a =>
        `<g transform="rotate(${a})"><path class="pet dos" d="M0 0 C-22 -20 -20 -62 0 -76 C20 -62 22 -20 0 0 Z" fill="#fbf2f4" stroke="#d9a0a0" stroke-width="1.2"/></g>`
      ).join('')}
      <circle r="7" fill="#c8a25e"/>
      ${[20, 100, 180, 260].map(a =>
        `<g transform="rotate(${a})"><g class="est"><path d="M0 0 L0 -40" stroke="#c8a25e" stroke-width="2"/><circle cy="-44" r="4" fill="#b5652f"/></g></g>`
      ).join('')}
    </g>
  </svg>`;
}

const jardin = $('#jardin');
lirios.forEach((l) => {
  const f = document.createElement('div');
  f.className = 'flor';
  f.style.setProperty('--w', l.w + 'px');
  f.style.setProperty('--delay', l.delay + 's');
  f.style.setProperty('--tono', l.tono + 'deg');
  f.style.marginBottom = l.mt + 'px';
  f.innerHTML = lirioSVG();
  jardin.appendChild(f);
});