/* A visual study of the head agent. No Office API or model calls. */
(() => {
  'use strict';
  const VERTEX = `
    attribute vec3 position; attribute vec3 tint; attribute vec2 detail;
    attribute vec3 surfaceNormal;
    uniform float time; uniform float aspect; uniform float pixelRatio; uniform float arrival;
    uniform float outputLevel; uniform float thinking;
    uniform vec4 eyes; uniform vec2 mouthCenter;
    uniform vec4 mouthPose;
    uniform float paper; uniform vec3 base; uniform vec3 ink; uniform vec3 eyeInk;
    varying vec3 color; varying float opacity; varying float spark;
    uniform mediump float pass; uniform float viewScale;
    void main() {
      vec3 p = position; float disperse = 1. - detail.y;
      float assemble = 1. - pow(1. - arrival, 3.);
      vec3 seed = fract(sin(vec3(dot(position.xy,vec2(12.7,78.2)),dot(position.yz,vec2(39.1,11.7)),dot(position.xz,vec2(41.3,69.1)))) * 43758.5);
      p += (seed - .5) * vec3(.85,.65,.70) * (1. - assemble);
      float mouth = exp(-pow((p.x - mouthCenter.x) / .31, 4.));
      float lip = mouth * exp(-pow((p.y - mouthCenter.y) / .17, 2.));
      float jaw = 1. - smoothstep(mouthCenter.y - .006, mouthCenter.y + .006, p.y);
      float opening = mouthPose.x * (1. - mouthPose.w);
      float jawOpening = opening * (1. + mouthPose.y * .6);
        p.x += (p.x - mouthCenter.x) * lip * (mouthPose.z * .17 - mouthPose.y * .38);
        p.y -= jawOpening * mouth * jaw * .040;
        p.y += jawOpening * lip * (1. - jaw) * .010;
        p.y -= (p.y - mouthCenter.y) * lip * mouthPose.w * .38;
        p.z += mouthPose.y * lip * .06;
      float eyeLeft = exp(-pow((p.x - eyes.x) / .18, 4.)) * exp(-pow((p.y - eyes.y) / .075, 4.));
      float eyeRight = exp(-pow((p.x - eyes.z) / .18, 4.)) * exp(-pow((p.y - eyes.w) / .075, 4.));
      float eyelid = max(eyeLeft, eyeRight);
      float eyeCore = max(exp(-pow((p.x - eyes.x) / .090, 2.) - pow((p.y - eyes.y) / .045, 2.)),
                          exp(-pow((p.x - eyes.z) / .090, 2.) - pow((p.y - eyes.w) / .045, 2.)));
      float eyeHalo = max(exp(-pow((p.x - eyes.x) / .17, 2.) - pow((p.y - eyes.y) / .085, 2.)),
                          exp(-pow((p.x - eyes.z) / .17, 2.) - pow((p.y - eyes.w) / .085, 2.)));
      float blink = exp(-pow((mod(time, 6.7) - 4.9) / .09, 2.));
      p.y -= ((p.y - eyes.y) * eyeLeft + (p.y - eyes.w) * eyeRight) * blink * .88;
      p.x += sin(time * .32 + p.y * 3. + p.z * 4.) * .006 * disperse;
      p.y += cos(time * .25 + p.x * 4.) * .006 * disperse;
      p.z += sin(time * .40 + p.y * 2.) * .005;
      float yaw = 0.;
      float c = cos(yaw), s = sin(yaw);
      p = vec3(c * p.x + s * p.z, p.y, -s * p.x + c * p.z);
      vec3 n = normalize(vec3(c * surfaceNormal.x + s * surfaceNormal.z, surfaceNormal.y, -s * surfaceNormal.x + c * surfaceNormal.z));
      // The inferred depth image flattens small frontal features. Restore broad
      // local relief and its matching analytic normal, without a surface layer.
      float noseRelief = .10 * exp(-pow(p.x / .14, 2.) - pow((p.y + .16) / .32, 2.));
      float lipY = p.y - mouthCenter.y;
      float lipTop = .024 * exp(-pow(p.x / .25, 2.) - pow((lipY - .035) / .045, 2.));
      float lipBottom = .028 * exp(-pow(p.x / .24, 2.) - pow((lipY + .045) / .045, 2.));
      vec2 reliefGradient = vec2(-2. * p.x * (noseRelief / .0196 + lipTop / .0625 + lipBottom / .0576),
        -2. * ((p.y + .16) * noseRelief / .1024 + (lipY - .035) * lipTop / .002025 + (lipY + .045) * lipBottom / .002025));
      p.z += noseRelief + lipTop + lipBottom;
      n = normalize(vec3(n.xy - reliefGradient * n.z, n.z));
      float pitch = 0.;
      p = vec3(p.x, cos(pitch) * p.y - sin(pitch) * p.z, sin(pitch) * p.y + cos(pitch) * p.z);
      n = normalize(vec3(n.x, cos(pitch) * n.y - sin(pitch) * n.z, sin(pitch) * n.y + cos(pitch) * n.z));
      p.y += sin(time * .86) * .011 + outputLevel * sin(time * 3.2) * .009;
      float depth = 3.8 - p.z; float fit = min(1., aspect * 1.32);
      vec2 xy = p.xy * 1.95 * fit / depth; xy.x /= aspect;
      gl_Position = vec4(xy, -p.z / 3., 1.);
      vec3 lightDirection = normalize(vec3(-.85, .38, .64));
      float key = max(0., dot(n, lightDirection));
      float highlight = pow(max(0., dot(n, normalize(lightDirection + vec3(0.,0.,1.)))), 14.);
      // A quiet eye light remains at rest; blinking fades both core and halo.
      float eyeEmission = (.38 + thinking * .62) * max(0., surfaceNormal.z) * (1. + thinking * .10 * sin(time * 2.5)) * (1. - smoothstep(0., 1., blink));
      gl_PointSize = detail.x * pixelRatio * min(1., aspect * 1.5) * (3.8 / depth) * (1. + (1. - paper) * eyeEmission * eyeHalo * .6);
      float glow = outputLevel * exp(-pow((p.y + .36) / .52, 2.)) * .065;
      float tone = dot(tint, vec3(.299,.587,.114));
      float material = mix(.42, 1., smoothstep(.38, .94, tone));
      float light = clamp(material * (.24 + .72 * pow(key, 1.35)) + highlight * .25, .12, 1.);
      float bridge = exp(-pow((p.x + .025) / .095, 2.) - pow((p.y + .12) / .28, 2.));
      float lipArc = exp(-pow(p.x / .25, 4.) - pow((p.y - mouthCenter.y + .042) / .038, 2.));
      float chinPlane = exp(-pow(p.x / .29, 2.) - pow((p.y + .88) / .13, 2.));
      light = min(1., light * 1.18 + bridge * .22 + lipArc * .22 + chinPlane * .10);
      color = vec3(light * .94, light * .97, light) + vec3(glow) + vec3(.48,.55,.62) * eyeEmission * (eyeCore + eyeHalo * .24);
      opacity = min(1., detail.y * 1.12 + (1. - paper) * eyeEmission * eyeHalo * .25) * smoothstep(0., .65, arrival) * (1. + thinking * sin(time * 2.2 + p.y * 4.) * .08) * (1. - blink * eyelid * .20);
      spark = 0.;
      if (paper > .5) {
        // 라이트: 흰 바탕 위 작은 코발트 점. 그늘일수록 진한 코발트, 빛 받는 곳은 옅은 하늘색, 윤곽은 조금 진하게.
        // 눈빛(부푼 점·발광)은 어두운 바탕용이라 끈다. 후광·가는 선·반짝임은 그리기 단계(pass)로 나눠 그린다.
        float h = fract(sin(dot(position.xy, vec2(91.7, 27.3))) * 43758.5453);
        float rimL = pow(1. - abs(n.z), 2.2), sh = pow(1. - clamp(light, 0., 1.), .9);
        vec3 deep = vec3(.05, .18, .58), pale = vec3(.38, .70, .98);
        color = mix(pale, deep, clamp(sh + rimL * .5, 0., 1.));
        opacity *= .45 + .55 * clamp(sh + rimL * .5, 0., 1.);
        gl_PointSize *= (1. - .4 * clamp(light, 0., 1.)) * mix(.6, 1., viewScale);
        spark = step(.01, opacity) * step(.986, h) * (.5 + .5 * sin(time * (1.1 + h * 2.3) + h * 50.));
        if (pass > .5 && pass < 1.5) { gl_PointSize *= 1. + 4.5 * viewScale; opacity *= .05; color = vec3(.55, .70, .85); }
        if (pass > 1.5 && pass < 2.5) { gl_PointSize = spark > .01 ? 26. * viewScale * pixelRatio * min(1., aspect * 1.5) * (3.8 / depth) * (.6 + .6 * h) : 0.; opacity = spark * .8; color = mix(vec3(.10, .36, .92), vec3(.92, .95, 1.), step(.993, h)); }
        if (pass > 2.5) opacity *= .16;
      }
    }`;
  const FRAGMENT = `
    precision mediump float; varying vec3 color; varying float opacity; uniform float pass;
    void main() {
      if (pass > 2.5) { gl_FragColor = vec4(color, opacity); return; }
      vec2 c = gl_PointCoord - .5; float d = length(c);
      if (pass > 1.5) {
        float a = (exp(-d * d * 160.) + .9 * (exp(-abs(c.x) * 70.) * exp(-abs(c.y) * 6.) + exp(-abs(c.y) * 70.) * exp(-abs(c.x) * 6.))) * opacity;
        if (a < .01) discard; gl_FragColor = vec4(color, a); return;
      }
      if (d > .5 || opacity < .01) discard;
      float edge = pass > .5 ? exp(-d * d * 16.) : 1. - smoothstep(.22, .5, d);
      gl_FragColor = vec4(color, opacity * edge);
    }`;

  // o.assetBase: 점 얼굴 파일(manifest.json·points.bin) 자리. 휴대폰 앱은 앱 안 파일에서 읽는다(mobile/web/build.mjs).
  function create(root, o = {}) {
    if (!root) return null;
    root.className = 'office-particle';
    root.innerHTML = '<div class="office-particle-aura" aria-hidden="true"></div><button class="office-particle-back" type="button" aria-label="돌아가기">← 돌아가기</button><canvas role="img" aria-label="LUMEN"></canvas>';
    root.querySelector('button').onclick = () => document.dispatchEvent(new Event('office-particle-back'));
    const canvas = root.querySelector('canvas');
    const gl = canvas.getContext('webgl', {alpha: true, antialias: false, powerPreference: 'low-power'});
    let data=null,count=0,metadata=null;
    root.dataset.visualState="loading";
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let active = false, raf = 0, lost = false, destroyed = false, elapsed = 0, previous = 0;
    // 라이트 테마면 점을 잉크로 그린다. 색은 디자인 토큰(바탕·오브 잉크·강조)에서 읽고, 테마가 바뀔 때만 다시 읽는다.
    const rgb = s => { const h = String(s || '').trim().replace('#', ''); return h.length === 6 ? [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255) : [1, 1, 1]; };
    let palette = null;
    const themePalette = () => {
      const html = document.documentElement, key = html.dataset.theme === 'light' ? 'light' : 'dark';
      if (palette?.key === key) return palette;
      const style = getComputedStyle(root), token = name => rgb(style.getPropertyValue(name));
      return palette = {key, paper: key === 'light' ? 1 : 0, base: token('--color-surface'), ink: token('--color-orb-active'), eye: token('--color-accent')};
    };
    const themeObserver = new MutationObserver(() => draw());
    themeObserver.observe(document.documentElement, {attributes: true, attributeFilter: ['data-theme']});
    let dpr = 1, program, buffer, uniforms, fallbackContext, lineBuffer, lineCount = 0;
    let signal = {state:'idle',activity:0}, outputLevel = 0, thinking = 0;
    let mouthTarget=[0,0,0,0],mouthPose=[0,0,0,0];
    function initGL() {
      const shaders = []; program = gl.createProgram();
      try {
        for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
          const shader = gl.createShader(type); shaders.push(shader);
          gl.shaderSource(shader, source); gl.compileShader(shader);
          if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
          gl.attachShader(program, shader);
        }
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
      } finally { shaders.forEach(shader => gl.deleteShader(shader)); }
      gl.useProgram(program); buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
      for (const [name, length, offset] of [['position', 3, 0], ['tint', 3, 12], ['detail', 2, 24], ['surfaceNormal', 3, 32]]) {
        const location = gl.getAttribLocation(program, name);
        if(location<0)continue;
        gl.enableVertexAttribArray(location); gl.vertexAttribPointer(location, length, gl.FLOAT, false, 48, offset);
      }
      uniforms = Object.fromEntries(['time', 'aspect', 'pixelRatio', 'arrival', 'outputLevel', 'thinking', 'eyes', 'mouthCenter', 'mouthPose', 'paper', 'base', 'ink', 'eyeInk', 'pass', 'viewScale'].map(name => [name, gl.getUniformLocation(program, name)]));
      // 라이트의 가는 선: 보이는 점마다 가장 가까운 둘과 잇는다(한 번만 만든다).
      const visible=[];for(let i=0;i<data.length;i+=12)if(data[i+7]>0)visible.push(i/12);
      const cell=.06,grid=new Map(),pairs=[],seen=new Set();
      for(const k of visible){const key=Math.floor(data[k*12]/cell)+','+Math.floor(data[k*12+1]/cell);if(!grid.has(key))grid.set(key,[]);grid.get(key).push(k);}
      for(const k of visible){
        const x=data[k*12],y=data[k*12+1],z=data[k*12+2],bx=Math.floor(x/cell),by=Math.floor(y/cell),near=[];
        for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(const j of grid.get((bx+dx)+','+(by+dy))||[]){if(j===k)continue;const dd=(x-data[j*12])**2+(y-data[j*12+1])**2+(z-data[j*12+2])**2;if(dd<.0025)near.push([dd,j]);}
        near.sort((a,b)=>a[0]-b[0]);for(const [,j] of near.slice(0,2)){const key=k<j?k+':'+j:j+':'+k;if(!seen.has(key)){seen.add(key);pairs.push(k,j);}}
      }
      lineCount=pairs.length;lineBuffer=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,lineBuffer);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(pairs),gl.STATIC_DRAW);
      gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.clearColor(0, 0, 0, 0);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
    }
    if (!gl) fallbackContext = canvas.getContext('2d');
    function draw() {
      if (!data || lost || destroyed || !canvas.width || !canvas.height) return;
      if (!gl) {
        if (!fallbackContext) return;
        const ctx = fallbackContext, aspect = canvas.width / canvas.height;
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const fit = Math.min(1, aspect * 1.32);
        const t=motion.matches?0:elapsed/1000,blink=Math.exp(-Math.pow((t%6.7-4.9)/.09,2));
        const eyeOpen=1-blink*blink*(3-2*blink),energy=motion.matches?(signal.state==='thinking'?1:0):thinking;
        for (let i = 0; i < data.length; i += 12) {
          if(data[i+11]>.5)continue;
          const x = data[i];
          const z = data[i+2];
          const scale = canvas.height * .975 * fit / (3.8 - z);
          const tone=data[i+3]*.299+data[i+4]*.587+data[i+5]*.114;
          const core=Math.max(Math.exp(-Math.pow((x-metadata.eyes[0])/.09,2)-Math.pow((data[i+1]-metadata.eyes[1])/.045,2)),Math.exp(-Math.pow((x-metadata.eyes[2])/.09,2)-Math.pow((data[i+1]-metadata.eyes[3])/.045,2)));
          const light=Math.min(255,Math.max(.06,Math.min(1,(tone-.38)*1.8+.09))*255+(.38+energy*.62)*eyeOpen*core*140);
          const theme = themePalette(), t = .5 + .5 * (1 - Math.min(1, light / 255)), c = theme.base.map((b, k) => Math.round((b + (theme.ink[k] - b) * t) * 255));
          ctx.fillStyle = theme.paper ? `rgba(${c[0]},${c[1]},${c[2]},${data[i+7]})` : `rgba(${Math.round(light*.94)},${Math.round(light*.97)},${Math.round(light)},${data[i+7]})`;
          ctx.beginPath(); ctx.arc(canvas.width / 2 + x * scale, canvas.height / 2 - data[i + 1] * scale, data[i + 6] * dpr * Math.min(1,aspect*1.5) / 2, 0, Math.PI * 2); ctx.fill();
        }
        return;
      }
      gl.viewport(0, 0, canvas.width, canvas.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.uniform1f(uniforms.time, motion.matches ? 0 : elapsed / 1000);
      gl.uniform1f(uniforms.arrival, motion.matches ? 1 : Math.min(1, elapsed / 1450));
      gl.uniform1f(uniforms.aspect, canvas.width / canvas.height); gl.uniform1f(uniforms.pixelRatio, dpr);
      gl.uniform1f(uniforms.outputLevel, motion.matches ? 0 : outputLevel);
      gl.uniform1f(uniforms.thinking, motion.matches ? (signal.state==='thinking' ? 1 : 0) : thinking);
      gl.uniform4fv(uniforms.eyes,metadata.eyes);gl.uniform2fv(uniforms.mouthCenter,metadata.mouth);
      gl.uniform4fv(uniforms.mouthPose,motion.matches?[0,0,0,0]:mouthPose);
      const theme = themePalette();
      gl.uniform1f(uniforms.paper, theme.paper); gl.uniform3fv(uniforms.base, theme.base); gl.uniform3fv(uniforms.ink, theme.ink); gl.uniform3fv(uniforms.eyeInk, theme.eye);
      gl.uniform1f(uniforms.viewScale, Math.min(1, canvas.height / (dpr * 820)));
      if (!theme.paper) { gl.uniform1f(uniforms.pass, 0); gl.drawArrays(gl.POINTS, 0, count); }
      else {
        // 라이트: 후광 → 가는 선 → 점 → 반짝임 순서로 겹쳐 그린다(겹침은 투명도로만, 깊이 검사 끔).
        gl.disable(gl.DEPTH_TEST);
        gl.uniform1f(uniforms.pass, 1); gl.drawArrays(gl.POINTS, 0, count);
        if (lineCount) { gl.uniform1f(uniforms.pass, 3); gl.drawElements(gl.LINES, lineCount, gl.UNSIGNED_SHORT, 0); }
        gl.uniform1f(uniforms.pass, 0); gl.drawArrays(gl.POINTS, 0, count);
        gl.uniform1f(uniforms.pass, 2); gl.drawArrays(gl.POINTS, 0, count);
        gl.enable(gl.DEPTH_TEST);
      }
      drawMotes(theme.paper);
    }
    // 라이트에서만 얼굴 주변에 은·하늘·먹색 작은 입자가 천천히 떠오른다(같은 상자의 2D 캔버스).
    const moteCanvas=document.createElement('canvas');moteCanvas.className='office-particle-motes';moteCanvas.setAttribute('aria-hidden','true');
    moteCanvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';root.append(moteCanvas);
    const motes=Array.from({length:200},()=>({x:Math.random(),y:Math.random(),r:Math.random(),s:.2+Math.random(),w:Math.random()*6.28,c:Math.random()<.3?'150,158,170':Math.random()<.6?'95,175,235':'38,44,54'}));
    function drawMotes(on){
      const ctx=moteCanvas.getContext('2d');
      if(moteCanvas.width!==canvas.width||moteCanvas.height!==canvas.height){moteCanvas.width=canvas.width;moteCanvas.height=canvas.height;}
      ctx.clearRect(0,0,moteCanvas.width,moteCanvas.height);if(!on)return;
      const W=moteCanvas.width,H=moteCanvas.height,t=elapsed/1000,size=dpr*Math.max(.45,Math.min(1,H/(dpr*820))),fade=Math.min(1,elapsed/1450);
      for(const m of motes){
        const y=((m.y-t*.012*m.s)%1+1)%1,x=m.x+Math.sin(t*.3*m.s+m.w)*.02,dx=x-.5,dy=y-.48;
        const a=(.25+.75*Math.max(0,Math.sin(t*(1+m.s)+m.w)))*(.25+Math.exp(-(dx*dx/.09+dy*dy/.16)))*.8*fade,px=x*W,py=y*H,rad=(.6+m.r*1.6)*size*4;
        const g=ctx.createRadialGradient(px,py,0,px,py,rad);g.addColorStop(0,`rgba(${m.c},${a})`);g.addColorStop(1,`rgba(${m.c},0)`);
        ctx.fillStyle=g;ctx.beginPath();ctx.arc(px,py,rad,0,7);ctx.fill();
      }
    }
    function tick(now) {
      raf = 0;
      if (!data || !active || document.hidden || lost || destroyed || motion.matches) return;
      const delta = previous ? Math.min(100, now - previous) : 16;
      elapsed += delta; previous = now;
      const blend = 1 - Math.exp(-delta / 65);
      outputLevel += ((signal.state==='speaking' ? signal.activity : 0) - outputLevel) * blend;
      thinking += ((signal.state==='thinking' ? 1 : 0) - thinking) * (1 - Math.exp(-delta / 250));
      for(let i=0;i<4;i++)mouthPose[i]+=(mouthTarget[i]-mouthPose[i])*(1-Math.exp(-delta/12));
      draw();
      raf = requestAnimationFrame(tick);
    }
    function stop() { cancelAnimationFrame(raf); raf = 0; previous = 0; }
    function sync() {
      stop();
      if (data && active && !document.hidden && !lost && !destroyed) {
        draw(); if (!motion.matches) raf = requestAnimationFrame(tick);
      }
    }
    const observer = new ResizeObserver(() => {
      const rect = {width:root.clientWidth,height:root.clientHeight}; if (!rect.width || !rect.height) return;
      dpr = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(rect.width * dpr); canvas.height = Math.round(rect.height * dpr); sync();
    });
    observer.observe(root); document.addEventListener('visibilitychange', sync); motion.addEventListener('change', sync);
    function onLost(event) { event.preventDefault(); lost = true; stop(); }
    function onRestored() { if (destroyed) return; lost = false; if(data)initGL(); sync(); }
    canvas.addEventListener('webglcontextlost', onLost); canvas.addEventListener('webglcontextrestored', onRestored);
    const assetBase=o.assetBase||'/feed-space/assets/opal-b';
    const ready=Promise.all([fetch(`${assetBase}/manifest.json`).then(r=>{if(!r.ok)throw Error('Manifest unavailable');return r.json();}),fetch(`${assetBase}/points.bin`).then(r=>{if(!r.ok)throw Error('Portrait unavailable');return r.arrayBuffer();})]).then(async([manifest,bytes])=>{
      if(destroyed)return;
      if(manifest.strideFloats!==12||bytes.byteLength!==manifest.pointCount*48||!Number.isInteger(manifest.pointCount)||manifest.pointCount<1||manifest.pointCount>30000||manifest.eyes?.length!==4||manifest.mouth?.length!==2||![...manifest.eyes,...manifest.mouth].every(Number.isFinite))throw Error('Invalid portrait layout');
      // crypto.subtle은 https·localhost에서만 있다. 사내망 http 주소에서는 지문 대조만 건너뛰고 아래 모양·값 검사로 받는다.
      if(globalThis.crypto?.subtle){const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
      if(hash!==manifest.pointsSha256)throw Error('Portrait integrity mismatch');}
      if(destroyed)return;
      data=new Float32Array(bytes);if(!data.every(Number.isFinite))throw Error('Invalid portrait values');
      const source=data.slice();
      const buckets=new Map(),cell=.055;
      for(let i=0;i<data.length;i+=12){const key=Math.floor(data[i]/cell)+','+Math.floor(data[i+1]/cell);if(!buckets.has(key))buckets.set(key,[]);buckets.get(key).push(i);}
      for(let i=0;i<data.length;i+=12){
        const bx=Math.floor(data[i]/cell),by=Math.floor(data[i+1]/cell);let total=0,sum=[0,0,0];
        for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++)for(const j of buckets.get((bx+dx)+','+(by+dy))||[]){
          const distance=(source[i]-source[j])**2+(source[i+1]-source[j+1])**2,w=Math.exp(-distance/.0006);
          total+=w;for(let c=0;c<3;c++)sum[c]+=source[j+3+c]*w;
        }
        for(let c=0;c<3;c++)data[i+3+c]=sum[c]/total;
        // Stable priority chooses sparse feature points before spacing them.
        const jitter=Math.sin(i*12.9898)*43758.5453,unit=jitter-Math.floor(jitter);
        const x=source[i],y=source[i+1];
        const gaussian=(cx,cy,sx,sy)=>Math.exp(-Math.pow((x-cx)/sx,2)-Math.pow((y-cy)/sy,2));
        const eyes=Math.max(gaussian(manifest.eyes[0],manifest.eyes[1]+.055,.22,.10),gaussian(manifest.eyes[2],manifest.eyes[3]+.055,.22,.10));
        const nose=gaussian(.02,-.10,.14,.33),lips=gaussian(manifest.mouth[0],manifest.mouth[1],.30,.09);
        const chin=gaussian(0,-.96,.36,.12);
        const structure=Math.max(eyes,nose,lips,chin);
        const retention=.28+structure*.58;
        data[i+6]=2.4+structure*.35;
        data[i+7]=unit>retention?0:Math.min(1,data[i+7]*(.9+structure*.3));
      }
      // Greedy blue-noise spacing: no touching chains or random dense clumps.
      const spacing=.023,accepted=new Map();
      const candidates=Array.from({length:manifest.pointCount},(_,k)=>k*12).filter(i=>data[i+7]>0);
      candidates.sort((a,b)=>Math.sin(a*7.13)-Math.sin(b*7.13));
      for(const i of candidates){
        const x=data[i],y=data[i+1],bx=Math.floor(x/spacing),by=Math.floor(y/spacing);let close=false;
        for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)for(const j of accepted.get((bx+dx)+','+(by+dy))||[]){if((x-data[j])**2+(y-data[j+1])**2<spacing*spacing)close=true;}
        if(close){data[i+7]=0;continue;}
        const key=bx+','+by;if(!accepted.has(key))accepted.set(key,[]);accepted.get(key).push(i);
      }
      // 시작 인트로(lumen-intro.jsx)가 점을 이 얼굴 자리로 모으도록, 실제로 그려지는 점의 자리·크기·밝기를 내놓는다.
      const L=[-.85,.38,.64],ll=Math.hypot(...L),H=[L[0]/ll,L[1]/ll,L[2]/ll+1],hl=Math.hypot(...H);
      root.facePoints=[];
      for(let i=0;i<data.length;i+=12){
        if(data[i+7]<=0)continue;
        const x=data[i],y=data[i+1],z=data[i+2]+.10*Math.exp(-Math.pow(x/.14,2)-Math.pow((y+.16)/.32,2));
        const n=[data[i+8],data[i+9],data[i+10]],tone=data[i+3]*.299+data[i+4]*.587+data[i+5]*.114;
        const sm=Math.max(0,Math.min(1,(tone-.38)/.56)),material=.42+.58*sm*sm*(3-2*sm);
        const key=Math.max(0,(n[0]*L[0]+n[1]*L[1]+n[2]*L[2])/ll),hi=Math.pow(Math.max(0,(n[0]*H[0]+n[1]*H[1]+n[2]*H[2])/hl),14);
        const light=Math.min(1,Math.max(.12,Math.min(1,material*(.24+.72*Math.pow(key,1.35))+hi*.25))*1.18);
        root.facePoints.push([x,y,z,data[i+6],Math.min(1,data[i+7]*1.12),light]);
      }
      count=manifest.pointCount;metadata=manifest;canvas.dataset.points=String(count);
      canvas.dataset.visiblePoints=String(data.reduce((n,v,i)=>n+(i%12===7&&v>0?1:0),0));
      root.dataset.asset=manifest.version;root.dataset.visualState='ready';
      if(gl&&!lost)initGL();sync();
    }).catch(()=>{if(destroyed)return;stop();data=null;root.dataset.visualState='error';root.insertAdjacentHTML('beforeend','<p class="office-portrait-error" role="status">얼굴 시안을 불러오지 못했습니다.</p>');});
    return {ready,
      setProject() {}, setActive(value) { active = Boolean(value); sync(); },
      setSignal(value) { const states=['idle','connecting','listening','thinking','speaking','error'];signal={state:states.includes(value?.state)?value.state:'idle',activity:Math.max(0,Math.min(1,Number(value?.activity)||0))};root.dataset.agentState=signal.state;if(motion.matches)sync(); },
      setMouth(controls,id=0) {if(destroyed)return;mouthTarget=[0,1,2,3].map(i=>Math.max(0,Math.min(1,Number(controls?.[i])||0)));root.dataset.viseme=String(id);},
      destroy() {
        destroyed = true; active = false; stop(); observer.disconnect(); themeObserver.disconnect();
        document.removeEventListener('visibilitychange', sync); motion.removeEventListener('change', sync);
        canvas.removeEventListener('webglcontextlost', onLost); canvas.removeEventListener('webglcontextrestored', onRestored);
        if (gl && !lost) { if(buffer)gl.deleteBuffer(buffer);if(program)gl.deleteProgram(program); }
      }
    };
  }
  globalThis.FdOffice = {create};
})();
