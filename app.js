/* Mi cuaderno de la asamblea 2026-2027 — lógica de la app (sin dependencias) */
(() => {
  'use strict';

  const KEY = 'cuaderno-asamblea-2026-2027:v1';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- Estado guardado ----------
     f: campos de escritura   c: casillas   t: textos editados del programa
     x: líneas extra por lista   o: círculos de bautismo   d: trazos del dibujo */
  let S = { f: {}, c: {}, t: {}, x: {}, o: [], d: [] };

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) S = Object.assign(S, JSON.parse(raw));
    } catch (e) { /* almacenamiento no disponible: se trabaja en memoria */ }
  }

  let saveTimer, savedTimer;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flush, 300);
  }
  function flush() {
    clearTimeout(saveTimer);
    try {
      localStorage.setItem(KEY, JSON.stringify(S));
      const el = $('#saved');
      el.classList.add('on');
      clearTimeout(savedTimer);
      savedTimer = setTimeout(() => el.classList.remove('on'), 1400);
    } catch (e) {
      toast('No se pudo guardar: el almacenamiento está lleno o bloqueado.');
    }
  }
  addEventListener('pagehide', flush);
  document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('on'), 3200);
  }

  /* ---------- Campos de texto que crecen hacia abajo ---------- */
  function fit(t) {
    t.style.height = 'auto';
    t.style.height = (t.scrollHeight + (t.offsetHeight - t.clientHeight)) + 'px';
  }
  function fitAll() { $$('textarea.fld').forEach(fit); }
  let rzTimer;
  addEventListener('resize', () => { clearTimeout(rzTimer); rzTimer = setTimeout(fitAll, 120); });
  addEventListener('orientationchange', () => setTimeout(fitAll, 250));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);

  document.addEventListener('input', e => {
    const t = e.target;
    if (t.matches && t.matches('textarea.fld[data-f]')) {
      let v = t.value;
      if (t.hasAttribute('data-single')) v = v.replace(/\n/g, ' ');
      if (v) S.f[t.dataset.f] = v; else delete S.f[t.dataset.f];
      fit(t);
      save();
    }
  });
  document.addEventListener('keydown', e => {
    const t = e.target;
    if (e.key === 'Enter' && t.matches && t.matches('textarea[data-single]')) {
      e.preventDefault();
      t.blur();
    }
  });

  /* ---------- Listas de puntos (con líneas extra) ---------- */
  function buildLines(box) {
    const id = box.dataset.lines;
    const base = parseInt(box.dataset.n, 10) || 3;
    const extra = Math.min(parseInt(S.x[id], 10) || 0, 40);
    box.textContent = '';
    for (let i = 1; i <= base + extra; i++) {
      const row = document.createElement('div');
      row.className = 'ln';
      const num = document.createElement('span');
      num.className = 'num';
      num.textContent = i;
      const ta = document.createElement('textarea');
      ta.className = 'fld';
      ta.rows = 1;
      ta.id = `${id}-${i}`;
      ta.dataset.f = ta.id;
      ta.setAttribute('aria-label', `Punto ${i}`);
      ta.value = S.f[ta.id] || '';
      row.append(num, ta);
      box.append(row);
    }
    const tools = document.createElement('div');
    tools.className = 'lines-tools';
    const add = document.createElement('button');
    add.type = 'button'; add.textContent = '+ Añadir línea';
    add.addEventListener('click', () => {
      S.x[id] = (parseInt(S.x[id], 10) || 0) + 1;
      save(); buildLines(box); fitAll();
      const last = $$('textarea', box).pop(); if (last) last.focus();
    });
    const del = document.createElement('button');
    del.type = 'button'; del.textContent = '− Quitar última';
    del.hidden = extra === 0;
    del.addEventListener('click', () => {
      const n = base + (parseInt(S.x[id], 10) || 0);
      const key = `${id}-${n}`;
      if (S.f[key] && !confirm('La última línea tiene texto. ¿Quitarla?')) return;
      delete S.f[key];
      S.x[id] = Math.max(0, (parseInt(S.x[id], 10) || 0) - 1);
      if (!S.x[id]) delete S.x[id];
      save(); buildLines(box); fitAll();
    });
    tools.append(add, del);
    box.append(tools);
  }

  /* ---------- Casillas (checklist) ---------- */
  function markItem(input) {
    const item = input.closest('[data-item]');
    if (item) item.classList.toggle('done', input.checked);
  }
  function progress() {
    const all = $$('input[data-c]');
    const done = all.filter(i => i.checked).length;
    $('#prog').textContent = `${done}/${all.length}`;
    $('#meter').style.width = all.length ? (100 * done / all.length) + '%' : '0';
  }
  function initChecks() {
    $$('input[data-c]').forEach(i => {
      i.checked = !!S.c[i.dataset.c];
      markItem(i);
    });
    document.addEventListener('change', e => {
      const i = e.target;
      if (i.matches && i.matches('input[data-c]')) {
        if (i.checked) S.c[i.dataset.c] = 1; else delete S.c[i.dataset.c];
        markItem(i); progress(); save();
      }
    });
    progress();
  }

  /* ---------- Círculos de bautismo ---------- */
  function initCircles() {
    $$('[data-circles]').forEach(box => {
      const n = parseInt(box.dataset.circles, 10) || 20;
      for (let i = 0; i < n; i++) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'circ';
        b.setAttribute('role', 'checkbox');
        b.setAttribute('aria-label', `Círculo ${i + 1} de ${n}`);
        b.setAttribute('aria-checked', S.o[i] ? 'true' : 'false');
        b.addEventListener('click', () => {
          const on = b.getAttribute('aria-checked') !== 'true';
          b.setAttribute('aria-checked', on ? 'true' : 'false');
          S.o[i] = on ? 1 : 0;
          save();
        });
        box.append(b);
      }
    });
  }

  /* ---------- Textos del programa editables ---------- */
  function initTexts() {
    $$('[data-t]').forEach(el => {
      el.dataset.def = el.textContent;
      const v = S.t[el.dataset.t];
      if (typeof v === 'string') el.textContent = v;
    });
    document.addEventListener('input', e => {
      const el = e.target;
      if (el.matches && el.matches('[data-t]')) {
        const v = el.textContent;
        if (v === el.dataset.def) delete S.t[el.dataset.t]; else S.t[el.dataset.t] = v;
        save();
      }
    });
    document.addEventListener('paste', e => {
      const el = e.target;
      if (el.closest && el.closest('[data-t]')) {
        e.preventDefault();
        const txt = (e.clipboardData || window.clipboardData).getData('text').replace(/\s*\n\s*/g, ' ');
        document.execCommand('insertText', false, txt);
      }
    });
    document.addEventListener('keydown', e => {
      const el = e.target;
      if (e.key === 'Enter' && el.matches && el.matches('[data-t]')) { e.preventDefault(); el.blur(); }
    });
  }
  function setEditing(on) {
    document.body.classList.toggle('editing', on);
    $$('[data-t]').forEach(el => {
      if (on) el.setAttribute('contenteditable', 'true'); else el.removeAttribute('contenteditable');
      el.spellcheck = on;
    });
    $('#act-edit').textContent = on ? '✅ Terminar de editar textos' : '✏️ Editar textos del programa';
    if (on) toast('Toca cualquier título, hora, pregunta o texto bíblico para cambiarlo.');
  }

  /* ---------- Menú ---------- */
  const menu = $('#menu');
  function openMenu() { menu.classList.add('open'); menu.setAttribute('aria-hidden', 'false'); $('#btn-menu').setAttribute('aria-expanded', 'true'); }
  function closeMenu() { menu.classList.remove('open'); menu.setAttribute('aria-hidden', 'true'); $('#btn-menu').setAttribute('aria-expanded', 'false'); }
  $('#btn-menu').addEventListener('click', () => menu.classList.contains('open') ? closeMenu() : openMenu());
  menu.addEventListener('click', e => { if (e.target.hasAttribute('data-close')) closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  $$('[data-go]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    closeMenu();
    const s = $('#h' + a.dataset.go);
    if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));

  $('#act-edit').addEventListener('click', () => { setEditing(!document.body.classList.contains('editing')); closeMenu(); });
  $('#btn-edit-done').addEventListener('click', () => setEditing(false));
  $('#act-print').addEventListener('click', () => { closeMenu(); fitAll(); setTimeout(() => window.print(), 150); });

  $('#act-restore').addEventListener('click', () => {
    if (!confirm('¿Volver a los textos originales del programa? (tus notas no se borran)')) return;
    S.t = {}; flush();
    $$('[data-t]').forEach(el => { el.textContent = el.dataset.def; });
    closeMenu(); toast('Textos originales restaurados.');
  });
  $('#act-reset').addEventListener('click', () => {
    if (!confirm('¿Borrar TODAS tus notas, casillas y el dibujo? Esta acción no se puede deshacer.')) return;
    S.f = {}; S.c = {}; S.x = {}; S.o = []; S.d = [];
    flush(); location.reload();
  });

  /* Copia de seguridad */
  $('#act-export').addEventListener('click', () => {
    flush();
    const blob = new Blob([JSON.stringify({ app: 'cuaderno-asamblea-2026-2027', v: 1, data: S })], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `mi-cuaderno-respaldo-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    closeMenu(); toast('Copia de seguridad guardada.');
  });
  $('#act-import').addEventListener('click', () => $('#file-import').click());
  $('#file-import').addEventListener('change', e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const j = JSON.parse(rd.result);
        const d = j && j.app === 'cuaderno-asamblea-2026-2027' ? j.data : null;
        if (!d) throw new Error('formato');
        const obj = o => (o && typeof o === 'object' && !Array.isArray(o)) ? o : {};
        const clean = {};
        const strs = o => { const r = {}; Object.keys(obj(o)).forEach(k => { if (typeof o[k] === 'string') r[k] = o[k].slice(0, 5000); }); return r; };
        clean.f = strs(d.f); clean.t = strs(d.t);
        clean.c = {}; Object.keys(obj(d.c)).forEach(k => { if (d.c[k]) clean.c[k] = 1; });
        clean.x = {}; Object.keys(obj(d.x)).forEach(k => { const n = parseInt(d.x[k], 10); if (n > 0) clean.x[k] = Math.min(n, 40); });
        clean.o = Array.isArray(d.o) ? d.o.slice(0, 20).map(v => v ? 1 : 0) : [];
        clean.d = Array.isArray(d.d) ? d.d.slice(0, 3000).filter(s => s && Array.isArray(s.p) && s.p.length).map(s => ({
          c: /^#[0-9a-fA-F]{6}$/.test(s.c) ? s.c : '#1e2a44', w: Math.min(Math.max(+s.w || 9, 1), 80), e: s.e ? 1 : 0,
          p: s.p.slice(0, 4000).map(q => [Math.round(+q[0] || 0), Math.round(+q[1] || 0)])
        })) : [];
        if (!confirm('Esto reemplazará lo que tienes escrito ahora. ¿Continuar?')) return;
        S = clean; flush(); location.reload();
      } catch (err) {
        toast('Ese archivo no es una copia de seguridad válida.');
      }
    };
    rd.readAsText(file);
  });

  /* Instalación */
  let deferred = null;
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  addEventListener('beforeinstallprompt', e => {
    e.preventDefault(); deferred = e;
    if (!standalone) $('#act-install').hidden = false;
  });
  addEventListener('appinstalled', () => { $('#act-install').hidden = true; toast('¡App instalada!'); });
  $('#act-install').addEventListener('click', async () => {
    closeMenu();
    if (!deferred) return;
    deferred.prompt();
    try { await deferred.userChoice; } catch (e) {}
    deferred = null; $('#act-install').hidden = true;
  });
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (isIOS && !standalone) $('#ios-note').hidden = false;

  /* ---------- Dibujo ---------- */
  function initDrawing() {
    const cv = $('#lienzo');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    const hint = $('#hint');
    let color = '#1e2a44', size = 9, erase = false, drawMode = true;
    let cur = null;

    function paint(s) {
      const p = s.p;
      ctx.save();
      ctx.globalCompositeOperation = s.e ? 'destination-out' : 'source-over';
      ctx.strokeStyle = ctx.fillStyle = s.c;
      ctx.lineWidth = s.w; ctx.lineCap = ctx.lineJoin = 'round';
      if (p.length === 1) {
        ctx.beginPath(); ctx.arc(p[0][0], p[0][1], s.w / 2, 0, Math.PI * 2); ctx.fill();
      } else {
        ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
        for (let i = 1; i < p.length - 1; i++) {
          ctx.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
        }
        ctx.lineTo(p[p.length - 1][0], p[p.length - 1][1]);
        ctx.stroke();
      }
      ctx.restore();
    }
    function redraw() { ctx.clearRect(0, 0, W, H); S.d.forEach(paint); hint.classList.toggle('hide', S.d.length > 0 || !!cur); }
    const pt = e => {
      const r = cv.getBoundingClientRect();
      return [Math.round((e.clientX - r.left) * W / r.width), Math.round((e.clientY - r.top) * H / r.height)];
    };

    cv.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' && !drawMode) return;
      if (e.button > 0) return;
      e.preventDefault();
      try { cv.setPointerCapture(e.pointerId); } catch (_) {}
      cur = { c: color, w: erase ? size * 3 : size, e: erase ? 1 : 0, p: [pt(e)] };
      hint.classList.add('hide');
      paint(cur);
    });
    cv.addEventListener('pointermove', e => {
      if (!cur) return;
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      for (const ev of (evs.length ? evs : [e])) {
        const a = cur.p[cur.p.length - 1], b = pt(ev);
        if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) < 2) continue;
        cur.p.push(b);
        ctx.save();
        ctx.globalCompositeOperation = cur.e ? 'destination-out' : 'source-over';
        ctx.strokeStyle = cur.c; ctx.lineWidth = cur.w; ctx.lineCap = ctx.lineJoin = 'round';
        ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
        ctx.restore();
      }
    });
    const end = () => {
      if (!cur) return;
      S.d.push(cur); cur = null;
      redraw(); save();
    };
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
    cv.addEventListener('contextmenu', e => e.preventDefault());

    $$('.swatch').forEach(b => b.addEventListener('click', () => {
      color = b.dataset.color; erase = false;
      $$('.swatch').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
      $('#t-erase').setAttribute('aria-pressed', 'false');
    }));
    $$('[data-size]').forEach(b => b.addEventListener('click', () => {
      size = parseInt(b.dataset.size, 10);
      $$('[data-size]').forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    }));
    $('#t-erase').addEventListener('click', e => {
      erase = !erase; e.currentTarget.setAttribute('aria-pressed', erase ? 'true' : 'false');
    });
    $('#t-undo').addEventListener('click', () => { S.d.pop(); redraw(); save(); });
    $('#t-clear').addEventListener('click', () => {
      if (!S.d.length || !confirm('¿Borrar todo el dibujo?')) return;
      S.d = []; redraw(); save();
    });
    $('#t-mode').addEventListener('click', e => {
      drawMode = !drawMode;
      e.currentTarget.setAttribute('aria-pressed', drawMode ? 'true' : 'false');
      e.currentTarget.textContent = drawMode ? 'Dibujar con el dedo' : 'Mover la página';
      document.body.classList.toggle('no-draw', !drawMode);
    });
    redraw();
  }

  /* ---------- Inicio ---------- */
  load();
  initTexts();
  $$('[data-lines]').forEach(buildLines);
  $$('textarea.fld[data-f]').forEach(t => { t.value = S.f[t.dataset.f] || ''; });
  initChecks();
  initCircles();
  initDrawing();
  fitAll();
  requestAnimationFrame(fitAll);

  /* Service worker (funcionamiento sin internet) */
  if ('serviceWorker' in navigator) {
    const had = !!navigator.serviceWorker.controller;
    addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (had) toast('App actualizada a la última versión.'); });
  }
})();
