/* ═══════════════════════════════════════════
   DIECI PIZZA — animation engine
   GSAP + ScrollTrigger + Lenis
   ═══════════════════════════════════════════ */

gsap.registerPlugin(ScrollTrigger);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ────────── Lenis smooth scroll ────────── */
const lenis = new Lenis({ lerp: 0.09, wheelMultiplier: 1.05 });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

/* ────────── helpers ────────── */
function splitWords(el) {
  const nodes = Array.from(el.childNodes);
  el.innerHTML = '';
  nodes.forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      node.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { el.appendChild(document.createTextNode(' ')); return; }
        const w = document.createElement('span');
        w.className = 'word';
        const inner = document.createElement('span');
        inner.textContent = part;
        w.appendChild(inner);
        el.appendChild(w);
      });
    } else {
      // keep elements (em, span, br) intact as a single "word"
      if (node.tagName === 'BR') { el.appendChild(node); return; }
      const w = document.createElement('span');
      w.className = 'word';
      const inner = document.createElement('span');
      inner.appendChild(node);
      w.appendChild(inner);
      el.appendChild(w);
    }
  });
  return el.querySelectorAll('.word > span');
}

/* ────────── custom cursor ────────── */
const cursor = document.getElementById('cursor');
const follower = document.getElementById('cursorFollower');
const cursorLabel = document.getElementById('cursorLabel');
const mouse = { x: -100, y: -100 };
const fol = { x: -100, y: -100 };

window.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX; mouse.y = e.clientY;
  gsap.set(cursor, { x: mouse.x, y: mouse.y });
});
gsap.ticker.add(() => {
  fol.x += (mouse.x - fol.x) * 0.12;
  fol.y += (mouse.y - fol.y) * 0.12;
  gsap.set(follower, { x: fol.x, y: fol.y });
});
document.querySelectorAll('[data-cursor="pointer"], a, button').forEach((el) => {
  el.addEventListener('mouseenter', () => follower.classList.add('is-hover'));
  el.addEventListener('mouseleave', () => follower.classList.remove('is-hover'));
});
document.querySelectorAll('[data-cursor-label]').forEach((el) => {
  el.addEventListener('mouseenter', () => {
    cursorLabel.textContent = el.dataset.cursorLabel;
    follower.classList.add('is-label');
  });
  el.addEventListener('mouseleave', () => follower.classList.remove('is-label'));
});

/* ────────── magnetic buttons ────────── */
document.querySelectorAll('.magnetic').forEach((el) => {
  el.addEventListener('mousemove', (e) => {
    const r = el.getBoundingClientRect();
    gsap.to(el, {
      x: (e.clientX - r.left - r.width / 2) * 0.35,
      y: (e.clientY - r.top - r.height / 2) * 0.35,
      duration: 0.4, ease: 'power2.out',
    });
  });
  el.addEventListener('mouseleave', () => {
    gsap.to(el, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)' });
  });
});

/* ────────── preloader ────────── */
const counter = { val: 0 };
const loaderCount = document.getElementById('loaderCount');
const loaderBar = document.getElementById('loaderBar');

const introTl = gsap.timeline();

introTl
  .to('.preloader__letter', {
    y: 0, duration: 0.9, stagger: 0.07, ease: 'power4.out',
  })
  .to('.preloader__ar', { opacity: 1, duration: 0.6 }, '-=0.4')
  .to(counter, {
    val: 100, duration: 1.8, ease: 'power2.inOut',
    onUpdate: () => {
      loaderCount.textContent = Math.round(counter.val);
      loaderBar.style.width = counter.val + '%';
    },
  }, '-=0.8')
  .to('.preloader__letter', {
    y: '-110%', duration: 0.6, stagger: 0.05, ease: 'power3.in',
  })
  .to(['.preloader__ar', '.preloader__count', '.preloader__bar'], { opacity: 0, duration: 0.3 }, '<')
  .to('.preloader__curtain--1', { yPercent: -100, duration: 0.9, ease: 'power4.inOut' })
  .to('.preloader__curtain--2', { yPercent: -100, duration: 0.9, ease: 'power4.inOut' }, '-=0.72')
  .set('#preloader', { display: 'none' })
  /* hero entrance */
  .to('[data-hero-line]', { y: 0, duration: 1.1, stagger: 0.12, ease: 'power4.out' }, '-=0.55')
  .to('.hero__pizza', { scale: 1, duration: 1.3, ease: 'elastic.out(1, 0.55)' }, '-=0.9')
  .to('.hero__meta-item', { opacity: 1, y: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out' }, '-=0.9')
  .to('.hero__float', { opacity: 1, duration: 0.8, stagger: 0.1 }, '-=0.7')
  .to('.hero__scroll-hint', { opacity: 1, duration: 0.8 }, '-=0.4');

/* ────────── hero: rotating pizza + parallax ────────── */
gsap.to('#heroPizza', {
  rotation: 360, duration: 40, repeat: -1, ease: 'none',
});
gsap.to('.hero__pizza-ring', {
  rotation: -360, duration: 60, repeat: -1, ease: 'none',
});

// extra spin from scroll velocity
ScrollTrigger.create({
  trigger: '.hero', start: 'top top', end: 'bottom top',
  onUpdate: (self) => {
    gsap.to('#heroPizza img', { rotation: self.progress * 120, overwrite: 'auto', duration: 0.4 });
  },
});

// pizza + big "10" drift away on scroll
gsap.to('#pizzaWrap', {
  yPercent: 30, scale: 0.85, opacity: 0.25, ease: 'none',
  scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
});
gsap.to('.hero__bg-ten', {
  yPercent: 18, ease: 'none',
  scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
});
gsap.to('.hero__titles', {
  yPercent: -12, ease: 'none',
  scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true },
});

// mouse parallax on floats + pizza
if (!prefersReducedMotion) {
  window.addEventListener('mousemove', (e) => {
    const nx = (e.clientX / window.innerWidth - 0.5);
    const ny = (e.clientY / window.innerHeight - 0.5);
    document.querySelectorAll('[data-float]').forEach((el) => {
      const d = parseFloat(el.dataset.depth) || 2;
      gsap.to(el, { x: nx * d * 14, y: ny * d * 14, duration: 1.2, ease: 'power2.out' });
    });
    gsap.to('#pizzaWrap', { xPercent: nx * 2.5, duration: 1.4, ease: 'power2.out' });
  });
  // idle bobbing for floats
  document.querySelectorAll('[data-float] svg').forEach((el, i) => {
    gsap.to(el, {
      y: () => 10 + i * 4, rotation: i % 2 ? 12 : -12,
      duration: 2.4 + i * 0.5, yoyo: true, repeat: -1, ease: 'sine.inOut',
    });
  });
}

/* ────────── nav hide on scroll down ────────── */
let lastScroll = 0;
const waFloat = document.getElementById('waFloat');
lenis.on('scroll', ({ scroll }) => {
  const nav = document.getElementById('nav');
  if (scroll > lastScroll && scroll > 150) nav.classList.add('is-hidden');
  else nav.classList.remove('is-hidden');
  waFloat.classList.toggle('is-visible', scroll > 400);
  lastScroll = scroll;
});

/* ────────── scroll progress bar ────────── */
gsap.to('#progressBar', {
  scaleX: 1, ease: 'none',
  scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 0.3 },
});

/* ────────── marquees: scrub direction + skew ────────── */
document.querySelectorAll('[data-marquee-track]').forEach((track) => {
  const reverse = track.parentElement.hasAttribute('data-marquee-reverse');
  const loop = gsap.to(track, {
    xPercent: reverse ? 50 : -50,
    duration: 22, repeat: -1, ease: 'none',
  });
  // speed up with scroll velocity
  ScrollTrigger.create({
    trigger: track.parentElement,
    start: 'top bottom', end: 'bottom top',
    onUpdate: (self) => {
      const v = Math.abs(self.getVelocity() / 300);
      gsap.to(loop, { timeScale: 1 + Math.min(v, 4), duration: 0.3, overwrite: true });
      gsap.to(loop, { timeScale: 1, duration: 1.2, delay: 0.3, overwrite: false });
    },
  });
});

/* ────────── generic reveals ────────── */
document.querySelectorAll('[data-reveal]').forEach((el) => {
  gsap.to(el, {
    opacity: 1, y: 0, duration: 1.1, ease: 'power3.out',
    scrollTrigger: { trigger: el, start: 'top 85%' },
  });
});

/* ────────── split-text reveals ────────── */
document.querySelectorAll('[data-split]').forEach((el) => {
  const inners = splitWords(el);
  gsap.to(inners, {
    y: 0, duration: 1, stagger: 0.03, ease: 'power4.out',
    scrollTrigger: { trigger: el, start: 'top 82%' },
  });
});

/* ────────── counters ────────── */
document.querySelectorAll('[data-counter]').forEach((el) => {
  const target = parseInt(el.dataset.counter, 10);
  const obj = { val: 0 };
  ScrollTrigger.create({
    trigger: el, start: 'top 88%', once: true,
    onEnter: () => {
      gsap.to(obj, {
        val: target, duration: 1.8, ease: 'power2.out',
        onUpdate: () => { el.textContent = Math.round(obj.val); },
      });
    },
  });
});

/* ────────── menu: pinned horizontal scroll ────────── */
const menuTrack = document.getElementById('menuTrack');
const menuPin = document.getElementById('menuPin');

function menuScrollAmount() {
  return Math.max(menuTrack.scrollWidth - window.innerWidth, 0);
}

const menuTween = gsap.to(menuTrack, {
  x: () => -menuScrollAmount(),
  ease: 'none',
  scrollTrigger: {
    trigger: '#menu',
    pin: menuPin,
    scrub: 1,
    start: 'top top',
    end: () => '+=' + menuScrollAmount(),
    invalidateOnRefresh: true,
  },
});

// dishes tilt while travelling
document.querySelectorAll('.dish').forEach((dish) => {
  gsap.fromTo(dish, { rotation: 2.2, y: 30 }, {
    rotation: -2.2, y: -10, ease: 'none',
    scrollTrigger: {
      trigger: dish,
      containerAnimation: menuTween,
      start: 'left right', end: 'right left',
      scrub: true,
    },
  });
});

/* ────────── craft images: inner parallax + clip reveal ────────── */
document.querySelectorAll('[data-parallax-img]').forEach((fig) => {
  const img = fig.querySelector('img');
  gsap.fromTo(fig, { clipPath: 'inset(12% 8% 12% 8%)' }, {
    clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'power3.out',
    scrollTrigger: { trigger: fig, start: 'top 80%' },
  });
  gsap.fromTo(img, { yPercent: -12 }, {
    yPercent: 4, ease: 'none',
    scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: true },
  });
});

/* ────────── quote mark pop ────────── */
gsap.from('.quote__mark', {
  scale: 0, rotation: -20, duration: 1, ease: 'back.out(2)',
  scrollTrigger: { trigger: '.quote', start: 'top 70%' },
});

/* ────────── footer giant text ────────── */
document.querySelectorAll('[data-footer-line]').forEach((line) => {
  gsap.from(line, {
    yPercent: 100, duration: 1.2, ease: 'power4.out',
    scrollTrigger: { trigger: '.footer', start: 'top 85%' },
  });
});

/* ────────── anchor links via lenis ────────── */
document.querySelectorAll('a[href^="#"]').forEach((a) => {
  a.addEventListener('click', (e) => {
    const target = document.querySelector(a.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target, { offset: 0, duration: 1.6 });
  });
});

/* ────────── refresh after images load ────────── */
window.addEventListener('load', () => ScrollTrigger.refresh());
