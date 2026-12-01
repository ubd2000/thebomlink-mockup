/* 상세 페이지: 주소의 ?id= 값으로 예시 데이터를 찾아 화면을 채운다 */
(() => {
  'use strict';
  const { reduceMotion, hasGsap, bindForm } = window.TB;
  const { jobs, news } = window.TB_DATA;
  const root = document.querySelector('[data-detail]');
  const kind = root.dataset.detail;
  const POSTER_TONES = { red: 'poster--red', grey: 'poster--grey', deep: 'poster--deep', ink: '' };

  const slot = (name) => root.querySelector(`[data-f="${name}"]`);
  const setText = (name, value) => { slot(name).textContent = value; };
  const el = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const fillList = (name, items) => slot(name).replaceChildren(...items.map((item) => el('li', item)));

  function showNotFound() {
    root.querySelector('[data-found]').hidden = true;
    root.querySelector('[data-notfound]').hidden = false;
  }

  /* 이전글/다음글: 목록은 최신순이므로 앞 항목이 다음글 */
  function fillNav(list, index, page) {
    const row = (label, item) => {
      const a = el('a');
      a.append(el('span', label), el('strong', item ? item.title : `${label}이 없습니다.`));
      if (item) {
        a.href = `${page}?id=${item.id}`;
        a.append(el('i', '', 'ph-bold ph-arrow-right'));
      } else {
        a.className = 'is-none';
        a.setAttribute('aria-disabled', 'true');
      }
      return a;
    };
    slot('nav').replaceChildren(row('다음글', list[index - 1]), row('이전글', list[index + 1]));
  }

  function renderJob(job, index) {
    document.title = `${job.title} | 더봄링크`;
    ['title', 'date', 'intro', 'field', 'place', 'employment', 'hours', 'pay'].forEach((key) => setText(key, job[key]));
    setText('posterPlace', `근무지 : ${job.place}`);
    slot('headline').replaceChildren(job.headline[0], el('br'), job.headline[1]);
    const tone = POSTER_TONES[job.tone];
    if (tone) slot('poster').classList.add(tone);
    ['tasks', 'requirements', 'benefits', 'process'].forEach((key) => fillList(key, job[key]));

    const state = slot('state');
    state.textContent = job.closed ? '마감' : '모집중';
    state.classList.toggle('state--closed', job.closed);
    if (job.closed) {
      slot('poster').append(el('span', '공고마감', 'poster__closed'));
      const btn = slot('applyBtn');
      btn.textContent = '마감된 공고입니다';
      btn.setAttribute('aria-disabled', 'true');
      btn.removeAttribute('href');
      slot('applySection').hidden = true;
    } else {
      bindForm(document.getElementById('apply-form'));
    }
    fillNav(jobs, index, 'job.html');
  }

  function renderNews(item, index) {
    document.title = `${item.title} | 더봄링크`;
    setText('title', item.title);
    setText('date', item.date);
    const cover = slot('cover');
    if (item.cover.type === 'image') {
      const img = el('img');
      img.src = item.cover.src;
      img.alt = '';
      cover.append(img);
    } else {
      if (item.cover.tone === 'red') cover.classList.add('article__cover--red');
      const text = el('span');
      text.append(item.cover.lines[0], el('br'), item.cover.lines[1]);
      cover.append(text);
    }
    slot('body').replaceChildren(...item.body.map((text) => el('p', text)));
    fillNav(news, index, 'news.html');
  }

  const list = kind === 'job' ? jobs : news;
  const id = Number(new URLSearchParams(location.search).get('id'));
  const index = list.findIndex((item) => item.id === id);
  if (index < 0) { showNotFound(); return; }
  (kind === 'job' ? renderJob : renderNews)(list[index], index);

  if (hasGsap && !reduceMotion) {
    gsap.from('.detail__head > *, .detail__body > *, .summary, .article__cover, .article__body > *', {
      opacity: 0, y: 36, duration: 1, ease: 'expo.out', stagger: 0.07, clearProps: 'transform,opacity',
    });
    ScrollTrigger.refresh();
  }
})();
