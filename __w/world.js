(() => {
  // 상생 월드 2차: 클릭에만 반응(mousemove·wheel·scroll 리스너 없음).
  // 그림은 FEEDSPERA 앱 코드 그대로: 오브(thinking-orbs, orb.js), LUMEN 점 얼굴(particle.js), 우주 바탕(cosmos.jsx), 점이 얼굴로 모이는 움직임(lumen-intro.jsx).
  // 문구는 사이트에 이미 있는 것만. 새 문구 자리(T.*)는 애지에게 받아 바꾼다.
  const T = { insight: '인사이트', close: '← 메인', back: '사업 분야', cases: { branding: '브랜드', ax: '프로젝트' }, inquiry: '비즈니스 문의' };
  // 영어 홈(/en)이면 en.js(window.WEN)의 문구로 덮는다. html lang은 늘 ko라, 홈을 감싼 <div lang>을 본다.
  const LANG = document.querySelector('#hero')?.closest('[lang]')?.lang === 'en' ? 'en' : 'ko', EN = LANG === 'en' ? window.WEN : null;
  const BTN = 'btn inline-flex items-center justify-center gap-2 whitespace-nowrap type-button transition-colors disabled:opacity-60';
  const BTN_W = BTN + ' h-button-lg px-button-x rounded-card bg-brand text-brand-ink hover:bg-brand-hover';
  const BTN_D = BTN + ' h-button-lg px-button-x rounded-card bg-control text-ink hover:bg-control-hover';
  const BTN_O = BTN + ' h-button-height-sm px-4 rounded-control border border-line-strong text-ink hover:bg-ink hover:text-bg';
  const NAVL = 'type-nav text-ink-soft hover:text-ink';
  // 브랜드·입점 채널·수출 국가 목록은 marks.js(window.WMARKS, 원천 lib/channels.js·lib/brands.js·lib/markets.js에서 생성)에서 받는다. 여기 따로 적지 않는다.
  const WM = window.WMARKS;
  // 줄은 ' · ' 사이에서만 바뀌게: 이름 안과 '현대H몰 외 31곳'은 붙여 둔다(줄 바꿈 없는 공백).
  const chText = (m, more, unit) => { const nb = x => x.replace(/ /g, '\u00a0'); const all = m.channels.flatMap(g => g.items).map(c => nb(c.name)); return `${all.slice(0, 5).join(' · ')} · ${all[5]}\u00a0${nb(more)}\u00a0${all.length - 6}${unit}`; };
  const P = [
    { id:'branding', inquiry:false, n:'01', name:'브랜딩·마케팅', state:'composing',
      desc:'브랜드 방향 설정부터 상세페이지·패키지·SNS 콘텐츠 제작까지 상생이 직접 맡습니다. 인플루언서 협업과 오프라인 행사도 현장에서 직접 운영합니다.',
      items:[['브랜딩·기획','브랜드 방향 설정, 콘텐츠 및 고객 경험을 설계합니다.'],['디자인·커뮤니케이션','상세페이지, 패키지, SNS 콘텐츠를 제작합니다.'],['인플루언서 협업','협업 기획과 제작, 현장 파트너 조율을 직접 수행합니다.']],
      cases:WM.ko.cases },
    { id:'ax', n:'02', name:'AX · FEEDSPERA', state:'connecting',
      desc:'브랜딩과 유통을 해 온 상생이 직접 만든 AI, FEEDSPERA입니다. 시장 조사부터 상세페이지, 제품 이미지, 숏폼 영상까지 만들고 마지막 판단과 검수는 담당자가 합니다.',
      cases:[['카드뉴스 자동화','/images/work/content-detail.jpg','기획·카피·시안·검수'],['영업지원 CRM','/images/work/crm-leads.jpg','리드 분류·상담 기록·후속 관리'],['생성 이력','/images/work/content-history.jpg','제작 기록 관리']] },
    { id:'academy', n:'03', name:'AI 아카데미', state:'listening',
      desc:'FEEDSPERA를 만들고 실무에 쓰면서 익힌 AI 활용법을 기업 강연과 교육으로 나눕니다. 정성현 대표가 직접 강연합니다.',
      items:[['기업 강연','AI 전환 사례와 실무 적용 방법'],['실무 교육','상세페이지·콘텐츠 제작 자동화 실습']] },
    { id:'retail', n:'04', name:'유통', state:'solving',
      desc:'경쟁력 있는 브랜드를 찾아 국내 주요 온라인몰에 입점시키고 판매 운영까지 맡습니다.',
      items:[['채널 입점',chText(WM.ko, '외', '곳')],['판매 운영','상품 등록, 기획전, 리뷰·재고 관리']] },
    { id:'export', n:'05', name:'수출', state:'searching',
      desc:'한국 화장품을 ' + WM.ko.markets.prose + '에 수출합니다. 현지 파트너를 찾는 일부터 유통 연계와 현지 프로모션까지 직접 진행합니다.',
      items:[['수출 국가',WM.ko.markets.tag],['현지 실행','파트너사 발굴, 유통 연계, 프로모션']] },
  ];
  const N = P.length;
  // 인사이트 = 상생 사내위키 30_인사이트에 쌓인 자료. 카드 이미지는 각 문서에 보관된 원문 첫 장(/images/insight/<게시물 id>.jpg), 출처 계정과 수집일을 함께 적는다.
  const WIKI = {
    k: '사내위키',
    lead: '상생 팀이 슬랙에 공유한 자료는 4시간마다 사내위키에 문서로 쌓입니다. 최근 쌓인 인사이트 가운데 일부를 출처와 함께 소개합니다.',
  };
  const INS = [
    ["AI", "AI가 짠 웹 코드가 옛 방식으로 나오는 이유", "@joshproductletter · 2026.12.10", "Dgt5AaMEy6_"],
    ["마케팅", "사수 없는 마케터를 위한 마케팅 도서 추천 9", "@mkt.co.kr · 2026.12.10", "DgtxyaYmcWX"],
    ["디자인", "서비스에는 그 서비스 컨셉에 맞는 디자인이 필요해요", "@designbywani · 2026.12.10", "DguUGtlkiW3"],
    ["마케팅", "콘텐츠 조사부터 훅·대본까지 혼자 하고 있다면", "@hongik.man · 2026.12.10", "Dgrq-fFoHRv"],
    ["AI", "앤트로픽 CEO는 왜 AI 개발을 멈추자고 했나", "@ai.alphamag · 2026.12.10", "DgrX9GGHxXf"],
    ["AI", "클로드 스킬, 뭐부터 깔아야 할지 막막하죠", "@clauder.kr · 2026.12.10", "Dgujbr4k8Qf"],
    ["AI", "27만 계정 에디터가 가장 많이 쓰는 AI 툴 8", "@prompt_what · 2026.12.09", "DgrAMBNI4ZO"],
    ["마케팅", "광고 AI 딸깍의 시대에 필요한 크리에이터의 무기", "@prompt_what · 2026.12.09", "DgrjM4lEYt5"],
    ["AI", "나노바나나3(Nano Banana 3) 새 기능 정리", "@ai_surfer_club · 2026.12.09", "DgtZoiBDp3r"],
    ["AI", "블라인드 테스트 1위 AI 영상 모델", "@ai.favmag · 2026.12.09", "DgrrcjcErLy"],
    ["AI", "앤트로픽이 공개한 에이전트 도입 절차", "@ai.asap.kr · 2026.12.09", "Dgrri5PiMNu"],
    ["마케팅", "인스타그램과 페이스북, 에어비앤비까지", "@8._.seconds_of · 2026.12.09", "DghWi4kEgK_"],
    ["비즈니스", "직원 3명, 2년만에 매출 80배", "@mugi_maker · 2026.12.09", "DgiGPusEoRr"],
    ["AI", "클로드 하나에 직원 42명을 붙이면 어떻게 될까요", "@hongik.man · 2026.12.09", "DgpjlRWIIrZ"],
    ["마케팅", "클로드로 콘텐츠 팀을 만드는 방법", "@kimdyimnida · 2026.12.09", "Dgr0OOxk3SI"],
    ["마케팅", "혼자 마케팅팀 굴리는 AI 에이전트 37개", "@mirae_code · 2026.12.09", "Dgpbqg8kqNu"],
    ["AI", "자체 모델 없이 AI 에이전트로 창업하기", "@outsome.co · 2026.12.08", "DghjAbdm5X2"],
    ["AI", "AI 대혁명의 시작점이 된 논문", "@ai_freaks.kr · 2026.12.08", "DgmbphIGl4p"],
    ["마케팅", "어떤 릴스를 찍어야할지 모르겠다면 탐토의 전략을", "@henry_upnomad · 2026.12.08", "Dgn8D8cjY7O"],
    ["마케팅", "요즘 콘텐츠 만들 때 저는 거의 혼자 안 해요", "@3dragon_pd · 2026.12.08", "DgpstZ0EgiS"],
    ["AI", "AI 에이전트의 구조와 작동 방식", "상생 사내위키 · 2026.12.07", "Dgjt3qUobGP"],
    ["디자인", "AI 결과물 디자인이 아쉬웠다면", "@moodmode.ai · 2026.12.07", "DggudjSkSa5"],
    ["디자인", "디자인 취향을 배운 AI 모델", "@trenddalkak.ai · 2026.12.07", "DgoaWO4o_dm"],
    ["비즈니스", "창업, 1월까지 기다리지 마라", "@youngboss.kr · 2026.12.07", "Dgmn1DokuNh"],
    ["AI", "AI 3대장의 패권 전쟁", "@mot_magazine · 2026.12.06", "DghVQ2Pk8f8"],
    ["AI", "내 브라우저에서 AI가 직접 일하는 Aside", "@ai.asap.kr · 2026.12.06", "DgkA9u4ioui"],
    ["AI", "PPT 이제 안녕", "@clauder.kr · 2026.12.06", "Df_MueiE1Jm"],
    ["AI", "바이럴 영상에서 본 3D 그래픽", "@prompt_what · 2026.12.06", "Dgjt-eQkdsH"],
    ["AI", "앤트로픽 피셜, AI 시대엔 이렇게 일해요", "@mkt.co.kr · 2026.12.06", "DghVWAJDx-U"],
    ["AI", "웹사이트를 통째로 다시 만드는 클로드 코드 도구", "@_dot.move · 2026.12.06", "DgJaUmZCG9V"],
    ["마케팅", "클로드 하나로 콘텐츠 전체팀 5명을 만들 수 있어요", "@31brand · 2026.12.06", "DghmX9Bk9qL"],
    ["비즈니스", "회사 밖, AI 시대 돈이 되는 생존 법칙", "@your_celine_ · 2026.12.06", "DgkbSLzE-Bw"],
    ["마케팅", "혼자서 마케팅 팀 전체를 굴리는 비결", "@hongik.man · 2026.12.06", "DgcMhfFos50"],
    ["브랜딩", "2026 브랜딩 전략", "상생 사내위키 · 2026.12.05", "DgXBM7CS-mq"],
    ["AI", "에이전트 하나로는 부족해진 이유", "@_dot.move · 2026.12.05", "Dggo20ECp4s"],
    ["AI", "클로드가 밀렸다", "@ai_freaks.kr · 2026.12.05", "Dge08CKmhsv"],
    ["마케팅", "인스타그램 팔로워 성장의 세 단계", "상생 사내위키 · 2026.12.05", "DgBkp-1gkLQ"],
    ["AI", "지피티한테 분석해줘", "@_dot.move · 2026.12.05", "DgeAmh1CEfG"],
    ["AI", "AI 스타트업 대표 네 명의 생각", "@bold.seoul · 2026.12.04", "Dgcsy2PiOXj"],
    ["AI", "포브스 억만장자 업종 10가지", "@stone._.pd · 2026.12.04", "DgSrTFOGCCW"],
    ["비즈니스", "덜어내는 사업, 서브트랙티브 전략", "@budity_official · 2026.12.04", "DgXGVbsIGzo"],
    ["비즈니스", "혼자 서비스를 만들 때 챙길 일", "@nu.ounce · 2026.12.04", "DgfP7E4kmqr"],
    ["AI", "2027년 AI 거품 붕괴가 올까요", "@prophecycardmaster · 2026.12.03", "DgGudMoCWwr"],
    ["비즈니스", "2027년 더 주목받을 새로운 웰니스 트렌드 6", "@medical_newsroom · 2026.12.03", "DgcLv_Kkvh5"],
    ["AI", "12월 분야별 AI 모델 순위", "@ai.asap.kr · 2026.12.03", "DgcVJFkEjqw"],
    ["AI", "매일·매주 반복하는 확인 작업", "@kku.lab · 2026.12.03", "DgcNlXbkvD1"],
    ["비즈니스", "창업 초기에 알아둘 상담 서비스", "@cheddar.ez · 2026.12.03", "DgXNkK_Erto"],
    ["AI", "AI 시대, 크리에이터와 가까운 회사가 남는다", "@somewon_co · 2026.12.02", "DgYjpGbEpnw"],
    ["AI", "AI가 만든 가짜 선전물이 올해의 단어가 됐습니다", "@ccatch_upp · 2026.12.02", "DgZRw9cEaDW"],
    ["AI", "AI를 학습 파트너로 쓸 때의 효과", "@alligator.9958261 · 2026.12.02", "DgAdzUvmcPf"],
  ].map(c => [c[0], c[1], c[2], `/images/insight/${c[3]}.jpg`, c[3]]);
  if (EN) {
    Object.assign(T, EN.T); Object.assign(WIKI, EN.WIKI); P.forEach(p => Object.assign(p, EN.P[p.id]));
    INS.forEach(c => { if (!EN.INS[c[4]]) return; c[0] = EN.cat[c[0]] || c[0]; c[1] = EN.INS[c[4]]; c[2] = c[2].replace(EN.wikiName[0], EN.wikiName[1]); });
  }
  const hero = document.querySelector('#hero'), site = hero.querySelector('.growth-hero');
  const inner = site.querySelector('.growth-inner');
  document.documentElement.classList.add('w-on');
  document.documentElement.style.setProperty('--hdr', document.querySelector('header').getBoundingClientRect().bottom + 'px');
  const w = document.createElement('div'); w.id = 'world'; w.dataset.s = 'home';
  const scene = p => `<section class="scene" data-p="${p.id}"><p class="type-eyebrow k">${p.n} / 0${N}</p><h2 class="type-display">${p.name}</h2><p class="type-lead d">${p.desc}</p>
    ${p.stats ? `<div class="nums">${p.stats.map(s => `<div><b class="type-stat">${s[0]}</b><span class="type-small">${s[1]}</span></div>`).join('')}</div>` : ''}
    ${p.items ? `<dl class="type-body">${p.items.map(i => `<div><dt>${i[0]}</dt><dd>${i[1]}</dd></div>`).join('')}</dl>` : ''}
    <div class="row">${p.inquiry === false ? '' : `<a class="${BTN_W}" href="/${LANG}/contact/">${T.inquiry}</a>`}${p.cases ? `<button class="${BTN_D}" data-deck="${p.id}">${T.cases[p.id]}</button>` : ''}</div></section>`;
  w.innerHTML = `<div class="stage"><canvas class="sky"></canvas><div class="glow atmo"></div><div class="orbs"></div><div class="title"></div></div>
    <button class="back ${NAVL}" data-back></button>
    <div class="biz" tabindex="-1" aria-live="polite"></div>
    <div class="deck"><div class="bg"></div><div class="txt"><p class="type-small k t"></p><h2 class="type-display t"></h2><p class="type-lead t"></p><div class="t"><a class="${BTN_W}" href="/${LANG}/contact/">${T.inquiry}</a> <span class="dgo"></span></div></div><div class="row"></div><div class="bar"><b class="no"></b><i><b></b></i><span class="type-nav tot"></span></div></div>
    <section class="wiki"><div class="txt"><p class="type-eyebrow k">${WIKI.k}</p><h2 class="type-display">${T.insight}</h2><p class="type-lead d">${WIKI.lead}</p></div>
      <div class="helix"><div class="spin"></div></div></section>
    <section class="lumen" aria-label="LUMEN"><div class="face"></div><div class="name late">LUMEN</div>
      <div class="ask late"></div><div class="qs late"></div><button class="close late ${NAVL}" data-lclose>${T.close}</button></section>
    <canvas class="fx"></canvas>
    <nav class="nav">${P.map(p => `<button class="${NAVL}" data-go="${p.id}">${p.name}</button>`).join('')}<button class="${NAVL}" data-wiki>${T.insight}</button></nav>`;
  hero.innerHTML = ''; hero.appendChild(w);
  const $ = s => w.querySelector(s);
  const biz = $('.biz');
  // 사이트 첫 화면 요소 그대로 옮김: 글자 묶음은 제목 자리로, .glow는 대기 빛으로(클래스 그대로)
  $('.title').appendChild(inner);
  const atmo = $('.atmo'); atmo.innerHTML = '<span aria-hidden="true" class="glow-shade"></span>';
  // 입력 줄 ↵ 자리 = LUMEN 표시(앱 32px weaving 오브). 입력 줄을 누르면 LUMEN
  const prompt = inner.querySelector('.type-prompt'), ret = prompt.lastElementChild;
  const markC = document.createElement('canvas'); markC.className = 'lumen-mark'; ret.replaceWith(markC);
  prompt.dataset.lumen = '1';
  // LUMEN 화면 입력 줄도 사이트 입력 줄을 복제, 추천은 사이트 입력 줄의 항목 그대로
  const ask = prompt.cloneNode(true); ask.removeAttribute('data-lumen'); ask.querySelector('canvas').remove(); $('.ask').appendChild(ask);
  const items = prompt.querySelector('.sr-only').textContent.split(' · ').map(s => s.trim()).slice(1);
  ask.querySelector('.truncate').firstChild.textContent = items[0];
  $('.qs').innerHTML = items.map(s => `<button class="${NAVL}">${s}</button>`).join('');

  // 테마 색(app/theme.css의 --world-*). 라이트는 FEEDSPERA 라이트 화면처럼 흰 바탕 위 먹색·남색 점이고, 테마가 바뀌면 다시 그린다(맨 아래 관찰).
  const tok = name => getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  // 우주 바탕: 앱 cosmos.jsx 그리기 그대로(한 번 그려 두는 바탕). 라이트에서는 옅은 회청색으로 그리고 큰 별 빛 번짐은 그리지 않는다(앱 라이트와 같음).
  function sky() {
    const canvas = $('.sky'), w_ = canvas.clientWidth, h = canvas.clientHeight; if (!w_) return;
    const neb = tok('--world-nebula').split(/\s+/).map(Number), star = tok('--world-star').split(/\s+/).join(','), skyA = +tok('--world-sky-alpha'), starGlow = tok('--world-star-glow');
    const ratio = Math.min(devicePixelRatio || 1, 1.5); canvas.width = w_ * ratio; canvas.height = h * ratio;
    const ctx = canvas.getContext('2d'); ctx.scale(ratio, ratio); ctx.clearRect(0, 0, w_, h);
    let seed = 4076; const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    const texture = document.createElement('canvas'); texture.width = 480; texture.height = 300;
    const tc = texture.getContext('2d'), pixels = tc.createImageData(480, 300);
    const grids = [8, 16, 32, 64].map(n => ({ n, v: Float32Array.from({ length: (n + 1) * (n + 1) }, random) }));
    const noise = (x, y, { n, v }) => { const xx = x * n, yy = y * n, ix = Math.floor(xx), iy = Math.floor(yy), a = xx - ix, b = yy - iy, u = a * a * (3 - 2 * a), t = b * b * (3 - 2 * b), i = iy * (n + 1) + ix; return (v[i] * (1 - u) + v[i + 1] * u) * (1 - t) + (v[i + n + 1] * (1 - u) + v[i + n + 2] * u) * t; };
    for (let y = 0; y < 300; y++) for (let x = 0; x < 480; x++) {
      const nx = x / 480, ny = y / 300; let n = 0; grids.forEach((g, i) => n += noise(nx, ny, g) * [.52, .26, .14, .08][i]);
      const band = Math.exp(-Math.pow((ny - (.84 - nx * .62 + .07 * Math.sin(nx * 9))) / .10, 2));
      const second = Math.exp(-Math.pow((ny - (.08 + nx * .52)) / .17, 2)) * .35;
      const a = Math.max(0, n - .32) ** 1.7 * (band + second) * 185, index = (y * 480 + x) * 4;
      pixels.data[index] = neb[0]; pixels.data[index + 1] = neb[1]; pixels.data[index + 2] = neb[2]; pixels.data[index + 3] = a * skyA;
    }
    tc.putImageData(pixels, 0, 0); ctx.drawImage(texture, 0, 0, w_, h);
    const count = Math.min(2200, Math.round(w_ * h / 650));
    for (let i = 0; i < count; i++) {
      const x = random() * w_, y = random() * h, r = random(), size = r > .985 ? 1.2 : .25 + r * .45;
      ctx.fillStyle = `rgba(${star},${(.10 + random() * .38) * skyA})`; ctx.beginPath(); ctx.arc(x, y, size, 0, Math.PI * 2); ctx.fill();
      if (r > .995 && starGlow !== 'transparent') { const glow = ctx.createRadialGradient(x, y, 0, x, y, 8); glow.addColorStop(0, starGlow); glow.addColorStop(1, starGlow.slice(0, 7) + '00'); ctx.fillStyle = glow; ctx.fillRect(x - 8, y - 8, 16, 16); }
    }
  }

  // 오브: 장면마다 자리·크기만 바뀐다(카메라). 그리기는 1000px 한 벌, 화면 크기는 transform
  const orbsEl = $('.orbs');
  P.forEach((p, i) => {
    p.i = i;
    const el = document.createElement('div'); el.className = 'orb'; el.innerHTML = '<canvas></canvas>'; orbsEl.appendChild(el); p.el = el;
    const hit = document.createElement('button'); hit.className = 'hit'; hit.dataset.pl = p.id; hit.setAttribute('aria-label', p.name); orbsEl.appendChild(hit); p.hit = hit;
    const lab = document.createElement('button'); lab.className = 'lab type-nav'; lab.dataset.pl = p.id; lab.innerHTML = `<b>${p.n}</b>${p.name}`; orbsEl.appendChild(lab); p.lab = lab;
  });
  const go = document.createElement('div'); go.className = 'go'; orbsEl.appendChild(go);

  let st = { s: 'home', c: 0, p: null };
  const W = () => w.clientWidth, H = () => w.clientHeight, mob = () => W() < 640;
  const glow = { f: null, prev: null, at: 0, dur: 1300 };
  const VIS = .8; // 오브 그림은 칸의 약 80%를 채운다(64 좌표 기준 반지름 약 26)
  function place(p, x, y, d, op) {
    p.x = x; p.y = y; p.d = d;
    const D = d / VIS; if (p.orb) { p.orb.sleepAt = op > .05 ? 0 : performance.now() + 1200; } p.el.style.transform = `translate(${x - D / 2}px,${y - D / 2}px) scale(${D / 1000})`; p.el.style.opacity = op;
    Object.assign(p.hit.style, { left: x + 'px', top: y + 'px', width: Math.min(d, 600) + 'px', height: Math.min(d, 600) + 'px', display: op > .1 ? '' : 'none' });
  }
  function horizon() { const w_ = W(), h = H(), m = mob(), d = m ? 1100 : Math.max(2000, w_ * 1.4); return { x: w_ / 2, y: h * (m ? .80 : .745) + d / 2, d }; }
  function layout() {
    const w_ = W(), h = H(), m = mob(), hz = horizon();
    let atm = { x: hz.x, y: hz.y, r: hz.d / 2, op: 1 };
    P.forEach(p => {
      const k = (p.i - st.c + N) % N, on = p.id === st.p; let lab = null, far = false;
      if (st.s === 'home' || st.s === 'lumen') {
        if (k === 0) place(p, hz.x, hz.y, hz.d, 1);
        else if (m) place(p, k <= 2 ? w_ + 200 : -200, h * .5, 200, 0);
        else if (k === 1) { place(p, w_ - 30, h * .63, 340, 1); lab = 'l'; }
        else if (k === N - 1) { place(p, 30, h * .33, 270, 1); lab = 'r'; }
        // 뒤쪽 두 구체에도 이름을 단다(12/11 재환님). 멀리 있으니 조금 옅게.
        else if (k === 2) { place(p, w_ * .87, h * .11, 86, .7); lab = 'l'; far = true; }
        else { place(p, w_ * .115, h * .12, 66, .6); lab = 'r'; far = true; }
      } else if (st.s === 'wiki') {
        if (k === 0) place(p, hz.x, hz.y + h * .32, hz.d, 1); else place(p, p.x, p.y, p.d, 0);
        atm = { x: hz.x, y: hz.y + h * .32, r: hz.d / 2, op: 1 };
      } else if (on) {
        const showcase = p.id === 'ax' && st.s === 'in' && w_ >= 960;
        const d = showcase ? Math.min(h * 1.09, w_ * .60, 855) : m ? Math.min(w_ * .82, h * .36) : Math.min(h * .84, w_ * .46);
        const x = showcase ? w_ / 2 + Math.min(w_ * .16, 232) : m ? w_ / 2 : w_ * .71;
        const y = showcase ? h * .5 + 20 : m ? h * .25 : h * .5;
        if (st.s === 'in') { place(p, x, y, d, 1); atm = { x, y, r: d / 2, op: 1 }; }
        else { place(p, x, y, d * 2.4, 0); atm = { x, y, r: d * 1.2, op: 0 }; }
      } else {
        const hp = P.find(q => q.id === st.p), dx = ((p.i - hp.i + N + 2) % N) - 2;
        place(p, w_ / 2 + dx * w_ * .75, h * .5, 220, 0);
      }
      // 이름표는 구체와 같은 공간의 물체처럼 따라간다(12/11 재환님): 늘 자기 구체 옆에 붙어 같은 시간·곡선으로 움직이고,
      // 구체 크기(=거리)만큼 작아지고 흐려진다. 안 보일 때도 구체를 따라가 있다가 나타난다.
      const side = lab || (p.x > w_ / 2 ? 'l' : 'r'), z = Math.max(.55, Math.min(1, .55 + (p.d - 70) / 270 * .45));
      const gap = 18 * z, lx = side === 'r' ? p.x + p.d / 2 + gap : p.x - p.d / 2 - gap;
      p.lab.classList.toggle('l', side === 'l');
      Object.assign(p.lab.style, { left: '0px', top: '0px', right: 'auto', transformOrigin: side === 'r' ? '0 50%' : '100% 50%',
        transform: `translate3d(${lx}px,${p.y}px,0) translate(${side === 'r' ? 0 : -100}%,-50%) scale(${z})`,
        filter: `blur(${((1 - z) * 2.2).toFixed(2)}px)`, opacity: lab ? (.35 + .65 * z).toFixed(2) : 0, pointerEvents: lab ? 'auto' : 'none' });
    });
    { const f = st.s === 'in' || st.s === 'deep' ? P.find(q => q.id === st.p) : P[st.c];
      if (f && f !== glow.f) { glow.prev = glow.f; glow.f = f; glow.at = performance.now(); glow.dur = w.classList.contains('xf') ? 1900 : 1300; } }
    w.style.setProperty('--ax', atm.x + 'px'); w.style.setProperty('--ay', atm.y + 'px'); w.style.setProperty('--ar', atm.r + 'px'); atmo.style.opacity = atm.op;
    const cp = P[st.c];
    go.innerHTML = `<span class="type-eyebrow k">${cp.n} / 0${N}</span><button class="${BTN_O}" data-pl="${cp.id}">${cp.name}</button>`;
    { const gl = go.getBoundingClientRect(), bl = wrect(), lx = gl.left - bl.left + 90, dx = lx - hz.x, r = hz.d / 2; // 지평선 바로 위
      go.style.top = (Math.abs(dx) < r ? hz.y - Math.sqrt(r * r - dx * dx) : h) - 118 + 'px'; }
    w.dataset.s = st.s;
    biz.classList.toggle('on', st.s === 'in'); if (st.s === 'home') w.classList.remove('lift');
    $('.deck').classList.toggle('on', st.s === 'deep');
    w.querySelectorAll('.nav button').forEach(e => e.classList.toggle('on', st.s === 'wiki' ? e.dataset.wiki !== undefined : st.s === 'home' ? cp.id === e.dataset.go : e.dataset.go === st.p));
    const back = $('.back'); back.textContent = '← ' + (st.s === 'deep' ? P.find(q => q.id === st.p).name : T.back);
  }
  function syncBizSlot() {
    if (!w.isConnected) return;
    const slot = biz.querySelector('[data-slot="home-ax"]');
    const active = st.s === 'in' && st.p === 'ax' && !biz.classList.contains('swap');
    window.dispatchEvent(new CustomEvent('wbiz', { detail: slot ? { slot, active } : null }));
  }
  // 주소 #<사업 slug>-<칸>(예: #marketing-projects) = 그 사업 상세의 그 칸(biz.js가 칸에 같은 id를 단다). 행사 상세의 '프로젝트 목록'이 이 주소로 온다.
  // 이 주소로 들어오면 첫 화면을 거치지 않고 그 사업 상세를 열어 그 칸으로 내린다(맨 아래 시작부). 상세 안 목록의 링크로 떠날 때는 지금 기록을 그 칸 주소로 바꿔
  // 브라우저 뒤로가기도 같은 자리로 온다(클릭 처리). 그 사업 상세를 떠나면(홈·다른 사업·LUMEN·인사이트) 주소를 지운다(set). 방문 기록을 새로 쌓지 않는다.
  const addrOf = () => { const id = decodeURIComponent(location.hash.slice(1)), p = id && P.find(q => { const s = window.WBiz?.slug(q.id); return s && id.startsWith(s + '-'); }); return p ? { p, id } : null; };
  const syncAddr = () => { const a = addrOf(); if (a && !((st.s === 'in' || st.s === 'deep') && st.p === a.p.id)) history.replaceState(history.state, '', location.pathname + location.search); };
  const set = s => {
    st = { ...st, ...s };
    syncAddr();
    layout();
    if (biz.querySelector('[data-slot]')) syncBizSlot();
  };

  // ── 점 이동: 앱 lumen-intro.jsx의 비행 경로·짝짓기 그대로(나선으로 돌며 빨려 듦) ──
  const clamp = x => Math.max(0, Math.min(1, x)), easeOut = p => 1 - Math.pow(1 - p, 3), easeInOut = p => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const seeded = seed => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  function flight(rand, bias, swirl = [1.2, 3.4]) { const delay = rand() * 0.4; return { delay, span: 0.5 + rand() * (1 - delay - 0.5), swirl: (rand() < bias ? 1 : -1) * (swirl[0] + rand() * (swirl[1] - swirl[0])), bulge: 0.1 + rand() * 0.6, wob: 4 + rand() * 22, freq: 1.5 + rand() * 3.5, ph: rand() * Math.PI * 2, soft: rand() }; }
  function flightAt(f, m) { const k = clamp((m - f.delay) / f.span); return f.soft < 0.5 ? easeInOut(k) : easeOut(k) * (1 - 0.25 * Math.sin(Math.PI * k)); }
  function flightPos(f, sx, sy, tx, ty, g) { const vx = sx - tx, vy = sy - ty, r0 = Math.hypot(vx, vy), a = Math.atan2(vy, vx) + f.swirl * g * g * (3 - 2 * g); const r = r0 * (1 - g) * (1 + f.bulge * Math.sin(Math.PI * g)), n = Math.sin(g * f.freq * Math.PI + f.ph) * f.wob * Math.sin(Math.PI * g); const c = Math.cos(a), s = Math.sin(a); return [tx + c * r - s * n, ty + s * r + c * n]; }
  const fx = $('.fx'), ctx = fx.getContext('2d');
  const sprite = color => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16); gr.addColorStop(0, color); gr.addColorStop(.45, color); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 32, 32); return c; };
  let white, mint, lumenBg; // 나는 점 그림·LUMEN 바탕색: 테마 색으로 만들고 테마가 바뀌면 새로 만든다
  const paintTheme = () => { white = sprite(tok('--world-orb')); mint = sprite(tok('--world-dot-mint')); lumenBg = tok('--world-lumen-bg'); };
  paintTheme();
  let dpr = 1, FW = 0, FH = 0, anim = null;
  function fxSize() { dpr = Math.min(2, devicePixelRatio || 1); FW = W(); FH = H(); fx.width = Math.round(FW * dpr); fx.height = Math.round(FH * dpr); }
  function run(draw, ms, done) {
    cancelAnimationFrame(anim?.raf); fxSize(); const t0 = performance.now();
    anim = { draw, ms, done, t0 };
    const tick = now => { const e = now - t0; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, fx.width, fx.height); ctx.setTransform(dpr, 0, 0, dpr, 0, 0); draw(e); ctx.globalAlpha = 1;
      if (e < ms) anim.raf = requestAnimationFrame(tick); else { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, fx.width, fx.height); anim = null; done && done(); } };
    anim.raf = requestAnimationFrame(tick);
  }
  // 앱 makeParticles: 960개, 24%는 오브 바깥을 떠도는 입자
  function makeParticles(rand) { const ps = [], COUNT = 960, golden = Math.PI * (3 - Math.sqrt(5)); for (let i = 0; i < COUNT; i++) { const y = 1 - (i / (COUNT - 1)) * 2, r = Math.sqrt(1 - y * y), th = golden * i, ambient = rand() < .24; ps.push({ x: Math.cos(th) * r, y, z: Math.sin(th) * r, orbit: ambient ? 1.45 + rand() * 0.9 : 1, phase: rand() * Math.PI * 2, size: 0.7 + rand() * 0.9, mint: rand() < 0.08, ambient, wx: rand() * 2 - 1, wy: rand() * 2 - 1 }); } return ps; }
  const ps = makeParticles(seeded(7));
  const wrect = () => w.getBoundingClientRect();
  // 앱 faceTargets: particle.js가 실제로 그리는 점 자리(같은 투영)
  function faceTargets() {
    const face = $('.office-particle'), pts = face?.facePoints, fc = face?.querySelector('canvas'); if (!pts?.length || !fc || !fc.width) return null;
    const r = fc.getBoundingClientRect(), b = wrect(); const aspect = r.width / r.height, fit = Math.min(1, aspect * 1.32), cssPerPx = r.width / fc.width * Math.min(devicePixelRatio || 1, 1.5);
    return pts.map(([x, y, z, size, op, light]) => { const d = 3.8 - z, k = r.height * .975 * fit / d; return { x: r.left - b.left + r.width / 2 + x * k, y: r.top - b.top + r.height / 2 - y * k, s: size * Math.min(1, aspect * 1.5) * (3.8 / d) * cssPerPx / 3, a: Math.min(1, op * light * 1.4) }; });
  }
  // 오브 그리기(인트로 오브 단계): 중심·반지름을 받아 점 자리를 계산하고 기록
  let spin = 0;
  function sphere(cx, cy, R, t, alphaK = 1, warp = 0) {
    spin += .0032;
    const cosY = Math.cos(spin), sinY = Math.sin(spin);
    for (const p of ps) {
      const wob = 1 + 0.025 * Math.sin(p.phase + t * 0.0021 + p.y * 5);
      let x = p.x * wob * p.orbit, y = p.y * wob * p.orbit, z = p.z * wob * p.orbit;
      if (p.ambient) { const a = t * 0.00018 * (p.orbit > 1.9 ? -1 : 1), c = Math.cos(a), s = Math.sin(a), nx = x * c - z * s; z = x * s + z * c; x = nx; }
      const rx = x * cosY - z * sinY, rz = x * sinY + z * cosY, persp = 1 / (1.9 - rz * 0.55);
      let X = cx + rx * R * persp * 1.25, Y = cy + y * R * persp * 1.25;
      // 렌즈 줌(Ocus): 바깥 입자는 화면 밖으로 쏟아지듯 뻗는다
      if (warp && p.ambient) { X = cx + (X - cx) * (1 + warp * 6 * (p.orbit - 1)); Y = cy + (Y - cy) * (1 + warp * 6 * (p.orbit - 1)); }
      const depth = 0.35 + 0.65 * (rz * 0.5 + 0.5), alpha = alphaK * (0.35 + 0.65 * depth) * (p.ambient ? 0.55 : 1), s = p.size * (0.8 + 0.6 * depth) * 1.4;
      ctx.globalAlpha = alpha; ctx.drawImage(p.mint ? mint : white, X - s * 2, Y - s * 2, s * 4, s * 4);
      p.px = X; p.py = Y; p.ps = s; p.pa = alpha;
    }
  }
  function buildMorph(targets) {
    const order = (arr, y, x) => { let lo = Infinity, hi = -Infinity; for (const v of arr) { lo = Math.min(lo, y(v)); hi = Math.max(hi, y(v)); } return arr.map(v => ({ v, band: Math.floor((y(v) - lo) / ((hi - lo) || 1) * 28), x: x(v) })).sort((a, b) => a.band - b.band || a.x - b.x).map(o => o.v); };
    const src = order(ps.filter(p => p.pa > 0.02), p => p.py, p => p.px), dst = order(targets, t => t.y, t => t.x);
    const rand = seeded(11), n = src.length, pick = k => Math.min(n - 1, Math.floor(k * n / dst.length));
    const dots = dst.map((t, k) => { const p = src[pick(k)], first = k === 0 || pick(k) !== pick(k - 1); return { sx: p.px, sy: p.py, ss: p.ps, sa: first ? p.pa : 0, mint: p.mint, tx: t.x, ty: t.y, ts: t.s, ta: t.a, f: flight(rand, 0.72) }; });
    let fx_ = 0, fy_ = 0; for (const t of dst) { fx_ += t.x; fy_ += t.y; } fx_ /= dst.length; fy_ /= dst.length;
    const loose = Array.from({ length: 140 }, () => { const d = dots[Math.floor(rand() * dots.length)]; const ang = Math.atan2(d.ty - fy_, d.tx - fx_) + (rand() - .5) * 1.2, dist = 60 + rand() * 360; return { ...d, sa: d.sa * 0.5, ox: Math.cos(ang) * dist, oy: Math.sin(ang) * dist, slow: 0.4 + rand() * 0.6, spin: (rand() - .5) * 2.4, wob: 6 + rand() * 18, ph: rand() * Math.PI * 2 }; });
    return { dots, loose };
  }
  const at = (d, m) => { const g = flightAt(d.f, m), [X, Y] = flightPos(d.f, d.sx, d.sy, d.tx, d.ty, g); return { X, Y, s: d.ss + (d.ts - d.ss) * g, a: d.sa + (d.ta - d.sa) * g, g }; };

  // ── LUMEN: 입력 줄 오브로 빨려 들어가(렌즈 줌) → 오브 점이 얼굴로 모인다(앱 인트로와 같은 시간) ──
  const lumenEl = $('.lumen'), faceEl = $('.face');
  const face = FdOffice.create(faceEl, { assetBase: '/__w' });
  const ZOOM = 1000, ORB = 500, MORPH_MS = 1900, HOLD_MS = 250, SETTLE_MS = 1000, FACE_AT = MORPH_MS + HOLD_MS;
  // 뒤로가기(AGY 피드백 #02): LUMEN을 열 때 방문 기록을 한 칸 남겨, 브라우저 뒤로가기·'← 메인'·로고가 모두 같은 닫기로 이어지게 한다.
  const LSTATE = 'w-lumen';
  window.addEventListener('popstate', () => { if (w.isConnected && st.s === 'lumen') lumen(false, true); });
  function closeLumen() { if (history.state?.[LSTATE]) history.back(); else lumen(false); }
  function lumen(on, fromHistory) {
    if (on && !fromHistory && !history.state?.[LSTATE]) history.pushState({ ...(history.state || {}), [LSTATE]: 1 }, '');
    const b = wrect(), r = markC.getBoundingClientRect(), ox = r.left + r.width / 2 - b.left, oy = r.top + r.height / 2 - b.top;
    w.style.setProperty('--ox', ox + 'px'); w.style.setProperty('--oy', oy + 'px');
    if (on) {
      set({ s: 'lumen' }); face.setActive(true); faceEl.classList.remove('show'); lumenEl.classList.remove('ready');
      const st_ = $('.stage'); st_.style.transform = 'scale(9)'; st_.style.opacity = '0';
      w.classList.add('lum');
      let morph = null;
      run(e => {
        const cx = FW / 2, cy = FH * .44, R0 = Math.min(FW, FH) * .15;
        if (e < ZOOM + ORB) {
          // 0~1초: 작은 표시(입력 줄 자리)에서 가운데 큰 오브로 — 빨려 들어가는 렌즈 줌
          const z = easeInOut(clamp(e / ZOOM));
          ctx.globalAlpha = clamp(e / 500); ctx.fillStyle = lumenBg; ctx.fillRect(0, 0, FW, FH);
          sphere(ox + (cx - ox) * z, oy + (cy - oy) * z, 14 + (R0 - 14) * z, e, 1, Math.sin(Math.PI * z) * .9);
          return;
        }
        const e2 = e - ZOOM - ORB;
        if (!morph) { const t = faceTargets(); morph = t ? buildMorph(t) : { dots: [], loose: [] }; }
        const m = clamp(e2 / MORPH_MS), settle = easeInOut(clamp((e2 - FACE_AT) / SETTLE_MS));
        ctx.globalAlpha = 1 - settle; ctx.fillStyle = lumenBg; ctx.fillRect(0, 0, FW, FH);
        if (e2 >= FACE_AT && !faceEl.classList.contains('show')) faceEl.classList.add('show');
        if (e2 >= FACE_AT + 300) lumenEl.classList.add('ready');
        for (const d of morph.dots) { const q = at(d, m), a = q.a * (1 - settle); if (a < 0.01) continue; ctx.globalAlpha = a; ctx.drawImage(d.mint && q.g < .6 ? mint : white, q.X - q.s * 2, q.Y - q.s * 2, q.s * 4, q.s * 4); }
        const spread = clamp((e2 - FACE_AT + HOLD_MS * 0.6) / (SETTLE_MS * 1.8)), vanish = clamp((e2 - FACE_AT - SETTLE_MS * 0.6) / (SETTLE_MS * 1.2));
        for (const d of morph.loose) { const q = at(d, m), out = easeOut(spread) * d.slow, a = q.a * (1 - out * 0.5) * (1 - vanish); if (a < 0.01) continue; const rot = d.spin * out, c = Math.cos(rot), s = Math.sin(rot), ww = Math.sin(out * 5 + d.ph) * d.wob * out; const ox_ = d.ox * c - d.oy * s, oy_ = d.ox * s + d.oy * c, len = Math.hypot(ox_, oy_) || 1; ctx.globalAlpha = a; ctx.drawImage(white, q.X + ox_ * out - oy_ / len * ww - q.s * 2, q.Y + oy_ * out + ox_ / len * ww - q.s * 2, q.s * 4, q.s * 4); }
      }, ZOOM + ORB + FACE_AT + SETTLE_MS + 600);
    } else {
      // 닫기: 얼굴 점이 입력 줄 표시로 되돌아가고 카메라가 빠져나온다
      const t = faceTargets() || [];
      const rand = seeded(5), back = t.filter((_, i) => i % 3 === 0).map(p => ({ sx: p.x, sy: p.y, tx: ox + (rand() - .5) * 18, ty: oy + (rand() - .5) * 18, s: p.s, a: p.a, f: flight(rand, .7) }));
      faceEl.classList.remove('show'); lumenEl.classList.remove('ready');
      const st_ = $('.stage');
      setTimeout(() => { w.classList.remove('lum'); st_.style.transform = ''; st_.style.opacity = ''; set({ s: 'home' }); }, 350);
      run(e => { const m = clamp(e / 1300); for (const d of back) { const g = flightAt(d.f, m), [X, Y] = flightPos(d.f, d.sx, d.sy, d.tx, d.ty, g); ctx.globalAlpha = d.a * (1 - g * .9); const s = d.s * (1 - g * .6); ctx.drawImage(white, X - s * 2, Y - s * 2, s * 4, s * 4); } }, 1400, () => face.setActive(false));
    }
  }

  // ── 인사이트: 지평선 오브의 점이 나선 자리로 흩어져 기록이 된다(앱 인트로의 '얼굴 → 역할 오브'와 같은 방식) ──
  const wiki = $('.wiki'); let hk = 0;
  // 나선은 끝이 없다: 카드마다 지금 카드(k)에서 가장 가까운 자리(--i)를 다시 잡아 50장이 계속 돈다.
  function spin3(k) { hk = k; $('.spin').style.setProperty('--k', k); const L = INS.length; w.querySelectorAll('.hc').forEach(e => { const d = (((+e.dataset.hc - k) % L) + L * 1.5) % L - L / 2; e.style.setProperty('--i', k + d); const a = ((d * 30) % 360 + 360) % 360; e.classList.toggle('back', a > 95 && a < 265); e.classList.toggle('front', Math.abs(d) < .5); e.classList.toggle('far', Math.abs(d) > 5.5); }); }
  function openWiki() {
    // 첫 화면에서 숨겨진 인사이트 사진을 모두 받지 않고, 입장 애니메이션이 시작될 때 한 번 준비한다.
    const spin = wiki.querySelector('.spin');
    if (!spin.firstChild) spin.innerHTML = `${INS.map((c, i) => `<button class="hc${c[3] ? ' ph' : i % 3 === 0 ? ' red' : ''}" data-hc="${i}" style="--i:${i}">${c[3] ? `<img${WIMG.attrs(c[3])} alt="">` : ''}<span><small class="type-small">${c[0]}</small><b>${c[1]}</b><em>${c[2]}</em></span></button>`).join('')}`;
    const hz = horizon(), rand = seeded(9);
    const src = Array.from({ length: 900 }, () => { const a = -Math.PI / 2 + (rand() - .5) * 1.3, rr = hz.d / 2 * (1 - rand() * .04); return [hz.x + Math.cos(a) * rr, hz.y + Math.sin(a) * rr]; }).filter(([x, y]) => x > 0 && x < W() && y < H());
    set({ s: 'wiki' }); wiki.classList.add('on'); wiki.classList.remove('shown'); spin3(5);
    requestAnimationFrame(() => {
      const b = wrect();
      const cards = [...w.querySelectorAll('.hc')].map(el => { const r = el.getBoundingClientRect(); return { cx: r.left - b.left + r.width / 2, cy: r.top - b.top + r.height / 2, r: Math.min(r.width, r.height) * .32 }; });
      const golden = Math.PI * (3 - Math.sqrt(5));
      const pts = cards.flatMap((o, j) => Array.from({ length: 42 }, (_, i) => { const s = src[Math.floor(rand() * src.length)], y = 1 - (i / 41) * 2; return { o, j, sx: s[0], sy: s[1], x: Math.cos(golden * i) * Math.sqrt(1 - y * y), y, z: Math.sin(golden * i) * Math.sqrt(1 - y * y), f: flight(rand, 0.5, [1.8, 4.2]), s: 0.55 + rand() * 0.35 }; }));
      run(e => {
        for (const p of pts) {
          const dep = 250 + p.j * 50, g = flightAt(p.f, (e - dep) / 1400); if (g <= 0) continue;
          const rot = e * 0.0012, x = p.x * Math.cos(rot) - p.z * Math.sin(rot), z = p.x * Math.sin(rot) + p.z * Math.cos(rot), persp = 1 / (1.9 - z * 0.55) * 1.6;
          const [X, Y] = flightPos(p.f, p.sx, p.sy, p.o.cx + x * p.o.r * persp, p.o.cy + p.y * p.o.r * persp, g), s = p.s * (0.8 + 0.4 * (z * 0.5 + 0.5)) * 1.6;
          const show = clamp((e - dep - 1400) / 500);
          ctx.globalAlpha = Math.min(1, g * 2) * (0.45 + 0.5 * (z * 0.5 + 0.5)) * (1 - show); ctx.drawImage(white, X - s * 2, Y - s * 2, s * 4, s * 4);
        }
        if (e > 1500 && !wiki.classList.contains('shown')) wiki.classList.add('shown');
      }, 2600);
    });
  }
  function closeWiki() { wiki.classList.remove('shown', 'on'); }

  // ── 사례(Timed Cards): 다음 사진을 누르면 그 자리에서 화면 전체로 커진다 ──
  const deck = $('.deck'); let dk = { p: null, i: 0 };
  function deckRender(swap) {
    const p = P.find(q => q.id === dk.p), c = p.cases[dk.i], n = p.cases.length;
    const put = () => {
      deck.querySelector('.bg').innerHTML = `<img${WIMG.attrs(c[1])} alt="">`;
      const t = deck.querySelectorAll('.txt .t'); t[0].textContent = p.name; t[1].textContent = c[0]; t[2].textContent = c[2]; t[3].hidden = p.inquiry === false && !c[3];
      // 브랜드 사례면 판매 페이지 새 창 링크(AGY 피드백 #04, 원천 lib/brands.js url). 없으면 숨긴다.
      // 링크는 주소가 있을 때만 만든다(href 없는 자리표시 <a>를 두지 않는다: 검색 로봇·Lighthouse crawlable-anchors).
      { const g = deck.querySelector(".txt .dgo"); g.replaceChildren(); if (c[3]) { const a = document.createElement('a'); a.className = NAVL; a.href = c[3]; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = (LANG === 'en' ? 'View brand >' : '브랜드 보기 >'); g.append(a); } t[3].firstElementChild.hidden = p.inquiry === false; }
      deck.querySelector('.no').textContent = String(dk.i + 1).padStart(2, '0'); deck.querySelector('.tot').textContent = String(n).padStart(2, '0');
      deck.querySelector('.bar i b').style.width = ((dk.i + 1) / n * 100) + '%';
      const rest = Array.from({ length: n - 1 }, (_, k) => (dk.i + 1 + k) % n);
      deck.querySelector('.row').innerHTML = rest.map(j => `<button class="c" data-card="${j}"><img${WIMG.attrs(p.cases[j][1])} alt=""><span class="type-nav"><small class="type-small">${String(j + 1).padStart(2, '0')}</small>${p.cases[j][0]}</span></button>`).join('');
    };
    if (swap) { deck.classList.add('swap'); setTimeout(() => { put(); deck.classList.remove('swap'); }, 350); } else put();
  }
  function openDeck(id) { dk = { p: id, i: 0 }; deckRender(false); set({ s: 'deep' }); }
  function pickCard(btn) {
    const j = +btn.dataset.card, p = P.find(q => q.id === dk.p), b = wrect(), r = btn.getBoundingClientRect();
    const f = document.createElement('div'); f.className = 'fly'; f.innerHTML = `<img${WIMG.attrs(p.cases[j][1])} alt="">`;
    Object.assign(f.style, { left: r.left - b.left + 'px', top: r.top - b.top + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: '16px' });
    deck.insertBefore(f, deck.querySelector('.txt')); btn.classList.add('gone');
    [...deck.querySelectorAll('.row .c')].forEach(c => { if (c !== btn) c.style.transform = `translateX(-${r.width + 22}px)`; });
    deck.classList.add('swap');
    requestAnimationFrame(() => requestAnimationFrame(() => { f.classList.add('big'); Object.assign(f.style, { left: '0px', top: '0px', width: W() + 'px', height: H() + 'px', borderRadius: '0px' }); }));
    setTimeout(() => { dk.i = j; deckRender(false); deck.classList.remove('swap'); f.remove(); }, 1050);
  }

  // ── 사업 상세: 구체로 돌고 → 첫 화면 글자가 위로 빠지고(lift) → 카메라가 내려가며(하늘은 느리게, 구체는 빠르게 위로) 아래에서 상세가 3D로 올라온다 ──
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let busy = false, io = null;
  function renderBiz(p) {
    biz.innerHTML = WBiz.html(p, N, { w: BTN_W, d: BTN_D, cases: T.cases, lang: LANG }); biz.scrollTop = 0; scrolled();
    io?.disconnect(); io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('v'); io.unobserve(x.target); } }), { root: biz, threshold: 0, rootMargin: '0px 0px -10% 0px' });
    biz.querySelectorAll('.blk').forEach(b => io.observe(b));
    syncBizSlot();
  }
  function dive(p) {
    if (busy) return; if (!window.WBiz?.has(p.id)) return set({ s: 'in', p: p.id, c: p.i });
    busy = true;
    const down = () => { w.classList.add('lift'); setTimeout(() => { renderBiz(p); set({ s: 'in', p: p.id, c: p.i }); busy = false; }, reduce ? 0 : 520); };
    if (st.c !== p.i) { set({ c: p.i }); setTimeout(down, reduce ? 0 : 1250); } else down();
  }
  // 상세에서 다른 사업으로 바꿀 때는 첫 화면으로 돌아가지 않고, 구체만 옆으로 바뀌고 글이 천천히 갈아 끼워진다(12/11 재환님: 초기화면 다시 보이면 정신없다, 속도도 낮추기).
  function swapBiz(p) {
    if (busy || p.id === st.p) return; busy = true; touch();
    clearTimeout(swapBiz.t); w.classList.add('xf'); biz.classList.add('swap');
    set({ s: 'in', p: p.id, c: p.i });
    setTimeout(() => {
      biz.classList.remove('swap'); biz.classList.add('enter'); renderBiz(p);
      void biz.offsetHeight; biz.classList.remove('enter'); busy = false;
      swapBiz.t = setTimeout(() => w.classList.remove('xf'), 2200);
    }, reduce ? 0 : 750);
  }
  function rise() {
    if (busy) return; busy = true;
    // 상세가 아래로 가라앉고(.biz.on 해제) 카메라가 올라가며 구체가 지평선으로 돌아간다. 스크롤 자리는 다 가라앉은 뒤 처음으로 되돌린다.
    touch(); // 돌아오자마자 자동 회전으로 다른 구체가 오지 않게
    set({ s: 'home', p: null, c: st.p ? P.find(q => q.id === st.p).i : st.c });
    setTimeout(() => { if (st.s === 'home') { biz.scrollTop = 0; scrolled(); } busy = false; }, 900);
  }
  function scrolled() { const y = biz.scrollTop, h = H() || 1; w.style.setProperty('--sy', y + 'px'); w.style.setProperty('--sp', Math.min(1, y / h).toFixed(3)); }
  biz.addEventListener('scroll', scrolled, { passive: true });
  // 홈에서 아래로 스크롤(휠·위로 쓸기)하면 지금 앞에 있는 사업 상세로 내려간다(12/11 재환님). 상세 맨 위에서 위로 스크롤하면 홈으로 올라간다.
  let wheelAcc = 0, wheelT = 0, topSince = 0, inAt = 0;
  const nudge = dy => {
    const now = performance.now(); if (now - wheelT > 250) wheelAcc = 0; wheelT = now; wheelAcc += dy;
    if (st.s === 'home' && wheelAcc > 40) { wheelAcc = 0; inAt = now; dive(P[st.c]); }
    else if (st.s === 'in' && wheelAcc < -60 && biz.scrollTop <= 0 && now - topSince > 500 && now - inAt > 2500) { wheelAcc = 0; rise(); }
  };
  biz.addEventListener('scroll', () => { if (biz.scrollTop > 0) topSince = performance.now(); }, { passive: true });
  w.addEventListener('wheel', e => { if (!busy) nudge(e.deltaY); }, { passive: true });
  let ty = null;
  w.addEventListener('touchstart', e => { ty = e.touches[0].clientY; }, { passive: true });
  w.addEventListener('touchmove', e => { if (ty == null || busy) return; const d = ty - e.touches[0].clientY; if (Math.abs(d) > 50) { ty = null; wheelT = 0; nudge(d > 0 ? 41 : -61); } }, { passive: true });

  w.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-lumen]')) return lumen(true);
    if (t.closest('[data-lclose]')) return closeLumen();
    if (st.s === 'lumen') return;
    if (t.closest('[data-wiki]')) return openWiki();
    const hc = t.closest('[data-hc]'); if (hc) { const i = +hc.dataset.hc, L = INS.length, f = ((hk % L) + L) % L; const d = Math.round((((i - hk) % L) + L * 1.5) % L - L / 2); return spin3(hk + (d || 1)); }
    const dkb = t.closest('[data-deck]'); if (dkb) return openDeck(dkb.dataset.deck);
    const cd = t.closest('[data-card]'); if (cd) return pickCard(cd);
    const out = t.closest('.biz .blk[id] a[href]'); if (out) return void history.replaceState(history.state, '', '#' + out.closest('.blk[id]').id);
    const el = t.closest('[data-pl],[data-go],[data-back]'); if (!el) return;
    e.preventDefault();
    if (el.dataset.back !== undefined) { if (st.s === 'deep') return set({ s: 'in' }); if (st.s === 'in') return rise(); if (st.s === 'wiki') closeWiki(); return set({ s: 'home', p: null, c: st.p ? P.find(q => q.id === st.p).i : st.c }); }
    const p = P.find(q => q.id === (el.dataset.pl || el.dataset.go));
    if (st.s === 'wiki') { closeWiki(); set({ s: 'home', c: p.i }); return setTimeout(() => dive(p), 300); }
    // 홈: 위 사업 탭(data-go)이나 구체·구체 이름(data-pl)을 누르면 그 구체를 가운데로 돌린 뒤 사업 상세로 내려간다(12/11 재환님).
    if (st.s === 'home') return dive(p);
    if (st.s === 'in') return swapBiz(p);
    set({ s: 'in', p: p.id });
  });
  // 로고(머리글의 홈 링크)를 누르면 어디에 있든 첫 화면으로(AGY 피드백 #02). 같은 주소라 페이지 이동이 일어나지 않으므로 월드가 직접 되돌린다.
  const toHome = () => { if (st.s === 'lumen') return closeLumen(); if (st.s === 'deep') set({ s: 'in' }); if (st.s === 'in' || st.s === 'deep') return rise(); if (st.s === 'wiki') { closeWiki(); set({ s: 'home' }); } };
  const onLogo = e => { if (!w.isConnected) return document.removeEventListener('click', onLogo, true); const a = e.target.closest('header a[aria-label]'); if (!a || a.getAttribute('href')?.replace(/\/$/, '') !== location.pathname.replace(/\/$/, '')) return; if (st.s !== 'home') { e.preventDefault(); toHome(); } };
  document.addEventListener('click', onLogo, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && w.isConnected && st.s === 'lumen') return closeLumen(); if (e.key !== 'Escape' || !w.isConnected) return; if (st.s === 'deep') set({ s: 'in' }); else if (st.s === 'in') rise(); });
  // 주소가 사업 상세의 칸을 가리키면(위 addrOf) 그 상세를 연 채로 시작하고 그 칸을 사업 탭·돌아가기 줄 바로 아래에 맞춘다(두 줄의 실제 아래 끝 + 48, 휴대폰은 두 줄).
  // 브라우저도 주소의 #id로 그 칸을 한 번 더 스크롤하므로(문서 다 읽은 뒤) 같은 값을 scroll-margin-top으로 주어 두 스크롤이 같은 자리에 멈추게 한다.
  const start = addrOf();
  if (start) { st = { s: 'in', p: start.p.id, c: start.p.i }; w.classList.add('lift'); renderBiz(start.p); }
  sky(); layout();
  if (start) { const el = biz.querySelector(`[id="${CSS.escape(start.id)}"]`); if (el) { let y = 0; for (let e = el; e && e !== biz; e = e.offsetParent) y += e.offsetTop; const gap = Math.max($('.nav').getBoundingClientRect().bottom, $('.back').getBoundingClientRect().bottom) - biz.getBoundingClientRect().top + 48; el.style.scrollMarginTop = gap + 'px'; biz.scrollTop = Math.max(0, y - gap); scrolled(); } }
  // 테마가 바뀌면 바탕을 다시 그리고 점 그림을 새로 만든다. 오브(orb.js)·LUMEN 얼굴(particle.js)은 그릴 때마다 테마 색을 읽는다.
  const themeWatch = new MutationObserver(() => { if (!w.isConnected) return themeWatch.disconnect(); sky(); paintTheme(); });
  themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  P.forEach(p => { p.orb = makeOrb(p.el.querySelector('canvas'), { state: p.state, base: 1000 }); });
  // 점 수·크기는 지금 화면에 보이는 크기(view)를 따른다. 목표 크기로 바로 바꾸면 옆 구체가 누르는 순간 지평선 무늬로 바뀐 채 커지기만 해서,
  // 움직이는 동안 매 장면 실제 크기(transform 비율)를 읽어 무늬가 크기와 함께 자연스럽게 바뀌게 한다(12/11 재환님).
  // 대기 빛(주황·노랑 띠)은 구체와 한 덩어리다(12/11 재환님: 허물처럼 남거나 따로 놀지 않게). 매 장면 구체가 실제로 그려진 자리·크기·일렁임을 읽어
  // 빛 띠를 그 둘레에 둔다. 초점이 바뀌면 나가는 구체의 띠는 그 구체를 따라가며 옅어지고, 들어오는 구체의 띠는 그 구체와 함께 짙어진다.
  const ring = (x, y, r, k) => `radial-gradient(circle at ${x.toFixed(1)}px ${y.toFixed(1)}px,transparent ${(r - 90).toFixed(1)}px,rgba(0,0,0,${k.toFixed(3)}) ${(r + 6).toFixed(1)}px,rgba(0,0,0,${(.35 * k).toFixed(3)}) ${(r + 120).toFixed(1)}px,transparent ${(r + 380).toFixed(1)}px)`;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  const orbAt = p => { const cs = getComputedStyle(p.el), m = cs.transform; if (!m || m === 'none') return null; const v = m.slice(m.indexOf('(') + 1, -1).split(',').map(Number);
    const a = v[0], o = p.orb, br = o && o.rad && o.rad0 ? o.rad / o.rad0 : 1; return { x: v[4] + a * 500, y: v[5] + a * 500, r: a * 500 * VIS * br, op: +cs.opacity }; };
  let lastMask = '';
  const glowTick = () => {
    if (glow.f) {
      const t = glow.prev ? ease(Math.min(1, (performance.now() - glow.at) / glow.dur)) : 1, L = [];
      const add = (p, k) => { if (!p || k <= .002) return; const g = orbAt(p); if (g && g.op * k > .002) L.push(ring(g.x, g.y, g.r, Math.min(1, g.op * k))); };
      add(glow.f, t); if (t < 1) add(glow.prev, 1 - t); else glow.prev = null;
      const mk = L.join(',') || 'linear-gradient(transparent,transparent)';
      if (mk !== lastMask) { lastMask = mk; atmo.style.maskImage = atmo.style.webkitMaskImage = mk; }
    }
    requestAnimationFrame(glowTick);
  };
  requestAnimationFrame(glowTick);
  const follow = () => { P.forEach(p => { if (!p.orb || +p.el.style.opacity <= .05 && getComputedStyle(p.el).opacity < .05) return; const m = getComputedStyle(p.el).transform; const a = m && m !== 'none' ? +m.slice(m.indexOf('(') + 1).split(',')[0] : 0; if (a > 0) p.orb.view = a * 1000; }); requestAnimationFrame(follow); };
  requestAnimationFrame(follow);
  makeOrb(markC, { state: 'weaving', kind: 'mark', base: 32 });
  layout();
  // 홈에서는 사업 구체가 5초마다 다음 사업으로 돈다(12/11 재환님). 직접 누르거나 스크롤·키 조작을 하면 그 순간부터 다시 5초를 센다
  // (12/11 재환님: 수동으로 열면 자동 넘김 타이머 초기화, 전 화면 공통). 사업 화면·LUMEN·인사이트에 있거나 창이 가려져 있으면 넘기지 않는다.
  // 마우스 움직임은 조작으로 보지 않는다.
  let tm = 0;
  function touch() { clearTimeout(tm); tm = setTimeout(() => {
    if (!w.isConnected) return;
    // 사업 상세로 내려가는 중(busy)에는 넘기지 않는다. 넘기면 set이 'lift'를 지워 첫 화면 글자가 상세 뒤에 남는다(12-14 재환님 "뒤에 흐릿하게 보이는 저거").
    if (st.s === 'home' && !busy && !document.hidden) set({ c: (st.c + 1) % N });
    touch();
  }, 5000); }
  ['pointerdown', 'wheel', 'keydown', 'touchstart'].forEach(ev => w.addEventListener(ev, touch, { passive: true }));
  touch();
  window.__world = { set, dive: id => dive(P.find(q => q.id === id)), rise, lumen, openWiki, openDeck, spin: spin3, pick: j => pickCard(deck.querySelector(`.row [data-card="${j}"]`)), st: () => st };
})();
