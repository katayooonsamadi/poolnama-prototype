// Fit the 1360x1100 prototype stage to the browser window: no scrolling, centered.
(function () {
  const W = 1360, H = 1100;
  const css = document.createElement('style');
  css.textContent = 'html,body{margin:0;height:100%;overflow:hidden;background:#1C1A17}';
  document.head.appendChild(css);
  function fit() {
    const s = Math.min(innerWidth / W, innerHeight / H);
    const de = document.documentElement;
    de.style.zoom = s;
    // centre the stage inside the zoomed page (lengths below are in unzoomed px)
    document.body.style.paddingTop = Math.max(0, (innerHeight / s - H) / 2) + 'px';
    document.body.style.paddingRight = Math.max(0, (innerWidth / s - W) / 2) + 'px';
    document.body.style.boxSizing = 'border-box';
  }
  addEventListener('resize', fit);
  fit();
})();
