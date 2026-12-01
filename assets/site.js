/* 더봄링크 목업 v2 - 공통 스크립트
   헤더/푸터/퀵메뉴 주입, 부드러운 스크롤, 스크롤 리빌, 고용부담금 계산기 */
(() => {
  'use strict';

  const NAV = [
    { label: '더봄링크 소개', href: 'about.html', sub: [['CEO 메세지', '#ceo'], ['연혁', '#history'], ['인증현황', '#cert']] },
    { label: '장애인 고용대행', href: 'agency.html', sub: [['장애인 의무고용제도', '#system'], ['고용의 어려움', '#pain'], ['감면 효과', '#effect']] },
    { label: '서비스', href: 'service.html', sub: [['더봄웍스', '#works'], ['더봄링크 리크루팅', '#recruiting']] },
    { label: '고객지원', href: 'support.html', sub: [['News', '#news'], ['FAQ', '#faq'], ['고용부담금 계산기', '#calc']] },
  ];
  const page = location.pathname.split('/').pop() || 'index.html';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasGsap = typeof gsap !== 'undefined' && typeof ScrollTrigger !== 'undefined';
  const fmt = (n) => Math.round(n).toLocaleString('ko-KR');

  // 애니메이션 초기 상태(.js)는 GSAP이 실제로 로드됐을 때만 적용한다
  if (hasGsap && !reduceMotion) document.documentElement.classList.add('js');

  /* ---------- 공통 크롬 ---------- */
  function mountChrome() {
    const gnb = NAV.map((n) => `
      <li class="gnb__item">
        <a class="gnb__link" href="${n.href}"${n.href === page ? ' aria-current="page"' : ''}>${n.label}</a>
        <div class="gnb__sub">${n.sub.map(([t, h]) => `<a href="${n.href}${h}">${t}</a>`).join('')}</div>
      </li>`).join('');

    const header = document.createElement('header');
    header.className = 'header';
    header.innerHTML = `
      <div class="wrap header__in">
        <a class="logo" href="index.html" aria-label="더봄링크 홈"><img class="logo__white" src="assets/img/logo-white.png" alt="더봄링크" width="602" height="275"><img class="logo__dark" src="assets/img/logo-dark.png" alt="더봄링크" width="602" height="275"></a>
        <nav aria-label="주 메뉴"><ul class="gnb">${gnb}</ul></nav>
        <div class="header__cta">
          <a class="btn btn--sm btn--red btn--apply" href="recruit.html#jobs">입사 지원하기 <i class="ph-bold ph-arrow-up-right"></i></a>
          <button class="burger" type="button" aria-label="메뉴 열기" aria-expanded="false"><i class="ph ph-list"></i></button>
        </div>
      </div>`;
    document.body.prepend(header);

    const mmenu = document.createElement('div');
    mmenu.className = 'mmenu';
    mmenu.innerHTML = `
      <div class="mmenu__top"><img src="assets/img/logo-white.png" alt="더봄링크"><button class="burger" style="display:inline-flex" type="button" aria-label="메뉴 닫기"><i class="ph ph-x"></i></button></div>
      ${NAV.map((n) => `<div class="mmenu__group"><a href="${n.href}">${n.label}</a><ul>${n.sub.map(([t, h]) => `<li><a href="${n.href}${h}">${t}</a></li>`).join('')}</ul></div>`).join('')}
      <div class="mmenu__group"><a href="recruit.html#jobs">입사 지원하기</a></div>`;
    document.body.append(mmenu);
    const toggle = (open) => {
      mmenu.classList.toggle('is-open', open);
      header.querySelector('.burger').setAttribute('aria-expanded', String(open));
    };
    header.querySelector('.burger').addEventListener('click', () => toggle(true));
    mmenu.querySelector('.burger').addEventListener('click', () => toggle(false));
    mmenu.addEventListener('click', (e) => { if (e.target.closest('a')) toggle(false); });

    const quick = document.createElement('aside');
    quick.className = 'quick';
    quick.setAttribute('aria-label', '빠른 메뉴');
    quick.innerHTML = `
      <a class="is-primary" href="index.html#contact"><i class="ph-fill ph-chat-circle-dots"></i>무료 진단<br>신청</a>
      <a href="${page === 'index.html' ? '#calc' : 'support.html#calc'}"><i class="ph-fill ph-calculator"></i>고용부담금<br>계산기</a>
      <a href="#" data-mock="회사소개서 파일은 추후 전달 예정입니다."><i class="ph-fill ph-file-arrow-down"></i>회사소개서<br>다운로드</a>
      <a href="recruit.html#jobs"><i class="ph-fill ph-identification-badge"></i>입사<br>지원하기</a>
      <button class="is-top" type="button"><i class="ph-bold ph-arrow-up"></i>TOP</button>`;
    document.body.append(quick);

    const main = document.querySelector('main');
    main.insertAdjacentHTML('afterend', `
      <section class="cta-band" aria-labelledby="cta-band-title">
        <div class="wrap">
          <h2 class="h-1" id="cta-band-title" data-lines>
            <span class="line"><span>장애인 고용부담금 감면,</span></span>
            <span class="line"><span>가장 정확하고 명쾌한 상담을 보장합니다.</span></span>
          </h2>
          <a class="cta-band__tel num" href="tel:18333775" aria-label="대표번호 1833-3775로 전화하기">${'1833-3775'.split('').map((c) => `<span>${c}</span>`).join('')}</a>
        </div>
      </section>
      <footer class="footer">
        <div class="wrap footer__in">
          <div>
            <strong>더봄링크 주식회사</strong>
            <p>대표자 : 이성원 &nbsp;|&nbsp; 사업자등록번호 : 744-86-02363</p>
            <p>주소 : 서울 금천구 디지털로9길 68, B119-2호 (가산동, 대륭포스트타워5차)</p>
            <p>대표번호 : <a href="tel:18333775">1833-3775</a> &nbsp;|&nbsp; Mail : thebommedia@naver.com</p>
            <p class="footer__copy">Copyrightⓒ2022 더봄링크 주식회사 All rights reserved.</p>
          </div>
          <nav aria-label="하단 메뉴">${NAV.map((n) => `<a href="${n.href}">${n.label}</a>`).join('')}</nav>
        </div>
      </footer>`);

    document.addEventListener('click', (e) => {
      const mock = e.target.closest('[data-mock]');
      if (mock) { e.preventDefault(); toast(mock.dataset.mock); }
    });
    return { header, quick };
  }

  function toast(msg) {
    let t = document.querySelector('.toast');
    if (!t) {
      t = document.createElement('div');
      t.className = 'toast';
      t.setAttribute('role', 'status');
      Object.assign(t.style, { position: 'fixed', left: '50%', bottom: '32px', transform: 'translate(-50%, 20px)', background: '#111213', color: '#fff', padding: '14px 24px', borderRadius: '999px', fontSize: '15px', fontWeight: '600', zIndex: 80, opacity: 0, transition: 'opacity .3s, transform .5s cubic-bezier(.16,1,.3,1)', maxWidth: '90vw' });
      document.body.append(t);
    }
    t.textContent = msg;
    requestAnimationFrame(() => { t.style.opacity = 1; t.style.transform = 'translate(-50%, 0)'; });
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => { t.style.opacity = 0; t.style.transform = 'translate(-50%, 20px)'; }, 2600);
  }

  /* ---------- 부드러운 스크롤 + 헤더 ---------- */
  let lenis = null;
  function scrollToTarget(target) {
    if (lenis) lenis.scrollTo(target, { offset: -70, duration: 1.4 });
    else if (typeof target === 'number') window.scrollTo({ top: target, behavior: 'smooth' });
    else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  function initScroll({ header, quick }) {
    if (hasGsap) gsap.registerPlugin(ScrollTrigger);
    if (hasGsap && !reduceMotion && typeof Lenis !== 'undefined') {
      lenis = new Lenis({ duration: 1.15, smoothWheel: true });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add((time) => lenis.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }

    const solidAlways = !document.querySelector('.hero, .sub-hero');
    if (hasGsap) {
      // #앵커로 바로 진입하면 스크롤 변화가 없어 onUpdate가 안 불리므로, 생성 직후와 refresh 때도 상태를 맞춘다
      const applyHeader = (y, direction) => {
        const hidden = direction === 1 && y > 500;
        header.classList.toggle('is-solid', solidAlways || y > 60);
        header.classList.toggle('is-hidden', hidden);
        // 헤더가 보일 때는 고정 서브내비가 헤더 아래로 내려가도록 알려준다
        document.documentElement.classList.toggle('is-header-hidden', hidden);
        quick.classList.toggle('is-on', y > window.innerHeight * 0.6);
      };
      ScrollTrigger.create({
        start: 0, end: 'max',
        onUpdate: (self) => applyHeader(self.scroll(), self.direction),
        onRefresh: (self) => applyHeader(self.scroll(), 0),
      });
      applyHeader(window.scrollY, 0);
    } else {
      header.classList.add('is-solid');
      quick.classList.add('is-on');
    }
    if (solidAlways) header.classList.add('is-solid');

    quick.querySelector('.is-top').addEventListener('click', () => scrollToTarget(0));
    document.addEventListener('click', (e) => {
      const a = e.target.closest('a[href*="#"]');
      if (!a || a.dataset.mock) return;
      const url = new URL(a.href, location.href);
      if (url.pathname !== location.pathname || url.hash.length < 2) return;
      const target = document.querySelector(url.hash);
      if (!target) return;
      e.preventDefault();
      scrollToTarget(target);
      history.replaceState(null, '', url.hash);
    });
    if (location.hash.length > 1) {
      const target = document.querySelector(location.hash);
      if (target) window.addEventListener('load', () => setTimeout(() => scrollToTarget(target), 200));
    }
  }

  /* ---------- 스크롤 리빌 ---------- */
  function initReveals() {
    if (!hasGsap || reduceMotion) {
      document.querySelectorAll('[data-count]').forEach((el) => { el.textContent = fmt(+el.dataset.count); });
      return;
    }
    const ease = 'expo.out';

    document.querySelectorAll('[data-lines]').forEach((el) => {
      if (el.closest('.hero')) return;
      gsap.to(el.querySelectorAll('.line > span'), {
        y: 0, duration: 1.2, ease, stagger: 0.1,
        scrollTrigger: { trigger: el, start: 'top 86%', once: true },
      });
    });

    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 88%', once: true,
      onEnter: (els) => gsap.to(els, {
        opacity: 1, y: 0, scale: 1, duration: 1.1, ease, stagger: 0.09, overwrite: true,
        // 등장 후 인라인 transform을 지워야 CSS :hover 이동(마우스오버 시 올라오기)이 동작한다
        onComplete: () => els.forEach((el) => {
          el.removeAttribute('data-reveal');
          gsap.set(el, { clearProps: 'transform,opacity' });
        }),
      }),
    });

    document.querySelectorAll('[data-count]').forEach((el) => {
      const to = +el.dataset.count;
      const state = { v: 0 };
      el.textContent = '0';
      gsap.to(state, {
        v: to, duration: 2, ease: 'power3.out',
        onUpdate: () => { el.textContent = fmt(state.v); },
        scrollTrigger: { trigger: el, start: 'top 90%', once: true },
      });
    });

    document.querySelectorAll('[data-parallax]').forEach((el) => {
      const amt = +el.dataset.parallax || 12;
      gsap.fromTo(el, { yPercent: -amt }, {
        yPercent: amt, ease: 'none',
        scrollTrigger: { trigger: el.parentElement, start: 'top bottom', end: 'bottom top', scrub: true },
      });
    });

    const tel = document.querySelector('.cta-band__tel');
    if (tel) {
      gsap.from(tel.children, {
        yPercent: 110, opacity: 0, duration: 1.1, ease, stagger: 0.05,
        scrollTrigger: { trigger: tel, start: 'top 92%', once: true },
      });
    }

    const subBg = document.querySelector('.sub-hero__bg');
    if (subBg) {
      gsap.to(subBg, { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.sub-hero', start: 'top top', end: 'bottom top', scrub: true } });
      gsap.to('.sub-hero .line > span', { y: 0, duration: 1.3, ease, stagger: 0.12, delay: 0.15 });
    }
  }

  /* ---------- 서브 내비 활성화 ---------- */
  function initSubnav() {
    const links = [...document.querySelectorAll('.subnav a[href^="#"]')];
    if (!links.length || !hasGsap) return;
    links.forEach((a) => {
      const sec = document.querySelector(a.getAttribute('href'));
      if (!sec) return;
      ScrollTrigger.create({
        trigger: sec, start: 'top 45%', end: 'bottom 45%',
        onToggle: (self) => { if (self.isActive) links.forEach((l) => l.classList.toggle('is-active', l === a)); },
      });
    });
  }

  /* ---------- 고용부담금 계산기 (기획안 3p 개발명세) ---------- */
  const DUTY_RATE = { private: 0.033, public: 0.038, gov: 0.038 };
  const PENDING = '2027년 고시 후 안내';

  function calcLevy({ type, workers, mild, severe }) {
    const duty = Math.floor(workers * DUTY_RATE[type]);
    const recognized = mild + severe * 2;
    const shortfall = Math.max(0, duty - recognized);
    return { duty, recognized, shortfall };
  }

  function mountCalc(root) {
    root.innerHTML = `
      <form class="calc" novalidate>
        <div class="calc__in">
          <h3 class="h-2">고용 현황 입력</h3>
          <div class="calc__fields">
            <div class="field">
              <span class="field__label" id="calc-type">기업구분</span>
              <div class="seg" role="radiogroup" aria-labelledby="calc-type">
                <span class="seg__pill" aria-hidden="true"></span>
                <input type="radio" name="type" id="ct-1" value="private" checked><label for="ct-1">민간기업</label>
                <input type="radio" name="type" id="ct-2" value="public"><label for="ct-2">공공기관</label>
                <input type="radio" name="type" id="ct-3" value="gov"><label for="ct-3">국가·지자체</label>
              </div>
            </div>
            <div class="field">
              <label for="cw">상시근로자 수</label>
              <div class="unit"><input class="input num" id="cw" name="workers" type="number" inputmode="numeric" min="0" value="1200"><span>명</span></div>
              <p class="field__err" id="cw-err" role="alert"></p>
            </div>
            <div class="calc__row3" style="grid-template-columns:1fr 1fr">
              <div class="field"><label for="cm">경증장애인 수</label><div class="unit"><input class="input num" id="cm" name="mild" type="number" inputmode="numeric" min="0" value="6"><span>명</span></div></div>
              <div class="field"><label for="cs">중증장애인 수</label><div class="unit"><input class="input num" id="cs" name="severe" type="number" inputmode="numeric" min="0" value="4"><span>명</span></div></div>
            </div>
          </div>
          <div class="calc__note">
            <p>· 부담금 납부 기준은 상시근로자 <b class="red">100인 이상</b> 사업장입니다.</p>
            <p>· 중증장애인은 법정 인정요건 충족 시 <b class="red">2배수</b>로 인정합니다.</p>
          </div>
        </div>
        <div class="calc__out" aria-live="polite">
          <img src="assets/img/calc-3d.png" alt="" width="500" height="500" loading="lazy">
          <h3 class="h-2">2027년 산정 결과</h3>
          <dl class="calc__big">
            <div><dt>의무고용 인원</dt><dd class="num"><span data-out="duty">0</span><small>명</small></dd></div>
            <div><dt>인정 인원</dt><dd class="num"><span data-out="recognized">0</span><small>명</small></dd></div>
            <div class="is-short"><dt>고용미달 인원</dt><dd class="num"><span data-out="shortfall">0</span><small>명</small></dd></div>
          </dl>
          <dl class="calc__money">
            <div><dt>연간 예상 부담금</dt><dd data-out="levy">${PENDING}</dd></div>
            <div><dt>최대 절감 가능액</dt><dd data-out="saving">${PENDING}</dd></div>
          </dl>
          <p class="calc__foot" data-out="msg"></p>
          <a class="btn btn--red" style="margin-top:26px;position:relative" href="index.html#contact">정밀 진단 무료로 받기 <i class="ph-bold ph-arrow-right"></i></a>
        </div>
      </form>`;

    const form = root.querySelector('form');
    const out = (k) => root.querySelector(`[data-out="${k}"]`);
    const shown = { duty: 0, recognized: 0, shortfall: 0 };
    const pill = root.querySelector('.seg__pill');

    function update() {
      const data = new FormData(form);
      const read = (k) => Math.max(0, Math.floor(Number(data.get(k)) || 0));
      const input = { type: data.get('type'), workers: read('workers'), mild: read('mild'), severe: read('severe') };
      const idx = ['private', 'public', 'gov'].indexOf(input.type);
      pill.style.transform = `translateX(${idx * 100}%)`;

      const err = root.querySelector('#cw-err');
      const invalid = input.mild + input.severe > input.workers;
      err.textContent = invalid ? '장애인 근로자 수가 상시근로자 수보다 많습니다.' : '';
      root.querySelector('#cw').classList.toggle('is-error', invalid);

      const res = calcLevy(input);
      Object.keys(shown).forEach((k) => {
        const el = out(k);
        if (hasGsap && !reduceMotion) {
          gsap.to(shown, { [k]: res[k], duration: 0.8, ease: 'power3.out', onUpdate: () => { el.textContent = fmt(shown[k]); } });
        } else { el.textContent = fmt(res[k]); }
      });

      const noLevy = input.workers < 100 || res.shortfall === 0;
      out('levy').textContent = noLevy ? '납부 대상 아님' : PENDING;
      out('saving').textContent = noLevy ? '해당 없음' : PENDING;
      out('msg').textContent = input.workers < 100
        ? '상시근로자 100인 미만 사업장은 고용부담금 납부 대상이 아닙니다.'
        : res.shortfall === 0
          ? '의무고용 인원을 충족했습니다. 고용장려금 수급 가능 여부를 상담으로 확인해 보세요.'
          : `미달 인원 ${fmt(res.shortfall)}명에 대해 매월 부담기초액이 부과됩니다. 금액은 2027년 부담기초액 공식 고시 후 표시됩니다. (12개월 인원 동일, 공제·감면 없음 가정)`;
    }
    form.addEventListener('input', update);
    form.addEventListener('submit', (e) => e.preventDefault());
    update();
  }

  /* ---------- 폼 검증 (상담 신청, 입사 지원 공용) ---------- */
  const FORM_MESSAGES = {
    valueMissing: '필수 입력 항목입니다.',
    typeMismatch: '형식이 올바르지 않습니다.',
    patternMismatch: '숫자만 9~11자리로 입력해주세요.',
    rangeUnderflow: '0 이상의 숫자를 입력해주세요.',
  };
  function bindForm(form) {
    const errorOf = (field) => field.closest('.field, .agree').querySelector('.field__err');
    const messageFor = (field) => {
      if (field.checkValidity()) return '';
      if (field.type === 'checkbox') return '동의가 필요합니다.';
      if (field.type === 'file') return '파일을 첨부해주세요.';
      const key = Object.keys(FORM_MESSAGES).find((k) => field.validity[k]);
      return key ? FORM_MESSAGES[key] : '입력값을 확인해주세요.';
    };
    const check = (field) => {
      const msg = messageFor(field);
      errorOf(field).textContent = msg;
      field.classList.toggle('is-error', Boolean(msg));
      field.setAttribute('aria-invalid', String(Boolean(msg)));
      return !msg;
    };
    const FIELDS = 'input, select, textarea';
    form.addEventListener('focusout', (e) => { if (e.target.matches(FIELDS)) check(e.target); });
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const invalid = [...form.querySelectorAll(FIELDS)].filter((f) => !check(f));
      if (invalid.length) { invalid[0].focus(); return; }
      const box = form.closest('.form');
      box.classList.add('is-done');
      box.querySelector('.form__done').focus();
    });
  }

  /* ---------- 시작 ---------- */
  const chrome = mountChrome();
  document.querySelectorAll('[data-calc]').forEach(mountCalc);
  initScroll(chrome);
  initReveals();
  initSubnav();

  window.TB = { fmt, toast, reduceMotion, hasGsap, scrollToTarget, bindForm };
  window.addEventListener('load', () => { if (hasGsap) { ScrollTrigger.sort(); ScrollTrigger.refresh(); } });
})();
