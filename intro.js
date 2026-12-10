// Start screen + manual testing mode.
// Start screen: a modal dialog with two choices. Autoplay presses the prototype's own play button.
// Manual testing opens the real app pages full screen in one frame. Accessibility:
//  - both are true modals: the rest of the page is inert, focus moves in, and comes back to where it was on exit;
//  - manual mode has a toolbar (first in tab order) with a clear exit; Esc inside the app (outside quick add) moves
//    focus to that toolbar instead of leaving abruptly; every change is announced in a live region;
//  - nothing disappears on a timer: the key hint stays until dismissed.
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
  #intro button:focus-visible,#appbar button:focus-visible,#apphint button:focus-visible{outline:3px solid #C9561D;outline-offset:3px}
  #intro small{font-size:13px;line-height:20px;color:#B5AEA3}
  #app{position:fixed;inset:0;z-index:9998;width:100vw;height:100vh;border:0;background:#F3F1EC}
  #appbar{position:fixed;left:16px;bottom:16px;z-index:9999;display:flex;align-items:center;gap:8px;padding:6px;border-radius:16px;background:rgba(20,20,20,.9);direction:rtl;font-family:'Vazirmatn',system-ui,sans-serif;box-shadow:0 10px 30px -12px rgba(0,0,0,.6)}
  #appbar button{font:700 14px/20px 'Vazirmatn',sans-serif;min-height:44px;padding:0 16px;border-radius:12px;border:0;cursor:pointer;background:transparent;color:#fff;display:flex;align-items:center;gap:8px}
  #appbar button:hover{background:rgba(255,255,255,.12)}
  #appbar .exit{background:#F3F1EC;color:#141414}
  #appbar .exit:hover{background:#fff}
  #appbar .flash{animation:ppflash 1.2s ease 2}
  @keyframes ppflash{50%{box-shadow:0 0 0 4px #C9561D}}
  #apphint{position:fixed;left:50%;top:16px;transform:translateX(-50%);z-index:9999;display:flex;align-items:center;gap:10px;padding:8px 8px 8px 16px;border-radius:14px;background:rgba(20,20,20,.92);color:#fff;font:500 14px/22px 'Vazirmatn',sans-serif;direction:rtl}
  #apphint b{display:inline-block;min-width:24px;padding:0 6px;margin:0 2px;border-radius:6px;background:#fff;color:#141414;text-align:center}
  #apphint button{width:32px;height:32px;border:0;border-radius:9px;background:rgba(255,255,255,.12);color:#fff;cursor:pointer;font-size:16px;line-height:1}
  #apptoast{position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:9999;padding:10px 16px;border-radius:12px;background:rgba(20,20,20,.92);color:#fff;font:500 14px/22px 'Vazirmatn',sans-serif;direction:rtl;transition:opacity .3s;pointer-events:none}
  .pp-sr{position:absolute;width:1px;height:1px;margin:-1px;padding:0;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}
  @media (prefers-reduced-motion: reduce){#intro{transition:none}#appbar .flash{animation:none}}`;
  document.head.appendChild(css);

  const unzoom = (el) => { el.style.zoom = 1 / (parseFloat(document.documentElement.style.zoom) || 1); };
  // one polite live region for announcements
  const live = document.createElement('div');
  live.className = 'pp-sr'; live.setAttribute('role', 'status'); live.setAttribute('aria-live', 'polite');
  const say = (msg) => { live.textContent = ''; setTimeout(() => { live.textContent = msg; }, 50); };
  // make everything except the given elements inert (and hidden from screen readers)
  // (the prototype renders after this script, so newly added body children are made inert too)
  let inerted = [], keep = null;
  function apply() {
    [...document.body.children].forEach((el) => {
      if (keep.includes(el) || el === live || el.id === 'apptoast' || el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || inerted.includes(el)) return;
      el.inert = true; el.setAttribute('aria-hidden', 'true'); inerted.push(el);
    });
  }
  const mo = new MutationObserver(() => { if (keep) apply(); });
  function isolate(k) { keep = k; apply(); mo.observe(document.body, { childList: true }); }
  function release() { mo.disconnect(); keep = null; inerted.forEach((el) => { el.inert = false; el.removeAttribute('aria-hidden'); }); inerted = []; }
  const playBtn = () => [...document.querySelectorAll('button')].find((x) => x.getAttribute('aria-label') === 'پخش');

  // ---------- start screen ----------
  const ov = document.createElement('div');
  ov.id = 'intro'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-labelledby', 'intro-title'); ov.setAttribute('aria-describedby', 'intro-desc');
  ov.innerHTML = `<div class="box">
    <div class="lg" aria-hidden="true">${mark}</div>
    <h1 id="intro-title">پروتوتایپ پول‌نما</h1>
    <p id="intro-desc">۳۶ قدم در ۸ فصل، با صفحه‌های واقعی اپ. از ستون کناری می‌توانی فقط یک جریان کاربر را ببینی، یا معماری اطلاعات را.</p>
    <div class="acts">
      <button type="button" class="play"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17 5.5v13a1 1 0 0 1-1.5.9l-10.4-6.5a1 1 0 0 1 0-1.8l10.4-6.5a1 1 0 0 1 1.5.9z"/></svg>پخش خودکار · حدود ۲ دقیقه</button>
      <button type="button" class="man" aria-describedby="intro-man">تست دستی</button>
    </div>
    <small id="intro-man">تست دستی خود اپ را تمام‌صفحه باز می‌کند تا خودت با آن کار کنی. هر وقت خواستی، با دکمه‌ی «خروج از تست دستی» برمی‌گردی.</small>
  </div>`;
  function zoomFix() { unzoom(ov); }
  function trap(e) {
    if (e.key !== 'Tab') return;
    const f = [...ov.querySelectorAll('button')]; const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
  }
  function close(focusPlayer) {
    ov.classList.add('out'); release(); removeEventListener('resize', zoomFix); removeEventListener('keydown', onIntroKey, true);
    setTimeout(() => ov.remove(), 400);
    if (focusPlayer) { const b = playBtn(); if (b) b.focus(); }
  }
  function onIntroKey(e) {
    if (!document.body.contains(ov) || ov.classList.contains('out')) return;
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(true); say('صفحه‌ی شروع بسته شد. پخش متوقف است.'); }
    else trap(e);
  }
  ov.querySelector('.play').addEventListener('click', () => { close(false); const b = playBtn(); if (b) { b.click(); setTimeout(() => { const t = [...document.querySelectorAll('button')].find((x) => x.getAttribute('aria-label') === 'توقف'); if (t) t.focus(); }, 100); } });
  ov.querySelector('.man').addEventListener('click', () => { close(false); startManual(); });

  // ---------- manual testing ----------
  let mm = null; // { fr, bar, hint, opener }
  function fitFrame(fr) {
    let d; try { d = fr.contentDocument; } catch (e) { return; }
    if (!d || !d.documentElement) return;
    d.documentElement.style.zoom = fr.clientWidth / 1280;
    d.documentElement.style.background = '#F3F1EC';
    if (d.__poolnamaKeys) return; d.__poolnamaKeys = 1;
    // buttons the prototype does not wire up: say so instead of doing nothing
    d.addEventListener('click', (e) => {
      const el = e.target.closest && e.target.closest('button,a,[role=button]');
      if (!el) return;
      if (el.tagName === 'A' && el.getAttribute('href')) return;
      const pk = Object.keys(el).find((k) => k.startsWith('__reactProps')); const pr = pk ? el[pk] : {};
      if (pr.onClick || el.type === 'submit') return;
      const lab = (el.getAttribute('aria-label') || el.textContent || '').trim();
      toast(/ماه (قبل|بعد)/.test(lab) ? 'در این پروتوتایپ فقط آذر ۱۴۰۵ ساخته شده است.' : '«' + lab.replace(/\s+/g, ' ').slice(0, 30) + '» در این پروتوتایپ فعال نیست.');
    }, true);
    d.addEventListener('keydown', (e) => {
      const t = e.target, typing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
      const k = e.key.toLowerCase();
      const inQA = /QuickAdd/.test(fr.contentWindow.location.pathname);
      if (k === 'escape') {
        if (inQA) { fr.contentWindow.history.length > 1 ? fr.contentWindow.history.back() : (fr.contentWindow.location.href = 'Main.dc.html'); return; }
        // outside quick add, Esc leaves the app area: focus the exit button (Enter then exits)
        e.preventDefault(); focusExit(); return;
      }
      if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
      if (k === 'n' || k === 'ی') { e.preventDefault(); fr.contentWindow.location.href = 'QuickAdd.dc.html'; }
      if (k === 'h' || k === 'ا') { const b = [...d.querySelectorAll('button')].find((x) => /مبلغ‌ها/.test(x.getAttribute('aria-label') || '')); if (b) b.click(); }
    });
  }
  function focusExit() {
    if (!mm) return;
    const b = mm.bar.querySelector('.exit'); b.focus();
    b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash');
    say('نوار تست دستی. Enter برای خروج، Tab برای گزینه‌های دیگر، Shift و Tab برای برگشت به اپ.');
  }
  let toastT;
  function toast(msg) {
    let t = document.getElementById('apptoast');
    if (!t) { t = document.createElement('div'); t.id = 'apptoast'; t.setAttribute('aria-hidden', 'true'); document.body.appendChild(t); }
    unzoom(t); t.textContent = msg; t.style.opacity = 1; say(msg);
    clearTimeout(toastT); toastT = setTimeout(() => { t.style.opacity = 0; }, 3500);
  }
  const PAGE = { Onboarding: 'معرفی', Main: 'کیف', QuickAdd: 'ثبت سریع', Transactions: 'تراکنش‌ها', Import: 'واردکردن صورت‌حساب', Budget: 'بودجه', Reports: 'گزارش‌ها', Settings: 'تنظیمات' };
  function fsLabel() { return document.fullscreenElement ? 'خروج از تمام‌صفحه' : 'تمام‌صفحه'; }
  function startManual(opener) {
    if (mm) return;
    const de = document.documentElement;
    opener = opener || (document.activeElement !== document.body ? document.activeElement : null);
    const fs = de.requestFullscreen || de.webkitRequestFullscreen;
    if (fs) { try { const r = fs.call(de); if (r && r.catch) r.catch(() => {}); } catch (e) { } }
    // toolbar first in the DOM, so it is the first stop in the tab order
    const bar = document.createElement('div'); bar.id = 'appbar';
    bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', 'تست دستی');
    bar.innerHTML = '<button type="button" class="exit" data-a="exit"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>خروج از تست دستی</button>' +
      '<button type="button" data-a="auto">▶ پخش خودکار</button><button type="button" data-a="restart"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5"/></svg>مشاهده از اول</button>' +
      '<button type="button" data-a="fs" aria-pressed="false">' + fsLabel() + '</button>';
    const fr = document.createElement('iframe'); fr.id = 'app'; fr.title = 'پول‌نما · تست دستی'; fr.src = 'Onboarding.dc.html';
    const hint = document.createElement('div'); hint.id = 'apphint'; hint.setAttribute('role', 'note');
    hint.innerHTML = '<span>هر دکمه‌ای را امتحان کن · <b>N</b> ثبت سریع · <b>H</b> پنهان کردن مبلغ‌ها · <b>Esc</b> رفتن به نوار خروج</span><button type="button" aria-label="بستن راهنما">×</button>';
    hint.querySelector('button').addEventListener('click', () => { hint.remove(); const w = fr.contentWindow; if (w) w.focus(); });
    [bar, hint].forEach(unzoom); unzoom(fr);
    document.body.append(bar, hint, fr);
    isolate([bar, hint, fr]);
    mm = { fr, bar, hint, opener };
    fr.addEventListener('load', () => {
      fitFrame(fr); let n = 0; const iv = setInterval(() => { fitFrame(fr); if (++n > 10) clearInterval(iv); }, 300);
      fr.contentWindow.focus();
      const name = PAGE[(fr.contentWindow.location.pathname.match(/(\w+)\.dc\.html/) || [])[1]];
      if (name) say('صفحه‌ی ' + name);
    });
    say('تست دستی باز شد. اپ واقعی تمام‌صفحه است. برای خروج، Esc بزن و بعد Enter.');
    bar.addEventListener('click', (e) => {
      const btn = e.target.closest('button'); const a = btn && btn.dataset.a;
      if (a === 'exit') exitManual(false);
      if (a === 'auto') exitManual(true);
      if (a === 'restart') { fr.contentWindow.location.href = 'Onboarding.dc.html'; say('از اول: صفحه‌ی معرفی.'); }
      if (a === 'fs') { if (document.fullscreenElement) document.exitFullscreen(); else if (fs) fs.call(de); }
    });
    // Esc on the toolbar itself goes back into the app (the toolbar never traps)
    bar.addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.preventDefault(); fr.contentWindow.focus(); say('برگشتی به اپ.'); } });
  }
  function exitManual(autoplay) {
    if (!mm) return;
    const { fr, bar, hint, opener } = mm; mm = null;
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    fr.remove(); bar.remove(); hint.remove(); release();
    const b = playBtn();
    if (autoplay && b) { b.click(); say('از تست دستی خارج شدی. پخش خودکار شروع شد.'); setTimeout(() => { const t = [...document.querySelectorAll('button')].find((x) => x.getAttribute('aria-label') === 'توقف'); if (t) t.focus(); }, 120); return; }
    say('از تست دستی خارج شدی و به پروتوتایپ برگشتی.');
    const back = opener && document.body.contains(opener) ? opener : b;
    if (back) back.focus();
  }
  document.addEventListener('fullscreenchange', () => {
    if (!mm) return; const b = mm.bar.querySelector('[data-a=fs]');
    b.textContent = fsLabel(); b.setAttribute('aria-pressed', document.fullscreenElement ? 'true' : 'false');
  });
  addEventListener('resize', () => { if (!mm) return; [mm.fr, mm.bar, mm.hint].forEach(unzoom); fitFrame(mm.fr); });
  window.ppManual = startManual; // the prototype's own "manual test" button calls this

  function mount() {
    document.body.appendChild(live);
    if (/[?&](f|i|tab|side)=/.test(location.search) && !/[?&]f=-1&i=1(&|$)/.test(location.search)) return; // deep link: go straight there
    document.body.appendChild(ov); zoomFix(); addEventListener('resize', zoomFix);
    isolate([ov]); addEventListener('keydown', onIntroKey, true);
    ov.querySelector('.play').focus();
  }
  if (document.body) mount(); else addEventListener('DOMContentLoaded', mount);
})();
