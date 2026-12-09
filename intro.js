// Start screen: dimmed overlay with two choices. Autoplay presses the prototype's own play button;
// manual testing just removes the overlay (the prototype starts paused).
(function () {
  const mark = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="100%" height="100%"><rect x="7" y="6" width="15" height="10" rx="2.4" fill="#F3F1EC" fill-opacity="0.42"/><rect x="10.5" y="8.5" width="15" height="10" rx="2.4" fill="#C9561D"/><rect x="5.5" y="16" width="21" height="10.5" rx="3.2" fill="#F3F1EC"/></svg>';
  const css = document.createElement('style');
  css.textContent = `
  #intro{position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;background:rgba(20,18,15,.72);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);font-family:'Vazirmatn',system-ui,sans-serif;direction:rtl;transition:opacity .35s ease}
  #intro.out{opacity:0;pointer-events:none}
  #intro .box{display:flex;flex-direction:column;align-items:center;text-align:center;gap:18px;padding:24px;color:#F3F1EC;max-width:560px}
  #intro .lg{width:64px;height:64px;border-radius:18px;background:#141414;overflow:hidden;box-shadow:0 0 0 1px rgba(255,255,255,.08)}
  #intro h1{margin:6px 0 0;font:800 40px/52px 'Estedad','Vazirmatn',sans-serif;letter-spacing:0}
  #intro p{margin:0;font-size:16px;line-height:26px;color:#CFC8BC}
  #intro .row{display:flex;gap:12px;margin-top:10px;flex-wrap:wrap;justify-content:center}
  #intro button{font:700 17px/24px 'Vazirmatn',sans-serif;height:56px;padding:0 28px;border-radius:16px;cursor:pointer;display:flex;align-items:center;gap:10px}
  #intro .play{background:#F3F1EC;color:#141414;border:0}
  #intro .play:hover{background:#fff}
  #intro .man{background:transparent;color:#F3F1EC;border:1.5px solid rgba(243,241,236,.45)}
  #intro .man:hover{border-color:#F3F1EC;background:rgba(255,255,255,.06)}
  #intro button:focus-visible{outline:3px solid #C9561D;outline-offset:3px}
  #intro small{font-size:13px;line-height:20px;color:#9E978C}`;
  document.head.appendChild(css);
  const ov = document.createElement('div');
  ov.id = 'intro'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'شروع پروتوتایپ');
  ov.innerHTML = `<div class="box">
    <div class="lg" aria-hidden="true">${mark}</div>
    <h1>پروتوتایپ پول‌نما</h1>
    <p>۳۶ قدم در ۸ فصل، با صفحه‌های واقعی اپ.</p>
    <div class="row">
      <button type="button" class="play"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17 5.5v13a1 1 0 0 1-1.5.9l-10.4-6.5a1 1 0 0 1 0-1.8l10.4-6.5a1 1 0 0 1 1.5.9z"/></svg>پخش خودکار · حدود ۲ دقیقه</button>
      <button type="button" class="man">تست دستی</button>
    </div>
    <small>در تست دستی، با دکمه‌های قدم بعد و قبل جلو برو، یا داخل صفحه کلیک کن.</small>
  </div>`;
  function zoomFix() { const z = parseFloat(document.documentElement.style.zoom) || 1; ov.style.zoom = 1 / z; }
  function close() { ov.classList.add('out'); setTimeout(() => ov.remove(), 400); removeEventListener('resize', zoomFix); }
  function start() {
    const b = [...document.querySelectorAll('button')].find(x => x.getAttribute('aria-label') === 'پخش');
    if (b) b.click();
    close();
  }
  ov.querySelector('.play').addEventListener('click', start);
  ov.querySelector('.man').addEventListener('click', close);
  addEventListener('keydown', function k(e) { if (!document.getElementById('intro')) return removeEventListener('keydown', k); if (e.key === 'Escape') close(); });
  function mount() { document.body.appendChild(ov); zoomFix(); addEventListener('resize', zoomFix); ov.querySelector('.play').focus(); }
  if (document.body) mount(); else addEventListener('DOMContentLoaded', mount);
})();
