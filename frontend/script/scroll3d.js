// Drives the homepage hero: maps scroll progress through the hero runway
// to the --p variable (0 to 1) that the CSS uses to move the fruit slices.
(function () {
  var runway = document.querySelector('.hero3d');
  if (!runway) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var stage = runway.querySelector('.hero3d-stage');
  var ticking = false;

  function update() {
    ticking = false;
    var distance = runway.offsetHeight - stage.offsetHeight;
    if (distance <= 0) return;
    var p = -runway.getBoundingClientRect().top / distance;
    stage.style.setProperty('--p', Math.min(1, Math.max(0, p)).toFixed(4));
  }

  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(update);
  }

  // Only listen while the hero is on screen
  new IntersectionObserver(function (entries) {
    if (entries[0].isIntersecting) {
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onScroll);
      update();
    } else {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    }
  }).observe(runway);
})();
