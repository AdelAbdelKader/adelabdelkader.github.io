(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var doc = document.documentElement;

  var curtain = document.querySelector('.curtain');
  var progress = document.querySelector('.progress i');

  /* ---------------------------------------------------------- load choreography */
  function splitHero() {
    var heads = document.querySelectorAll('[data-split]');
    [].forEach.call(heads, function (h) {
      if (h.dataset.splitDone) return;
      var words = h.textContent.trim().split(/\s+/);
      h.innerHTML = words.map(function (w, i) {
        return '<span class="w"><span class="wi" style="transition-delay:' + (140 + i * 95) + 'ms">' + w + '</span></span>';
      }).join(' ');
      h.dataset.splitDone = '1';
    });
  }

  var started = false;
  function start() {
    if (started) return;
    started = true;
    splitHero();
    var nav = document.querySelector('.nav');
    var hero = document.querySelector('.hero, .proj-head');
    setTimeout(function () { if (curtain) curtain.classList.add('gone'); }, 80);
    setTimeout(function () { if (nav) nav.classList.add('in'); }, 200);
    setTimeout(function () {
      [].forEach.call(document.querySelectorAll('[data-split]'), function (h) { h.classList.add('in'); });
      if (hero) hero.classList.add('in');
    }, 180);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
  setTimeout(start, 900);

  /* ---------------------------------------------------------- nav backdrop */
  var navEl = document.querySelector('.nav');
  function navState() {
    if (!navEl) return;
    navEl.classList.toggle('scrolled', window.scrollY > 36);
  }
  navState();
  window.addEventListener('scroll', navState, { passive: true });

  /* ---------------------------------------------------------- page transitions */
  function leaveTo(href) {
    document.body.classList.add('is-leaving');
    if (curtain) curtain.classList.remove('gone');
    setTimeout(function () { location.href = href; }, reduced ? 0 : 420);
  }

  document.addEventListener('click', function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    var a = e.target.closest ? e.target.closest('a') : null;
    if (!a) return;
    var href = a.getAttribute('href') || '';
    if (!href || a.target === '_blank' || a.hasAttribute('download')) return;
    if (href.charAt(0) === '#' || !/\.html(\?|#|$)/.test(href)) return;
    if (a.host && a.host !== location.host) return;
    e.preventDefault();
    leaveTo(href);
  });

  window.addEventListener('pageshow', function (e) {
    document.body.classList.remove('is-leaving');
    if (curtain) curtain.classList.add('gone');
    if (e.persisted) start();
  });

  /* ---------------------------------------------------------- scroll reveals */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.06 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  function sweep() {
    var vh = window.innerHeight || 800;
    [].forEach.call(document.querySelectorAll('.reveal:not(.in)'), function (el) {
      var r = el.getBoundingClientRect();
      if (r.top < vh * 0.95 && r.bottom > -50) el.classList.add('in');
    });
  }
  setTimeout(sweep, 600);
  window.addEventListener('scroll', sweep, { passive: true });
  window.addEventListener('resize', sweep);

  /* ---------------------------------------------------------- scroll motion */
  var heroIn = document.querySelector('.hero-in');
  var px = [].slice.call(document.querySelectorAll('[data-parallax]'));
  var ticking = false;

  function update() {
    var vh = window.innerHeight || 800;
    var y = window.pageYOffset || doc.scrollTop || 0;
    var max = doc.scrollHeight - vh;

    if (progress) progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, Math.max(0, y / max)) : 0) + ')';

    if (!reduced) {
      if (heroIn && y < vh * 1.4) {
        heroIn.style.transform = 'translate3d(0,' + (y * 0.12).toFixed(1) + 'px,0)';
        heroIn.style.opacity = Math.max(0, 1 - y / (vh * 0.85)).toFixed(3);
      }
      px.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -240 || r.top > vh + 240) return;
        var speed = parseFloat(el.getAttribute('data-parallax')) || 0.08;
        var offset = (r.top + r.height / 2 - vh / 2) * -speed;
        el.style.transform = 'translate3d(0,' + offset.toFixed(2) + 'px,0)';
      });
    }
    ticking = false;
  }

  function requestTick() {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }
  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', requestTick);
  update();

  /* ---------------------------------------------------------- custom cursor */
  if (fine && !reduced) {
    doc.classList.add('has-cursor');
    var ring = document.createElement('div');
    ring.className = 'cursor';
    var dot = document.createElement('div');
    dot.className = 'cursor-dot';
    document.body.appendChild(ring);
    document.body.appendChild(dot);

    var tx = window.innerWidth / 2, ty = window.innerHeight / 2;
    var rx = tx, ry = ty;

    document.addEventListener('mousemove', function (e) {
      tx = e.clientX; ty = e.clientY;
      dot.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0)';
      var hot = e.target.closest && e.target.closest('a, button, .card, .piece, .cta, .mail');
      ring.classList.toggle('is-big', !!hot);
    }, { passive: true });

    document.addEventListener('mousedown', function () { ring.classList.add('is-down'); });
    document.addEventListener('mouseup', function () { ring.classList.remove('is-down'); });
    document.addEventListener('mouseleave', function () { ring.style.opacity = '0'; dot.style.opacity = '0'; });
    document.addEventListener('mouseenter', function () { ring.style.opacity = '1'; dot.style.opacity = '1'; });

    (function loop() {
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      ring.style.transform = 'translate3d(' + rx.toFixed(2) + 'px,' + ry.toFixed(2) + 'px,0)';
      requestAnimationFrame(loop);
    })();
  }

  /* ---------------------------------------------------------- magnetic controls */
  if (fine && !reduced) {
    [].forEach.call(document.querySelectorAll('[data-magnetic]'), function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var mx = (e.clientX - r.left - r.width / 2) / (r.width / 2 || 1);
        var my = (e.clientY - r.top - r.height / 2) / (r.height / 2 || 1);
        el.style.transform = 'translate3d(' + (mx * 7).toFixed(2) + 'px,' + (my * 9).toFixed(2) + 'px,0)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });
  }

  /* ---------------------------------------------------------- year */
  [].forEach.call(document.querySelectorAll('[data-year]'), function (y) {
    y.textContent = new Date().getFullYear();
  });
})();
