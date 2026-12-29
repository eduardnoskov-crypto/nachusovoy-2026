/* ============================================================
   «На Чусовой 2026» — итоги VIII фестиваля
   Лёгкий скрипт страницы: снег, блики, меню, прогресс, reveal
   ============================================================ */
(function () {
  'use strict';

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- snow ---------------- */
  function buildSnow() {
    var host = $('#snow');
    if (!host) return;
    var mobile = window.matchMedia && window.matchMedia('(max-width: 760px)').matches;
    var count = reduceMotion ? 14 : (mobile ? 26 : 54);
    var html = '';
    for (var i = 0; i < count; i++) {
      var star = Math.random() < 0.3;
      var size = star ? 7 + Math.random() * 15 : 2 + Math.random() * 3.5;
      var duration = star ? 15 + Math.random() * 16 : 13 + Math.random() * 15;
      var opacity = star ? (0.45 + Math.random() * 0.35) : (0.22 + Math.random() * 0.45);
      var blur = star ? 0 : (Math.random() < 0.5 ? 0 : 0.5 + Math.random() * 1.2);
      var drift = (Math.random() * 180 - 90).toFixed(0);
      var style = [
        '--x:' + (Math.random() * 100).toFixed(2) + '%',
        '--s:' + size.toFixed(1) + 'px',
        '--o:' + opacity.toFixed(2),
        '--d:' + duration.toFixed(1) + 's',
        '--delay:' + (-Math.random() * duration).toFixed(1) + 's',
        '--drift:' + drift + 'px',
        '--blur:' + blur.toFixed(1) + 'px'
      ];
      if (star) {
        style.push('--tw:' + (2.6 + Math.random() * 3).toFixed(1) + 's');
        style.push('--td:' + (-Math.random() * 4).toFixed(1) + 's');
      }
      html += '<span class="snowflake' + (star ? ' snowflake--star' : '') + '" style="' + style.join(';') + '"></span>';
    }
    host.innerHTML = html;
  }

  /* ---------------- glints ---------------- */
  function buildGlints() {
    var host = $('#glints');
    if (!host) return;
    var count = reduceMotion ? 6 : 18;
    var html = '';
    for (var i = 0; i < count; i++) {
      var size = 9 + Math.random() * 18;
      var style = [
        'left:' + (Math.random() * 94 + 2).toFixed(1) + '%',
        'top:' + (Math.random() * 82 + 4).toFixed(1) + '%',
        '--s:' + size.toFixed(1) + 'px',
        '--dur:' + (3.6 + Math.random() * 4.2).toFixed(1) + 's',
        '--delay:' + (Math.random() * 6).toFixed(1) + 's'
      ];
      html += '<span class="glint" style="' + style.join(';') + '"></span>';
    }
    host.innerHTML = html;
  }

  /* ---------------- header + scroll progress ---------------- */
  function initScrollUi() {
    var header = $('#siteHeader');
    var progress = $('#scrollProgress');
    var ticking = false;

    function update() {
      var y = window.scrollY || window.pageYOffset || 0;
      if (header) header.classList.toggle('scrolled', y > 24);
      if (progress) {
        var doc = document.documentElement;
        var max = doc.scrollHeight - window.innerHeight;
        var value = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
        progress.style.width = (value * 100).toFixed(2) + '%';
      }
      ticking = false;
    }

    function request() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }

    window.addEventListener('scroll', request, { passive: true });
    window.addEventListener('resize', request, { passive: true });
    update();
  }

  /* ---------------- mobile menu ---------------- */
  function initMenu() {
    var burger = $('#burger');
    var menu = $('#mobileMenu');
    if (!burger || !menu) return;
    var lastFocus = null;

    function setMenu(open) {
      menu.hidden = !open;
      burger.setAttribute('aria-expanded', String(open));
      burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
      document.body.classList.toggle('no-scroll', open);
      if (open) {
        lastFocus = document.activeElement;
        var first = $('a', menu);
        if (first) first.focus({ preventScroll: true });
      } else if (lastFocus && typeof lastFocus.focus === 'function') {
        lastFocus.focus({ preventScroll: true });
        lastFocus = null;
      }
    }

    burger.addEventListener('click', function () {
      setMenu(menu.hidden);
    });

    menu.addEventListener('click', function (event) {
      if (event.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !menu.hidden) {
        setMenu(false);
        burger.focus({ preventScroll: true });
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1120 && !menu.hidden) setMenu(false);
    }, { passive: true });
  }

  /* ---------------- reveal on scroll ---------------- */
  function initReveal() {
    var items = $$('.reveal');
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.08 });

    items.forEach(function (el) { io.observe(el); });

    window.requestAnimationFrame(function () {
      $$('.rc-hero .reveal').forEach(function (el) { el.classList.add('in'); });
    });
  }

  /* ---------------- active section in main nav ---------------- */
  function initActiveNav() {
    if (!('IntersectionObserver' in window)) return;
    var links = $$('.main-nav a[href^="#"]');
    if (!links.length) return;
    var map = {};
    var sections = [];
    links.forEach(function (link) {
      var id = link.getAttribute('href').slice(1);
      var section = document.getElementById(id);
      if (section) {
        map[id] = link;
        sections.push(section);
      }
    });
    if (!sections.length) return;

    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) { link.classList.remove('is-active'); });
        var active = map[entry.target.id];
        if (active) active.classList.add('is-active');
      });
    }, { rootMargin: '-38% 0px -55% 0px', threshold: 0 });

    sections.forEach(function (section) { spy.observe(section); });
  }

  function init() {
    buildSnow();
    buildGlints();
    initScrollUi();
    initMenu();
    initReveal();
    initActiveNav();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
