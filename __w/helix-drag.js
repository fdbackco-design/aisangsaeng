/* 인사이트 원형 카드(나선)를 마우스·터치 드래그와 휠로 돌린다.
   world.js는 고치지 않고 바깥에서 붙는다: world.js가 내보내는 window.__world.spin(k)으로 돌리고,
   월드가 다시 만들어질 때마다(홈에 다시 올 때) 새 .wiki에 한 번씩 붙는다. */
(() => {
  if (window.__helixDrag) return;
  window.__helixDrag = true;

  const STEP = 110;          // 카드 한 장을 넘기는 드래그 거리(px)
  const WHEEL_STEP = 100;    // 카드 한 장을 넘기는 휠 양(px)

  const css = document.createElement('style');
  css.textContent = `
    #world .wiki.on{touch-action:none;cursor:grab}
    html.hx-grab, html.hx-grab #world .wiki, html.hx-grab #world .hc{cursor:grabbing!important}
    html.hx-grab #world .hc{user-select:none}
    #world .wiki .hc.back{pointer-events:none}
    #world .wiki .hc img{-webkit-user-drag:none;user-drag:none}`;
  document.head.appendChild(css);

  function bind(wiki) {
    if (wiki.dataset.hx) return;
    wiki.dataset.hx = '1';
    const spinEl = wiki.querySelector('.spin');
    const api = () => window.__world;
    const curK = () => parseFloat(spinEl.style.getPropertyValue('--k')) || 0;
    // 나선은 끝이 없다(world.js가 카드 자리를 지금 위치 기준으로 다시 잡는다): 어느 쪽으로든 계속 돌린다.
    // 움직임은 한 곳(motor)이 매 프레임 그린다. 손을 떼거나 휠이 끝나면 그때의 속도를 이어받아
    // 임계 감쇠 스프링으로 가장 가까운 카드에 미끄러지듯 멈춘다(속도가 갑자기 0이 되지 않음).
    const W = 0.0085;                  // 스프링 세기(1/ms): 클수록 빨리 선다
    const VMAX = 0.005;                // 최대 회전 속도(카드/ms, 초당 5장)
    let pos = 0, vel = 0, goal = null, raf = 0, last = 0;
    const draw = k => { spinEl.style.transition = 'none'; api().spin(k); };
    const tick = now => {
      let dt = Math.min(48, now - last); last = now;
      if (goal !== null) {
        while (dt > 0) { const h = Math.min(8, dt); dt -= h;
          vel += (-W * W * (pos - goal) - 2 * W * vel) * h; vel = Math.max(-VMAX, Math.min(VMAX, vel)); pos += vel * h; }
        if (Math.abs(pos - goal) < 0.002 && Math.abs(vel) < 0.00005) {
          pos = goal; vel = 0; goal = null; raf = 0; draw(pos); spinEl.style.transition = ''; return;
        }
        draw(pos);
      }
      raf = requestAnimationFrame(tick);
    };
    const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    const halt = () => { if (raf) cancelAnimationFrame(raf); raf = 0; goal = null; };
    const live = k => { halt(); pos = k; vel = 0; draw(k); };
    const settle = (k, v = 0) => { if (!raf) { pos = curK(); vel = v; } else if (v) vel = v; goal = Math.round(k); run(); };
    const usable = () => api() && api().st().s === 'wiki';

    // ── 드래그(마우스·터치·펜 공통) ──
    let drag = null, eatUntil = 0;
    wiki.addEventListener('pointerdown', e => {
      if (!usable() || e.button > 0) return;
      if (e.target.closest('.txt a, .txt button')) return;
      drag = { id: e.pointerId, x: e.clientX, k0: raf ? pos : curK(), moved: false, lx: e.clientX, lt: performance.now(), v: 0 };
    });
    wiki.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved) {
        if (Math.abs(dx) < 6) return;
        drag.moved = true;
        try { wiki.setPointerCapture(e.pointerId); } catch (_) {}
        document.documentElement.classList.add('hx-grab');
      }
      const now = performance.now(), dt = Math.max(1, now - drag.lt);
      drag.v = drag.v * 0.6 + ((e.clientX - drag.lx) / dt) * 0.4;   // px/ms, 손을 뗄 때 던지는 힘
      drag.lx = e.clientX; drag.lt = now;
      halt(); live(drag.k0 - dx / STEP);
    });
    const end = e => {
      if (!drag || e.pointerId !== drag.id) return;
      if (drag.moved) {
        eatUntil = performance.now() + 300;   // 터치는 끝에 click이 안 오므로 시간으로 막는다
        const v = Math.max(-VMAX, Math.min(VMAX, -drag.v / STEP)); // 손을 뗄 때의 속도(카드/ms, 상한 있음)
        const fling = Math.max(-3, Math.min(3, v * 320));           // 그 속도로 미끄러질 거리
        settle(pos + fling, v);
        document.documentElement.classList.remove('hx-grab');
      }
      drag = null;
    };
    wiki.addEventListener('pointerup', end);
    wiki.addEventListener('pointercancel', end);
    // 카드 클릭은 여기서 직접 판정한다(월드의 click 처리보다 먼저).
    // 브라우저의 3D 클릭 판정은 깊이를 제대로 따지지 않아, 회전 위치에 따라 뒤쪽의 투명한 카드가 클릭을 가져가거나
    // 아무 카드도 잡히지 않았다. 그래서 앞면(.back 아님) 카드 중 누른 자리를 덮는, 정면에 가장 가까운 카드를 고른다.
    // 드래그 끝에 오는 click은 카드 선택으로 받지 않는다.
    wiki.addEventListener('click', e => {
      if (performance.now() < eatUntil) { eatUntil = 0; e.stopPropagation(); e.preventDefault(); return; }
      if (!usable() || e.target.closest('.txt')) return;
      const k = Math.round(curK());
      let pick = null, best = 1e9;
      wiki.querySelectorAll('.hc').forEach(el => {
        if (el.classList.contains('back')) return;
        const r = el.getBoundingClientRect();
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
        const pos = parseFloat(el.style.getPropertyValue('--i'));   // 나선 위 자리(끝없이 이어짐)
        const d = Math.abs(pos - k);
        if (d < best) { best = d; pick = pos; }
      });
      if (pick === null) return;
      e.stopPropagation(); e.preventDefault();
      // 정면 카드를 누르면 다음 장으로(월드의 원래 동작)
      settle(Math.round(pick) === k ? k + 1 : pick);
    }, true);
    wiki.addEventListener('dragstart', e => e.preventDefault());

    // ── 휠·트랙패드 스크롤 ──
    let wk = null, wt = 0;
    wiki.addEventListener('wheel', e => {
      if (!usable()) return;
      e.preventDefault(); e.stopPropagation();
      const unit = e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? 800 : 1;
      const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * unit;
      if (wk === null) { wk = raf ? (goal ?? pos) : curK(); if (!raf) { pos = wk; vel = 0; } }
      wk += Math.max(-.5, Math.min(.5, d / WHEEL_STEP));          // 휠 한 번에 반 장까지
      wk = Math.max(pos - 2.5, Math.min(pos + 2.5, wk));           // 화면보다 2.5장 넘게 앞서지 않음
      goal = wk; run();                                            // 스프링이 휠 위치를 부드럽게 따라감
      clearTimeout(wt);
      wt = setTimeout(() => { goal = Math.round(wk + vel * 120); wk = null; run(); }, 140);
    }, { passive: false });
  }

  const scan = () => document.querySelectorAll('#world .wiki').forEach(bind);
  new MutationObserver(scan).observe(document.documentElement, { childList: true, subtree: true });
  scan();
})();
