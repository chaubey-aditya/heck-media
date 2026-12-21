import { useEffect } from 'react';

/* Scroll reveal: add .visible to .reveal elements once they enter the viewport. */
export function useReveal() {
  useEffect(() => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const els = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    if (!('IntersectionObserver' in window) || reduceMotion.matches) {
      els.forEach((el) => el.classList.add('visible'));
      return;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach((el, i) => {
      if (el.closest('.hero')) el.style.transitionDelay = (i * 90) + 'ms';
      io.observe(el);
    });
    return () => io.disconnect();
  }, []);
}
