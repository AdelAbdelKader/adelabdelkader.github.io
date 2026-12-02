
(function () {
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- hero word split + load choreography
  function splitHero() {
    var h = document.querySelector('[data-split]');
    if (!h) return;
    var words = h.textContent.trim().split(/\s+/);
    h.innerHTML = words.map(function (w, i) {
      return '<span class="w"><span class="wi" style="transition-delay:' + (120 + i * 90) + 'ms">' + w + '</span></span>';
    }).join(' ');
  }

  var started = false;
  function start() {
    if (started) return;
    started = true;
    splitHero();
    var curtain = document.querySelector('.curtain');
    var nav = document.querySelector('.nav');
    var hero = document.querySelector('.hero');
    setTimeout(function () { if (curtain) curtain.classList.add('gone'); }, 120);
    setTimeout(function () { if (nav) nav.classList.add('in'); }, 260);
    setTimeout(function () {
      var h = document.querySelector('[data-split]');
      if (h) h.classList.add('in');
      if (hero) hero.classList.add('in');
    }, 220);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }
  setTimeout(start, 900); // never wait on slow fonts/images to reveal the page

  // ---- scroll reveals
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('in'); });
  }

  // safety sweep: anything already on screen gets revealed even if the observer
  // never fires (old browsers, odd embedders, capture tools)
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

  // ---- parallax
  var px = [].slice.call(document.querySelectorAll('[data-parallax]'));
  if (px.length && !reduced) {
    var ticking = false;
    var update = function () {
      var vh = window.innerHeight;
      px.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.bottom < -200 || r.top > vh + 200) return;
        var speed = parseFloat(el.getAttribute('data-parallax')) || 0.08;
        var offset = (r.top + r.height / 2 - vh / 2) * -speed;
        el.style.transform = 'translate3d(0,' + offset.toFixed(2) + 'px,0)';
      });
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  // ---- year
  var y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();
})();
