/* 서브 페이지 인터랙션 (기획안의 [개발팀 체크] 항목 구현) */
(() => {
  'use strict';
  const { reduceMotion, hasGsap } = window.TB;
  const animated = hasGsap && !reduceMotion;
  const CERT_INTERVAL_MS = 3500;
  const PARTICLE_COUNT = 70;

  /* 회사소개: 좌측 고정 영역이 현재 구간(제목, 연도, 진행선)을 따라간다 */
  function initSplit() {
    const side = document.querySelector('.split__side');
    if (!side || !hasGsap) return;
    const links = [...side.querySelectorAll('.split__nav a')];
    const swaps = [...side.querySelectorAll('[data-title], [data-aux]')];
    const yearAux = side.querySelector('[data-aux="history"]');
    const nav = side.querySelector('.split__nav');

    const activate = (id) => {
      side.dataset.active = id;
      links.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + id));
      swaps.forEach((node) => node.classList.toggle('is-active', (node.dataset.title || node.dataset.aux) === id));
    };
    links.forEach((a) => {
      const id = a.getAttribute('href').slice(1);
      ScrollTrigger.create({
        trigger: '#' + id, start: 'top 50%', end: 'bottom 50%',
        onToggle: (self) => { if (self.isActive) activate(id); },
      });
    });
    ScrollTrigger.create({
      trigger: '.split__body', start: 'top 50%', end: 'bottom 50%',
      onUpdate: (self) => nav.style.setProperty('--p', self.progress),
    });

    document.querySelectorAll('.tl-year').forEach((year) => {
      const label = year.querySelector('h3').textContent;
      ScrollTrigger.create({
        trigger: year, start: 'top 55%', end: 'bottom 55%', toggleClass: 'is-on',
        onToggle: (self) => { if (self.isActive) yearAux.textContent = label; },
      });
      if (animated) {
        gsap.from(year.querySelectorAll('li'), {
          opacity: 0, x: 30, duration: 0.9, ease: 'expo.out', stagger: 0.07,
          scrollTrigger: { trigger: year, start: 'top 85%', once: true },
        });
      }
    });
  }

  /* 인증현황: 모든 인증서가 크게 롤링 */
  function initCerts() {
    const root = document.querySelector('[data-certs]');
    if (!root) return;
    const view = root.querySelector('.certs__view img');
    const thumbs = [...root.querySelectorAll('.certs__thumbs button')];
    const countAux = document.querySelector('[data-aux="cert"]');
    let index = 0;
    let timer = null;

    function show(next) {
      index = (next + thumbs.length) % thumbs.length;
      const src = thumbs[index].querySelector('img').getAttribute('src');
      thumbs.forEach((t, i) => t.classList.toggle('is-active', i === index));
      if (countAux) countAux.textContent = (index + 1) + ' / ' + thumbs.length;
      const swap = () => { view.src = src; view.alt = `인증서 ${index + 1}`; };
      if (!animated) { swap(); return; }
      gsap.timeline()
        .to(view, { opacity: 0, y: -24, scale: 0.97, duration: 0.3, ease: 'power2.in' })
        .add(swap)
        .fromTo(view, { opacity: 0, y: 30, scale: 0.97 }, { opacity: 1, y: 0, scale: 1, duration: 0.8, ease: 'expo.out' });
    }
    const start = () => { if (!reduceMotion) timer = setInterval(() => show(index + 1), CERT_INTERVAL_MS); };
    const stop = () => clearInterval(timer);
    thumbs.forEach((t, i) => t.addEventListener('click', () => { stop(); show(i); start(); }));
    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', start);
    start();
  }

  /* 고용대행: 스크롤과 동시에 메시지처럼 하나씩 */
  function initChat() {
    if (!animated) return;
    document.querySelectorAll('[data-chat] .bubble').forEach((bubble) => {
      gsap.from(bubble, {
        opacity: 0, y: 50, scale: 0.7, duration: 0.8, ease: 'back.out(1.6)',
        scrollTrigger: { trigger: bubble, start: 'top 84%', toggleActions: 'play none none reverse' },
      });
    });
  }

  /* 고용대행: 그래프가 스크롤과 함께 올라온다 */
  function initBars() {
    const root = document.querySelector('[data-bars]');
    if (!root || !animated) return;
    gsap.timeline({ scrollTrigger: { trigger: root, start: 'top 70%', once: true } })
      .from(root, { opacity: 0, y: 50, duration: 1, ease: 'expo.out' })
      .from(root.querySelectorAll('.bar__fill'), { scaleY: 0, duration: 1.6, ease: 'expo.out', stagger: 0.25 }, 0.2)
      .from(root.querySelectorAll('.bar__val'), { opacity: 0, y: 20, duration: 0.8, stagger: 0.25 }, 0.7)
      .from(root.querySelector('.effect__sum'), { opacity: 0, y: 24, duration: 0.9, ease: 'expo.out' }, 1.2);
  }

  /* 고용대행: 파티클 */
  function initParticles() {
    const canvas = document.querySelector('[data-particles]');
    if (!canvas || reduceMotion) return;
    const ctx = canvas.getContext('2d');
    const colors = ['#d93838', '#ffffff', '#ff8f8a', '#8b8c88'];
    let width = 0;
    let height = 0;
    let particles = [];
    let frame = 0;

    const spawn = (anywhere) => ({
      x: Math.random() * width,
      y: anywhere ? Math.random() * height : height + 10,
      size: 2 + Math.random() * 5,
      speed: 0.3 + Math.random() * 0.9,
      drift: (Math.random() - 0.5) * 0.5,
      spin: Math.random() * Math.PI,
      color: colors[Math.floor(Math.random() * colors.length)],
    });
    function resize() {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth; height = canvas.clientHeight;
      canvas.width = width * ratio; canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      particles = Array.from({ length: PARTICLE_COUNT }, () => spawn(true));
    }
    function tick() {
      ctx.clearRect(0, 0, width, height);
      particles = particles.map((p) => {
        const next = { ...p, y: p.y - p.speed, x: p.x + p.drift, spin: p.spin + 0.01 };
        return next.y < -10 ? spawn(false) : next;
      });
      particles.forEach((p) => {
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.spin);
        ctx.globalAlpha = Math.min(1, p.y / (height * 0.5)) * 0.8;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      });
      frame = requestAnimationFrame(tick);
    }
    resize();
    window.addEventListener('resize', resize);
    new IntersectionObserver(([entry]) => {
      cancelAnimationFrame(frame);
      if (entry.isIntersecting) tick();
    }).observe(canvas);
  }

  /* 서비스: 이미지는 아래에서 위로, 텍스트는 하나씩 */
  function initService() {
    if (!animated) return;
    const rise = document.querySelector('[data-rise]');
    if (rise) {
      gsap.from(rise, {
        y: 220, opacity: 0, scale: 0.92, ease: 'none',
        scrollTrigger: { trigger: rise, start: 'top 100%', end: 'top 45%', scrub: 0.8 },
      });
    }
    document.querySelectorAll('[data-sequence]').forEach((list) => {
      gsap.from(list.children, {
        opacity: 0, x: 70, duration: 1, ease: 'expo.out', stagger: 0.28,
        scrollTrigger: { trigger: list, start: 'top 72%', once: true },
      });
    });
    const steps = document.querySelector('[data-steps]');
    if (steps) {
      const items = [...steps.querySelectorAll('li')];
      const line = steps.querySelector('.steps__line');
      ScrollTrigger.create({
        trigger: steps, start: 'top 78%', end: 'top 32%', scrub: true,
        onUpdate(self) {
          gsap.set(line, { scaleX: self.progress });
          items.forEach((li, i) => li.classList.toggle('is-on', self.progress >= i / (items.length - 1) - 0.02));
        },
      });
    }
  }

  /* 고객지원: FAQ */
  function initFaq() {
    const faq = document.querySelector('[data-faq]');
    if (!faq) return;
    faq.addEventListener('click', (e) => {
      const q = e.target.closest('.faq__q');
      if (!q) return;
      const open = q.getAttribute('aria-expanded') === 'true';
      faq.querySelectorAll('.faq__q').forEach((x) => x.setAttribute('aria-expanded', 'false'));
      q.setAttribute('aria-expanded', String(!open));
      if (hasGsap) setTimeout(() => ScrollTrigger.refresh(), 650);
    });
    const tabs = document.querySelector('[data-faq-tabs]');
    if (!tabs) return;
    tabs.addEventListener('click', (e) => {
      const tab = e.target.closest('button');
      if (!tab) return;
      tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-selected', String(b === tab)));
      faq.querySelectorAll('.faq__item').forEach((item) => {
        item.hidden = tab.dataset.cat !== 'all' && item.dataset.cat !== tab.dataset.cat;
      });
      if (hasGsap) ScrollTrigger.refresh();
    });
  }

  initSplit();
  initCerts();
  initChat();
  initBars();
  initParticles();
  initService();
  initFaq();
})();
