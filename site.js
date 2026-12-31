const get = selector => document.querySelector(selector);
const menu = get('#menu');
const header = get('header');
const nav = header.querySelector('nav');

function setMenuOpen(open) {
  nav.classList.toggle('open', open);
  menu.setAttribute('aria-expanded', String(open));
  header.classList.toggle('menu-open', open);
  if (!open) nav.querySelectorAll('details[open]').forEach(item => { item.open = false; });
}

menu.onclick = () => setMenuOpen(!nav.classList.contains('open'));
document.addEventListener('click', event => {
  if (nav.classList.contains('open') &&
      !menu.contains(event.target) &&
      (!nav.contains(event.target) || event.target.closest('a[href]'))) {
    setMenuOpen(false);
  }
  document.querySelectorAll('details[open]').forEach(item => {
    if (!item.contains(event.target)) item.open = false;
  });
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const wasOpen = nav.classList.contains('open');
  setMenuOpen(false);
  if (wasOpen) menu.focus();
});
function chooseExploreTopics() {
  document.querySelectorAll('[data-random-topics]').forEach(grid => {
    const topics = [...grid.children];
    const candidates = [...topics];
    const selected = new Set();
    const count = Math.min(3, candidates.length);
    for (let i = 0; i < count; i++) {
      const index = i + Math.floor(Math.random() * (candidates.length - i));
      [candidates[i], candidates[index]] = [candidates[index], candidates[i]];
      selected.add(candidates[i]);
    }
    topics.forEach(topic => { topic.hidden = !selected.has(topic); });
  });
}
chooseExploreTopics();
addEventListener('pageshow', event => {
  document.body.classList.remove('page-leave');
  document.documentElement.classList.remove('navigating');
  if (event.persisted) chooseExploreTopics();
});
// Smooth cross-page navigation transitions (respects reduced motion & new-tab clicks)
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduceMotion && !CSS.supports('view-transition-name', 'root')) {
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href]');
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (link.target && link.target !== '_self') return;
    if (link.hasAttribute('download')) return;
    const raw = link.getAttribute('href') || '';
    if (raw.startsWith('#') || /^(mailto:|tel:|javascript:)/i.test(raw)) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search && url.hash) return;
    e.preventDefault();
    document.documentElement.classList.add('navigating');
    document.body.classList.add('page-leave');
    setTimeout(() => { location.href = url.href; }, 170);
  });
} else if (!reduceMotion) {
  document.addEventListener('click', e => {
    const link = e.target.closest('a[href]');
    if (!link || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (link.target && link.target !== '_self') return;
    const raw = link.getAttribute('href') || '';
    if (raw.startsWith('#') || /^(mailto:|tel:|javascript:)/i.test(raw)) return;
    const url = new URL(link.href, location.href);
    if (url.origin === location.origin && !(url.pathname === location.pathname && url.search === location.search && url.hash)) {
      document.documentElement.classList.add('navigating');
    }
  });
}
const brandIntro = get('.brand-intro');
if (brandIntro) {
  if (scrollY >= 40 || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    brandIntro.remove();
  } else {
    brandIntro.addEventListener('animationend', e => {
      if (e.animationName === 'intro-lift') brandIntro.remove();
    });
  }
}
const homeHero = get('.hero.home');
// Reveal homepage content once as it enters view, without a scroll listener.
if (homeHero && 'IntersectionObserver' in window && 'animate' in Element.prototype) {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const entrance = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entrance.unobserve(entry.target);
      if (motion.matches) continue;
      entry.target.animate([
        { opacity: 0.72, transform: 'translateY(12px)' },
        { opacity: 1, transform: 'translateY(0)' }
      ], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
    }
  }, { threshold: 0.12 });
  document.querySelectorAll(
    '.facts > div, .founder > div, main .sec-head, #services .card-body'
  ).forEach(element => entrance.observe(element));
}
const fleetRunway = get('.fleet-runway');
const fleetStage = get('.fleet-stage');
const fleetPhase = get('#fleet-phase');
if (fleetRunway && fleetStage) {
  let servicesList = [];
  try { servicesList = JSON.parse(fleetRunway.dataset.fleetServices || '[]'); } catch {}
  const basePath = document.body.dataset.basePath || '';
  const tagEls = fleetStage.querySelectorAll('.js-ftag');
  const titleEls = fleetStage.querySelectorAll('.js-ftitle');
  const blurbEls = fleetStage.querySelectorAll('.js-fblurb');
  const statEls = fleetStage.querySelectorAll('.js-fstat');
  const coilImgs = fleetStage.querySelectorAll('.t-coil');
  const dotBtns = fleetStage.querySelectorAll('[data-fleet-jump]');
  const descEl = get('#fleet-desc');
  const linkEl = get('#fleet-link');
  const ctaEl = get('#fleet-cta');
  const mainRig = fleetStage.querySelector('.truck-rig:not(.truck-reflect)');
  const reflRig = fleetStage.querySelector('.truck-reflect');
  const wheelEls = [...fleetStage.querySelectorAll('.wheel-spin')];
  const streakEl = fleetStage.querySelector('.fs-streaks');
  const roadDashEl = fleetStage.querySelector('.road-strip > i');
  const headBeams = [...fleetStage.querySelectorAll('.head-beam')];
  const tailGlows = [...fleetStage.querySelectorAll('.tail-glow')];
  const progEl = fleetStage.querySelector('.fs-prog > span');
  const swapTargets = [...tagEls, ...titleEls, ...blurbEls, ...statEls, descEl, fleetPhase].filter(Boolean);
  let activeIdx = -1;
  let swapTimer = null;

  function setServiceText(svc, total) {
    tagEls.forEach(el => { el.textContent = `${svc.idx} / ${total} · ${svc.tag}`; });
    titleEls.forEach(el => { el.textContent = svc.name; });
    blurbEls.forEach(el => { el.textContent = svc.blurb; });
    statEls.forEach(el => { el.textContent = svc.stat; });
    if (descEl) descEl.textContent = svc.blurb;
    if (fleetPhase) fleetPhase.textContent = `${svc.idx} / ${total} · ${svc.name.toUpperCase()}`;
  }

  function applyService(idx) {
    if (!servicesList.length || idx === activeIdx) return;
    const isFirst = activeIdx === -1;
    activeIdx = idx;
    const svc = servicesList[idx];
    const total = String(servicesList.length).padStart(2, '0');
    coilImgs.forEach(img => { img.classList.toggle('active', Number(img.dataset.s) === idx); });
    dotBtns.forEach((btn, k) => { btn.classList.toggle('active', k === idx); });
    const targetHref = basePath + svc.href;
    if (linkEl) { linkEl.href = targetHref; linkEl.setAttribute('aria-label', `View ${svc.name}`); }
    if (ctaEl) ctaEl.href = targetHref;
    clearTimeout(swapTimer);
    if (isFirst || reduceMotion) {
      setServiceText(svc, total);
      return;
    }
    swapTargets.forEach(el => el.classList.add('fleet-swap'));
    swapTimer = setTimeout(() => {
      setServiceText(svc, total);
      swapTargets.forEach(el => el.classList.remove('fleet-swap'));
    }, 95);
  }

  dotBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.fleetJump);
      if (reduceMotion) { applyService(idx); return; }
      const start = fleetRunway.getBoundingClientRect().top + scrollY;
      const travel = Math.max(1, fleetRunway.offsetHeight - innerHeight);
      const frac = servicesList.length > 1 ? (idx + 0.5) / servicesList.length : 0.5;
      window.scrollTo({ top: start + travel * frac, behavior: 'smooth' });
    });
  });

  if (!reduceMotion) {
    const smoothstep = (e0, e1, x) => {
      const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
      return t * t * (3 - 2 * t);
    };
    const readTarget = () => {
      const rect = fleetRunway.getBoundingClientRect();
      const travel = Math.max(1, fleetRunway.offsetHeight - innerHeight);
      return Math.min(1, Math.max(0, -rect.top / travel));
    };

    let targetP = readTarget();
    let currentP = targetP;
    let rafId = 0;
    let lastTime = 0;

    function renderFleet(p) {
      const n = servicesList.length || 9;
      const idx = Math.min(n - 1, Math.floor(p * n));
      const localP = p * n - idx;
      applyService(idx);

      const enter = 1 - smoothstep(0, 0.08, p);
      const exit = smoothstep(0.92, 1, p);
      const tx = -20 * enter + 20 * exit + Math.sin(p * Math.PI * n) * 1.85;
      const pitch = -1.2 * enter + 1.15 * exit + Math.sin(localP * Math.PI * 2) * 0.52;
      const bob = Math.sin(p * Math.PI * n * 2) * 1.6;
      const wheel = p * 2880;
      const streakX = (0.5 - p) * 180;
      const roadX = -((p * 3200) % 104);
      const coilX = (localP - 0.5) * 2.4;
      const beam = 0.48 + 0.46 * Math.sin(p * Math.PI * 0.9 + 0.2);
      const tail = Math.min(1, 0.26 + 0.62 * Math.max(enter, exit) + 0.22 * Math.abs(Math.sin(localP * Math.PI)));

      if (mainRig) mainRig.style.transform = `translate3d(${tx.toFixed(3)}%, ${bob.toFixed(2)}px, 0) rotate(${pitch.toFixed(3)}deg)`;
      if (reflRig) reflRig.style.transform = `translate3d(${tx.toFixed(3)}%, ${(-bob).toFixed(2)}px, 0) scaleY(-1) translateY(7.8%) rotate(${(-pitch).toFixed(3)}deg)`;
      const wTf = `rotate(${wheel.toFixed(2)}deg)`;
      for (let i = 0; i < wheelEls.length; i++) wheelEls[i].style.transform = wTf;
      if (streakEl) streakEl.style.transform = `translate3d(calc(-50% + ${streakX.toFixed(2)}px), 0, 0)`;
      if (roadDashEl) roadDashEl.style.transform = `translate3d(${roadX.toFixed(2)}px, 0, 0)`;
      if (progEl) progEl.style.transform = `scaleX(${p.toFixed(5)})`;
      const bOp = beam.toFixed(3);
      const tOp = tail.toFixed(3);
      for (let i = 0; i < headBeams.length; i++) headBeams[i].style.opacity = bOp;
      for (let i = 0; i < tailGlows.length; i++) tailGlows[i].style.opacity = tOp;
      const coilTf = `translate3d(${coilX.toFixed(2)}%, 0, 0) scale(1.06)`;
      for (let i = 0; i < coilImgs.length; i++) {
        if (Number(coilImgs[i].dataset.s) === idx) coilImgs[i].style.transform = coilTf;
      }
    }

    function tick(now) {
      if (!lastTime) lastTime = now;
      const dt = Math.min(64, now - lastTime) / 16.667;
      lastTime = now;
      const alpha = 1 - Math.pow(1 - 0.14, dt);
      currentP += (targetP - currentP) * alpha;
      const settled = Math.abs(targetP - currentP) < 0.00012;
      if (settled) currentP = targetP;
      renderFleet(currentP);
      if (settled) {
        rafId = 0;
        lastTime = 0;
      } else {
        rafId = requestAnimationFrame(tick);
      }
    }

    function onFleetScroll() {
      targetP = readTarget();
      if (!rafId) rafId = requestAnimationFrame(tick);
    }

    addEventListener('scroll', onFleetScroll, { passive: true });
    addEventListener('resize', onFleetScroll, { passive: true });
    renderFleet(currentP);
  } else {
    applyService(0);
  }
}

if (homeHero) {
  if (scrollY < 40 && !reduceMotion) homeHero.classList.add('intro-anim');
  const slides = [...homeHero.querySelectorAll('.bg')];
  const links = [
    ['/transportation', 'Road transportation'],
    ['/warehouse', 'Warehousing'],
    ['/private-railway', 'Private railway siding']
  ];
  const count = get('#count');
  const feature = get('#feature');
  const pause = get('#pause');
  const arrowIco = '<svg class="ico" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" aria-hidden="true"><path d="M4 12L12 4M5.5 4H12V10.5"/></svg>';
  let current = 0;
  let timer = null;
  let userPaused = reduceMotion;

  function move(step) {
    current = (current + step + slides.length) % slides.length;
    slides.forEach((img, i) => img.classList.toggle('active', i === current));
    if (count) count.textContent = '0' + (current + 1) + ' / 0' + slides.length;
    if (feature) {
      const basePath = document.body.dataset.basePath || '';
      feature.href = basePath + links[current][0];
      feature.innerHTML = links[current][1] + ' ' + arrowIco;
    }
  }
  function setAuto(run) {
    clearInterval(timer);
    timer = null;
    if (run && !document.hidden) timer = setInterval(() => move(1), 7500);
    if (pause) {
      pause.textContent = run ? 'Ⅱ' : '▶';
      pause.setAttribute('aria-label', run ? 'Pause slideshow' : 'Play slideshow');
    }
  }
  if (pause) pause.onclick = () => { userPaused = !userPaused; setAuto(!userPaused); };
  homeHero.querySelectorAll('.rail button:not(#pause)').forEach((button, i) => {
    button.onclick = () => { userPaused = true; setAuto(false); move(i ? 1 : -1); };
  });
  document.addEventListener('visibilitychange', () => setAuto(!userPaused && !document.hidden));
  setAuto(!userPaused);
}
const player = get('#player');
document.querySelectorAll('[data-film]').forEach(button => {
  button.onclick = () => {
    const film = button.dataset.film;
    const video = document.createElement('video');
    const basePath = document.body.dataset.basePath || '';
    const mediaBase = document.body.dataset.mediaBase || `${basePath}/assets`;
    video.src = `${mediaBase}/${film}.mp4`;
    video.title = 'Swetal Logistics film';
    video.allow = 'autoplay; fullscreen';
    video.controls = video.autoplay = video.playsInline = true;
    get('#player div').replaceChildren(video);
    player.showModal();
  };
});
player.onclose = () => get('#player div').replaceChildren();
document.querySelectorAll('.close').forEach(button => button.onclick = () => button.closest('dialog').close());

// Centered translucent play overlay for inline facility videos
document.querySelectorAll('.cin-frame').forEach(frame => {
  const video = frame.querySelector('video');
  const btn = frame.querySelector('.cin-play');
  if (!video || !btn) return;
  function start() {
    frame.classList.add('playing');
    video.controls = true;
    video.play().catch(() => {});
  }
  btn.addEventListener('click', start);
  video.addEventListener('click', () => { if (!frame.classList.contains('playing')) start(); });
  video.addEventListener('ended', () => {
    frame.classList.remove('playing');
    video.controls = false;
  });
});
const chat = get('#chat');
function updateScrollChrome() {
  header.classList.toggle('scrolled', scrollY > 40);
  const pastHero = homeHero ? scrollY > 350 : true;
  chat.classList.toggle('show', pastHero);
}
addEventListener('scroll', updateScrollChrome, {passive:true});
addEventListener('pageshow', updateScrollChrome, {passive:true});
updateScrollChrome();
requestAnimationFrame(() => document.body.classList.add('ui-ready'));
chat.onclick = () => get('#guide').showModal();
get('#quick').onsubmit = event => {
  event.preventDefault();
  const fields = event.target.elements;
  location.href = 'https://wa.me/919822202660?text=' + encodeURIComponent('Hello Swetal Logistics, I am interested in ' + fields.service.value + '. ' + fields.note.value);
};
const contact = get('#contact');
if (contact) contact.onsubmit = async event => {
  event.preventDefault();
  const send = get('#contact button');
  const status = get('output');
  send.disabled = true;
  status.textContent = 'Sending…';
  try {
    const response = await fetch(contact.action, {method:'POST', body:new FormData(contact),signal:AbortSignal.timeout(20000)});
    if (!response.ok) throw Error();
    const body = await response.text();
    if (/error|failed|<html|"success":false/i.test(body)) throw Error();
    contact.reset();
    status.textContent = 'Thank you. Your enquiry was submitted.';
  } catch {
    status.textContent = 'Delivery could not be confirmed. Please call +91 98222 02660 or email swetal.logistics@gmail.com.';
  } finally {send.disabled = false;}
};

if (contact) get('#email').onclick = () => {
  if (!contact.reportValidity()) return;
  const body = Array.from(new FormData(contact), ([name,value]) => name + ': ' + value).join('\n');
  location.href = 'mailto:swetal.logistics@gmail.com?subject=Logistics%20enquiry&body=' + encodeURIComponent(body);
};

// Insights (/blogs/) topic filter
const jFilters = document.querySelectorAll('.j-pill');
const jLead = get('.j-lead');
const jGrid = get('#j-grid');
const jFiltered = get('#j-filtered');
const jCount = get('#j-count');
if (jFilters.length && jGrid && jFiltered) {
  const fCards = [...jFiltered.querySelectorAll('.j-card')];
  jFilters.forEach(btn => {
    btn.addEventListener('click', () => {
      const topic = btn.dataset.topic;
      jFilters.forEach(b => {
        const active = b === btn;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      });
      if (topic === 'all') {
        if (jLead) jLead.hidden = false;
        jGrid.hidden = false;
        jFiltered.hidden = true;
        if (jCount) jCount.textContent = `${fCards.length} articles`;
      } else {
        if (jLead) jLead.hidden = true;
        jGrid.hidden = true;
        jFiltered.hidden = false;
        let shown = 0;
        fCards.forEach(card => {
          const match = card.dataset.topic === topic;
          card.hidden = !match;
          if (match) shown++;
        });
        if (jCount) jCount.textContent = `${shown} ${shown === 1 ? 'article' : 'articles'}`;
      }
    });
  });
}
