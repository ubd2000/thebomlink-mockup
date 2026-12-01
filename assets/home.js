/* 메인 페이지 전용 인터랙션 */
(() => {
  'use strict';
  const { fmt, reduceMotion, hasGsap } = window.TB;
  const animated = hasGsap && !reduceMotion;
  const SLIDE_SECONDS = 6.5;
  const HERO_LEVY = 4082400000; // 기획안 18p 모 고객사 예시
  const HERO_SHORTFALL = 210;

  /* ---------- 히어로 롤링배너 ---------- */
  function initHero() {
    const slides = [...document.querySelectorAll('.hero__slide')];
    const images = [...document.querySelectorAll('.hero__bg img')];
    const dots = [...document.querySelectorAll('.hero__dot')];
    const pauseBtn = document.querySelector('.hero__pause');
    let current = 0;
    let timer = null;
    let busy = false;

    const setActive = (i) => slides.forEach((s, n) => {
      s.classList.toggle('is-active', n === i);
      s.setAttribute('aria-hidden', String(n !== i));
    });

    if (!animated) {
      dots.forEach((d, i) => d.addEventListener('click', () => {
        setActive(i);
        images.forEach((img, n) => { img.style.opacity = n === i ? 1 : 0; });
        dots.forEach((x, n) => x.firstElementChild.style.setProperty('--p', n === i ? 1 : 0));
      }));
      dots[0].firstElementChild.style.setProperty('--p', 1);
      pauseBtn.hidden = true;
      document.getElementById('hero-amount').textContent = '0';
      document.getElementById('hero-short').textContent = '0';
      return;
    }

    const linesOf = (i) => slides[i].querySelectorAll('.line > span');
    const subOf = (i) => slides[i].querySelector('.hero__sub');

    function startTimer() {
      if (timer) timer.kill();
      dots.forEach((d, n) => d.firstElementChild.style.setProperty('--p', n < current ? 1 : 0));
      const bar = dots[current].firstElementChild;
      const state = { p: 0 };
      timer = gsap.to(state, {
        p: 1, duration: SLIDE_SECONDS, ease: 'none',
        onUpdate: () => bar.style.setProperty('--p', state.p),
        onComplete: () => go((current + 1) % slides.length),
      });
      if (pauseBtn.dataset.paused === 'true') timer.pause();
    }

    function go(next) {
      if (busy || next === current) return;
      busy = true;
      const prev = current;
      current = next;
      gsap.timeline({ onComplete: () => { busy = false; } })
        .to(linesOf(prev), { yPercent: -105, duration: 0.6, ease: 'power3.in', stagger: 0.06 })
        .to(subOf(prev), { opacity: 0, duration: 0.4 }, 0)
        .add(() => setActive(next))
        .fromTo(linesOf(next), { y: 0, yPercent: 105 }, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: 0.1 })
        .fromTo(subOf(next), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.9, ease: 'expo.out' }, '<0.25');
      gsap.to(images[prev], { opacity: 0, duration: 1.4, ease: 'power2.inOut' });
      gsap.fromTo(images[next], { opacity: 0, scale: 1.14 }, { opacity: 1, duration: 1.4, ease: 'power2.inOut' });
      gsap.to(images[next], { scale: 1, duration: SLIDE_SECONDS + 2, ease: 'none' });
      startTimer();
    }

    dots.forEach((d, i) => d.addEventListener('click', () => go(i)));
    pauseBtn.addEventListener('click', () => {
      const paused = pauseBtn.dataset.paused !== 'true';
      pauseBtn.dataset.paused = String(paused);
      pauseBtn.setAttribute('aria-label', paused ? '자동 넘김 재생' : '자동 넘김 일시정지');
      pauseBtn.firstElementChild.className = paused ? 'ph-fill ph-play' : 'ph-fill ph-pause';
      if (timer) timer.paused(paused);
    });

    // 첫 진입 연출
    const amountEl = document.getElementById('hero-amount');
    const shortEl = document.getElementById('hero-short');
    const counter = { levy: HERO_LEVY, short: HERO_SHORTFALL };
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .fromTo(images[0], { scale: 1.16 }, { scale: 1, duration: SLIDE_SECONDS + 2, ease: 'none' }, 0)
      .fromTo(linesOf(0), { yPercent: 105, y: 0 }, { yPercent: 0, duration: 1.3, stagger: 0.12 }, 0.2)
      .from(subOf(0), { opacity: 0, y: 24, duration: 1 }, 0.6)
      .from('.hero__cta > *', { opacity: 0, y: 24, duration: 1, stagger: 0.08 }, 0.75)
      .from('.hero__card', { opacity: 0, y: 60, duration: 1.2 }, 0.8)
      .from('.hero__nav', { opacity: 0, duration: 0.8 }, 1)
      .to(counter, {
        levy: 0, short: 0, duration: 2.6, ease: 'power2.inOut',
        onUpdate: () => { amountEl.textContent = fmt(counter.levy); shortEl.textContent = fmt(counter.short); },
      }, 1.8)
      .to('#hero-bar', { scaleX: 0.02, duration: 2.6, ease: 'power2.inOut' }, 1.8)
      .from('#hero-saved', { opacity: 0, y: 16, duration: 0.9 }, 4.2);
    startTimer();

    // 스크롤 시 히어로가 뒤로 물러나고 다음 화면이 덮는다
    gsap.to('.hero__in', {
      opacity: 0, y: -90, ease: 'none',
      scrollTrigger: { trigger: '.stage', start: 'top bottom', end: 'top 25%', scrub: true },
    });
    gsap.to('.hero__bg', {
      scale: 1.12, ease: 'none',
      scrollTrigger: { trigger: '.stage', start: 'top bottom', end: 'top top', scrub: true },
    });
    ScrollTrigger.create({
      trigger: '.stage', start: 'top top',
      onEnter: () => { if (timer) timer.pause(); },
      onLeaveBack: () => { if (timer && pauseBtn.dataset.paused !== 'true') timer.resume(); },
    });
  }

  /* ---------- 선언문 단어 분해 ---------- */
  function splitWords(el) {
    const keys = (el.dataset.key || '').split('|');
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach((word, i) => {
      const span = document.createElement('span');
      span.className = keys.includes(word) ? 'w is-key' : 'w';
      span.textContent = word;
      el.append(span, i < words.length - 1 ? ' ' : '');
    });
    return el.querySelectorAll('.w');
  }

  function initScrollScenes() {
    const statement = document.querySelector('[data-words]');
    const words = splitWords(statement);
    if (!animated) return;

    gsap.to(words, {
      opacity: 1, ease: 'none', stagger: 0.1,
      scrollTrigger: { trigger: statement, start: 'top 80%', end: 'bottom 48%', scrub: true },
    });

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1081px)', () => {
      // 문제점: 섹션을 고정하고 카드를 한 장씩 쌓는다
      const cards = gsap.utils.toArray('.pcard');
      const bars = gsap.utils.toArray('.problem__count i');
      const paint = (p) => bars.forEach((bar, i) => bar.style.setProperty('--p', gsap.utils.clamp(0, 1, p * 2 + 1 - i)));
      paint(0);
      gsap.set(cards[0], { rotation: -2 });
      gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: '.problem', start: 'top top', end: '+=220%', pin: true, scrub: 0.6, onUpdate: (self) => paint(self.progress) },
      })
        .fromTo(cards[1], { yPercent: 135, rotation: 10 }, { yPercent: 0, rotation: 3 })
        .to(cards[0], { scale: 0.9, rotation: -6, xPercent: -6 }, '<')
        .fromTo(cards[2], { yPercent: 135, rotation: -10 }, { yPercent: 0, rotation: -1.5 })
        .to(cards[1], { scale: 0.94, rotation: 6, xPercent: 5 }, '<')
        .to(cards[0], { scale: 0.84, xPercent: -10 }, '<')
        .to({}, { duration: 0.25 });

      // 솔루션: 세로 스크롤을 가로 이동으로 전환
      const track = document.querySelector('.solution__track');
      const rail = document.querySelector('.solution__rail');
      const distance = () => track.scrollWidth - window.innerWidth;
      gsap.to(track, {
        x: () => -distance(), ease: 'none',
        scrollTrigger: {
          trigger: '.solution', start: 'top top', end: () => `+=${distance()}`,
          pin: true, scrub: 1, invalidateOnRefresh: true,
          onUpdate: (self) => rail.style.setProperty('--p', self.progress),
        },
      });
    });
  }

  /* ---------- 공지 팝업: 닫기와 오늘 하루 보지 않기 모두 전체를 한 번에 닫는다 ---------- */
  function initPopups() {
    const POPUP_KEY = 'thebomlink-popup-hide-date';
    const root = document.getElementById('popups');
    const today = new Date().toDateString();
    const readHidden = () => { try { return localStorage.getItem(POPUP_KEY); } catch (err) { return null; } };
    if (readHidden() === today) return;

    root.hidden = false;
    if (animated) gsap.from(root, { opacity: 0, y: 30, duration: 0.9, ease: 'expo.out', delay: 1.2 });
    const close = (rememberToday) => {
      if (rememberToday) { try { localStorage.setItem(POPUP_KEY, today); } catch (err) { /* 저장 불가 환경에서는 이번만 닫는다 */ } }
      root.hidden = true;
    };
    root.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-popup-close]');
      if (btn) close(btn.dataset.popupClose === 'today');
      else if (e.target.closest('a')) close(false);
    });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !root.hidden) close(false); });
  }

  initHero();
  initPopups();
  initScrollScenes();
  window.TB.bindForm(document.getElementById('contact-form'));
})();
