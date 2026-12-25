/* Shared progressive mobile layout enhancer for PMLE chapter HTML pages.
 * Runs cleanly without cloning nodes so all interactive chapter listeners stay intact.
 * Auto-injected idempotently by build_site.py.
 */
(() => {
  const MOBILE_BP = 680;
  const MATRIX_CLASSES = ['rl-grid-board', 'pixel-grid', 'circle-grid', 'cores-grid', 'grid-8x8'];

  function isScrollContainer(el) {
    let p = el.parentElement;
    while (p && p !== document.body && p !== document.documentElement) {
      const s = getComputedStyle(p);
      if (s.overflowX === 'auto' || s.overflowX === 'scroll') return p;
      p = p.parentElement;
    }
    return null;
  }

  function hasMatrixClass(el) {
    if (!el.classList) return false;
    return MATRIX_CLASSES.some((cls) => el.classList.contains(cls));
  }

  function ensureWrapped(el, extraClass, hintText) {
    const existingParent = el.parentElement;
    if (existingParent && existingParent.classList.contains('pmle-scroll-wrap')) {
      return existingParent;
    }
    const wrap = document.createElement('div');
    wrap.className = `pmle-scroll-wrap${extraClass ? ` ${extraClass}` : ''}`;
    existingParent.insertBefore(wrap, el);
    wrap.appendChild(el);

    if (hintText) {
      const hint = document.createElement('div');
      hint.className = 'pmle-scroll-hint';
      hint.setAttribute('aria-hidden', 'true');
      hint.textContent = hintText;
      wrap.insertAdjacentElement('afterend', hint);
    }
    return wrap;
  }

  function updateHints() {
    const isMobile = window.innerWidth <= MOBILE_BP;
    const wraps = document.querySelectorAll('.pmle-scroll-wrap');
    for (const wrap of wraps) {
      const hint = wrap.nextElementSibling;
      if (!hint || !hint.classList.contains('pmle-scroll-hint')) continue;
      const scrollable = isMobile && wrap.scrollWidth > wrap.clientWidth + 4;
      hint.classList.toggle('is-visible', scrollable);
    }
  }

  function enhanceTables() {
    const isMobile = window.innerWidth <= MOBILE_BP;
    const tables = document.querySelectorAll('table');
    for (const table of tables) {
      const scrollAncestor = isScrollContainer(table);
      if (isMobile) {
        const cols = table.querySelectorAll('tr:first-child th, tr:first-child td').length;
        const wrap = scrollAncestor || ensureWrapped(table, 'pmle-table-wrap', 'Swipe table \u2192');
        if (wrap.classList.contains('pmle-table-wrap')) {
          if (cols >= 7) {
            table.style.setProperty('--pmle-table-minw', '640px');
          } else if (cols >= 5) {
            table.style.setProperty('--pmle-table-minw', '520px');
          } else {
            table.style.removeProperty('--pmle-table-minw');
          }
        }
      } else {
        table.style.removeProperty('--pmle-table-minw');
      }
    }
  }

  function enhanceSvgs() {
    const isMobile = window.innerWidth <= MOBILE_BP;
    const svgs = document.querySelectorAll('svg');
    for (const svg of svgs) {
      // Skip tiny icons / inline decorative svgs
      if (svg.closest('button, a, h1, h2, h3, .badge, .pill, .icon')) continue;
      const vb = svg.getAttribute('viewBox');
      if (!vb) continue;
      const parts = vb.trim().split(/[\s,]+/).map(Number);
      if (parts.length !== 4 || !(parts[2] >= 400)) continue;
      const textCount = svg.querySelectorAll('text').length;
      if (textCount < 3) continue;

      const vbW = parts[2];
      if (!isMobile) {
        svg.style.removeProperty('min-width');
        svg.style.removeProperty('width');
        continue;
      }

      // Compute actual rendered SVG width cleanly (falls back to parent/viewport if hidden)
      const svgRect = svg.getBoundingClientRect();
      const host = svg.parentElement;
      const hostRect = host ? host.getBoundingClientRect() : null;
      const renderedW = svgRect.width > 40 ? svgRect.width : (hostRect && hostRect.width > 40 ? hostRect.width : window.innerWidth - 32);
      const currentScale = renderedW / vbW;

      const threshold = vbW >= 520 ? 0.62 : 0.58;
      if (currentScale < threshold) {
        const wrap = ensureWrapped(svg, 'pmle-svg-wrap', 'Swipe diagram \u2192');
        if (wrap.parentElement) wrap.parentElement.setAttribute('data-pmle-unmin', '1');
        const targetMin = Math.round(Math.min(vbW, Math.max(Math.round(vbW * 0.68), vbW >= 520 ? 500 : Math.round(vbW * 0.65))));
        svg.style.minWidth = `${targetMin}px`;
        svg.style.width = `${targetMin}px`;
      } else {
        svg.style.removeProperty('min-width');
        svg.style.removeProperty('width');
      }
    }
  }

  function enhanceSqueezedGrids() {
    const isMobile = window.innerWidth <= MOBILE_BP;

    if (!isMobile) {
      for (const el of document.querySelectorAll('[data-pmle-stack="1"]')) {
        el.removeAttribute('data-pmle-stack');
      }
      for (const el of document.querySelectorAll('[data-pmle-unmin="1"]')) {
        el.removeAttribute('data-pmle-unmin');
      }
      return;
    }

    // Clear old markers before re-evaluating on resize
    for (const el of document.querySelectorAll('[data-pmle-stack="1"]')) {
      el.removeAttribute('data-pmle-stack');
    }

    // First relax oversized min-width boxes inside non-scroll containers so children can fit
    for (const el of document.querySelectorAll('body *')) {
      if (el.tagName === 'TABLE' || el.tagName === 'SVG' || el.tagName === 'PRE') continue;
      if (el.classList.contains('pmle-scroll-wrap') || el.parentElement?.classList.contains('pmle-scroll-wrap')) continue;
      if (isScrollContainer(el)) continue;
      const s = getComputedStyle(el);
      const minW = parseFloat(s.minWidth);
      if (Number.isFinite(minW) && minW > window.innerWidth - 20) {
        el.setAttribute('data-pmle-unmin', '1');
      }
    }

    // Stack squeezed prose grids while keeping visual boards/matrices intact in scroll wraps
    const candidates = document.querySelectorAll('div, section, article, main, ul, ol');
    for (const el of candidates) {
      if (el.closest('.pmle-scroll-wrap')) continue;
      const s = getComputedStyle(el);
      if (s.display !== 'grid') continue;
      const colTracks = s.gridTemplateColumns.trim().split(/\s+/).filter(Boolean);
      if (colTracks.length < 2) continue;

      const rect = el.getBoundingClientRect();
      if (rect.width <= 0) continue;

      if (hasMatrixClass(el)) {
        if (el.scrollWidth > rect.width + 4) {
          ensureWrapped(el, 'pmle-matrix-wrap', 'Swipe grid \u2192');
        }
        continue;
      }

      const trackWidths = colTracks.map((t) => parseFloat(t)).filter((n) => Number.isFinite(n) && n > 0);
      const minColW = trackWidths.length ? Math.min(...trackWidths) : rect.width / colTracks.length;
      const avgColW = rect.width / colTracks.length;
      const textLen = (el.innerText || '').trim().length;
      const childCount = el.children.length;

      // Collapse 2-col grids when either track is squeezed (< 165px) or avg < 140px; 3+ col grids when < 130px each
      const isCramped = (colTracks.length >= 3 && avgColW < 130 && textLen > 50)
        || (colTracks.length === 2 && (minColW < 165 || avgColW < 140) && textLen > 60 && childCount >= 2);

      // Avoid collapsing tiny badge/button/label rows or inline legend grids
      if (!isCramped) continue;
      if (rect.height < 64 && colTracks.length <= 3) continue;

      // Skip if this looks like a compact 2-item key-value row with very short cells
      const longestChild = Array.from(el.children).reduce(
        (max, ch) => Math.max(max, ((ch.innerText || '').trim()).length),
        0
      );
      if (longestChild < 18) continue;

      el.setAttribute('data-pmle-stack', '1');
    }
  }

  let enhancing = false;
  function enhanceAll() {
    if (enhancing) return;
    enhancing = true;
    try {
      enhanceSqueezedGrids();
      enhanceTables();
      enhanceSvgs();
      updateHints();
    } finally {
      enhancing = false;
    }
  }

  let resizeTimer = null;
  function scheduleEnhance() {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(enhanceAll, 120);
  }

  function startObserver() {
    if (typeof MutationObserver === 'undefined' || !document.body) return;
    const obs = new MutationObserver((mutations) => {
      if (enhancing) return;
      for (const m of mutations) {
        if (m.addedNodes && m.addedNodes.length > 0) {
          scheduleEnhance();
          return;
        }
      }
    });
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      enhanceAll();
      startObserver();
    }, { once: true });
  } else {
    enhanceAll();
    startObserver();
  }
  window.addEventListener('resize', scheduleEnhance);
  window.addEventListener('load', () => setTimeout(enhanceAll, 120));
})();
