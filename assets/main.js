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

  /* 2. 最初の画面のサンプル：タブで参考動画（TikTokの埋め込み）を切り替える */
  var player = document.getElementById('mock-player');
  var who = document.getElementById('mock-who');
  if (player) {
    var tabs = document.querySelectorAll('.hero__phone .tabs button');
    tabs.forEach(function (b) {
      b.addEventListener('click', function () {
        tabs.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        player.src = 'https://www.tiktok.com/player/v1/' + b.getAttribute('data-vid') +
          '?music_info=0&description=0&rel=0&loop=1&autoplay=1&muted=1';
        if (who) who.textContent = b.getAttribute('data-who');
      });
    });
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
