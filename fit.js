// Fit the 1360x1100 prototype stage to the browser window: no scrolling, centered.
(function () {
  const H = 1030;
  // width follows the stage: 1720 with the flows sidebar, 1360 when it is collapsed
  const width = () => { const r = document.getElementById('pp-root'); return (r && parseFloat(r.style.width)) || 1720; };
  const css = document.createElement('style');
  css.textContent = 'html,body{margin:0;height:100%;overflow:hidden;background:#1C1A17}';
  document.head.appendChild(css);
  function fit() {
    const W = width();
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
  // the stage renders after this script runs: refit once it exists
  let n = 0; const iv = setInterval(() => { fit(); if (document.getElementById('pp-root') || ++n > 40) clearInterval(iv); }, 100);
})();
