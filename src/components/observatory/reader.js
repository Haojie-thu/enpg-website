import nuDossiers from './dossiers.json';
export function createReader({ shell, layer, card, root, signal, t }) {
  const skin = document.createElement('style');
  skin.textContent = `
 #nu-sheet .principles .rx-head{position:relative;padding-right:66px;min-height:25px;line-height:25px}
 #nu-sheet .principles .nu-lead.rx-summary{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:5;line-clamp:5;max-height:5lh;overflow:hidden;text-overflow:ellipsis;text-wrap:wrap;white-space:normal}
 #shell button.rx-toggle{font-family:inherit;font-size:13px;font-weight:500;line-height:1.5;color:var(--water);border:0;background:transparent;display:inline-flex;align-items:center;justify-content:center;gap:5px;margin:0;padding:2px 5px;min-height:24px;min-width:48px;cursor:pointer;border-radius:6px;letter-spacing:normal;white-space:nowrap;flex:none}
 #shell .rx-head .rx-toggle{position:absolute;right:0;top:50%;transform:translateY(-50%)}
 #shell .rx-toggle::before{content:'';width:6px;height:6px;border-left:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(45deg);display:block}
 #shell .rx-toggle[aria-expanded=true]::before{transform:rotate(225deg);margin-right:2px}
 #shell .rx-toggle:hover,#shell .rx-toggle:focus-visible{background:var(--tint)}
 #shell .rx-toggle:focus-visible,#nu-rx-body:focus-visible{outline:1px solid var(--water);outline-offset:-2px}
 #shell #nu-rx[hidden]{display:none!important}
 #shell #nu-rx{position:absolute;z-index:120;isolation:isolate;box-sizing:border-box;display:flex;flex-direction:column;margin:0;min-height:0;max-width:none;overflow:hidden;pointer-events:auto;background:linear-gradient(155deg,#10233bfa,#091626fc 75%);border:1px solid #82bdee40;border-radius:16px;box-shadow:0 18px 54px #02081166;overscroll-behavior:contain;color:#dfebf7;user-select:none}
 #nu-rx .rx-top{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 15px 12px 20px;border-bottom:1px solid var(--rule);flex:none}
 #nu-rx .rx-title{display:flex;align-items:baseline;gap:10px;overflow:hidden;font-size:15px;font-weight:600;letter-spacing:.01em;color:var(--ink)}
 #nu-rx .rx-title span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
 #nu-rx .rx-title small{font-size:13px;color:var(--water);font-weight:500;white-space:nowrap;flex:none}
 #nu-rx #nu-rx-body{margin:0;flex:auto;min-height:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;touch-action:pan-y;scrollbar-width:thin;scrollbar-color:#477394 transparent;padding:16px 21px 19px;text-align:start;text-wrap:pretty;overflow-wrap:anywhere;font-size:15px;line-height:1.89;color:#dbe8f6;user-select:text}
 #nu-rx #nu-rx-body.can-drag{cursor:grab;user-select:none}
 #nu-rx #nu-rx-body.dragging{cursor:grabbing}
 #nu-rx #nu-rx-body p{padding:0;margin:0;color:inherit;line-height:inherit;font:inherit}
 @container(max-width:760px){#nu-rx .rx-top{padding:7px 10px 7px 14px}#nu-rx #nu-rx-body{padding:11px 14px 14px;font-size:14px;line-height:1.75}#shell .rx-toggle::before{transform:rotate(135deg)}#shell .rx-toggle[aria-expanded=true]::before{transform:rotate(-45deg)}}`;
  const pane = document.createElement('aside');
  pane.lang = 'zh-CN';
  pane.id = 'nu-rx';
  pane.hidden = true;
  pane.setAttribute('aria-labelledby', 'nu-rx-title');
  pane.innerHTML = `<div class="rx-top"><div class="rx-title" id="nu-rx-title"><span></span><small>反应通道</small></div><button type="button" class="rx-toggle" aria-expanded="true" aria-controls="nu-rx">${t('收起', 'Close')}</button></div><div id="nu-rx-body" tabindex="0" role="region" aria-label="反应通道详细说明"><p></p></div>`;
  shell.append(skin, pane);
  const body = pane.querySelector('#nu-rx-body'),
    title = pane.querySelector('.rx-title span'),
    copy = body.querySelector('p');
  let current = '',
    drag = null,
    origin = null;
  function place() {
    if (pane.hidden) return;

    // Work in shell coordinates, not viewport coordinates: the page scrolls and the atlas can enter fullscreen.
    const bounds = shell.getBoundingClientRect(),
      box = card.getBoundingClientRect();
    const gap = 12,
      pad = 12,
      vw = shell.clientWidth,
      vh = shell.clientHeight;
    const room = box.left - bounds.left - gap - pad;
    const side = box.width > 0 && room >= 300;
    const width = Math.min(side ? 480 : 520, side ? room : vw - 2 * pad);
    const left = side ? box.left - bounds.left - gap - width : (vw - width) / 2;
    const bottom = side ? bounds.bottom - box.bottom : vh - (box.top - bounds.top) + gap;
    const limit = side ? box.height : vh - bottom - pad;
    Object.assign(pane.style, {
      left: left + 'px',
      bottom: bottom + 'px',
      width: Math.floor(width) + 'px',
      maxHeight: Math.max(100, limit) + 'px',
    });
    body.classList.toggle('can-drag', body.scrollHeight > body.clientHeight + 1);
  }
  function sync() {
    const button = card.querySelector('.rx-head .rx-toggle');
    if (button) {
      const open = !pane.hidden && button.dataset.id === current;
      button.textContent = open ? t('收起', 'Close') : t('展开', 'Expand');
      button.setAttribute('aria-expanded', String(open));
    }
  }
  function close() {
    const focused = pane.contains(root.activeElement);
    pane.hidden = true;
    drag = null;
    current = '';
    delete pane.dataset.id;
    sync();
    if (focused && origin?.isConnected) origin.focus({ preventScroll: true });
    origin = null;
  }
  pane.querySelector('button').onclick = close;
  function bind(sheet, a) {
    const heading = sheet.querySelector('.rx-head');
    if (!heading) return;
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.dataset.id = a.id;
    toggle.className = 'rx-toggle';
    toggle.setAttribute('aria-controls', pane.id);
    heading.append(toggle);
    sync();
    toggle.onclick = () => {
      if (current === a.id && !pane.hidden) {
        close();
        return;
      }
      origin = toggle;
      current = a.id;
      pane.dataset.id = current;
      title.textContent = a.name;
      copy.textContent = nuDossiers[current].intro[1];
      pane.hidden = false;
      place();
      body.scrollTop = 0;
      sync();
    };
  }
  body.onpointerdown = (e) => {
    if (
      e.pointerType !== 'mouse' ||
      e.button ||
      e.shiftKey ||
      body.scrollHeight <= body.clientHeight + 1 ||
      e.clientX >= body.getBoundingClientRect().left + body.clientWidth
    )
      return;
    drag = [e.pointerId, e.clientY, body.scrollTop];
    body.setPointerCapture(e.pointerId);
    body.classList.add('dragging');
  };
  body.onpointermove = (e) => {
    if (drag && drag[0] === e.pointerId) body.scrollTop = drag[2] + drag[1] - e.clientY;
  };
  body.onlostpointercapture =
    body.onpointerup =
    body.onpointercancel =
      () => {
        drag = null;
        body.classList.remove('dragging');
      };
  const watch = new ResizeObserver(place);
  watch.observe(layer);
  watch.observe(card);
  window.addEventListener('resize', place, { signal });
  return {
    bind,
    close,
    dispose() {
      watch.disconnect();
      pane.remove();
      skin.remove();
    },
  };
}
