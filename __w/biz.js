(() => {
  // 사업 상세(우주 월드 안): 위 사업 탭이나 구체를 누르면 그 구체로 돌고 → 첫 화면 글자가 위로 빠지고 → 카메라가 내려가며 아래에서 이 내용이 올라온다.
  // 문구·사진은 사이트에 이미 있는 것만 쓴다(lib/pages.json 사업 분야 페이지, lib/content.js 사례, world.js 사업 목록). 새 사실을 쓰지 않는다.
  // 소개 문구(lead)는 읽기 좋은 의미 단위로 줄을 미리 나눠 둔다(재환님 전역 지침: 단어 중간·꾸밈말 사이에서 줄이 바뀌지 않게).
  // 구성원 이전 소속·협회 활동 이력인 프로젝트는 그 표시를 함께 단다(원래 페이지와 같다).
  const PAST = '구성원 이전 소속 수행 이력';
  const PROJ = {
    bpv: ['Beauty Play Vietnam', '한국 브랜드와 호치민 현지 인플루언서·바이어를 연계한 밋업 행사입니다.', '/ko/projects/beauty-play-vietnam/', '/images/bpv-hall.jpg', PAST],
    ttts: ['Tự Tin Tỏa Sáng', '‘빛나는 자신감’을 주제로 베트남 현지 소비자와 인플루언서를 대상으로 진행한 브랜드 체험 워크숍입니다.', '/ko/projects/tu-tin-toa-sang/', null, PAST],
    kacin: ['KACIN Awards & Networking Night', '크리에이터, 브랜드, 업계 관계자를 대상으로 한 한국인플루언서콘텐츠협회(KACIN) 시상식 및 네트워킹 행사입니다.', '/ko/projects/kacin/', null, '구성원 협회 활동 이력'],
  };
  const CASE_MEDIA = {
    branding: [
      { id: 'tylife', src: '/images/work/portfolio-tylife-ea999f51.webp' },
      { id: 'cards', src: '/images/work/portfolio-cards-b3a5a8f3.webp' },
      { id: 'babyfair', src: '/images/work/portfolio-babyfair-37c757ad.webp' },
    ],
    retail: [{ id: 'hoidR', src: '/images/work/hoid-lineup.jpg' }],
  };
  const D = {
    branding: { slug: 'marketing', lead: ['브랜드 방향 설정부터', '상세페이지·패키지·SNS 콘텐츠 제작까지', '상생이 직접 맡습니다.', '인플루언서 협업과 오프라인 행사도', '현장에서 직접 운영합니다.'], blocks: [
      { t: 'rows', label: '주요 업무', rows: [['01', '브랜딩·기획', '브랜드 방향 설정, 콘텐츠 및 고객 경험 설계'], ['02', '디자인·커뮤니케이션', '상세페이지, 패키지, SNS 콘텐츠 제작'], ['03', '인플루언서 협업', '협업 기획, 제작 및 현장 파트너 조율'], ['04', '오프라인 운영', '행사·팝업 운영 및 사후 관리']] },
      { t: 'cases', label: '포트폴리오', copy: {
        tylife: { label: 'TY Life', title: '본사 마케팅 운영', scope: '콘텐츠 기획과 제작, 채널별 성과 분석', alt: 'TY Life 공식 사이트의 ‘TY 소식’과 최신 게시물 세 건' },
        cards: { label: '인스타그램 카드뉴스', title: '제작 자동화 도구 개발', scope: '문안과 시안 생성, 카드별 검수', alt: 'RSV 안내 카드뉴스 표지와 증상 구분, 실내 환경 관리 등 내지 다섯 장' },
        babyfair: { label: '맘잇 인스타그램', title: '베이비페어 사전 홍보', scope: '전국 행사 일정과 사전 등록 안내', alt: '맘잇의 9월 첫째 주와 둘째 주 전국 베이비페어 일정 게시물' },
      } },
      { t: 'brands', label: '브랜드' },
      { t: 'proj', label: '프로젝트', items: ['bpv', 'ttts', 'kacin'] },
    ] },
    ax: { slot: 'home-ax' },
    academy: { slug: 'academy', lead: ['FEEDSPERA를 만들고 실무에 쓰면서', '익힌 AI 활용법을', '기업 강연과 교육으로 나눕니다.', '정성현 대표가 직접 강연합니다.'], blocks: [
      { t: 'rows', label: '교육 과정', rows: [['01', 'AI 업무 기초', '조사·문서·보고 업무 AI 활용'], ['02', '커머스 실무 AI', '상품 기획, 상세페이지, 채널 운영 AI 적용'], ['03', 'AI 에이전트 도입 워크숍', '사내 반복 업무의 AI 에이전트 전환 실습']] },
      { t: 'rows', label: '운영 방식', rows: [['대상', '', '브랜드사·유통사 실무자, AI 도입을 검토하는 기업'], ['방식', '', '기업 출강, 소규모 워크숍'], ['기간', '', '1일 과정 ~ 4주 과정']] },
    ] },
    retail: { slug: 'distribution', lead: ['경쟁력 있는 브랜드를 찾아', '국내 주요 온라인몰에 입점시키고', '판매 운영까지 맡습니다.'], blocks: [
      { t: 'rows', label: '주요 업무', rows: [['01', '브랜드 소싱', '국내외 브랜드사·제조사 직거래'], ['02', '입점·운영', '채널별 입점, 상품 등록, 프로모션 운영']] },
      { t: 'logos', label: '입점 채널' },
      { t: 'cases', label: '실제 사례', copy: {
        hoidR: { label: '실제 사례 · HOID AeroFusion', title: '기획·수입·유통에서 판매까지', scope: '공기청정기, 무선청소기, 스마트TV, 제습기 라인업의 제품 개발 참여부터 판매까지 수행.', alt: '' },
      } },
      { t: 'rows', label: '채널 운영', rows: [['01', '채널별 상세페이지', '채널 규격별 상세페이지 및 대표 이미지 제작'], ['02', '기획전·프로모션', '시즌 기획전 및 채널 프로모션 운영'], ['03', '리뷰·CS 관리', '리뷰 응대 및 고객 문의 관리'], ['04', '재고·정산', '재고 관리 및 채널별 정산']] },
      // CRM 자동화 사이트 화면(FEEDSPERA 아님, 재환님 12-11). 주문번호·상품명·수령인·송장번호·이메일은 모자이크.
      { t: 'feat', label: 'CRM 자동화', items: [
        ['/images/loops/gift-loop.mp4', '선물 운영센터 실제 화면 녹화. 카카오톡 선물하기 판매 현황과 브랜드별 보기, 상태별 주문 목록. 금액·건수·주문번호·상품명·송장 정보는 가림', ['선물하기 판매를', '브랜드별로 봅니다'], ['카카오톡 선물하기의 주문과 매출,', '배송 진행과 주문 상태를', '브랜드별로 한 화면에서 확인합니다.']],
        ['/images/loops/crm-loop.mp4', 'LASTBUTTON 주문·발주 관리 실제 화면 녹화. 제품·재고 현황에서 발주와 송장 단계, 출고 진행 상태별 주문 목록으로 이어짐. 수량·건수·주문번호·상품명·수령인은 가림', ['재고부터 송장까지', '한 화면에서'], ['재고와 판매처 주문, 직접 발주,', '3PL 송장과 출고 진행을', '한 화면에서 관리합니다.']],
      ] },
    ] },
    export: { slug: 'export', lead: ['한국 화장품을', window.WMARKS.ko.markets.prose + '에 수출합니다.', '현지 파트너를 찾는 일부터', '유통 연계와 현지 프로모션까지', '직접 진행합니다.'], blocks: [
      { t: 'photo', img: '/images/brands/lastbutton-1.jpg', alt: '라스트버튼 솔리드 퍼퓸·핸드크림 선물세트', cap: '라스트버튼' },
      { t: 'rows', label: '진행 절차', rows: [['01', '시장 검토', '국가별 규제 및 가격대 검토'], ['02', '파트너 발굴', '현지 수입사·유통사 연계'], ['03', '수출 진행', '서류, 물류, 통관 진행'], ['04', '현지 프로모션', '인플루언서·행사 연계 판매 지원']] },
      { t: 'proj', label: '프로젝트', items: ['bpv', 'ttts'] },
    ] },
  };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const CASE_COPY_KEYS = ['label', 'title', 'scope', 'alt'];
  function assertCaseCopy(copy, id, panelId) {
    if (!copy || typeof copy !== 'object') throw new Error(`cases copy 없음: panel=${panelId} id=${id}`);
    for (const k of CASE_COPY_KEYS) {
      if (copy[k] === undefined) throw new Error(`cases copy.${k} 없음: panel=${panelId} id=${id}`);
    }
  }
  // 브랜드·입점 채널 띠. React components/pages/MarkLoop.jsx와 같은 마크업(app/custom.css의 mloop 규칙). 목록은 marks.js(원천 lib/channels.js·lib/brands.js에서 생성).
  function loop(groups) {
    const cell = (it, hid) => {
      const img = (src, cls) => `<img${cls ? ` class="${cls}"` : ''}${WIMG.attrs(src)} alt="${it.href ? '' : esc(it.name)}" loading="lazy">`;
      const inner = !it.logo ? `<span>${esc(it.name)}</span>` : it.logoLight ? img(it.logo, 'theme-dark-only') + img(it.logoLight, 'theme-light-only') : img(it.logo);
      return `<li class="mloop-cell">${it.href ? `<a href="${it.href}" target="_blank" rel="noopener noreferrer" aria-label="${esc(it.linkLabel || it.name)}"${hid ? ' tabindex="-1"' : ''}>${inner}</a>` : `<div>${inner}</div>`}</li>`;
    };
    const lap = (g, hid) => `<ul${hid ? ' aria-hidden="true"' : ` aria-label="${esc(g.label)}"`}><li class="mloop-word" aria-hidden="true"><b>${esc(g.word)}</b><small><i></i>${String(g.items.length).padStart(2, '0')} ${esc(g.unit)}</small></li>${g.items.map(it => cell(it, hid)).join('')}</ul>`;
    return `<div class="mloop">${groups.map((g, i) => `<div class="mloop-view"><div class="mloop-track${i % 2 ? ' mloop-rev' : ''}" style="animation-duration:${Math.max(30, (g.items.length + 3) * 3.4)}s">${lap(g)}${lap(g, true)}</div></div>`).join('')}</div>`;
  }
  // feat 화면 자리에 .mp4를 주면 같은 이름 .jpg를 포스터로 쓰는 무음 반복 영상으로 그린다(실제 화면 녹화, AGY #06·#10).
  // slug: 사업 slug. 프로젝트 칸은 id "<slug>-projects"를 단다 → 주소 /ko/#marketing-projects가 이 칸을 가리킨다(world.js가 열고, 행사 상세 EventHead.jsx가 돌아오는 곳).
  function block(b, p, PROJ, L, slug) {
    const head = b.label ? `<p class="type-eyebrow k">${esc(b.label)}</p>` : '';
    if (b.t === 'rows') return `<section class="blk rows">${head}<ol>${b.rows.map(r => `<li><b class="n">${esc(r[0])}</b><h3 class="type-h3">${esc(r[1] || r[0])}</h3><p class="type-body">${esc(r[2])}</p></li>`).join('')}</ol>${b.note ? `<p class="type-small note">${esc(b.note)}</p>` : ''}</section>`;
    if (b.t === 'cases') {
      const media = CASE_MEDIA[p.id];
      if (!media?.length) throw new Error(`CASE_MEDIA 없음 또는 비어 있음: panel=${p.id}`);
      if (!b.copy || typeof b.copy !== 'object') throw new Error(`cases 블록 copy 없음: panel=${p.id}`);
      return `<section class="blk cases n${media.length}">${head}<div class="grid">${media.map(m => {
        const c = b.copy[m.id];
        assertCaseCopy(c, m.id, p.id);
        return `<figure><div class="img"><img${WIMG.attrs(m.src)} alt="${esc(c.alt)}" loading="lazy"></div><figcaption><small class="type-small">${esc(c.label)}</small><b class="type-h3">${esc(c.title)}</b><span class="type-body">${esc(c.scope)}</span></figcaption></figure>`;
      }).join('')}</div></section>`;
    }
    // 브랜드 카드: 판매 페이지(c[3], 원천 lib/brands.js url)가 있으면 카드 전체가 새 창 링크, 아래에 '브랜드 보기 >'(AGY 피드백 #04).
    if (b.t === 'brands') { const go = L === 'en' ? 'View brand' : '브랜드 보기', nw = L === 'en' ? ' (opens in a new tab)' : '(새 창)';
      return `<section class="blk cases n4">${head}<div class="grid">${p.cases.map(c => { const inner = `<div class="img tall"><img${WIMG.attrs(c[1])} alt="" loading="lazy"></div><figcaption><b class="type-h3">${esc(c[0])}</b><span class="type-body">${esc(c[2])}</span>${c[3] ? `<em class="type-nav bgo">${go} &gt;</em>` : ''}</figcaption>`;
        return `<figure data-brand>${c[3] ? `<a href="${esc(c[3])}" target="_blank" rel="noopener noreferrer" aria-label="${esc(c[0])} ${go}${nw}">${inner}</a>` : inner}</figure>`; }).join('')}</div></section>`; }
    if (b.t === 'feat') return `<section class="blk feat">${head}${b.items.map((x, i) => `<article class="${i % 2 ? 'r' : ''}"><figure><div class="img">${/\.mp4$/.test(x[0]) ? `<video src="${x[0]}" poster="${WIMG.src(x[0].replace(/\.mp4$/, '.jpg'))}" autoplay muted loop playsinline preload="metadata" aria-label="${esc(x[1])}"></video>` : `<img${WIMG.attrs(x[0])} alt="${esc(x[1])}" loading="lazy">`}</div></figure><div class="tx"><h3 class="type-h2">${x[2].map(esc).join('<br>')}</h3><p class="type-body">${x[3].map(esc).join('<br>')}</p></div></article>`).join('')}</section>`;
    if (b.t === 'photo') return `<section class="blk photo"><figure><div class="img"><img${WIMG.attrs(b.img)} alt="${esc(b.alt)}" loading="lazy"></div><figcaption class="type-small">${esc(b.cap)}</figcaption></figure></section>`;
    if (b.t === 'logos') return `<section class="blk logos">${head}${loop(window.WMARKS?.[L]?.channels || [])}</section>`;
    if (b.t === 'proj') return `<section class="blk proj" id="${slug}-projects">${head}<ul>${b.items.map(k => { const x = PROJ[k]; return `<li><a href="${x[2]}"><b class="type-h3">${esc(x[0])}</b><span class="type-body">${esc(x[1])}</span><small class="type-small">${esc(x[4])}</small><i aria-hidden="true">→</i></a></li>`; }).join('')}</ul></section>`;
    return '';
  }
  // world.js가 사업(p: world.js P 항목)과 버튼 클래스를 넘긴다.
  // 영어 홈이면(btn.lang === 'en') en.js(window.WEN.biz)의 문구·주소로 그린다. 언어는 부를 때마다 받는다(이 파일은 한 번만 읽힘).
  function html(p, N, btn) {
    const L = btn.lang === 'en' ? 'en' : 'ko', en = L === 'en' ? window.WEN?.biz : null;
    const d = en?.D[p.id] || D[p.id], proj = en?.PROJ || PROJ, tx = en?.tx || { inquiry: '비즈니스 문의', more: '자세히 보기' };
    if (d.slot) return `<div class="sheet"><div data-slot="${d.slot}"></div></div>`;
    const hero = `<section class="bh"><div class="in"><p class="type-eyebrow k">${p.n} / 0${N}</p><h2 class="type-display">${esc(p.name)}</h2><p class="type-lead d">${[].concat(d.lead).map(esc).join('<br>')}</p>
      ${p.stats ? `<div class="nums">${p.stats.map(s => `<div><b class="type-stat">${s[0]}</b><span class="type-small">${s[1]}</span></div>`).join('')}</div>` : ''}
      ${p.items && p.id !== 'branding' ? `<dl class="type-body">${p.items.map(i => `<div><dt>${i[0]}</dt><dd>${i[1]}</dd></div>`).join('')}</dl>` : ''}
      <div class="row">${p.inquiry === false ? '' : `<a class="${btn.w}" href="/${L}/contact/">${tx.inquiry}</a>`}${p.cases ? `<button class="${btn.d}" data-deck="${p.id}">${btn.cases[p.id]}</button>` : ''}</div></div>
      <span class="cue" aria-hidden="true"><i></i></span></section>`;
    const end = `<section class="blk bend"><p class="type-eyebrow k">${p.n} / 0${N}</p><h2 class="type-display">${esc(p.name)}</h2><div class="row"><a class="${btn.w}" href="/${L}/contact/">${tx.inquiry}</a><a class="${btn.d}" href="/${L}/business/${d.slug}/">${tx.more}</a></div></section>`;
    return `<div class="sheet">${hero}<div class="body">${d.blocks.map(b => block(b, p, proj, L, d.slug)).join('')}${end}</div></div>`;
  }
  window.WBiz = { html, has: id => !!D[id], slug: id => D[id]?.slug };
})();
