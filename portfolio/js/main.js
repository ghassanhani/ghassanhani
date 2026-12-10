/* Ghassan Hani · Portfolio · no dependencies */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* ---------- Mobile nav ---------- */
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');

  function setMenu(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('open', open);
  }
  toggle.addEventListener('click', function () {
    setMenu(toggle.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('open') && !e.target.closest('.site-header, #site-nav')) setMenu(false);
  });

  /* ---------- Active section in nav ---------- */
  var links = {};
  var order = [];
  var chapterNow = document.querySelector('.chapter-now');
  var hudChapter = document.querySelector('.hud-chapter');
  var activeKey = null;
  document.querySelectorAll('[data-nav-link]').forEach(function (a) {
    links[a.getAttribute('data-nav-link')] = a;
    order.push(a.getAttribute('data-nav-link'));
  });
  function setActive(key) {
    if (!links[key] || key === activeKey) return;
    activeKey = key;
    var passed = true;
    order.forEach(function (k) {
      if (k === key) { links[k].setAttribute('aria-current', 'true'); passed = false; }
      else links[k].removeAttribute('aria-current');
      links[k].classList.toggle('passed', passed);
    });
    var label = links[key].getAttribute('data-label');
    if (chapterNow) {
      chapterNow.textContent = label;
      chapterNow.classList.remove('swap'); void chapterNow.offsetWidth; chapterNow.classList.add('swap');
    }
    if (hudChapter) hudChapter.textContent = label;
  }
  if (hasIO) {
    var navObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActive(entry.target.getAttribute('data-nav'));
      });
    }, { rootMargin: '-45% 0px -54% 0px' });
    document.querySelectorAll('[data-nav]').forEach(function (s) { navObserver.observe(s); });
  }

  /* ---------- Headlines rise in word by word ---------- */
  function splitWords(el) {
    var n = 0;
    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (child) {
        if (child.nodeType === 3) {
          var frag = document.createDocumentFragment();
          child.textContent.split(/(\s+)/).forEach(function (part) {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            var outer = document.createElement('span');
            outer.className = 'w';
            var inner = document.createElement('span');
            inner.textContent = part;
            inner.style.setProperty('--wi', Math.min(n++, 14));
            outer.appendChild(inner);
            frag.appendChild(outer);
          });
          child.parentNode.replaceChild(frag, child);
        } else if (child.nodeType === 1 && child.tagName !== 'BR') {
          walk(child);
        }
      });
    })(el);
    el.classList.add('words');
  }
  var headlines = document.querySelectorAll('.hero-title, .section-title, .shift-title, .big-line');
  if (!reduceMotion && hasIO) {
    headlines.forEach(splitWords);
    var headObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { entry.target.classList.add('in'); obs.unobserve(entry.target); }
      });
    }, { threshold: 0.2 });
    headlines.forEach(function (h) { headObserver.observe(h); });
  }

  /* ---------- Scroll progress, timeline fill, chapter numeral parallax ---------- */
  var root = document.documentElement;
  var progressEls = document.querySelectorAll('.progress-bar, .rail-fill');
  var marks = document.querySelectorAll('.chapter-mark');
  var ticking = false;
  function onScroll() {
    ticking = false;
    var max = root.scrollHeight - window.innerHeight;
    var p = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    progressEls.forEach(function (el) { el.style.setProperty('--p', p.toFixed(4)); });
    if (!reduceMotion) {
      marks.forEach(function (m) {
        var r = m.parentNode.getBoundingClientRect();
        if (r.bottom < 0 || r.top > window.innerHeight) return;
        m.style.setProperty('--py', (r.top * -0.25).toFixed(1) + 'px');
      });
    }
    if (presenting) updateHud();
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  window.addEventListener('resize', onScroll);

  /* ---------- Presentation mode ---------- */
  var beats = Array.prototype.slice.call(document.querySelectorAll('main .section'));
  var presentBtn = document.querySelector('.present-btn');
  var hud = document.querySelector('.present-hud');
  var hudCount = document.querySelector('.hud-count');
  var presenting = false;
  var lastGo = 0;
  var lastTarget = 0;
  var lightboxEl = document.querySelector('.lightbox');

  function beatTop(b) { return b.getBoundingClientRect().top + window.scrollY; }
  function currentBeat() {
    var line = window.scrollY + window.innerHeight * 0.35;
    var idx = 0;
    beats.forEach(function (b, i) { if (beatTop(b) <= line) idx = i; });
    return idx;
  }
  function scrollToY(y) {
    window.scrollTo({ top: Math.max(0, y), behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  function go(dir) {
    var busy = Date.now() - lastGo < 700;
    var i = busy ? lastTarget : currentBeat();
    if (!busy) {
      // A scene taller than the screen (small screens): page through it first
      var r = beats[i].getBoundingClientRect();
      var vh = window.innerHeight;
      if (dir > 0 && r.bottom > vh * 1.12) {
        lastGo = Date.now(); lastTarget = i;
        scrollToY(window.scrollY + Math.min(vh * 0.85, r.bottom - vh)); return;
      }
      if (dir < 0 && r.top < -vh * 0.12) {
        lastGo = Date.now(); lastTarget = i;
        scrollToY(Math.max(beatTop(beats[i]), window.scrollY - vh * 0.85)); return;
      }
    }
    var n = Math.max(0, Math.min(beats.length - 1, i + dir));
    lastGo = Date.now(); lastTarget = n;
    scrollToY(beatTop(beats[n]));
    hudCount.textContent = (n + 1) + ' / ' + beats.length;
  }
  function updateHud() {
    if (Date.now() - lastGo < 700) return;
    hudCount.textContent = (currentBeat() + 1) + ' / ' + beats.length;
  }
  function enterPresent() {
    presenting = true;
    document.body.classList.add('presenting');
    presentBtn.setAttribute('aria-pressed', 'true');
    presentBtn.querySelector('.present-text').textContent = 'Exit';
    hud.hidden = false;
    setMenu(false);
    if (root.requestFullscreen && !document.fullscreenElement) {
      root.requestFullscreen().catch(function () {});
    }
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    var i = currentBeat();
    lastGo = Date.now(); lastTarget = i;
    scrollToY(beatTop(beats[i]));
    hudCount.textContent = (i + 1) + ' / ' + beats.length;
  }
  function exitPresent() {
    presenting = false;
    document.body.classList.remove('presenting');
    presentBtn.setAttribute('aria-pressed', 'false');
    presentBtn.querySelector('.present-text').textContent = 'Present';
    hud.hidden = true;
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(function () {});
  }
  presentBtn.addEventListener('click', function () { presenting ? exitPresent() : enterPresent(); });
  hud.querySelector('.hud-prev').addEventListener('click', function () { go(-1); });
  hud.querySelector('.hud-next').addEventListener('click', function () { go(1); });
  hud.querySelector('.hud-exit').addEventListener('click', exitPresent);
  document.addEventListener('fullscreenchange', function () {
    if (!document.fullscreenElement && presenting) exitPresent();
  });
  document.addEventListener('keydown', function (e) {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
    if (lightboxEl && lightboxEl.open) return;
    var t = e.target;
    var k = e.key;
    if (k === 'p' || k === 'P') { e.preventDefault(); presenting ? exitPresent() : enterPresent(); return; }
    if (!presenting) return;
    if (t.closest && t.closest('[role="tablist"]') && (k === 'ArrowLeft' || k === 'ArrowRight')) return;
    var onControl = t.closest && t.closest('button, a, [role="switch"]');
    if (k === 'ArrowDown' || k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !onControl)) { e.preventDefault(); go(1); }
    else if (k === 'ArrowUp' || k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); go(-1); }
    else if (k === 'Home') { e.preventDefault(); lastGo = Date.now(); lastTarget = 0; scrollToY(0); }
    else if (k === 'End') { e.preventDefault(); lastGo = Date.now(); lastTarget = beats.length - 1; scrollToY(beatTop(beats[beats.length - 1])); }
    else if (k === 'Escape') { exitPresent(); }
  });
  onScroll();

  /* ---------- Scroll reveal (staggered) ---------- */
  document.querySelectorAll('[data-stagger]').forEach(function (group) {
    group.querySelectorAll(':scope > .reveal, :scope > li.reveal').forEach(function (el, i) {
      el.style.setProperty('--d', Math.min(i * 90, 360) + 'ms');
    });
  });
  var reveals = document.querySelectorAll('.reveal');
  if (!hasIO || reduceMotion) {
    reveals.forEach(function (el) { el.classList.add('in'); });
  } else {
    var revealObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- Counting stats ---------- */
  var counters = document.querySelectorAll('[data-count]');
  function runCounter(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    var suffix = el.getAttribute('data-suffix') || '';
    var duration = 1400;
    var start = null;
    function frame(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }
  if (hasIO && !reduceMotion) {
    counters.forEach(function (el) { el.textContent = '0' + (el.getAttribute('data-suffix') || ''); });
    var countObserver = new IntersectionObserver(function (entries, obs) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          runCounter(entry.target);
          obs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    counters.forEach(function (el) { countObserver.observe(el); });
  }

  /* ---------- Gymco pipeline ---------- */
  var pipeline = document.querySelector('.pipeline');
  if (pipeline) {
    Array.prototype.forEach.call(pipeline.children, function (li, i) { li.style.setProperty('--i', i); });
    if (!hasIO || reduceMotion) {
      pipeline.classList.add('play');
    } else {
      var pipeObserver = new IntersectionObserver(function (entries, obs) {
        if (entries[0].isIntersecting) {
          pipeline.classList.add('play');
          obs.disconnect();
        }
      }, { threshold: 0.35 });
      pipeObserver.observe(pipeline);
    }
  }

  /* ---------- Before / After toggle ---------- */
  var compare = document.querySelector('.compare');
  if (compare) {
    var sw = compare.querySelector('.switch');
    var setState = function (after) {
      sw.setAttribute('aria-checked', String(after));
      compare.setAttribute('data-state', after ? 'after' : 'before');
    };
    sw.addEventListener('click', function () { setState(sw.getAttribute('aria-checked') !== 'true'); });
    document.getElementById('lbl-before').addEventListener('click', function () { setState(false); sw.focus(); });
    document.getElementById('lbl-after').addEventListener('click', function () { setState(true); sw.focus(); });
  }

  /* ---------- Tabs (design system) ---------- */
  document.querySelectorAll('[role="tablist"]').forEach(function (list) {
    var tabs = Array.prototype.slice.call(list.querySelectorAll('[role="tab"]'));
    function select(tab, focus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) tab.focus();
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(tab, false); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
        else if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
        else if (e.key === 'Home') next = tabs[0];
        else if (e.key === 'End') next = tabs[tabs.length - 1];
        if (next) { e.preventDefault(); select(next, true); }
      });
    });
  });

  /* ---------- Lightbox ---------- */
  var dialog = document.querySelector('.lightbox');
  var shots = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox]'));
  if (dialog && shots.length && typeof dialog.showModal === 'function') {
    var lbImg = dialog.querySelector('.lb-img');
    var lbCap = dialog.querySelector('.lb-caption');
    var lbCount = dialog.querySelector('.lb-count');
    var current = 0;
    var opener = null;

    var show = function (i) {
      current = (i + shots.length) % shots.length;
      var img = shots[current].querySelector('img');
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt;
      lbImg.width = img.getAttribute('width');
      lbImg.height = img.getAttribute('height');
      lbCap.textContent = img.alt;
      lbCount.textContent = (current + 1) + ' / ' + shots.length;
    };
    var open = function (i) {
      opener = shots[i];
      show(i);
      dialog.showModal();
      document.body.classList.add('lb-open');
      dialog.querySelector('.lb-close').focus();
    };
    var close = function () { dialog.close(); };

    shots.forEach(function (btn, i) {
      btn.addEventListener('click', function () { open(i); });
    });
    dialog.querySelector('.lb-prev').addEventListener('click', function () { show(current - 1); });
    dialog.querySelector('.lb-next').addEventListener('click', function () { show(current + 1); });
    dialog.querySelector('.lb-close').addEventListener('click', close);
    dialog.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { e.preventDefault(); show(current - 1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); show(current + 1); }
      else if (e.key === 'Tab') { // keep focus inside the viewer
        var btns = Array.prototype.slice.call(dialog.querySelectorAll('button'));
        var idx = btns.indexOf(document.activeElement);
        e.preventDefault();
        btns[(idx + (e.shiftKey ? -1 : 1) + btns.length) % btns.length].focus();
      }
    });
    // Click on the dark backdrop (not on the image or buttons) closes
    dialog.addEventListener('click', function (e) {
      if (e.target === dialog || e.target.classList.contains('lb-inner')) close();
    });
    dialog.addEventListener('close', function () {
      document.body.classList.remove('lb-open');
      if (opener) opener.focus();
    });

    // Swipe left/right on touch screens
    var touchX = null;
    dialog.addEventListener('touchstart', function (e) { touchX = e.touches[0].clientX; }, { passive: true });
    dialog.addEventListener('touchend', function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
      touchX = null;
    });
  }
})();
