export function createViewer({ root, card, signal, t }) {
  const css = document.createElement('style'),
    box = document.createElement('dialog');
  css.textContent = `
 #shell #card img,#shell #board .plate .face img,#shell #card .nu-fixed.module .nu-plate svg{pointer-events:auto!important;cursor:default!important;-webkit-user-drag:none}
 #shell #card .nu-fixed.module .nu-plate svg *{pointer-events:none}
 #shell #card img:focus-visible,#shell #card .nu-plate svg:focus-visible{outline:2px solid var(--water);outline-offset:-2px}
 #nu-image-viewer{position:fixed;inset:0;box-sizing:border-box;max-width:none;max-height:none;width:100%;height:100%;margin:0;border:0;padding:0;box-shadow:none;background:transparent;overflow:hidden;overscroll-behavior:contain;outline:none;touch-action:none;user-select:none;cursor:default;gap:0}
 #nu-image-viewer:not([open]){display:none}
 #nu-image-viewer[open]{display:grid;place-items:center}
 #nu-image-viewer::backdrop{background:rgba(2,7,16,.93)}
 #nu-image-viewer img,#nu-image-viewer svg{display:block;flex:none;max-width:none;max-height:none;object-fit:contain;pointer-events:none;transform-origin:center;user-select:none;-webkit-user-drag:none}
 #nu-image-viewer svg{background:radial-gradient(ellipse at 46% 42%,#153a53,#071a2c 84%);border-radius:12px;font-family:'Segoe UI Variable','Microsoft YaHei UI',sans-serif}
 `;
  box.id = 'nu-image-viewer';
  box.setAttribute('aria-label', t('图片', 'Image'));
  root.append(css, box);
  const match = '#card img,#board .plate .face img,#card .nu-plate svg';
  const activePointers = new Map();
  let item = null,
    ratio = 1,
    x = 0,
    y = 0,
    scale = 1,
    fw = 0,
    fh = 0,
    moved = false,
    source = null,
    restore = null;
  function draw() {
    if (!item) return;
    const dx = Math.max(0, (fw * scale - box.clientWidth) / 2),
      dy = Math.max(0, (fh * scale - box.clientHeight) / 2);
    x = Math.min(dx, Math.max(-dx, x));
    y = Math.min(dy, Math.max(-dy, y));
    item.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
  }
  function fit() {
    if (!box.open || !item) return;
    const w = box.clientWidth,
      h = box.clientHeight,
      pad = Math.min(22, Math.min(w, h) * 0.025);
    fw = Math.min(w - 2 * pad, (h - 2 * pad) * ratio);
    if (source?.matches('img.portrait,#board img')) fw = Math.min(fw, 540);
    fh = fw / ratio;
    item.style.width = fw + 'px';
    item.style.height = fh + 'px';
    draw();
  }
  function zoom(next, cx, cy) {
    const old = scale;
    scale = Math.min(6, Math.max(1, next));
    const a = cx - box.clientWidth / 2,
      b = cy - box.clientHeight / 2;
    x = a + ((x - a) * scale) / old;
    y = b + ((y - b) * scale) / old;
    draw();
  }
  function done() {
    if (box.open) return;
    activePointers.clear();
    box.replaceChildren();
    item = source = null;
    if (restore?.isConnected && root.activeElement !== restore) restore.focus({ preventScroll: true });
    restore = null;
  }
  function show(el) {
    if (box.open) return;
    const svg = el.localName === 'svg';
    if (!svg && (!el.complete || !el.naturalWidth)) return;
    const vb = svg && el.viewBox.baseVal;
    ratio = svg ? vb.width / vb.height : el.naturalWidth / el.naturalHeight;
    if (!Number.isFinite(ratio) || ratio <= 0) return;
    source = el;
    restore = root.activeElement;
    scale = 1;
    x = y = 0;
    moved = false;
    activePointers.clear();
    if (svg) {
      item = el.cloneNode(true);
      item.removeAttribute('tabindex');
      const ids = new Map();
      for (const n of item.querySelectorAll('[id]')) {
        const v = 'nu-view-' + n.id;
        ids.set(n.id, v);
        n.id = v;
      }
      for (const n of item.querySelectorAll('[fill],[stroke],[clip-path],[filter],[mask],[href]'))
        for (const k of ['fill', 'stroke', 'clip-path', 'filter', 'mask', 'href']) {
          const v = n.getAttribute(k);
          if (!v) continue;
          const id = v.startsWith('url(#') ? v.slice(5, -1) : k === 'href' ? v.slice(1) : '';
          if (ids.has(id))
            n.setAttribute(k, k === 'href' ? '#' + ids.get(id) : 'url(#' + ids.get(id) + ')');
        }
    } else {
      item = new Image();
      item.alt = el.alt;
      item.src = el.currentSrc || el.src;
    }
    box.setAttribute(
      'aria-label',
      el.getAttribute('aria-label') || el.alt || el.closest('.plate')?.textContent || t('图片', 'Image'),
    );
    box.replaceChildren(item);
    box.showModal();
    fit();
  }
  function prepare(el) {
    if (el.closest('#card')) {
      el.tabIndex = 0;
      el.setAttribute('aria-haspopup', 'dialog');
    }
  }
  function add(n) {
    if (n.nodeType !== 1) return;
    if (n.matches(match)) prepare(n);
    for (const el of n.querySelectorAll('img,.nu-plate svg')) if (el.matches(match)) prepare(el);
  }
  const observer = new MutationObserver((changes) => {
    for (const change of changes) for (const n of change.addedNodes) add(n);
  });
  observer.observe(card, { childList: true, subtree: true });
  add(card);
  const ro = new ResizeObserver(fit);
  ro.observe(box);
  root.addEventListener(
    'dragstart',
    (e) => {
      if (e.target.closest?.(match)) e.preventDefault();
    },
    { capture: true, signal },
  );
  root.addEventListener(
    'click',
    (e) => {
      const el = e.target.closest?.(match);
      if (!el || box.open || e.button !== 0) return;
      e.preventDefault();
      e.stopPropagation();
      show(el);
    },
    { capture: true, signal },
  );
  root.addEventListener(
    'keydown',
    (e) => {
      if (box.open || e.repeat || !['Enter', ' '].includes(e.key)) return;
      const el = e.target.closest?.(match);
      if (!el) return;
      e.preventDefault();
      e.stopPropagation();
      show(el);
    },
    { capture: true, signal },
  );
  box.onclose = done;
  box.oncancel = (e) => {
    e.preventDefault();
    box.close();
  };
  box.onwheel = (e) => {
    e.preventDefault();
    e.stopPropagation();
    zoom(
      scale * Math.exp(-Math.max(-0.6, Math.min(0.6, e.deltaY * (e.deltaMode ? 0.045 : 0.002)))),
      e.clientX,
      e.clientY,
    );
  };
  box.onpointerdown = (e) => {
    if (e.button !== 0) return;
    if (!activePointers.size) moved = false;
    else moved = true;
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    box.setPointerCapture(e.pointerId);
  };
  box.onpointermove = (e) => {
    const a = activePointers.get(e.pointerId);
    if (!a) return;
    const dx = e.clientX - a.x,
      dy = e.clientY - a.y;
    if (!moved && Math.hypot(dx, dy) < 5) return;
    moved = true;
    const b = Array.from(activePointers.values()).find((pt) => pt !== a);
    if (b) {
      const d = Math.hypot(b.x - a.x, b.y - a.y);
      if (d > 2)
        zoom(
          (scale * Math.hypot(b.x - e.clientX, b.y - e.clientY)) / d,
          (b.x + a.x) / 2,
          (b.y + a.y) / 2,
        );
    } else {
      x += dx;
      y += dy;
      draw();
    }
    a.x = e.clientX;
    a.y = e.clientY;
  };
  box.onpointerup =
    box.onpointercancel =
    box.onlostpointercapture =
      (e) => activePointers.delete(e.pointerId);
  box.onclick = (e) => {
    e.stopPropagation();
    if (!moved) box.close();
    moved = false;
  };
  return {
    dispose() {
      ro.disconnect();
      observer.disconnect();
      restore = null;
      if (box.open) box.close();
      box.remove();
      css.remove();
    },
  };
}
