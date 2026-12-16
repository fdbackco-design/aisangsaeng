// FeedSpera 오브 그리기. 앱 코드 두 가지를 그대로 옮김(색만 다크 오브 토큰):
//  big  = ui/app/light-home.jsx LightFace: 64 좌표로 풀고 칸이 클수록 점은 늘리고 작게(92px 기준)
//  mark = thinking-orbs ThinkingOrb 컴포넌트(앱 dark-home.jsx 32px LUMEN 표시: weaving, speed .45, dots .95, dotSize 1.05, 색 orb-idle)
(() => {
  const ACTIVE = {r:0xf4,g:0xf8,b:0xff}, IDLE = {r:0xe0,g:0xe8,b:0xf5};
  const orbs = new Set();
  function makeOrb(canvas, {state='weaving', kind='big', pace=.38, base=0}={}) {
    const o = {canvas, state, kind, pace, clock: Math.random()*20, size: 0, dpr: 1, base};
    o.fit = () => {
      const s = o.base || Math.round(Math.min(canvas.clientWidth, canvas.clientHeight)); if (!s) return;
      const dpr = Math.min(2, devicePixelRatio||1);
      if (s !== o.size || dpr !== o.dpr) { o.size = s; o.dpr = dpr; canvas.width = canvas.height = Math.round(s*dpr); }
    };
    o.paint = () => {
      if (!o.size) return;
      const {MODE_FRAMES,resolvePreset,scaleCounts,scaleRadii,paintFrame} = TO, x = canvas.getContext('2d');
      if (o.kind === 'mark') {
        const {mode, speed, opts: preset} = resolvePreset(o.state, o.size);
        const opts = scaleRadii(scaleCounts(preset, .95), 1.05);
        x.setTransform(o.dpr,0,0,o.dpr,0,0); x.clearRect(0,0,o.size,o.size);
        paintFrame(x, MODE_FRAMES[mode](o.size, o.clock*speed*.45, opts), true, IDLE);
        return;
      }
      // 점 수·크기는 화면에 보이는 크기(view) 기준. 앱 오브는 500px 안팎까지라 그보다 큰 지평선에서는 같은 규칙(클수록 많이·작게)을 이어 적용
      const view = o.view || o.size, {mode, speed, opts: base} = resolvePreset(o.state, 64), size = o.size, k = Math.max(1, Math.sqrt(view/92));
      // 그리기 좌표: 앱은 64. 앱 오브(500px 안팎)보다 큰 오브는 점 최소 반지름(0.3)이 함께 커져 덩어리가 되므로 좌표를 넓히고,
      // 같은 규칙(칸이 클수록 점은 많이·작게)을 이어 적용한다
      const S = Math.max(64, Math.min(420, view/5)), big = Math.max(1, view/700);
      const opts = scaleRadii(scaleCounts(base, 1.1*Math.min(2.4,k)*big), 1.3/Math.min(2.6,k*1.1)*Math.sqrt(S/64)/big**.8);
      x.setTransform(o.dpr*size/S,0,0,o.dpr*size/S,0,0); x.clearRect(0,0,S,S);
      const f = MODE_FRAMES[mode](S, o.clock*speed, opts); paintFrame(x, f, true, ACTIVE);
      // 지금 그림의 바깥 둘레(일렁임)를 잰다: 뒤 대기 빛이 이 값에 맞춰 같이 숨쉰다(12/11 재환님: 따로 놀지 않게)
      let m = 0; const c = S/2; for (const d of f.dots) { if ((d.a ?? 1) < .3) continue; const r = Math.hypot(d.x - c, d.y - c) + d.r; if (r > m) m = r; }
      if (m) { const v = m / c; o.rad = o.rad ? o.rad + (v - o.rad)*.2 : v; o.rad0 = o.rad0 ? o.rad0 + (v - o.rad0)*.01 : v; }
    };
    orbs.add(o); o.fit(); o.paint(); return o;
  }
  let last = 0;
  function loop(ms) {
    const dt = Math.min(.1, (ms-(last||ms))/1000); last = ms;
    for (const o of orbs) { if (!o.canvas.isConnected || (o.sleepAt && ms > o.sleepAt)) continue; o.clock += dt*(o.kind==='mark'?1:o.pace); o.fit(); o.paint(); }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
  window.makeOrb = makeOrb;
})();
