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
    var leave = function () {
      if (introDone || introEl.classList.contains('leaving')) return;
      introEl.classList.add('leaving');
      setTimeout(endIntro, 600);
    };
    introEl.addEventListener('click', leave);

    var bootIntro = function () {
      introEl.classList.add('play');
      setTimeout(leave, 1500); /* auto: appear, glow, zoom into the screen, then hero */
    };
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
    var glow = document.createElement('div');
    glow.className = 'cursor-glow';
    document.body.appendChild(ring);
    document.body.appendChild(dot);
    document.body.appendChild(glow);

    var tx = window.innerWidth / 2, ty = window.innerHeight / 2;
    var rx = tx, ry = ty;
    var gx = tx, gy = ty;

    document.addEventListener('mousemove', function (e) {
      tx = e.clientX; ty = e.clientY;
      dot.style.transform = 'translate3d(' + tx + 'px,' + ty + 'px,0)';
      var hot = e.target.closest && e.target.closest('a, button, .card, .piece, .cta, .mail');
      ring.classList.toggle('is-big', !!hot);
    }, { passive: true });

    document.addEventListener('mousedown', function () { ring.classList.add('is-down'); });
    document.addEventListener('mouseup', function () { ring.classList.remove('is-down'); });
    document.addEventListener('mouseleave', function () { ring.style.opacity = '0'; dot.style.opacity = '0'; glow.style.opacity = '0'; });
    document.addEventListener('mouseenter', function () { ring.style.opacity = '1'; dot.style.opacity = '1'; glow.style.opacity = '1'; });

    (function loop() {
      rx += (tx - rx) * 0.16;
      ry += (ty - ry) * 0.16;
      gx += (tx - gx) * 0.07;
      gy += (ty - gy) * 0.07;
      ring.style.transform = 'translate3d(' + rx.toFixed(2) + 'px,' + ry.toFixed(2) + 'px,0)';
      glow.style.transform = 'translate3d(' + gx.toFixed(2) + 'px,' + gy.toFixed(2) + 'px,0)';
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

  /* ---------------------------------------------------------- portrait: 3D depth (frame back, cut-out forward, light on top) */
  (function () {
    var port = document.querySelector('.portrait');
    if (!port) return;
    var tilt = port.querySelector('.tilt');
    if (!tilt) return;
    var pic = port.querySelector('picture');
    var sheen = port.querySelector('.sheen');
    var tx = 0, ty = 0, cx = 0, cy = 0, lastMove = 0;

    function aim(e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;   /* touch scrolling must not tilt it */
      var r = port.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth * 0.5)));
      ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight * 0.5)));
      lastMove = performance.now();
    }
    document.addEventListener('pointermove', aim, { passive: true });
    document.documentElement.addEventListener('mouseleave', function () { tx = 0; ty = 0; lastMove = 0; });

    function frame(now) {
      if (!lastMove || now - lastMove > 2600) {   /* resting pointer: keep a slow float */
        tx = 0.34 * Math.sin(now / 2700);
        ty = 0.24 * Math.sin(now / 3300 + 1.2);
      }
      cx += (tx - cx) * 0.08;
      cy += (ty - cy) * 0.08;
      tilt.style.transform = 'rotateX(' + (-cy * 12).toFixed(2) + 'deg) rotateY(' + (-cx * 14).toFixed(2) + 'deg)';
      if (pic) pic.style.transform = 'translate3d(' + (cx * 10).toFixed(1) + 'px,' + (cy * 8).toFixed(1) + 'px,44px) scale(.9602)';
      if (sheen) sheen.style.transform = 'translateZ(60px) translate3d(' + (cx * 34).toFixed(1) + 'px,' + (cy * 26).toFixed(1) + 'px,0)';
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();

  /* ---------------------------------------------------------- star: wave sweeps across the page, JS-driven so no browser/OS setting can disable it */
  (function () {
    var star = document.querySelector('.hs1');
    if (!star) return;
    var W = window.innerWidth, H = window.innerHeight;
    window.addEventListener('resize', function () { W = window.innerWidth; H = window.innerHeight; });
    var ORBIT = 5200;           /* ms per lap around the hero */
    var t0 = performance.now();
    function frame(now) {
      /* big ellipse around the hero content (name + portrait), passing above and below */
      var cx = W * 0.47, cy = H * 0.47;
      var rx = W * 0.40, ry = H * 0.42;
      var a = now * Math.PI * 2 / ORBIT;
      var x = cx + rx * Math.cos(a);
      var y = cy + ry * Math.sin(a);
      /* banking: tilt along the direction of flight */
      var vx = -rx * Math.sin(a), vy = ry * Math.cos(a);
      var rot = Math.atan2(vy, vx) * 0.22;
      var breathe = 1 + 0.07 * Math.sin(now * Math.PI * 2 / 3800);
      var twinkle = 0.88 + 0.12 * Math.sin(now * Math.PI * 2 / 2900 + 1.3);
      star.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0) rotate(' + rot.toFixed(3) + 'rad) scale(' + breathe.toFixed(3) + ')';
      star.style.opacity = twinkle.toFixed(3);
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  })();

  /* ---------------------------------------------------------- year */
  [].forEach.call(document.querySelectorAll('[data-year]'), function (y) {
    y.textContent = new Date().getFullYear();
  });
})();
