// Scroll story for the homepage.
// 1. Hero: maps scroll progress through the hero runway to --p (0 to 1).
// 2. Floating products and the logo: each .js-s section gets --s, its
//    position relative to the screen centre (-1 above, 0 centred, 1 below).
// 3. Floating products tilt a little with the pointer on desktop.
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var clamp = function (v, lo, hi) { return Math.min(hi, Math.max(lo, v)); };

  // ----- Hero progress -----
  var runway = document.querySelector('.hero3d');
  var stage = runway && runway.querySelector('.hero3d-stage');

  function updateHero() {
    var distance = runway.offsetHeight - stage.offsetHeight;
    if (distance <= 0) return;
    var p = -runway.getBoundingClientRect().top / distance;
    stage.style.setProperty('--p', clamp(p, 0, 1).toFixed(4));
  }

  // ----- Section position -----
  var tracked = [];

  function updateSections() {
    var half = window.innerHeight / 2;
    tracked.forEach(function (el) {
      var r = el.getBoundingClientRect();
      var s = ((r.top + r.height / 2) - half) / (half + r.height / 2);
      el.style.setProperty('--s', clamp(s, -1, 1).toFixed(4));
    });
  }

  // ----- One scroll handler for everything on screen -----
  var ticking = false;
  var listening = false;
  var heroVisible = false;

  function frame() {
    ticking = false;
    if (heroVisible) updateHero();
    updateSections();
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(frame);
  }

  function sync() {
    var needed = heroVisible || tracked.length > 0;
    if (needed && !listening) {
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      listening = true;
      onScroll();
    } else if (!needed && listening) {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      listening = false;
    }
  }

  if (runway && stage) {
    new IntersectionObserver(function (entries) {
      heroVisible = entries[0].isIntersecting;
      sync();
    }).observe(runway);
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var i = tracked.indexOf(entry.target);
      if (entry.isIntersecting && i === -1) tracked.push(entry.target);
      if (!entry.isIntersecting && i !== -1) tracked.splice(i, 1);
    });
    sync();
  });
  document.querySelectorAll('.js-s').forEach(function (el) { observer.observe(el); });

  // ----- Pointer tilt (mouse only) -----
  var zone = document.querySelector('.floatzone');
  if (zone && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var pending = false;
    var mx = 0;
    var my = 0;
    zone.addEventListener('pointermove', function (e) {
      var r = zone.getBoundingClientRect();
      mx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      my = ((e.clientY - r.top) / r.height - 0.5) * 2;
      if (pending) return;
      pending = true;
      requestAnimationFrame(function () {
        pending = false;
        zone.style.setProperty('--mx', mx.toFixed(3));
        zone.style.setProperty('--my', my.toFixed(3));
      });
    });
  }
})();
