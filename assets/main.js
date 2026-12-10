/* タテ採用 v2 — 最小限のJS（無くても内容はすべて読めます） */
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. 申込みフォームのURL：data-form-url に http から始まるURLが入ったら差し替える */
  document.querySelectorAll('.js-form').forEach(function (a) {
    var url = a.getAttribute('data-form-url') || '';
    if (/^https?:\/\//.test(url)) {
      a.href = url; a.target = '_blank'; a.rel = 'noopener';
    }
  });

  /* 2. ヒーローのサンプルショート：テロップ切替＋再生バー＋3本ループ */
  var mock = document.getElementById('mock');
  if (mock) {
    var clips = mock.querySelectorAll('.clip');
    var bar = mock.querySelector('.bar i');
    var tabs = document.querySelectorAll('.tabs button');
    var CAP_MS = 1700;
    var cur = 0, step = 0, timer = null, t0 = 0, raf = null;

    function show(ci, si) {
      clips.forEach(function (c, i) { c.classList.toggle('is-on', i === ci); });
      var caps = clips[ci].querySelectorAll('.cap');
      caps.forEach(function (c, i) {
        c.classList.remove('is-on');
        if (i === si) { void c.offsetWidth; c.classList.add('is-on'); }
      });
      tabs.forEach(function (b, i) { b.setAttribute('aria-pressed', i === ci ? 'true' : 'false'); });
    }
    function total(ci) { return clips[ci].querySelectorAll('.cap').length * CAP_MS; }
    function tickBar() {
      var p = Math.min(1, (performance.now() - t0) / total(cur));
      if (bar) bar.style.width = (p * 100) + '%';
      raf = requestAnimationFrame(tickBar);
    }
    function next() {
      step++;
      if (step >= clips[cur].querySelectorAll('.cap').length) {
        step = 0; cur = (cur + 1) % clips.length; t0 = performance.now();
      }
      show(cur, step);
    }
    function play(ci) {
      clearInterval(timer); cancelAnimationFrame(raf);
      cur = ci; step = 0; t0 = performance.now();
      show(cur, 0);
      if (reduce) { if (bar) bar.style.width = '35%'; return; }
      timer = setInterval(next, CAP_MS);
      tickBar();
    }
    tabs.forEach(function (b) {
      b.addEventListener('click', function () { play(+b.getAttribute('data-go')); });
    });
    play(0);
    // 画面外のときは止める
    if ('IntersectionObserver' in window && !reduce) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (e.isIntersecting) { if (!timer) { t0 = performance.now() - step * CAP_MS; timer = setInterval(next, CAP_MS); tickBar(); } }
          else { clearInterval(timer); timer = null; cancelAnimationFrame(raf); }
        });
      }).observe(mock);
    }
  }

  /* 3. スクロールでふわっと出す */
  var rv = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else {
    rv.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* 4. スマホの固定CTA：ヒーローのCTAが見えなくなったら出し、最終CTAが見えたら隠す */
  var fix = document.getElementById('fixcta');
  var heroCta = document.getElementById('hero-cta');
  var contact = document.getElementById('contact');
  if (fix && heroCta && contact && 'IntersectionObserver' in window) {
    var heroVisible = true, contactVisible = false;
    var fixLink = fix.querySelector('a');
    function update() {
      var on = !heroVisible && !contactVisible;
      fix.classList.toggle('is-on', on);
      fix.setAttribute('aria-hidden', on ? 'false' : 'true');
      fixLink.tabIndex = on ? 0 : -1;
    }
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.target === heroCta) heroVisible = e.isIntersecting || e.boundingClientRect.top > 0;
        if (e.target === contact) contactVisible = e.isIntersecting;
      });
      update();
    }).observe(heroCta);
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { contactVisible = e.isIntersecting; });
      update();
    }).observe(contact);
  }

  /* 5. LINEボタン（URL未設定の間は押しても何もしない） */
  document.querySelectorAll('a[aria-disabled="true"]').forEach(function (a) {
    a.addEventListener('click', function (ev) { ev.preventDefault(); });
  });
})();
