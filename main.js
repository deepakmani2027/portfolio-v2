/* =========================================================
   Deepak Mani — portfolio behaviour
   Small, dependency-free. Everything degrades gracefully.
   ========================================================= */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ── footer year ─────────────────────────────────────── */
  var year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();

  /* ── nav: stuck state + reading progress ─────────────── */
  var nav = document.getElementById('nav');
  var progress = document.getElementById('progress');
  var ticking = false;

  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      var y = window.scrollY || window.pageYOffset;
      if (nav) nav.classList.toggle('is-stuck', y > 24);
      if (progress) {
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var pct = max > 0 ? Math.min(100, (y / max) * 100) : 0;
        progress.style.width = pct.toFixed(2) + '%';
      }
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ── reveal on scroll ────────────────────────────────── */
  var revealables = document.querySelectorAll('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    Array.prototype.forEach.call(revealables, function (el) { el.classList.add('is-in'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    Array.prototype.forEach.call(revealables, function (el) { revealObserver.observe(el); });
  }

  /* ── active nav link ─────────────────────────────────── */
  var sectionIds = ['work', 'card', 'about', 'contact'];
  var navLinks = {};
  sectionIds.forEach(function (id) {
    var link = document.querySelector('.nav__links a[href="#' + id + '"]');
    if (link) navLinks[id] = link;
  });

  if ('IntersectionObserver' in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var link = navLinks[entry.target.id];
        if (!link) return;
        if (entry.isIntersecting) {
          Object.keys(navLinks).forEach(function (id) { navLinks[id].classList.remove('is-active'); });
          link.classList.add('is-active');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    sectionIds.forEach(function (id) {
      var section = document.getElementById(id);
      if (section) sectionObserver.observe(section);
    });
  }

  /* ── 3D card: tilt, glare, flip ──────────────────────── */
  var wrap = document.querySelector('.tilt-wrap');
  var tilt = document.getElementById('tilt');
  var card = document.getElementById('cardBtn');

  if (wrap && tilt && card) {
    var layers = card.querySelectorAll('[data-depth]');
    var targetX = 0, targetY = 0, currentX = 0, currentY = 0, rafId = null;

    function applyTilt() {
      currentX += (targetX - currentX) * 0.12;
      currentY += (targetY - currentY) * 0.12;
      tilt.style.transform = 'rotateX(' + (-currentY * 13).toFixed(2) + 'deg) rotateY(' + (currentX * 17).toFixed(2) + 'deg)';
      Array.prototype.forEach.call(layers, function (el) {
        var d = parseFloat(el.getAttribute('data-depth')) || 0;
        el.style.transform = 'translate3d(' + (currentX * d * 0.55).toFixed(2) + 'px,' + (currentY * d * 0.4).toFixed(2) + 'px,0)';
      });
      if (Math.abs(targetX - currentX) > 0.0005 || Math.abs(targetY - currentY) > 0.0005) {
        rafId = window.requestAnimationFrame(applyTilt);
      } else {
        rafId = null;
      }
    }

    function startTilt() {
      if (rafId === null) rafId = window.requestAnimationFrame(applyTilt);
    }

    function setFromPointer(event) {
      var rect = wrap.getBoundingClientRect();
      var px = (event.clientX - rect.left) / rect.width - 0.5;
      var py = (event.clientY - rect.top) / rect.height - 0.5;
      targetX = Math.max(-0.5, Math.min(0.5, px));
      targetY = Math.max(-0.5, Math.min(0.5, py));
      card.style.setProperty('--gx', ((px + 0.5) * 100).toFixed(1) + '%');
      card.style.setProperty('--gy', ((py + 0.5) * 100).toFixed(1) + '%');
      startTilt();
    }

    function resetTilt() {
      targetX = 0;
      targetY = 0;
      startTilt();
    }

    if (!reduceMotion) {
      wrap.addEventListener('pointermove', function (event) {
        if (event.pointerType === 'touch') return; // let scrolling win on touch
        setFromPointer(event);
      }, { passive: true });
      wrap.addEventListener('pointerleave', resetTilt);
      wrap.addEventListener('pointercancel', resetTilt);

      /* touch: a drag tilts it, a tap still flips it */
      var touchStartX = 0, touchStartY = 0, touchMoved = false;
      wrap.addEventListener('pointerdown', function (event) {
        if (event.pointerType !== 'touch') return;
        touchStartX = event.clientX;
        touchStartY = event.clientY;
        touchMoved = false;
      }, { passive: true });
      wrap.addEventListener('pointermove', function (event) {
        if (event.pointerType !== 'touch') return;
        var dx = event.clientX - touchStartX;
        var dy = event.clientY - touchStartY;
        if (Math.abs(dx) > 8 || Math.abs(dy) > 8) touchMoved = true;
        if (Math.abs(dx) > 24) {
          targetX = Math.max(-0.5, Math.min(0.5, dx / 220));
          targetY = Math.max(-0.5, Math.min(0.5, dy / 220));
          startTilt();
        }
      }, { passive: true });
      wrap.addEventListener('pointerup', function (event) {
        if (event.pointerType !== 'touch') return;
        if (touchMoved) resetTilt();
      }, { passive: true });
    }

    function toggleCard() {
      var flipped = card.classList.toggle('is-flipped');
      card.setAttribute('aria-pressed', flipped ? 'true' : 'false');
      card.setAttribute('aria-label', flipped
        ? 'Card back: email deepakmani664@gmail.com. Activate to flip back.'
        : "Deepak Mani's card. Activate to flip it over and see contact details.");
      if (!flipped) resetTilt();
    }

    card.addEventListener('click', toggleCard);
    card.addEventListener('keydown', function (event) {
      if (event.key === ' ' || event.key === 'Enter') {
        event.preventDefault();
        toggleCard();
      }
    });
  }

  /* ── copy email ──────────────────────────────────────── */
  var copyBtn = document.getElementById('copyBtn');
  var copyLabel = document.getElementById('copyLabel');
  if (copyBtn && copyLabel) {
    var mail = copyBtn.getAttribute('data-mail');
    var timer = null;
    copyBtn.addEventListener('click', function () {
      function done(ok) {
        copyLabel.textContent = ok ? 'Copied ✓' : mail;
        if (ok) {
          clearTimeout(timer);
          timer = setTimeout(function () { copyLabel.textContent = 'Copy address'; }, 2200);
        }
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(mail).then(function () { done(true); }, function () { done(false); });
      } else {
        var input = document.createElement('textarea');
        input.value = mail;
        input.setAttribute('readonly', '');
        input.style.position = 'fixed';
        input.style.opacity = '0';
        document.body.appendChild(input);
        input.select();
        try { done(document.execCommand('copy')); } catch (e) { done(false); }
        document.body.removeChild(input);
      }
    });
  }
})();
