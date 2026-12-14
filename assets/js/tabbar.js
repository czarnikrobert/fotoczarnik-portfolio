// tabbar.js — świecąca linia z „górką” pod aktywną zakładką paska menu.
// Linia biegnie wzdłuż dolnej krawędzi paska i wybrzusza się pod aktywną pozycją.
// Po kliknięciu górka od razu jedzie do nowej zakładki, a na następnej stronie
// rusza z miejsca poprzedniej (sessionStorage), więc przejście wygląda na ciągłe.
(() => {
  const bar = document.getElementById('tabbar');
  if (!bar) return;
  const svg = bar.querySelector('.tabbar__glow');
  const items = [...bar.querySelectorAll('.tabbar__item')];
  if (!svg || !items.length) return;

  const NS = 'http://www.w3.org/2000/svg';
  const STORE_KEY = 'tabbar-from';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  svg.innerHTML = `
    <defs>
      <linearGradient id="tabbarFade" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="100" y2="0">
        <stop offset="0" stop-color="currentColor" stop-opacity="0"/>
        <stop offset="0.07" stop-color="currentColor" stop-opacity="1"/>
        <stop offset="0.93" stop-color="currentColor" stop-opacity="1"/>
        <stop offset="1" stop-color="currentColor" stop-opacity="0"/>
      </linearGradient>
      <linearGradient id="tabbarFill" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="currentColor" stop-opacity="0.22"/>
        <stop offset="1" stop-color="currentColor" stop-opacity="0.02"/>
      </linearGradient>
    </defs>`;
  const fill = document.createElementNS(NS, 'path');
  fill.setAttribute('class', 'tabbar__glow-fill');
  fill.setAttribute('fill', 'url(#tabbarFill)');
  const line = document.createElementNS(NS, 'path');
  line.setAttribute('class', 'tabbar__glow-line');
  line.setAttribute('stroke', 'url(#tabbarFade)');
  svg.append(fill, line);
  const fade = svg.querySelector('#tabbarFade');

  let activeIndex = items.findIndex((a) => a.classList.contains('active'));
  let current = null; // aktualna pozycja górki: { x, h } (h = wysokość górki 0..1)
  let frame = 0;

  const geometry = () => {
    const box = bar.getBoundingClientRect();
    return { w: box.width, h: box.height, left: box.left };
  };

  const centerOf = (i, g) => {
    const r = items[i].getBoundingClientRect();
    return r.left - g.left + r.width / 2;
  };

  const draw = (pos) => {
    const g = geometry();
    const yb = g.h - 1.5; // linia przy dolnej krawędzi
    const r = g.h / 2;
    const x0 = r * 0.55;
    const x1 = g.w - r * 0.55;
    svg.setAttribute('viewBox', `0 0 ${g.w} ${g.h}`);
    svg.setAttribute('width', g.w);
    svg.setAttribute('height', g.h);
    fade.setAttribute('x2', g.w); // zanikanie linii przy zaokrąglonych końcach paska
    if (!pos || pos.h <= 0.001) {
      line.setAttribute('d', `M${x0},${yb} H${x1}`);
      fill.setAttribute('d', '');
      return;
    }
    const itemW = items[0].getBoundingClientRect().width;
    const half = Math.min(itemW * 0.74, 64); // połowa szerokości górki
    const top = yb - (g.h - 4) * pos.h; // szczyt górki tuż pod górną krawędzią paska
    const cx = pos.x;
    const a = cx - half;
    const b = cx + half;
    // Przy skrajnych zakładkach górka zaczyna się tuż przy końcu paska.
    const start = Math.min(x0, a);
    const end = Math.max(x1, b);
    const k1 = half * 0.4; // łagodne zejście do linii
    const k2 = half * 0.62; // szeroki, zaokrąglony szczyt nad ikoną
    const curve = `C${a + k1},${yb} ${cx - k2},${top} ${cx},${top} C${cx + k2},${top} ${b - k1},${yb} ${b},${yb}`;
    line.setAttribute('d', `M${start},${yb} H${a} ${curve} H${end}`);
    fill.setAttribute('d', `M${a},${yb} ${curve} Z`);
  };

  // Ruch górki: sprężyna (krytycznie tłumiona), która goni cel. Dzięki temu przejazd jest
  // płynny także wtedy, gdy kursor przeskakuje po zakładkach i cel zmienia się w trakcie ruchu.
  // W czasie szybkiego przejazdu górka lekko się obniża, jak fala sunąca po linii.
  const STIFFNESS = 210;
  const DAMPING = 2 * Math.sqrt(STIFFNESS);
  let goal = null;
  let vx = 0;
  let last = 0;

  const tick = (now) => {
    const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
    last = now;
    const ax = STIFFNESS * (goal.x - current.x) - DAMPING * vx;
    vx += ax * dt;
    const x = current.x + vx * dt;
    const dip = goal.h > 0 ? Math.min(0.38, Math.abs(vx) / 1600) : 0;
    const hTarget = goal.h - dip;
    const h = current.h + (hTarget - current.h) * Math.min(1, dt * 14);
    current = { x, h };
    draw(current);
    const settled = Math.abs(goal.x - x) < 0.15 && Math.abs(vx) < 2 && Math.abs(goal.h - h) < 0.003;
    if (settled) {
      current = { ...goal };
      vx = 0;
      draw(current);
      frame = 0;
      return;
    }
    frame = requestAnimationFrame(tick);
  };

  const moveTo = (target) => {
    goal = target;
    if (!current || reduceMotion.matches) {
      cancelAnimationFrame(frame);
      frame = 0;
      current = { ...target };
      vx = 0;
      draw(current);
      return;
    }
    // Z płaskiej linii (np. strona bez aktywnej zakładki) górka wyrasta w miejscu celu.
    if (current.h <= 0.001) current = { x: target.x, h: 0 };
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };

  const targetFor = (i) => (i < 0 ? { x: current ? current.x : 0, h: 0 } : { x: centerOf(i, geometry()), h: 1 });

  // Start: z pozycji zakładki klikniętej na poprzedniej stronie albo od razu przy aktywnej.
  let fromIndex = -1;
  try {
    fromIndex = Number(sessionStorage.getItem(STORE_KEY) ?? -1);
    sessionStorage.removeItem(STORE_KEY);
  } catch (e) { /* prywatne okno lub zablokowany storage */ }

  bar.classList.add('tabbar--ready');
  if (fromIndex >= 0 && fromIndex < items.length && fromIndex !== activeIndex && activeIndex >= 0) {
    current = targetFor(fromIndex);
    draw(current);
    requestAnimationFrame(() => moveTo(targetFor(activeIndex)));
  } else {
    current = targetFor(activeIndex);
    draw(current);
  }

  let navigating = false;
  let lastIndex = activeIndex; // zakładka, nad którą stoi górka (do zapamiętania przy przejściu)
  const highlight = (el) => items.forEach((it) => it.classList.toggle('is-target', it === el));

  const goToItem = (i) => {
    lastIndex = i;
    highlight(i === activeIndex ? null : items[i]);
    moveTo(targetFor(i));
  };

  items.forEach((item, i) => {
    // Najechanie myszką (albo przejście klawiszem Tab) przesuwa górkę nad zakładkę.
    item.addEventListener('pointerenter', (ev) => {
      if (ev.pointerType === 'mouse' || ev.pointerType === 'pen') goToItem(i);
    });
    item.addEventListener('focus', () => goToItem(i));

    item.addEventListener('click', (ev) => {
      if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
      navigating = true;
      // Myszką górka już stoi nad klikniętą zakładką, więc na następnej stronie zostaje w miejscu.
      // Dotykiem (bez najechania) następna strona dokończy przejazd od starej aktywnej zakładki.
      try { sessionStorage.setItem(STORE_KEY, String(lastIndex === i ? i : activeIndex)); } catch (e) { /* bez znaczenia */ }
      goToItem(i);
    });
  });

  // Kursor opuścił pasek albo fokus wyszedł z menu: górka wraca nad aktywną zakładkę.
  const backToActive = () => {
    if (navigating) return;
    lastIndex = activeIndex;
    highlight(null);
    moveTo(targetFor(activeIndex));
  };
  bar.addEventListener('pointerleave', (ev) => {
    if (ev.pointerType === 'mouse' || ev.pointerType === 'pen') backToActive();
  });
  bar.addEventListener('focusout', (ev) => {
    if (!bar.contains(ev.relatedTarget)) backToActive();
  });

  // Przy zmianie rozmiaru (np. obrót telefonu) przelicz położenie górki.
  const onResize = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    vx = 0;
    current = targetFor(lastIndex);
    goal = { ...current };
    draw(current);
  };
  if ('ResizeObserver' in window) new ResizeObserver(onResize).observe(bar);
  else window.addEventListener('resize', onResize);

  // Powrót przyciskiem „wstecz” z bfcache: ustaw górkę z powrotem na aktywnej zakładce.
  window.addEventListener('pageshow', (ev) => {
    if (ev.persisted) {
      navigating = false;
      lastIndex = activeIndex;
      highlight(null);
      onResize();
    }
  });
})();
