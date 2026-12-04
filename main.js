(function () {
  var reduced = false; /* owner request: always animate (previously honored prefers-reduced-motion) */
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
      var perChar = h.classList.contains('name');
      if (perChar) {
        h.innerHTML = words.map(function (w, i) {
          var chars = w.split('').map(function (c, k) {
            var d = 90 + i * 90 + k * 21;
            return '<span class="c"><span class="ci" style="transition-delay:' + d + 'ms">' + c + '</span></span>';
          }).join('');
          return '<span class="w">' + chars + '</span>';
        }).join('<span class="sp"> </span>');
      } else {
        h.innerHTML = words.map(function (w, i) {
          return '<span class="w"><span class="wi" style="transition-delay:' + (140 + i * 95) + 'ms">' + w + '</span></span>';
        }).join(' ');
      }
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
    var bigName = document.querySelector('h1.name');
    if (bigName) {
      var setShine = function () {
        var hr = bigName.getBoundingClientRect();
        [].forEach.call(bigName.querySelectorAll('.ci'), function (c) {
          c.style.setProperty('--x', (c.getBoundingClientRect().left - hr.left).toFixed(1) + 'px');
          c.style.setProperty('--W', hr.width.toFixed(1) + 'px');
        });
      };
      setTimeout(function () { setShine(); bigName.classList.add('shining'); }, 1500);
      window.addEventListener('resize', setShine);
    }
  }

  /* ---------------------------------------------------------- welcome gate (click to enter) */
  var introEl = document.getElementById('intro');
  var introActive = !!(introEl && !doc.classList.contains('no-intro'));
  if (introEl && !introActive && introEl.parentNode) introEl.parentNode.removeChild(introEl);

  if (introActive) {
    var introDone = false;
    var endIntro = function () {
      if (introDone) return;
      introDone = true;
      try { sessionStorage.setItem('ak_intro', '1'); } catch (e) {}
      introEl.classList.add('gone');
      start();
      setTimeout(function () { if (introEl.parentNode) introEl.parentNode.removeChild(introEl); }, 750);
    };
    introEl.addEventListener('click', function () {
      if (introDone) return;
      introEl.classList.add('leaving');
      setTimeout(endIntro, 320);
    });

    /* orbiting streak around the pill border: JS-driven stadium path, always animating */
    (function () {
      var pill = introEl.querySelector('.welcome-pill');
      if (!pill) return;
      var svg = pill.querySelector('.pill-streak');
      var glow = svg.querySelector('.streak-glow');
      var core = svg.querySelector('.streak-core');
      var head = svg.querySelector('.streak-head');
      var W = 0, H = 0, r = 0, straight = 0, P = 1;
      var PAD = 2;
      function layout() {
        W = pill.offsetWidth; H = pill.offsetHeight;
        if (!W || !H) return;
        svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
        var w = W - PAD * 2, h = H - PAD * 2;
        glow.setAttribute('width', w); glow.setAttribute('height', h);
        core.setAttribute('width', w); core.setAttribute('height', h);
        r = h / 2;
        straight = Math.max(0, w - 2 * r);
        P = 2 * straight + 2 * Math.PI * r;
      }
      /* point on the stadium (rounded-rect) path at fraction t, matching SVG rect direction (clockwise from top edge) */
      function pointAt(t) {
        var s = t * P;
        if (s < straight) return [PAD + r + s, PAD];                       /* top edge, left to right */
        s -= straight;
        var arc = Math.PI * r;
        if (s < arc) { var a = -Math.PI / 2 + (s / arc) * Math.PI; return [PAD + r + straight + r * Math.cos(a), PAD + r + r * Math.sin(a)]; } /* right cap */
        s -= arc;
        if (s < straight) return [PAD + r + straight - s, PAD + 2 * r];    /* bottom edge, right to left */
        s -= straight;
        var a2 = Math.PI / 2 + (s / arc) * Math.PI;
        return [PAD + r + r * Math.cos(a2), PAD + r + r * Math.sin(a2)];   /* left cap */
      }
      var PERIOD = 5200; /* ms per orbit */
      var t0 = null;
      function tick(now) {
        if (introDone || !document.body.contains(introEl)) return;
        if (t0 === null) t0 = now;
        var phase = ((now - t0) % PERIOD) / PERIOD * 1000;
        glow.setAttribute('stroke-dashoffset', -phase);
        core.setAttribute('stroke-dashoffset', -phase);
        var hp = pointAt(((phase + 150) % 1000) / 1000);
        head.setAttribute('cx', hp[0]); head.setAttribute('cy', hp[1]);
        requestAnimationFrame(tick);
      }
      layout();
      window.addEventListener('resize', layout);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(layout);
      requestAnimationFrame(tick);
    })();

    var bootIntro = function () { introEl.classList.add('play'); };
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bootIntro);
    } else {
      bootIntro();
    }
  } else {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', start);
    } else {
      start();
    }
    setTimeout(start, 900);
  }


  /* ---------------------------------------------------------- lightbox */
  (function () {
    var lb = document.getElementById('lightbox');
    if (!lb) return;
    var pieces = [].slice.call(document.querySelectorAll('.piece[data-full]'));
    if (!pieces.length) return;
    var img = lb.querySelector('.lb-img');
    var num = lb.querySelector('.lb-num');
    var cap = lb.querySelector('.lb-cap');
    var i = 0, lastFocus = null;

    function render(n) {
      i = (n + pieces.length) % pieces.length;
      var p = pieces[i];
      img.src = p.getAttribute('data-full');
      img.alt = p.getAttribute('data-cap') || '';
      num.textContent = String(i + 1).padStart(2, '0') + ' / ' + String(pieces.length).padStart(2, '0');
      cap.textContent = p.getAttribute('data-cap') || '';
    }
    function open(n) {
      lastFocus = document.activeElement;
      render(n);
      lb.classList.add('open');
      lb.setAttribute('aria-hidden', 'false');
      document.body.classList.add('lb-open');
      lb.querySelector('.lb-close').focus();
    }
    function close() {
      lb.classList.remove('open');
      lb.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('lb-open');
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }

    pieces.forEach(function (p, n) {
      p.addEventListener('click', function () { open(n); });
      p.setAttribute('tabindex', '0');
      p.setAttribute('role', 'button');
      p.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(n); }
      });
    });
    lb.querySelector('.lb-close').addEventListener('click', close);
    lb.querySelector('.lb-prev').addEventListener('click', function () { render(i - 1); });
    lb.querySelector('.lb-next').addEventListener('click', function () { render(i + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) close(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowRight') render(i + 1);
      else if (e.key === 'ArrowLeft') render(i - 1);
    });

    var sx = 0, sy = 0;
    lb.addEventListener('touchstart', function (e) {
      sx = e.touches[0].clientX; sy = e.touches[0].clientY;
    }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - sx;
      var dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) render(i + (dx < 0 ? 1 : -1));
    }, { passive: true });
  })();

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

  /* ---------------------------------------------------------- portrait tilt */
  if (fine && !reduced) {
    var port = document.querySelector('.portrait');
    var tilt = port && port.querySelector('.tilt');
    if (tilt) {
      var tf = null, ttx = 0, tty = 0;
      port.addEventListener('pointermove', function (e) {
        var r = port.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width - 0.5;
        var py = (e.clientY - r.top) / r.height - 0.5;
        ttx = -py * 9; tty = px * 11;
        if (!tf) tf = requestAnimationFrame(function () {
          tf = null;
          tilt.style.transform = 'rotateX(' + ttx.toFixed(2) + 'deg) rotateY(' + tty.toFixed(2) + 'deg)';
        });
      });
      port.addEventListener('pointerleave', function () { tilt.style.transform = ''; });
    }
  }

  /* ---------------------------------------------------------- star: drift-and-dart wander, JS-driven so no browser/OS setting can disable it */
  (function () {
    var star = document.querySelector('.hs1');
    if (!star) return;
    var W = window.innerWidth, H = window.innerHeight;
    window.addEventListener('resize', function () { W = window.innerWidth; H = window.innerHeight; });

    var px = W * 0.5, py = H * 0.42;            /* current position */
    var tx = px, ty = py;                        /* drift target */
    var rot = 0;                                 /* current settle rotation */
    var mode = 'drift';
    var dartFrom = null, dartTo = null, dartT0 = 0, DART_MS = 950;
    var nextDartAt = performance.now() + 9000 + Math.random() * 6000;
    var wpT0 = performance.now();

    function rand(a, b) { return a + Math.random() * (b - a); }
    function pickWaypoint() {
      tx = Math.min(Math.max(px + rand(-0.22, 0.22) * W, W * 0.08), W * 0.92);
      ty = Math.min(Math.max(py + rand(-0.16, 0.16) * H, H * 0.14), H * 0.74);
      wpT0 = performance.now();
    }
    function pickDartTarget() {
      /* far side of the page, like the star whipping to a new spot in the reference */
      var farX = px < W / 2 ? rand(0.62, 0.88) * W : rand(0.12, 0.38) * W;
      return [farX, rand(0.18, 0.68) * H];
    }
    function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    pickWaypoint();

    function frame(now) {
      var breathe = 1 + 0.09 * Math.sin(now * Math.PI * 2 / 4500);
      var twinkle = 0.88 + 0.12 * Math.sin(now * Math.PI * 2 / 3100 + 1.3);
      var blur = 0, sx = breathe, sy = breathe, targetRot = 0, op = twinkle;

      if (mode === 'drift') {
        /* slow smooth wander toward the waypoint */
        px += (tx - px) * 0.0035;
        py += (ty - py) * 0.0035;
        if (now >= nextDartAt) {
          mode = 'dart';
          dartFrom = [px, py];
          dartTo = pickDartTarget();
          dartT0 = now;
        } else if (now - wpT0 > 6000 || Math.hypot(tx - px, ty - py) < 30) {
          pickWaypoint();
        }
      } else {
        var t = (now - dartT0) / DART_MS;
        if (t >= 1) {
          px = dartTo[0]; py = dartTo[1];
          mode = 'drift';
          nextDartAt = now + 9000 + Math.random() * 7000;
          pickWaypoint();
        } else {
          var e = easeInOutCubic(t);
          px = dartFrom[0] + (dartTo[0] - dartFrom[0]) * e;
          py = dartFrom[1] + (dartTo[1] - dartFrom[1]) * e;
          /* motion blur + stretch along the direction of travel, peaking mid-dart */
          var dx = dartTo[0] - dartFrom[0], dy = dartTo[1] - dartFrom[1];
          targetRot = Math.atan2(dy, dx);
          var pulse = Math.sin(Math.PI * t);
          blur = 6 * pulse;
          sx = breathe * (1 + 0.65 * pulse);
          sy = breathe * (1 - 0.32 * pulse);
          op = twinkle * (1 - 0.25 * pulse);
        }
      }
      /* ease rotation toward the dart direction (and back to 0 after) */
      var dr = targetRot - rot;
      while (dr > Math.PI) dr -= Math.PI * 2;
      while (dr < -Math.PI) dr += Math.PI * 2;
      rot += dr * (mode === 'dart' ? 0.22 : 0.045);

      star.style.transform = 'translate3d(' + px.toFixed(1) + 'px,' + py.toFixed(1) + 'px,0) rotate(' + rot.toFixed(3) + 'rad) scale(' + sx.toFixed(3) + ',' + sy.toFixed(3) + ')';
      star.style.filter = blur > 0.05 ? 'blur(' + blur.toFixed(1) + 'px)' : 'none';
      star.style.opacity = op.toFixed(3);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();

  /* ---------------------------------------------------------- year */
  [].forEach.call(document.querySelectorAll('[data-year]'), function (y) {
    y.textContent = new Date().getFullYear();
  });
})();
