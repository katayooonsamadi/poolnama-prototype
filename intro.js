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
  #intro .acts{display:flex;gap:12px;margin-top:10px;flex-wrap:wrap;justify-content:center}
  #intro button{font:700 17px/24px 'Vazirmatn',sans-serif;height:56px;padding:0 28px;border-radius:16px;cursor:pointer;display:flex;align-items:center;gap:10px}
  #intro .play{background:#F3F1EC;color:#141414;border:0}
  #intro .play:hover{background:#fff}
  #intro .man{background:transparent;color:#F3F1EC;border:1.5px solid rgba(243,241,236,.45)}
  #intro .man:hover{border-color:#F3F1EC;background:rgba(255,255,255,.06)}
  #intro button:focus-visible{outline:3px solid #C9561D;outline-offset:3px}
  #intro small{font-size:13px;line-height:20px;color:#9E978C}
  #app{position:fixed;inset:0;z-index:9998;width:100vw;height:100vh;border:0;background:#F3F1EC}
  #appbar{position:fixed;left:16px;bottom:16px;z-index:9999;display:flex;gap:8px;direction:rtl;font-family:'Vazirmatn',system-ui,sans-serif}
  #appbar button{font:700 14px/20px 'Vazirmatn',sans-serif;height:40px;padding:0 16px;border-radius:12px;border:0;cursor:pointer;background:rgba(20,20,20,.88);color:#fff;box-shadow:0 8px 24px -10px rgba(0,0,0,.5)}
  #appbar button:hover{background:#141414}
  #apphint{position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:9999;padding:10px 16px;border-radius:12px;background:rgba(20,20,20,.9);color:#fff;font:500 14px/22px 'Vazirmatn',sans-serif;direction:rtl;transition:opacity .5s}
  #apptoast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;padding:10px 16px;border-radius:12px;background:rgba(20,20,20,.92);color:#fff;font:500 14px/22px 'Vazirmatn',sans-serif;direction:rtl;transition:opacity .3s;pointer-events:none}
  #apphint b{display:inline-block;min-width:24px;padding:0 6px;margin:0 2px;border-radius:6px;background:#fff;color:#141414;text-align:center}`;
  document.head.appendChild(css);
  const ov = document.createElement('div');
  ov.id = 'intro'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'شروع پروتوتایپ');
  ov.innerHTML = `<div class="box">
    <div class="lg" aria-hidden="true">${mark}</div>
    <h1>پروتوتایپ پول‌نما</h1>
    <p>۳۶ قدم در ۸ فصل، با صفحه‌های واقعی اپ.</p>
    <div class="acts">
      <button type="button" class="play"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17 5.5v13a1 1 0 0 1-1.5.9l-10.4-6.5a1 1 0 0 1 0-1.8l10.4-6.5a1 1 0 0 1 1.5.9z"/></svg>پخش خودکار · حدود ۲ دقیقه</button>
      <button type="button" class="man">تست دستی</button>
    </div>
    <small>تست دستی خود اپ را تمام‌صفحه باز می‌کند تا خودت با آن کار کنی.</small>
  </div>`;
  function zoomFix() { const z = parseFloat(document.documentElement.style.zoom) || 1; ov.style.zoom = 1 / z; }
  function close() { ov.classList.add('out'); setTimeout(() => ov.remove(), 400); removeEventListener('resize', zoomFix); }
  function start() {
    const b = [...document.querySelectorAll('button')].find(x => x.getAttribute('aria-label') === 'پخش');
    if (b) b.click();
    close();
  }
  ov.querySelector('.play').addEventListener('click', start);
  // Manual testing: the real app pages, full screen, inside one frame so fullscreen survives page changes.
  function fitFrame(fr) {
    let d; try { d = fr.contentDocument; } catch (e) { return; }
    if (!d || !d.documentElement) return;
    d.documentElement.style.zoom = fr.clientWidth / 1280;
    d.documentElement.style.background = '#F3F1EC';
    if (d.__poolnamaKeys) return; d.__poolnamaKeys = 1;
    // buttons the prototype does not wire up: say so instead of doing nothing
    d.addEventListener('click', e => {
      const el = e.target.closest && e.target.closest('button,a,[role=button]');
      if (!el) return;
      if (el.tagName === 'A' && el.getAttribute('href')) return;
      const pk = Object.keys(el).find(k => k.startsWith('__reactProps')); const pr = pk ? el[pk] : {};
      if (pr.onClick || el.type === 'submit') return;
      const lab = (el.getAttribute('aria-label') || el.textContent || '').trim();
      toast(/ماه (قبل|بعد)/.test(lab) ? 'در این پروتوتایپ فقط آذر ۱۴۰۵ ساخته شده است.' : '«' + lab.replace(/\s+/g, ' ').slice(0, 30) + '» در این پروتوتایپ فعال نیست.');
    }, true);
    d.addEventListener('keydown', e => {
      const t = e.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      const k = e.key.toLowerCase();
      if (k === 'n' || k === 'ی') { e.preventDefault(); fr.contentWindow.location.href = 'QuickAdd.dc.html'; }
      if (k === 'h' || k === 'ا') { const b = [...d.querySelectorAll('button')].find(x => /مبلغ‌ها/.test(x.getAttribute('aria-label') || '')); if (b) b.click(); }
      if (k === 'escape' && /QuickAdd/.test(fr.contentWindow.location.pathname)) fr.contentWindow.history.length > 1 ? fr.contentWindow.history.back() : (fr.contentWindow.location.href = 'Main.dc.html');
    });
  }
  let toastT;
  function toast(msg) {
    let t = document.getElementById('apptoast');
    if (!t) { t = document.createElement('div'); t.id = 'apptoast'; document.body.appendChild(t); }
    t.style.zoom = 1 / (parseFloat(document.documentElement.style.zoom) || 1);
    t.textContent = msg; t.style.opacity = 1; clearTimeout(toastT); toastT = setTimeout(() => { t.style.opacity = 0; }, 2200);
  }
  function startManual() {
    const de = document.documentElement;
    const fs = de.requestFullscreen || de.webkitRequestFullscreen;
    if (fs) { try { const r = fs.call(de); if (r && r.catch) r.catch(() => {}); } catch (e) { } }
    close();
    const fr = document.createElement('iframe'); fr.id = 'app'; fr.title = 'پول‌نما'; fr.src = 'Onboarding.dc.html';
    const z = parseFloat(de.style.zoom) || 1;
    fr.style.zoom = 1 / z;
    fr.addEventListener('load', () => { fitFrame(fr); let n = 0; const iv = setInterval(() => { fitFrame(fr); if (++n > 10) clearInterval(iv); }, 300); fr.contentWindow.focus(); });
    const bar = document.createElement('div'); bar.id = 'appbar'; bar.style.zoom = 1 / z;
    bar.innerHTML = '<button type="button" data-a="auto">▶ پخش خودکار</button><button type="button" data-a="home">داشبورد</button><button type="button" data-a="fs">تمام‌صفحه</button>';
    const hint = document.createElement('div'); hint.id = 'apphint'; hint.style.zoom = 1 / z;
    hint.innerHTML = 'هر دکمه‌ای را امتحان کن · <b>N</b> ثبت سریع · <b>H</b> پنهان کردن مبلغ‌ها';
    document.body.append(fr, bar, hint);
    setTimeout(() => { hint.style.opacity = 0; setTimeout(() => hint.remove(), 600); }, 4500);
    bar.addEventListener('click', e => {
      const a = e.target.closest('button') && e.target.closest('button').dataset.a;
      if (a === 'auto') { if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen(); fr.remove(); bar.remove(); const b = [...document.querySelectorAll('button')].find(x => x.getAttribute('aria-label') === 'پخش'); if (b) b.click(); }
      if (a === 'home') fr.contentWindow.location.href = 'Main.dc.html';
      if (a === 'fs') { if (document.fullscreenElement) document.exitFullscreen(); else if (fs) fs.call(de); }
    });
    addEventListener('resize', () => { const z2 = parseFloat(de.style.zoom) || 1; fr.style.zoom = bar.style.zoom = 1 / z2; fitFrame(fr); });
  }
  ov.querySelector('.man').addEventListener('click', startManual);
  addEventListener('keydown', function k(e) { if (!document.getElementById('intro')) return removeEventListener('keydown', k); if (e.key === 'Escape') close(); });
  function mount() { document.body.appendChild(ov); zoomFix(); addEventListener('resize', zoomFix); ov.querySelector('.play').focus(); }
  if (document.body) mount(); else addEventListener('DOMContentLoaded', mount);
})();
