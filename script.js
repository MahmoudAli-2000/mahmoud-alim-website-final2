document.documentElement.classList.add('js');

// Preloader
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => document.getElementById('preloader').classList.add('done'), 250);
});
// Safety: never trap the user behind the preloader
setTimeout(() => document.getElementById('preloader').classList.add('done'), 1500);

// Reveal on scroll
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

// Stagger siblings that share a grid
document.querySelectorAll('.cards, .why-list').forEach((grid) => {
  Array.from(grid.children).forEach((child, i) => {
    child.style.transitionDelay = (i * 70) + 'ms';
  });
});

// Nav state + scroll progress + back-to-top
const nav = document.getElementById('nav');
const progress = document.getElementById('scrollProgress');
const toTop = document.getElementById('toTop');
let ticking = false;
let maxScroll = 0;
function calcMax() { maxScroll = document.documentElement.scrollHeight - window.innerHeight; }
calcMax();
window.addEventListener('resize', calcMax, { passive: true });
window.addEventListener('load', calcMax);
function onScroll() {
  const y = window.scrollY;
  nav.classList.toggle('scrolled', y > 10);
  progress.style.transform = 'scaleX(' + (maxScroll > 0 ? Math.min(1, y / maxScroll) : 0) + ')';
  toTop.classList.toggle('show', y > 500);
  ticking = false;
}
window.addEventListener('scroll', () => {
  if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
}, { passive: true });
onScroll();

toTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// Mobile menu
const toggle = document.getElementById('navToggle');
const links = document.getElementById('navLinks');
toggle.addEventListener('click', () => {
  const open = links.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});
links.querySelectorAll('a').forEach((a) => {
  a.addEventListener('click', () => {
    links.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
  });
});

// Accordion
document.querySelectorAll('.acc-item').forEach((item) => {
  const head = item.querySelector('.acc-head');
  const body = item.querySelector('.acc-body');
  head.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.acc-item.open').forEach((other) => {
      other.classList.remove('open');
      other.querySelector('.acc-body').style.maxHeight = null;
      other.querySelector('.acc-head').setAttribute('aria-expanded', 'false');
    });
    if (!isOpen) {
      item.classList.add('open');
      body.style.maxHeight = body.scrollHeight + 'px';
      head.setAttribute('aria-expanded', 'true');
    }
  });
});

// Card tilt (desktop pointers only)
if (window.matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('.tilt').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = 'perspective(800px) rotateX(' + (-y * 6) + 'deg) rotateY(' + (x * 6) + 'deg) translateY(-4px)';
    });
    card.addEventListener('mouseleave', () => { card.style.transform = ''; });
  });

  // Hero emblem parallax
  const emblem = document.getElementById('heroEmblem');
  const hero = document.querySelector('.hero');
  hero.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 14;
    const y = (e.clientY / window.innerHeight - 0.5) * 10;
    emblem.style.transform = 'translate(' + x + 'px,' + y + 'px)';
  });
}

// Hero particles (gold dust), paused when hero is off-screen
(function () {
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  let w, h, dots, running = false, raf;

  function resize() {
    w = canvas.width = canvas.offsetWidth * devicePixelRatio;
    h = canvas.height = canvas.offsetHeight * devicePixelRatio;
  }

  function init() {
    const count = Math.min(55, Math.floor(canvas.offsetWidth / 18));
    dots = Array.from({ length: count }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      r: (Math.random() * 1.6 + 0.5) * devicePixelRatio,
      vx: (Math.random() - 0.5) * 0.22 * devicePixelRatio,
      vy: (Math.random() - 0.5) * 0.22 * devicePixelRatio,
      a: Math.random() * 0.5 + 0.15
    }));
  }

  function step() {
    if (!running) return;
    ctx.clearRect(0, 0, w, h);
    dots.forEach((d) => {
      d.x += d.vx; d.y += d.vy;
      if (d.x < 0 || d.x > w) d.vx *= -1;
      if (d.y < 0 || d.y > h) d.vy *= -1;
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(231, 197, 90,' + d.a + ')';
      ctx.fill();
    });
    raf = requestAnimationFrame(step);
  }

  function start() { if (!running) { running = true; step(); } }
  function stop() { running = false; cancelAnimationFrame(raf); }

  resize(); init(); start();

  window.addEventListener('resize', () => { resize(); init(); }, { passive: true });
  new IntersectionObserver((entries) => {
    entries[0].isIntersecting ? start() : stop();
  }).observe(canvas);
  document.addEventListener('visibilitychange', () => {
    document.hidden ? stop() : start();
  });
})();

// Footer year
document.getElementById('year').textContent = new Date().getFullYear();

// Custom gold sparkle cursor (desktop pointers only)
(function () {
  if (!window.matchMedia('(pointer: fine)').matches) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.documentElement.classList.add('cursor-on');

  const canvas = document.createElement('canvas');
  canvas.className = 'cursor-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  document.body.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  let w, h;
  function resize() {
    w = canvas.width = innerWidth * devicePixelRatio;
    h = canvas.height = innerHeight * devicePixelRatio;
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  const mouse = { x: -100, y: -100 };
  const dot = { x: -100, y: -100 };
  const ring = { x: -100, y: -100, r: 10, target: 10 };
  const stars = [];
  let lastSpawn = 0;

  function spawnStar(x, y, burst) {
    if (stars.length > 130) stars.shift();
    stars.push({
      x: x + (Math.random() - 0.5) * 10,
      y: y + (Math.random() - 0.5) * 10,
      vx: (Math.random() - 0.5) * (burst ? 1.6 : 0.5),
      vy: (Math.random() - 0.5) * (burst ? 1.6 : 0.5) - 0.3,
      life: 1,
      decay: Math.random() * 0.02 + 0.012,
      size: Math.random() * 4 + 2,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.06,
      tw: Math.random() * Math.PI * 2
    });
  }

  window.addEventListener('mousemove', (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    const now = performance.now();
    if (now - lastSpawn > 24) {
      spawnStar(e.clientX, e.clientY, false);
      if (Math.random() < 0.3) spawnStar(e.clientX, e.clientY, false);
      lastSpawn = now;
    }
  }, { passive: true });

  // Burst of stars on click
  window.addEventListener('mousedown', (e) => {
    for (let i = 0; i < 10; i++) spawnStar(e.clientX, e.clientY, true);
  }, { passive: true });

  // Grow the ring over interactive elements
  document.addEventListener('mouseover', (e) => {
    ring.target = e.target.closest('a, button, .card, .acc-head, summary') ? 22 : 10;
  }, { passive: true });

  function drawStar(s) {
    const twinkle = 0.65 + 0.35 * Math.sin(s.tw + s.life * 14);
    const r = s.size * s.life * twinkle * devicePixelRatio;
    if (r <= 0.2) return;
    ctx.save();
    ctx.translate(s.x * devicePixelRatio, s.y * devicePixelRatio);
    ctx.rotate(s.rot);
    ctx.globalAlpha = Math.max(s.life * twinkle, 0);
    ctx.fillStyle = '#e7c55a';
    ctx.shadowColor = 'rgba(231, 197, 90, 0.8)';
    ctx.shadowBlur = 6 * devicePixelRatio;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(0, 0, r, 0);
    ctx.quadraticCurveTo(0, 0, 0, r);
    ctx.quadraticCurveTo(0, 0, -r, 0);
    ctx.quadraticCurveTo(0, 0, 0, -r);
    ctx.fill();
    ctx.restore();
  }

  function frame() {
    ctx.clearRect(0, 0, w, h);

    for (let i = stars.length - 1; i >= 0; i--) {
      const s = stars[i];
      s.x += s.vx; s.y += s.vy; s.rot += s.vr; s.life -= s.decay;
      if (s.life <= 0) { stars.splice(i, 1); continue; }
      drawStar(s);
    }

    // gold dot follows fast, ring trails behind
    dot.x += (mouse.x - dot.x) * 0.5;
    dot.y += (mouse.y - dot.y) * 0.5;
    ring.x += (mouse.x - ring.x) * 0.18;
    ring.y += (mouse.y - ring.y) * 0.18;
    ring.r += (ring.target - ring.r) * 0.2;

    const dpr = devicePixelRatio;
    ctx.globalAlpha = 1;
    ctx.beginPath();
    ctx.arc(ring.x * dpr, ring.y * dpr, ring.r * dpr, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(201, 162, 39, 0.85)';
    ctx.lineWidth = 1.5 * dpr;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(dot.x * dpr, dot.y * dpr, 3.5 * dpr, 0, Math.PI * 2);
    ctx.fillStyle = '#f6e39a';
    ctx.shadowColor = 'rgba(231, 197, 90, 0.9)';
    ctx.shadowBlur = 10 * dpr;
    ctx.fill();
    ctx.shadowBlur = 0;

    requestAnimationFrame(frame);
  }
  frame();
})();

// Magnetic gold buttons (desktop pointers only)
if (window.matchMedia('(pointer: fine)').matches) {
  document.querySelectorAll('.btn-gold, .btn-ghost').forEach((b) => {
    b.addEventListener('mousemove', (e) => {
      const r = b.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) * 0.18;
      const y = (e.clientY - r.top - r.height / 2) * 0.28;
      b.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    });
    b.addEventListener('mouseleave', () => { b.style.transform = ''; });
  });
}

// Testimonials slider
(function () {
  const slides = document.querySelectorAll('.testi-slide');
  const dotsBox = document.getElementById('testiDots');
  if (!slides.length || !dotsBox) return;
  let i = 0, timer;
  const dots = Array.from(slides).map((_, n) => {
    const b = document.createElement('button');
    b.setAttribute('aria-label', 'رأي ' + (n + 1));
    b.addEventListener('click', () => { show(n); restart(); });
    dotsBox.appendChild(b);
    return b;
  });
  function show(n) {
    i = n;
    slides.forEach((s, k) => s.classList.toggle('active', k === n));
    dots.forEach((d, k) => d.classList.toggle('on', k === n));
  }
  function restart() { clearInterval(timer); timer = setInterval(() => show((i + 1) % slides.length), 6000); }
  show(0); restart();
})();

// Hero photo parallax
(function () {
  const bg = document.getElementById('heroBg');
  if (!bg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  let tick = false;
  function upd() { const y = window.scrollY; if (y < window.innerHeight * 1.3) bg.style.transform = 'translate3d(0,' + (y * 0.35) + 'px,0)'; tick = false; }
  window.addEventListener('scroll', () => { if (!tick) { requestAnimationFrame(upd); tick = true; } }, { passive: true });
})();

// Gallery lightbox
(function () {
  const items = Array.from(document.querySelectorAll('.g-item'));
  const lb = document.getElementById('lightbox');
  if (!items.length || !lb) return;
  const img = document.getElementById('lbImg');
  let cur = 0;
  function show(n) {
    cur = (n + items.length) % items.length;
    const src = items[cur].querySelector('img');
    img.src = src.src; img.alt = src.alt;
  }
  function open(n) { show(n); lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); }
  function close() { lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); }
  items.forEach((b, i) => b.addEventListener('click', () => open(i)));
  document.getElementById('lbClose').addEventListener('click', close);
  document.getElementById('lbNext').addEventListener('click', () => show(cur - 1));
  document.getElementById('lbPrev').addEventListener('click', () => show(cur + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) close(); });
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') close();
    if (e.key === 'ArrowLeft') show(cur + 1);
    if (e.key === 'ArrowRight') show(cur - 1);
  });
})();

// Theme toggle (light / dark), remembered
(function () {
  const btn = document.getElementById('themeToggle');
  const root = document.documentElement;
  if (!btn) return;
  btn.addEventListener('click', () => {
    const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });
})();
