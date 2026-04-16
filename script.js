/**
 * BROCHUREBOOK — StPageFlip Engine
 * Realistic book-flip with page-curl physics.
 */
(function () {
  'use strict';

  const SPREAD_LABELS = [
    'Cover',
    'About the Company', 'Mission & Values',
    'Product Range',     'Camera Showcase',
    'Key Features',      'Extended Features',
    'AI Analytics',      'VMS',
    'Industry Solutions','More Industries',
    'Contact & Support', 'Back Cover'
  ];

  /* ── Compute book dimensions ─────────────────────────── */
  function getBookSize() {
    const vpW = window.innerWidth;
    const vpH = window.innerHeight;

    // Reserve only 52px at bottom for dot-nav, 8px top
    const bookH = vpH - 60;

    // Each page is half the book width; max page width = 520px
    // Derive width from height using target ratio 1:1.38 (slightly wider)
    let pageW = Math.round(bookH / 1.38);
    pageW = Math.min(pageW, 520);

    // Ensure total book (2 pages) fits with 80px margin for arrows
    const maxPageW = Math.floor((vpW - 80) / 2);
    pageW = Math.min(pageW, maxPageW);

    return { width: pageW, height: bookH };
  }

  /* ── Build dot nav ───────────────────────────────────── */
  const dotNav   = document.getElementById('dotNav');
  const pageLabel= document.getElementById('pageLabel');
  const prevBtn  = document.getElementById('prevBtn');
  const nextBtn  = document.getElementById('nextBtn');
  const openBtn  = document.getElementById('btnOpenBook');
  const TOTAL    = 13; // pages 0-12

  // Dots: one per spread (cover + 5 spreads + back = 7)
  const DOT_COUNT = 7;
  const SPREAD_AT = [0, 1, 3, 5, 7, 9, 11]; // page indices where spreads start

  for (let i = 0; i < DOT_COUNT; i++) {
    const d = document.createElement('div');
    d.className = 'dot-nav-item' + (i === 0 ? ' active' : '');
    d.addEventListener('click', () => {
      pageFlip && pageFlip.turnToPage(SPREAD_AT[i]);
    });
    dotNav.appendChild(d);
  }

  function updateDots(pageIdx) {
    // Find which dot group this page belongs to
    let dotIdx = 0;
    for (let i = SPREAD_AT.length - 1; i >= 0; i--) {
      if (pageIdx >= SPREAD_AT[i]) { dotIdx = i; break; }
    }
    document.querySelectorAll('.dot-nav-item').forEach((d, i) => {
      d.classList.toggle('active', i === dotIdx);
    });
    // Label
    const labelIdx = Math.min(pageIdx, SPREAD_LABELS.length - 1);
    pageLabel.textContent = SPREAD_LABELS[labelIdx] || '';
  }

  /* ── Animate AI bars when page 7 is in view ─────────── */
  function animateBarsOnPage(pageIdx) {
    if (pageIdx === 7) {
      document.querySelectorAll('.ai-fill').forEach(el => {
        const target = el.style.width;
        el.style.transition = 'none';
        el.style.width = '0%';
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            el.style.transition = 'width 1.2s cubic-bezier(.4,0,.2,1)';
            el.style.width = target;
          });
        });
      });
    }
  }

  /* ── Init StPageFlip ─────────────────────────────────── */
  let pageFlip = null;

  function initFlip() {
    const { width, height } = getBookSize();

    if (pageFlip) {
      // Destroy previous instance if reinitialising
      try { pageFlip.destroy(); } catch(e) {}
      pageFlip = null;
    }

    pageFlip = new St.PageFlip(document.getElementById('flipbook'), {
      width,
      height,
      size:             'fixed',
      minWidth:         200,
      maxWidth:         520,
      minHeight:        300,
      maxHeight:        900,
      maxShadowOpacity: 0.6,
      showCover:        true,   // first & last pages shown as single covers
      mobileScrollSupport: false,
      clickEventForward:   true,
      usePortrait:      false,
      startZIndex:      0,
      autoSize:         false,
      drawShadow:       true,
      flippingTime:     850,
      useMouseEvents:   true,
      swipeDistance:    30,
      startPage:        0,
    });

    pageFlip.loadFromHTML(document.querySelectorAll('.page'));

    /* ── Events ──────────────────────────────────────────── */
    pageFlip.on('flip', (e) => {
      const pg = e.data;
      updateDots(pg);
      animateBarsOnPage(pg);

      prevBtn.disabled = (pg === 0);
      nextBtn.disabled = (pg >= TOTAL - 1);
    });

    pageFlip.on('changeState', (e) => {
      // Update arrows on state change too
      const pg = pageFlip.getCurrentPageIndex();
      prevBtn.disabled = (pg === 0);
      nextBtn.disabled = (pg >= TOTAL - 1);
    });

    // Init state
    prevBtn.disabled = true;
    nextBtn.disabled = false;
    pageLabel.textContent = 'Cover';
  }

  /* ── Buttons ─────────────────────────────────────────── */
  prevBtn.addEventListener('click', () => { pageFlip && pageFlip.flipPrev(); });
  nextBtn.addEventListener('click', () => { pageFlip && pageFlip.flipNext(); });

  if (openBtn) {
    openBtn.addEventListener('click', () => { pageFlip && pageFlip.flip(1); });
  }

  /* ── Keyboard ────────────────────────────────────────── */
  document.addEventListener('keydown', (e) => {
    if (!pageFlip) return;
    if (['ArrowRight','ArrowDown',' '].includes(e.key)) { e.preventDefault(); pageFlip.flipNext(); }
    else if (['ArrowLeft','ArrowUp'].includes(e.key))   { e.preventDefault(); pageFlip.flipPrev(); }
    else if (e.key === 'Home') pageFlip.flip(0);
    else if (e.key === 'End')  pageFlip.flip(TOTAL - 1);
  });

  /* ── Resize ──────────────────────────────────────────── */
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(initFlip, 300);
  });

  /* ── Start ───────────────────────────────────────────── */
  initFlip();

})();
