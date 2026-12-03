/* =====================================================================
   nosotros.js — AutoGas · Página Nosotros
   1. Adelanto del video en "Recorre nuestro taller": mudo, en bucle,
      solo cuando está en pantalla (respeta "reducir movimiento" y
      "ahorro de datos": en ese caso queda la imagen fija).
   2. Ventana del video completo: se abre con cualquier [data-abrir-video],
      descarga el video recién al abrir, se cierra con la X, Escape o
      clic fuera, y devuelve el foco al botón que la abrió.
   Lo compartido (menú de celular, .reveal, cifras, año) está en ../Comun/comun.js.
   ===================================================================== */
(function () {
    'use strict';

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ahorraDatos = !!(navigator.connection && navigator.connection.saveData);

    /* ---------- 1. Adelanto mudo ---------- */
    const teaser = document.getElementById('videoTeaser');
    if (teaser && !reduceMotion && !ahorraDatos && 'IntersectionObserver' in window) {
        new IntersectionObserver(entries => {
            entries.forEach(e => {
                if (e.isIntersecting) {
                    const p = teaser.play();
                    if (p && p.catch) p.catch(() => { /* autoplay bloqueado: queda el poster */ });
                } else if (!teaser.paused) {
                    teaser.pause();
                }
            });
        }, { threshold: 0.25 }).observe(teaser);
    }

    /* ---------- 2. Ventana del video ---------- */
    const modal = document.getElementById('videoModal');
    const video = document.getElementById('videoNosotros');
    const cerrar = document.getElementById('videoCerrar');
    const abridores = document.querySelectorAll('[data-abrir-video]');
    if (!modal || !video || !cerrar || !abridores.length) return;

    let ultimoFoco = null;

    function cargarFuente() {
        if (video.querySelector('source')) return;
        const hd = window.matchMedia('(min-width: 901px)').matches && !ahorraDatos;
        const s = document.createElement('source');
        s.src = hd ? video.dataset.hd : video.dataset.sd;
        s.type = 'video/mp4';
        video.append(s);
        video.load();
    }

    function abrir(e) {
        if (e) e.preventDefault();
        ultimoFoco = document.activeElement;
        cargarFuente();
        modal.hidden = false;
        document.body.style.overflow = 'hidden';
        if (teaser && !teaser.paused) teaser.pause();
        cerrar.focus();
        const p = video.play();
        if (p && p.catch) p.catch(() => { /* sin autoplay: la persona usa los controles */ });
    }

    function cerrarModal() {
        video.pause();
        modal.hidden = true;
        document.body.style.overflow = '';
        if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
    }

    abridores.forEach(b => b.addEventListener('click', abrir));
    cerrar.addEventListener('click', cerrarModal);
    // Clic en el fondo oscuro (fuera del video y del texto)
    modal.addEventListener('click', e => { if (e.target === modal) cerrarModal(); });

    document.addEventListener('keydown', e => {
        if (modal.hidden) return;
        if (e.key === 'Escape') { cerrarModal(); return; }
        // Mantener el foco dentro de la ventana
        if (e.key === 'Tab') {
            const focos = [cerrar, video];
            const i = focos.indexOf(document.activeElement);
            e.preventDefault();
            focos[(i + (e.shiftKey ? -1 : 1) + focos.length) % focos.length].focus();
        }
    });
})();


/* =====================================================================
   3. Línea de tiempo: un año a la vez (botones del riel o flechas).
   4. Galería "Recorre nuestro taller": abre cada foto en grande,
      con flechas, teclado (← → Escape) y foco devuelto al cerrar.
   ===================================================================== */
(function () {
    'use strict';

    /* ---------- 3. Línea de tiempo ---------- */
    const hist = document.getElementById('historia');
    if (hist) {
        const anos = Array.from(hist.querySelectorAll('.ag-hist-yr'));
        const $ = id => document.getElementById(id);
        const img = $('histImg'), tag = $('histTag'), num = $('histN'), y = $('histY'), t = $('histT'), d = $('histD'), bar = $('histBar');
        let actual = 0;
        function ir(i) {
            actual = (i + anos.length) % anos.length;
            const b = anos[actual].dataset;
            img.src = b.img; img.alt = b.t;
            img.style.animation = 'none'; void img.offsetWidth; img.style.animation = '';
            tag.textContent = b.tag; y.textContent = b.y; t.textContent = b.t; d.textContent = b.d;
            num.textContent = String(actual + 1).padStart(2, '0');
            bar.style.width = (actual / (anos.length - 1) * 100) + '%';
            anos.forEach((a, k) => {
                a.classList.toggle('is-on', k === actual);
                a.classList.toggle('is-past', k < actual);
                a.setAttribute('aria-selected', k === actual ? 'true' : 'false');
            });
        }
        anos.forEach((a, k) => a.addEventListener('click', () => ir(k)));
        $('histPrev').addEventListener('click', () => ir(actual - 1));
        $('histNext').addEventListener('click', () => ir(actual + 1));
        // Precarga liviana de las fotos de la línea de tiempo
        window.addEventListener('load', () => anos.forEach(a => { const p = new Image(); p.src = a.dataset.img; }));
    }

    /* ---------- 4. Galería ---------- */
    const fotos = Array.from(document.querySelectorAll('#galeria .ag-gal-it'));
    const lb = document.getElementById('galLb');
    if (!fotos.length || !lb) return;
    const gImg = document.getElementById('galImg'), gCap = document.getElementById('galCap'), gN = document.getElementById('galN');
    const cerrar = document.getElementById('galCerrar');
    let idx = 0, ultimoFoco = null;
    function mostrar(i) {
        idx = (i + fotos.length) % fotos.length;
        const f = fotos[idx];
        gImg.src = f.dataset.full;
        gImg.alt = f.querySelector('img').alt;
        gCap.textContent = f.querySelector('.ag-gal-cap').textContent;
        gN.textContent = (idx + 1) + ' / ' + fotos.length;
    }
    function abrir(i) {
        ultimoFoco = document.activeElement;
        mostrar(i);
        lb.hidden = false;
        document.body.style.overflow = 'hidden';
        cerrar.focus();
    }
    function cerrarLb() {
        lb.hidden = true;
        document.body.style.overflow = '';
        if (ultimoFoco && ultimoFoco.focus) ultimoFoco.focus();
    }
    fotos.forEach((f, k) => f.addEventListener('click', () => abrir(k)));
    cerrar.addEventListener('click', cerrarLb);
    document.getElementById('galPrev').addEventListener('click', () => mostrar(idx - 1));
    document.getElementById('galNext').addEventListener('click', () => mostrar(idx + 1));
    lb.addEventListener('click', e => { if (e.target === lb) cerrarLb(); });
    document.addEventListener('keydown', e => {
        if (lb.hidden) return;
        if (e.key === 'Escape') cerrarLb();
        else if (e.key === 'ArrowLeft') mostrar(idx - 1);
        else if (e.key === 'ArrowRight') mostrar(idx + 1);
    });
})();
