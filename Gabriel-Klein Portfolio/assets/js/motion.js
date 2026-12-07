/* Small progressive-enhancement layer for the visual refresh. */
(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reduce || !finePointer) return;

  const surfaces = document.querySelectorAll('.pillar, .job, .row, .pj-tab, .project-stats > div, .contact-action');
  surfaces.forEach((surface) => {
    surface.addEventListener('pointermove', (event) => {
      const rect = surface.getBoundingClientRect();
      const x = ((event.clientX - rect.left) / rect.width) * 100;
      const y = ((event.clientY - rect.top) / rect.height) * 100;
      surface.style.setProperty('--gx', `${x.toFixed(1)}%`);
      surface.style.setProperty('--gy', `${y.toFixed(1)}%`);
    }, { passive: true });
    surface.addEventListener('pointerleave', () => {
      surface.style.removeProperty('--gx');
      surface.style.removeProperty('--gy');
    });
  });

  // A gentle reveal for section transitions, independent from content visibility.
  const sections = [...document.querySelectorAll('main > section')];
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('section-seen');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -4% 0px' });
  sections.forEach((section) => observer.observe(section));
})();
