// core.js — stan nagłówka i paska zakładek przy przewijaniu
(() => {
  const nav = document.getElementById('nav');
  const tabbar = document.getElementById('tabbar');

  if (nav) {
    const onScroll = () => {
      const scrolled = window.scrollY > 24;
      nav.classList.toggle('nav--scrolled', scrolled);
      if (tabbar) tabbar.classList.toggle('tabbar--scrolled', scrolled);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }
})();
