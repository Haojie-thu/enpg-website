import { createReader } from './reader.js';
import { createViewer } from './viewer.js';
import layout from './shell.html?raw';
import styles from './atlas.css?raw';
import adaptive from './embed.css?raw';
import moonUrl from './moon.webp';
import debrisUrl from './debris.webp';
import records from './records.json';
import catalog from './sources.json';
import homes from './profiles.json';
import initialNews from './news.json';
import nuDossiers from './dossiers.json';
import images from './images.json';

// Use the deployment base, not the domain root (GitHub Pages runs under /enpg-website/).
const imageURL = (image) => `${import.meta.env.BASE_URL}observatory/${image.file}`;
import { nuGlyph } from './icons.js';
import { english } from './english.js';

export function startAtlas(layer, bitmap, lang) {
  const root = layer.shadowRoot || layer.attachShadow({ mode: 'open' });
  root.innerHTML = `<style>${styles}\n${adaptive}</style>${layout}`;
  const en = lang === 'en';
  const t = (zh, eng) => (en ? eng : zh);
  const all = records.map((row) => ({ ...row, ...(en ? row.en : {}), zhTech: row.tech }));
  let refreshSky;
  if (en) english(root);
  ('use strict');
  const $ = (s) => root.querySelector(s),
    get = (id) => all.find((r) => r.id === id),
    field = $('.field'),
    can = $('#points'),
    ctx = can.getContext('2d'),
    ocean = $('#ocean'),
    dialog = $('#dialog'),
    card = $('#card'),
    q = $('#query'),
    out = $('#results'),
    source = {
      astrophysical: '高能天体',
      atmospheric: '大气',
      reactor: '反应堆',
      accelerator: '加速器',
      solar: '太阳',
      geo: '地球内部',
      supernova: '超新星',
      decay: '核衰变',
      'radioactive-source': '放射源',
    },
    states = {
      paused: '暂停取数',
      unknown: '待核实',
      running: '运行中',
      construction: '建设中',
      planned: '规划中',
      completed: '已结束',
      cancelled: '已取消',
    },
    stateOrder = {
      paused: 3,
      unknown: 4,
      running: 0,
      construction: 1,
      planned: 2,
      completed: 3,
      cancelled: 4,
    },
    kind = {
      auxiliary: '辅助实验',
      detector: '探测实验',
      concept: '方案',
      beam: '束流设施',
      lab: '实验室',
      network: '联合网络',
    },
    rad = Math.PI / 180,
    { sin, cos, sqrt, atan2, asin, acos, PI, abs, max, min, hypot } = Math,
    clamp = (n, a, b) => min(b, max(a, n)),
    reduced = matchMedia('(prefers-reduced-motion:reduce)');
  const safe = (x) => String(x).replace(/[&<>"']/g, (v) => `&#${v.charCodeAt(0)};`),
    link = (u, n) =>
      /^https?:\/\//.test(u)
        ? `<a target="_blank" rel="noopener noreferrer" href="${safe(u)}">${n}</a>`
        : '';
  const siteIDs = new Map(
    Object.entries({
      juno: ['kaiping', 'juno-cd'],
      tao: ['taishan', 'tao-cd'],
      'daya-bay': ['dayabay', 'dayabay-ads'],
      kamland: ['kamioka-kl', 'kl-outer'],
      'kamland-zen': ['kamioka-kl', 'kl-zen-ib'],
    }),
  );
  for (const r of all) {
    const [s, d] = siteIDs.get(r.id) || [r.siteId || 'site-' + r.id, r.detectorId || r.id];
    r.siteId = s;
    r.detectorId = d;
  }

  const HOME = { lon: get('trident').lon, lat: get('trident').lat };
  const BEAMS = {
    dune: [{ lat: 41.84, lon: -88.26, label: 'LBNF', km: '1,300 km' }],
    lbnf: [{ lat: 44.35, lon: -103.75, label: 'DUNE', km: '1,300 km' }],
    nova: [{ lat: 41.84, lon: -88.26, label: 'NuMI', km: '810 km' }],
    minos: [{ lat: 41.84, lon: -88.26, label: 'NuMI', km: '735 km' }],
    numi: [
      { lat: 48.38, lon: -92.83, label: 'NOvA', km: '810 km' },
      { lat: 47.82, lon: -92.24, label: 'MINOS', km: '735 km' },
    ],
    opera: [{ lat: 46.23, lon: 6.05, label: 'CNGS', km: '730 km' }],
    cngs: [{ lat: 42.45, lon: 13.57, label: 'OPERA', km: '730 km' }],
    t2k: [{ lat: 36.46, lon: 140.6, label: 'J-PARC', km: '295 km' }],
    'hyper-kamiokande': [{ lat: 36.46, lon: 140.6, label: 'J-PARC', km: '295 km' }],
    'j-parc-beam': [{ lat: 36.43, lon: 137.31, label: '神冈', km: '295 km' }],
    k2k: [{ lat: 36.15, lon: 140.07, label: 'KEK', km: '250 km' }],
  };
  let mode = 0,
    active = get('trident'),
    L = HOME.lon,
    B = HOME.lat,
    zoom = 1,
    W,
    H,
    R,
    groups = [],
    labels = [],
    scope = [],
    pool = [],
    moving = false,
    showGrid = true,
    auto = false,
    fly = null,
    drag = null,
    vx = 0,
    vy = 0,
    frame = 0,
    then = 0,
    ready = false;
  const fav =
      'juno icecube arca super-kamiokande dune baikal-gvd p-one trident sno-plus pierre-auger borexino nova reno jinping-neutrino-experiment coherent rno-g ino-ical baksan-observatory'.split(
        ' ',
      ),
    rank = (r) => (fav.includes(r.id) ? fav.indexOf(r.id) : 50);
  all.sort(
    (a, b) =>
      rank(a) - rank(b) ||
      (stateOrder[a.state] ?? 9) - (stateOrder[b.state] ?? 9) ||
      a.name.localeCompare(b.name),
  );
  const historical = (r) => r.state === 'completed' || r.state === 'cancelled';
  const stageSelect = $('#status'),
    srcSelect = $('#filter'),
    filters = $('.filters'),
    typeLabel = srcSelect.parentNode.cloneNode(true),
    typeSelect = typeLabel.querySelector('select');
  typeSelect.id = 'kind';
  typeSelect.setAttribute('aria-label', t('项目类型', 'Project type'));
  filters.prepend(typeLabel);
  filters.insertAdjacentHTML(
    'beforeend',
    `<button id="matches" aria-live="polite"></button><button id="defaults" aria-label="${t('重置筛选', 'Reset filters')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10a8 8 0 1 1 2 8M4 4v6h6"/></svg></button>`,
  );
  const facets = [typeSelect, srcSelect, stageSelect];
  const menus = [
    {
      '': '全部类型',
      detector: '探测实验',
      concept: '实验方案',
      lab: '实验室',
      beam: '束流设施',
      network: '联合网络',
      auxiliary: '辅助实验',
    },
    { '': '全部方向', ...source, none: '未标注' },
    {
      active: '未结束',
      running: '运行中',
      construction: '建设中',
      planned: '规划中',
      paused: '暂停取数',
      unknown: '待核实',
      completed: '已结束',
      cancelled: '已取消',
      '': '全部阶段',
    },
  ];
  if (en) english(root, { menus, source, states, kind });
  facets.forEach((el, i) => {
    el.replaceChildren(...Object.entries(menus[i]).map(([key, name]) => new Option(name, key)));
    el.onchange = apply;
  });
  stageSelect.value = 'active';
  srcSelect.setAttribute('aria-label', t('来源与研究方向', 'Source or topic'));
  const matchFacet = (r, i, v) =>
    !v ||
    (i === 0
      ? r.kind === v
      : i === 1
        ? v === 'none'
          ? !r.src.length
          : r.src.includes(v)
        : v === 'active'
          ? !historical(r)
          : r.state === v);
  function apply() {
    const vals = facets.map((el) => el.value);
    pool = all.filter((r) => vals.every((v, i) => matchFacet(r, i, v)));
    scope = pool.filter((r) => r.lat !== null);
    facets.forEach((el, i) => {
      const rest = all.filter((r) => vals.every((v, j) => i === j || matchFacet(r, j, v)));
      el.parentNode.classList.toggle('filtered', vals[i] !== ['', '', 'active'][i]);
      for (const op of el.options) {
        const n = rest.filter((r) => matchFacet(r, i, op.value)).length;
        op.dataset.n = n;
        op.disabled = !n && !!op.value && op.value !== 'active' && !op.selected;
        op.setAttribute('aria-label', `${op.textContent} (${n})`);
      }
    });
    const tally = $('#matches');
    tally.textContent = pool.length;
    tally.setAttribute(
      'aria-label',
      t(
        `查看 ${pool.length} 条匹配记录，${scope.length} 条有坐标`,
        `${pool.length} matches, ${scope.length} mapped`,
      ),
    );
    tally.disabled = !pool.length;
    $('#defaults').disabled = !vals[0] && !vals[1] && vals[2] === 'active';
    if (!pool.includes(active)) active = scope[0] || pool[0] || null;
    layer.dataset.records = String(scope.length);
    $('#empty').hidden = scope.length > 0;
    $('#empty').firstChild.textContent = pool.length
      ? t('匹配项目暂无固定坐标 ', 'No fixed location ')
      : t('没有匹配的项目 ', 'No matches ');
    nearby = [];
    details();
    paint();
  }
  function reset() {
    typeSelect.value = srcSelect.value = '';
    stageSelect.value = 'active';
    apply();
  }
  $('#clear').onclick = $('#defaults').onclick = reset;
  $('#matches').onclick = () =>
    picker(
      pool.slice(),
      en
        ? `Results · ${pool.length} (${scope.length} mapped)`
        : `筛选结果 · ${pool.length} 项（地图 ${scope.length}）`,
    );
  function coords(r) {
    if (r.lat === null) return t('不标单一位置', 'No single location');
    if (abs(r.lat) === 90) return r.lat < 0 ? '90° S' : '90° N';
    return `${abs(r.lat).toFixed(1)}°${r.lat < 0 ? 'S' : 'N'}　${abs(r.lon).toFixed(1)}°${r.lon < 0 ? 'W' : 'E'}`;
  }
  function stDot(state) {
    const st = states[state] ? state : 'completed';
    return `<i class="st st-${st}" aria-hidden="true"></i>`;
  }
  // Shared 24-unit pictograms for the globe and station index, not official logos.
  const symbols = {
    ice: 'M12 2v20M3.34 7l17.32 10M3.34 17L20.66 7M9 4l3 3 3-3M9 20l3-3 3 3M4 11l4-1-1-4M17 18l-1-4 4-1M4 13l4 1-1 4M17 6l-1 4 4 1',
    water:
      'M2 7Q4.5 4 7 7T12 7T17 7T22 7M2 12Q4.5 9 7 12T12 12T17 12T22 12M2 17Q4.5 14 7 17T12 17T17 17T22 17',
    sphere: 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12q9 6 18 0M12 3q-8 9 0 18 8-9 0-18M5 7q7 5 14 0',
    tank: 'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12c0 4 16 4 16 0V6M4 13c0 4 16 4 16 0M9 10v4M15 10v4',
    argon: 'M3 7l9-5 9 5v10l-9 5-9-5zM3 7l9 5 9-5M12 12v10M7 10v9M17 10v9',
    radio: 'M12 11v10M8 21h8M9 7q-4 4 0 8M15 7q4 4 0 8M6 4q-7 7 0 14M18 4q7 7 0 14',
    beam: 'M2 12h20M17 7l5 5-5 5M7 4v16M11 6v12',
    lab: 'M2 16L10 4l4 6 2-3 6 9M2 20h20M9 20v-4a3 3 0 0 1 6 0v4',
    sensor: 'M4 4v16M10 4v16M16 4v16M2 17L21 6M18 4l3 2-1 4',
  };
  function symbol(r) {
    let t = r.zhTech;
    return symbols[
      r.kind === 'beam'
        ? 'beam'
        : r.kind === 'lab'
          ? 'lab'
          : /射电/.test(t)
            ? 'radio'
            : /冰/.test(t)
              ? 'ice'
              : /海|湖/.test(t)
                ? 'water'
                : /液氩/.test(t)
                  ? 'argon'
                  : /闪烁/.test(t)
                    ? 'sphere'
                    : /水/.test(t)
                      ? 'tank'
                      : 'sensor'
    ];
  }

  function evidence(r) {
    const m = catalog[r.id];
    if (!m) return '';
    const src = m.url ? link(m.url, '依据') : '';
    return `<div class="audit" style="margin-top:10px;color:var(--muted);font-size:12px;line-height:1.7">${m.note ? `<div>${safe(m.note)}</div>` : ''}${src}  <time>核对 ${safe(m.date)}</time></div>`;
  }
  function cover(id) {
    const photo = images.covers[id];
    if (!photo) return '';
    return `<figure class="hero-photo"><img src="${imageURL(photo)}" width="${photo.w}" height="${photo.h}" decoding="async" alt="${safe(photo.alt)}"><small>${safe(photo.credit)}</small></figure>`;
  }
  function studyFigure(key, cls = 'ic-photo') {
    const image = images.figures[key];
    return `<figure class="${cls}"><img src="${imageURL(image)}" width="${image.w}" height="${image.h}" decoding="async" alt="${safe(image.alt)}"><figcaption>${safe(image.alt)}<small>${safe(image.credit)}</small></figcaption></figure>`;
  }
  function studyPhotos(keys) {
    return keys.length === 2
      ? `<div class="ic-pair">${keys.map((key) => studyFigure(key, '')).join('')}</div>`
      : keys.map((key) => studyFigure(key)).join('');
  }
  function detail(r) {
    const who = catalog[r.id];
    const badge = images.badges[r.id];
    const icon = badge
      ? `<img class="badge portrait" alt="${safe(r.name)}" src="${imageURL(badge)}" decoding="async">`
      : `<svg class="badge" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="${symbol(r)}"/></svg>`;
    return `<div class="identity">${icon}<div><div class="stamp">${stDot(r.state)}${safe(states[r.state])}</div><h3 class="name">${safe(r.name)}</h3></div></div>${who?.name ? `<div class="credit">${link(who.person, safe(who.name))} <span>${safe(who.role)}</span></div>` : ''}<div class="place">${safe(r.place)}</div><p class="position">${coords(r)}</p>`;
  }

  // Keep this group stable until a new map target or filter is selected.
  let nearby = [];
  function pickOnMap(row, items) {
    if (!row) return;
    stop();
    moving = false;
    hint(null);
    active = row;
    lastSeen.set(key(row), ++picked);
    details(items.slice().sort(byRank));
    paint(true);
  }
  function peerButtons(items) {
    return items
      .map(
        (r) =>
          `<button type="button" data-peer="${safe(r.id)}" aria-pressed="${r === active}">${stDot(r.state)}<span>${safe(r.name)}</span></button>`,
      )
      .join('');
  }
  const railObserver = new ResizeObserver(fitPeers);
  function fitPeers() {
    const strip = $('.rail .nearby');
    if (!strip || !strip.clientWidth) return;
    const more = $('.more-peers'),
      pop = $('.peer-pop'),
      nodes = [...strip.children];
    more.hidden = true;
    for (const b of nodes) b.hidden = false;
    const gap = parseFloat(getComputedStyle(strip).columnGap) || 0;
    const widths = nodes.map((b) => b.getBoundingClientRect().width);
    if (
      widths.reduce((a, b) => a + b, 0) + gap * (nodes.length - 1) <= strip.clientWidth &&
      !nodes.some((b) => b.lastElementChild.scrollWidth > b.lastElementChild.clientWidth + 1)
    ) {
      pop.hidePopover();
      return;
    }
    more.hidden = false;
    more.textContent = en ? `+${nodes.length - 1}` : `还有 ${nodes.length - 1} 项`;
    let space = strip.clientWidth,
      shown = 0;
    nodes.forEach((b, i) => {
      if (
        i &&
        (widths[i] > space || b.lastElementChild.scrollWidth > b.lastElementChild.clientWidth + 1)
      )
        b.hidden = true;
      else {
        space -= widths[i] + gap;
        shown++;
      }
    });
    more.textContent = en ? `+${nodes.length - shown}` : `还有 ${nodes.length - shown} 项`;
    more.setAttribute(
      'aria-label',
      pop.matches(':popover-open')
        ? t('收起附近项目', 'Hide nearby projects')
        : t(`${more.textContent}，展开全部 ${nodes.length} 个项目`, `Show all ${nodes.length} projects`),
    );
    if (pop.matches(':popover-open')) positionPeers(strip.parentElement, pop);
  }
  function positionPeers(rail, pop) {
    const r = rail.getBoundingClientRect();
    pop.style.width = r.width + 'px';
    pop.style.left = r.left + 'px';
    pop.style.bottom = innerHeight - r.top + 5 + 'px';
    pop.style.maxHeight = Math.min(400, r.top - 12, innerHeight * 0.55) + 'px';
  }
  function pinPeers(peers) {
    const rail = document.createElement('div');
    rail.className = 'rail';
    rail.innerHTML = `<div class="nearby" role="group" aria-label="${t('附近项目', 'Nearby projects')}">${peers}</div><button type="button" class="more-peers" popovertarget="peer-list" aria-expanded="false" aria-controls="peer-list" hidden></button><div id="peer-list" popover="auto" class="peer-pop" role="group" aria-label="${t('附近全部项目', 'All nearby projects')}"><div class="peer-head">${t('附近项目', 'Nearby projects')}<span>${nearby.length}</span></div>${peers}</div>`;
    $('.station').append(rail);
    const [strip, more, pop] = rail.children;
    strip.prepend(strip.querySelector('[aria-pressed=true]') || strip.firstElementChild);
    pop.onbeforetoggle = (e) => {
      if (e.newState === 'open') positionPeers(rail, pop);
    };
    pop.ontoggle = () => {
      const open = pop.matches(':popover-open');
      more.setAttribute('aria-expanded', String(open));
      more.setAttribute(
        'aria-label',
        open
          ? t('收起附近项目', 'Hide nearby projects')
          : t(
              `${more.textContent}，展开全部 ${strip.children.length} 个项目`,
              `Show all ${strip.children.length} projects`,
            ),
      );
      if (!open) return;
      const selected = pop.querySelector('[aria-pressed=true]');
      selected?.focus({ preventScroll: true });
      if (selected) pop.scrollTop = Math.max(0, selected.offsetTop - pop.clientHeight / 2);
    };
    pop.onclick = (e) => {
      if (e.target.closest('[data-peer]')) pop.hidePopover();
    };
    railObserver.observe(rail);
    fitPeers();
  }
  function renderPeers() {
    railObserver.disconnect();
    $('.rail')?.remove();
    const a = active;
    if (!a) return;
    const peers = nearby.length > 1 ? peerButtons(nearby) : '';
    const brief = `<span class="mini-brief">${stDot(a.state)} <strong>${safe(a.name)}</strong> · ${safe(a.tech)}</span>`;
    mini.innerHTML = peers ? brief + peers : brief;
    if (!historical(a)) {
      if (peers) pinPeers(peers);
      return;
    }
    let wrap = $('.nearby-wrap');
    if (peers) {
      const html = `<div class="nearby-head">${t('附近', 'Nearby')} · ${nearby.length}</div><div class="nearby" role="group" aria-label="${t('附近的实验', 'Nearby experiments')}">${peers}</div>`;
      if (wrap) wrap.innerHTML = html;
      else {
        wrap = document.createElement('div');
        wrap.className = 'nearby-wrap';
        wrap.innerHTML = html;
        $('.nu-scroll').appendChild(wrap);
      }
    } else if (wrap) {
      wrap.remove();
    }
  }
  // Global bulletin and station-local pages live on separate clocks.
  // HTML below uses local templates; catalogue and report fields pass through safe/link.

  const reports = initialNews.slice().sort((x, y) => y.published.localeCompare(x.published));

  let newsIndex = 0,
    newsTimer,
    newsPaused = reduced.matches,
    demo;
  const bulletin = document.createElement('section');
  bulletin.className = 'bulletin';
  bulletin.setAttribute('aria-label', t('合作组新闻', 'News (ZH)'));
  bulletin.innerHTML = `<div class="wire">${nuGlyph('news')}${t('合作组新闻', 'News (ZH)')}<span class="news-count"></span><button data-news-prev aria-label="${t('上一条新闻', 'Previous story')}">${nuGlyph('prev')}</button><button data-news-play></button><button data-news-next aria-label="${t('下一条新闻', 'Next story')}">${nuGlyph('next')}</button></div><div class="stories"></div><span id="newsError" role="alert" hidden>无法打开原文</span>`;
  const stories = bulletin.querySelector('.stories');
  stories.lang = 'zh-CN';
  stories.innerHTML = reports.length
    ? reports
        .map(
          (n) =>
            `<article><div>${link(n.url, safe(n.title))}</div><p>${safe(n.summary)}</p><footer>${safe(n.publisher)}<time>${safe(n.published)}</time></footer></article>`,
        )
        .join('')
    : '<p>暂无已收录的合作组新闻</p>';
  const transport = bulletin.querySelector('[data-news-play]');
  function scheduleNews() {
    clearTimeout(newsTimer);
    if (
      !visible ||
      newsPaused ||
      closed ||
      document.hidden ||
      card.hidden ||
      reports.length < 2 ||
      !bulletin.isConnected ||
      bulletin.matches(':hover') ||
      bulletin.querySelector('a:focus,button:focus-visible')
    )
      return;
    newsTimer = setTimeout(() => changeNews(1), 7000);
  }
  function changeNews(delta) {
    const prev = stories.querySelector('.current');
    if (reports.length) newsIndex = (newsIndex + delta + reports.length) % reports.length;
    Array.from(stories.querySelectorAll('article')).forEach((node, i) => {
      node.inert = i !== newsIndex;
      node.classList.toggle('current', i === newsIndex);
    });
    const next = stories.querySelector('.current');
    if (next && next !== prev) {
      next.scrollTop = 0;
      for (const node of stories.children) for (const anim of node.getAnimations()) anim.cancel();
      if (prev && delta && !reduced.matches) {
        const motion = { duration: 480, easing: 'cubic-bezier(.45,0,.18,1)' },
          edge = (n) => `translate3d(${n * 100}%,0,0)`;
        prev.animate(
          [
            { transform: edge(0), visibility: 'visible' },
            { transform: edge(-delta), visibility: 'visible' },
          ],
          motion,
        );
        next.animate([{ transform: edge(delta) }, { transform: edge(0) }], motion);
      }
    }
    bulletin.querySelector('#newsError').hidden = true;
    bulletin.querySelector('.news-count').textContent =
      reports.length > 1 ? `${newsIndex + 1} / ${reports.length}` : '';
    for (const b of bulletin.querySelectorAll('button')) b.hidden = reports.length < 2;
    transport.setAttribute(
      'aria-label',
      newsPaused ? t('开启新闻轮播', 'Play news') : t('暂停新闻轮播', 'Pause news'),
    );
    transport.innerHTML = nuGlyph(newsPaused ? 'play' : 'pause');
    scheduleNews();
  }
  function initNews() {
    bulletin.querySelector('[data-news-next]').onclick = () => changeNews(1);
    bulletin.querySelector('[data-news-prev]').onclick = () => changeNews(-1);
    transport.onclick = () => {
      newsPaused = !newsPaused;
      changeNews(0);
    };
    for (const type of ['pointerenter', 'focusin'])
      bulletin.addEventListener(type, () => clearTimeout(newsTimer));
    for (const type of ['pointerleave', 'focusout'])
      bulletin.addEventListener(type, () => queueMicrotask(scheduleNews));
    document.addEventListener(
      'visibilitychange',
      () => {
        if (document.hidden) demo?.pause();
        scheduleNews();
      },
      { signal },
    );
    reduced.addEventListener(
      'change',
      () => {
        if (reduced.matches) {
          demo?.pause();
          newsPaused = true;
          changeNews(0);
        }
      },
      { signal },
    );
  }
  let disposeCloud;
  function stopDemo() {
    disposeCloud?.();
    disposeCloud = null;
    demo?.dispose();
    demo = null;
  }
  function overview(a) {
    if (en)
      return `<section class="info"><div class="tech">${safe(a.tech)}</div><p class="text">${safe(a.note)}</p>${cover(a.id)}<p>${link(catalog[a.id]?.url || homes[a.id]?.source || a.url, 'Source')}</p></section>`;
    const ice = a.id === 'icecube',
      juno = a.id === 'juno';
    const goal = ice
      ? '利用高能中微子的到达方向和能谱，寻找宇宙线加速源。中心的加密阵列 DeepCore 通过大气中微子测量振荡参数。'
      : juno
        ? '从反应堆电子反中微子能谱的细微起伏中区分正常与反转质量顺序，并精确测量振荡参数。'
        : '';
    const note = ice
      ? 'IceCube 是位于南极点的中微子望远镜，利用深层冰中的光学阵列观测高能中微子。'
      : juno
        ? '探测器位于开平地下约 700 米，用液体闪烁体记录反应堆反中微子的信号。'
        : a.note;
    if (historical(a))
      return `<section class="info"><div class="tech">${safe(a.tech)}</div><p class="text">${safe(note)}</p></section>${evidence(a)}`;
    const info = homes[a.id];
    const goals = info?.goals?.length
      ? `<h2 class="nu-caption">物理目标</h2><ul class="nu-goals">${info.goals.map((t) => `<li>${safe(t)}</li>`).join('')}</ul>`
      : goal
        ? `<h2 class="nu-caption">物理目标</h2><p>${safe(goal)}</p>`
        : '';

    return `<section class="info"><div class="tech">${safe(a.tech)}<span class="ref-link">${link(catalog[a.id]?.url || info?.source || a.url, t('资料来源', 'Source'))}</span></div><p class="text">${safe(note)}</p>${cover(a.id)}${goals}</section>`;
  }
  function projectNews(a) {
    const info = homes[a.id];
    const items = [...(info?.news || []), ...initialNews.filter((n) => n.ids.includes(a.id))].sort(
      (x, y) => y.published.localeCompare(x.published),
    );
    const seen = new Set();
    const news = items.filter((n) => {
      const key = n.event || n.url;
      if (seen.has(key) || seen.has(n.url)) return false;
      seen.add(key);
      seen.add(n.url);
      return true;
    });
    const feed = news.length
      ? news
          .map((n) => link(n.url, `<time>${safe(n.published)}</time><span>${safe(n.title)}</span>`))
          .join('')
      : '<small>暂无已收录动态</small>';
    return `<section class="local-news"><h2 class="nu-caption">项目动态</h2>${feed}</section>`;
  }

  function nuReadDossier(id) {
    const { parts, reactions, readout, intro, detail } = nuDossiers[id];
    const { arr, events, devices } = images.studies[id];

    const table = (titles, rows) =>
      `<table class="ic-components" aria-label="${titles.join('、')}"><thead><tr>${titles.map((t) => `<th scope="col">${t}</th>`).join('')}</tr></thead><tbody>${rows.map(([a, b, d]) => `<tr><th scope="row">${a}</th><td>${b}</td><td>${d}</td></tr>`).join('')}</tbody></table>`;
    const lead = (n) => `<p class="nu-lead">${intro[n]}</p>`;

    return `<div class="principles km-read ice-read" data-study="${id}"><style>




 #nu-sheet .principles .nu-lead{margin:6px 0 12px;line-height:1.72;text-wrap:pretty;overflow-wrap:anywhere}
 #nu-sheet .principles .nu-note{margin:12px 0;line-height:1.65;text-wrap:pretty}
 #nu-sheet .principles .nu-note b{font-weight:550;color:var(--ink)}
 #nu-sheet .principles table{margin:0;width:100%;table-layout:fixed;overflow-wrap:anywhere}
 </style><h2>探测阵列</h2>${studyFigure(arr, 'ic-section')}${lead(0)}${table(['组成', '布设', '主要用途'], parts)}
 <h2 class="rx-head">反应通道</h2><p class="nu-lead rx-summary">${safe(intro[1])}</p>${table(['通道', '反应', '典型信号'], reactions)}${detail ? `<p class="nu-note">${detail}</p>` : ''}${studyPhotos(events)}
 <h2>探测器构造</h2>${lead(2)}${table(['器件', '构型', '读出'], readout)}${studyPhotos(devices)}</div>`;
  }
  const deepPrinciples = Object.fromEntries(
    Object.keys(nuDossiers).map((id) => [id, () => nuReadDossier(id)]),
  );

  function showStation(a) {
    const station = document.createElement('section');
    station.className = 'station';
    if (!card.contains(bulletin)) {
      card.append(bulletin);
      changeNews(0);
    }
    $('.station')?.remove();
    card.append(station);
    const hasTabs = !historical(a);
    const hasDeep = Boolean(deepPrinciples[a.id]);
    const names = hasDeep
      ? [
          t('概况', 'Overview'),
          t('新闻', 'News (ZH)'),
          t('论文', 'Papers'),
          t('构造与原理', 'Principles (ZH)'),
          t('探测演示', 'Demo (ZH)'),
        ]
      : [t('概况', 'Overview'), t('新闻', 'News (ZH)'), t('论文', 'Papers')];
    if (hasTabs) station.classList.add('current-project');
    station.innerHTML = `<div class="dossier">${detail(a)}${hasTabs ? `<div class="dot-tabs" role="tablist" aria-label="${t('实验资料', 'Experiment')}">${names.map((name, i) => `<button role="tab" id="nu-tab-${i}" aria-controls="nu-sheet" title="${name}" aria-label="${name}" data-nu-page="${i}"><i></i></button>`).join('')}</div>` : ''}</div><div class="nu-scroll" tabindex="0" role="region" aria-label="${t('实验资料正文', 'Experiment details')}"><div hidden id="refError" role="alert">无法打开链接</div><div id="nu-sheet" ${hasTabs ? 'role="tabpanel"' : ''}></div></div>`;
    const scroller = $('.nu-scroll'),
      meta = Array.from(station.querySelectorAll('.credit,.place,.position'));
    if (hasTabs) {
      const m = catalog[a.id],
        role = (m?.role || '')
          .replace(
            a.id === 'super-kamiokande'
              ? /^Super-K(?:amiokande)?/
              : a.id === 'hyper-kamiokande'
                ? /^Hyper-K(?:amiokande)?/
                : a.name,
            '',
          )
          .trim();
      const compact = document.createElement('div');
      compact.className = 'compact-meta';
      compact.innerHTML =
        !en && m?.name
          ? `<span>${link(m.person, safe(m.name)) || safe(m.name)} ${safe(role)}</span>`
          : '';
      const name = station.querySelector('.name'),
        row = document.createElement('div');
      row.className = 'geo-row';
      name.before(row);
      const group = document.createElement('div');
      group.className = 'geo-name';
      row.append(group);
      group.append(name);
      const home = a.web || homes[a.id]?.web;
      if (/^https?:\/\//.test(home))
        group.insertAdjacentHTML(
          'beforeend',
          `<a class="site-globe" href="${safe(home)}" target="_blank" rel="noopener noreferrer" aria-label="${t('项目网站', 'Website')}: ${safe(a.name)}"><svg viewBox="0 0 24 24" stroke-width="1.55" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9.6"/><ellipse cx="12" cy="12" rx="4.35" ry="9.6"/><path d="M2.4 12h19.2M4.2 6.5Q12 9.6 19.8 6.5M4.2 17.5Q12 14.4 19.8 17.5"/></svg></a>`,
        );
      if (a.name.length > 8 || a.id === 'coherent') name.classList.add('long-id');
      row.insertAdjacentHTML(
        'beforeend',
        `<div class="geo-stack"><span class="geo-site">${safe(a.place)}</span>${a.lat == null ? '' : `<span class="geo-coord">${safe(coords(a).replace('　', '  '))}</span>`}</div>`,
      );
      const site = row.querySelector('.geo-site');
      site.onpointerenter = () => {
        if (site.scrollWidth > site.clientWidth) site.title = a.place;
        else site.removeAttribute('title');
      };
      site.onpointerleave = () => site.removeAttribute('title');
      meta.forEach((el) => el.remove());
      station.querySelector('.dossier').append(compact);
    }
    const sheet = $('#nu-sheet'),
      tabs = Array.from(station.querySelectorAll('[role=tab]'));
    let revision = 0;
    function page(index, focus = false) {
      if (index >= names.length) return;
      const version = ++revision;
      sheet.lang = index ? 'zh-CN' : lang;
      stopDemo();
      station.dataset.page = index;
      if (hasTabs) sheet.setAttribute('aria-labelledby', tabs[index].id);
      tabs.forEach((b, i) => {
        b.setAttribute('aria-selected', String(index === i));
        b.tabIndex = index === i ? 0 : -1;
      });
      if (hasTabs && focus) tabs[index].focus({ preventScroll: true });
      sheet.innerHTML =
        index === 0
          ? overview(a)
          : index === 1
            ? projectNews(a)
            : index === 3
              ? deepPrinciples[a.id]()
              : '';
      if (index === 2) {
        sheet.lang = lang;
        sheet.textContent = t('正在加载论文…', 'Loading papers…');
        import('./papers.js')
          .then(({ paperCloud }) => {
            if (!closed && station.isConnected && version === revision)
              disposeCloud = paperCloud(sheet, a, reader, t);
          })
          .catch(() => {
            if (version === revision)
              sheet.textContent = t('论文加载失败，请切页重试。', 'Switch tabs to retry loading papers.');
          });
      }
      if (index === 3 && hasDeep) reader.bind(sheet, a);
      if (!hasTabs && !index) sheet.prepend(...meta);

      if (index === 4 && hasDeep) {
        sheet.textContent = t('正在加载演示…', 'Loading demo…');
        import('./demos.js')
          .then(({ deepDemos }) => {
            if (closed || !station.isConnected || version !== revision) return;
            sheet.replaceChildren();
            demo = deepDemos[a.id](sheet);
          })
          .catch(() => {
            if (version === revision)
              sheet.textContent = t(
                '演示载入失败，请切换标签重试。',
                'Could not load the demo. Switch tabs to retry.',
              );
          });
      }
      scroller.scrollTop = 0;
      if (!reduced.matches)
        sheet.animate([{ opacity: 0.4 }, { opacity: 1 }], { duration: 160, easing: 'ease-out' });
    }
    tabs.forEach((b, i) => {
      b.onclick = () => {
        if (b.getAttribute('aria-selected') !== 'true') page(i);
      };
      b.onkeydown = (e) => {
        const k = {
          ArrowRight: (i + 1) % tabs.length,
          ArrowLeft: (i + tabs.length - 1) % tabs.length,
          Home: 0,
          End: tabs.length - 1,
        }[e.key];
        if (k != null) {
          e.preventDefault();
          e.stopPropagation();
          page(k, true);
        }
      };
    });
    // Drag on non-interactive content, leaving native touch, links and rotation alone.
    let pan = null;
    scroller.onpointerdown = (e) => {
      if (
        e.pointerType !== 'mouse' ||
        e.button ||
        e.shiftKey ||
        e.target.closest('button,a,input,select,canvas,summary') ||
        scroller.scrollHeight <= scroller.clientHeight ||
        e.clientX >= scroller.getBoundingClientRect().left + scroller.clientWidth
      )
        return;
      pan = [e.clientY, scroller.scrollTop];
    };
    scroller.onpointermove = (e) => {
      if (!pan || !(e.buttons & 1)) {
        pan = null;
        return;
      }
      const dy = e.clientY - pan[0];
      if (!scroller.hasPointerCapture(e.pointerId) && abs(dy) < 4) return;
      scroller.setPointerCapture(e.pointerId);
      scroller.scrollTop = pan[1] - dy;
    };
    scroller.onpointerup =
      scroller.onlostpointercapture =
      scroller.onpointercancel =
        () => {
          pan = null;
        };
    page(0);
  } // An illustrative, subsampled lattice; no measured event or detector fit.
  function details(items = []) {
    const a = active;
    nearby = items.length > 1 ? items : [];
    stopDemo();
    if (!a) card.replaceChildren();
    mini.replaceChildren();
    mini.hidden = !a;
    layer.dataset.selected = a?.id || '';
    if (!a) return;
    showStation(a);
    renderPeers();
    card.scrollTop = 0;
    mini.scrollLeft = 0;
  }
  function switchPeer(e) {
    const btn = e.target.closest('button[data-peer]');
    if (!btn) return;
    const row = nearby.find((r) => r.id === btn.dataset.peer);
    if (!row) return;
    if (row === active) return;
    const y = $('.nearby')?.scrollTop || 0,
      x = mini.scrollLeft;
    const keyboard = e.detail === 0;
    pickOnMap(row, nearby);
    if ($('.nearby')) $('.nearby').scrollTop = y;
    mini.scrollLeft = x;
    if (keyboard)
      Array.from((card.hidden ? mini : card).querySelectorAll('[data-peer]'))
        .find((b) => b.dataset.peer === row.id)
        ?.focus({ preventScroll: true });
  }
  function modal(title, html) {
    $('#linkError').hidden = true;
    $('#heading').textContent = title;
    q.hidden = true;
    out.innerHTML = html;
    dialog.showModal();
    out.scrollTop = 0;
  }
  $('#about').onclick = () =>
    modal(
      t('数据与范围', 'Sources & scope'),
      en
        ? `<p>December 2026 snapshot, not a live count. Markers show approximate locations; nearby entries are grouped. Includes historical and proposed experiments, beams, labs and networks. TAO was added and KM3NeT split into ARCA and ORCA. Detector and event drawings are schematic.</p><p>Adapted from ${link('https://neutrino-atlas.com/data/', 'Neutrino Atlas (neutrino-atlas.com)')}, Neutrino Knowledge Foundation, ${link('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')}. Translated, reclassified and geolocated with selected status updates.</p><p>${link('https://www.naturalearthdata.com/', 'Natural Earth')} · ${link('https://svs.gsfc.nasa.gov/4720/', 'NASA SVS / LROC / LOLA')}</p>`
        : `<p>收录 Neutrino Atlas 公开实验表，包含探测器、实验室、束流、历史实验和拟议方案。不是全球在运站点普查。</p><p>原表 141 项，另补充 TAO（台山核电站厂区代表点）。KM3NeT 拆为 ARCA、ORCA；HUNT、GRAND、SNEWS 不标单一位置，可在全目录中检索。叠牌计数为附近的实验和设施条目数，不是独立站数。</p><p>${link(get('tao').url, 'TAO 实验')} · 地点为手工近似定位。长基线项目一般标远端并在选中时示意束流弧线，迁址实验只标代表地点，气球标发放区域。默认隐藏已结束和已取消项，暂停取数及状态待核实的条目单列；选择全部阶段可看历史，搜索覆盖完整目录。阶段结合来源快照及人工核对，非实时。日期是资料查阅日期，并非任职或运行起始日。</p><p>资料：${link('https://neutrino-atlas.com/data/', 'Neutrino Atlas (neutrino-atlas.com)')} · Neutrino Knowledge Foundation · 2026-12 · ${link('https://creativecommons.org/licenses/by/4.0/', 'CC BY 4.0')}。中文摘要、分类、地理归并及分站为本地整理。</p><p>底图：${link('https://www.naturalearthdata.com/', 'Natural Earth')} · 1:50m 地形、海底和陆地轮廓。投影：正射球面，横向拉伸 30%。</p><p>月面：${link('https://svs.gsfc.nasa.gov/4720/', 'NASA’s Scientific Visualization Studio')} · LROC / LOLA。天体大小、自转与光照为示意效果。探测事例及装置图为示意，并非实测数据。</p>`,
    );
  function picker(list, title = t('搜索', 'Search')) {
    modal(title, '');
    q.hidden = false;
    q.value = '';
    q.oninput = () => {
      let norm = (x) => x.toLowerCase().replace(/[- ·]/g, ''),
        key = norm(q.value.trim()),
        res = list.filter((r) =>
          norm(
            [
              r.id,
              r.name,
              r.full,
              r.place,
              r.tech,
              r.note,
              kind[r.kind],
              states[r.state],
              catalog[r.id]?.name || '',
              r.src.map((s) => source[s]).join(' '),
            ].join(' '),
          ).includes(key),
        );
      res.sort((a, b) => Number(norm(b.name) === key) - Number(norm(a.name) === key));
      out.innerHTML =
        res
          .map(
            (r) =>
              `<button data-id="${safe(r.id)}"><span>${stDot(r.state)}${safe(r.name)}</span><small>${safe(states[r.state])} · ${safe(menus[0][r.kind])} · ${safe(r.place)}</small></button>`,
          )
          .join('') || t('<p>无匹配结果</p>', '<p>No results</p>');
      out.scrollTop = 0;
    };
    q.oninput();
    q.focus();
  }
  $('#dismiss').onclick = () => dialog.close();
  dialog.onclick = (e) => {
    if (
      e.target === dialog &&
      !(
        e.clientX >= dialog.getBoundingClientRect().left &&
        e.clientX <= dialog.getBoundingClientRect().right &&
        e.clientY >= dialog.getBoundingClientRect().top &&
        e.clientY <= dialog.getBoundingClientRect().bottom
      )
    )
      dialog.close();
  };
  out.onclick = (e) => {
    let el = e.target.closest('button[data-id]');
    if (el) choose(get(el.dataset.id));
  };
  q.onkeydown = (e) => {
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      e.stopPropagation();
      out.querySelector('button')?.click();
    }
  };
  $('#find').onclick = () => picker(all);
  function choose(r) {
    if (!r) return;
    dialog.close();
    if (!pool.includes(r)) {
      facets.forEach((el, i) => {
        if (!matchFacet(r, i, el.value)) el.value = i === 2 ? (historical(r) ? r.state : 'active') : '';
      });
      apply();
    }
    active = r;
    lastSeen.set(key(r), ++picked);
    nearby = [];
    details();
    if (r.lat !== null) focusAt(r);
    paint();
  }
  // Fixed celestial coordinates, independent of the map and its spin animation.
  const sky = $('#sky'),
    dust = sky.querySelector('canvas'),
    luna = $('#moon'),
    craft = $('#satellite');
  let orbitRAF = 0,
    spaceTime = 0,
    lastLight = 0,
    moonSize = 0,
    shipSize = 0;
  function randomSky() {
    let v = 19870223;
    return () => {
      v ^= v << 13;
      v ^= v >>> 17;
      v ^= v << 5;
      return (v >>> 0) / 2 ** 32;
    };
  }
  function skyPaint() {
    const w = sky.clientWidth,
      h = sky.clientHeight;
    if (!w || !h) return;
    const d = min(2, devicePixelRatio || 1),
      rand = randomSky();
    dust.width = Math.round(w * d);
    dust.height = Math.round(h * d);
    const g = dust.getContext('2d');
    g.scale(d, d);
    // Several scales of value noise shape one diffuse, continuous Milky Way band.
    const mist = document.createElement('canvas');
    mist.width = 420;
    mist.height = 240;
    const a = mist.getContext('2d'),
      img = a.createImageData(420, 240),
      grain = Float32Array.from({ length: 65536 }, rand);
    function noise(x, y) {
      let i = (x | 0) + 256 * (y | 0),
        u = x % 1,
        v = y % 1;
      u *= u * (3 - 2 * u);
      v *= v * (3 - 2 * v);
      return (
        (grain[i] * (1 - u) + grain[i + 1] * u) * (1 - v) +
        (grain[i + 256] * (1 - u) + grain[i + 257] * u) * v
      );
    }
    for (let y = 0, i = 0; y < 240; y++)
      for (let x = 0; x < 420; x++, i += 4) {
        const f = noise(x / 75, y / 61),
          g = noise(x / 28, y / 22),
          k = noise(x / 10, y / 8),
          z = noise(x / 3, y / 3);
        const delta = (y + x * 0.46 - 202 + 45 * (f - 0.5) + 16 * (g - 0.5)) / 35;
        const light =
          Math.exp(-delta * delta * 0.53) * max(0, f * 0.49 + g * 0.35 + k * 0.24 + z * 0.18 - 0.34);
        img.data[i] = 77 + 75 * f;
        img.data[i + 1] = 132 + 28 * k;
        img.data[i + 2] = 242;
        img.data[i + 3] = light * 50;
      }
    a.putImageData(img, 0, 0);
    g.drawImage(mist, 0, 0, w, h);
    const colors = ['#afd2ff', '#deeeff', '#fafaff', '#ffe5c6', '#87b7ff'];
    for (let i = 0; i < min(9400, (w * h) / 310); i++) {
      const stream = i % 3 === 0,
        x = rand() * w,
        y = stream ? h * (0.84 - (0.805 * x) / w + 0.26 * (rand() + rand() - 1)) : rand() * h;
      const q = rand() ** 6,
        r = (stream ? 0.18 : 0.28) + q * 0.86;
      g.fillStyle = colors[Math.floor(rand() * colors.length)];
      g.globalAlpha = 0.24 + 0.32 * rand() + 0.34 * q;
      g.beginPath();
      g.arc(x, y, r, 0, 2 * PI);
      g.fill();
      if (q > 0.82) {
        g.globalAlpha = 0.09;
        g.beginPath();
        g.arc(x, y, r * 2.2, 0, 2 * PI);
        g.fill();
      }
    }
    if (R) spaceLayout();
  }
  const skyObserver = new ResizeObserver(skyPaint);
  {
    const fragment = document.createDocumentFragment(),
      rand = randomSky();
    for (let i = 0; i < 204; i++) {
      const p = document.createElement('i');
      p.className = 'spark';
      p.style.left = rand() * 100 + '%';
      p.style.top = rand() * 100 + '%';
      p.style.animationDuration = 1.4 + rand() * 2.1 + 's';
      p.style.animationDelay = -rand() * 5 + 's';
      fragment.append(p);
    }
    sky.append(fragment);
  }
  function airSize() {
    const r = R * zoom;
    if (r === lastLight) return;
    lastLight = r;
    sky.style.setProperty('--rx', r * aspect + 'px');
    sky.style.setProperty('--ry', r + 'px');
    sky.style.setProperty('--glow', clamp((1.45 - zoom) * 3, 0, 1));
    field.classList.toggle('cropped', zoom > 1.08);
  }
  function spaceLayout() {
    const b = field.getBoundingClientRect(),
      s = sky.getBoundingClientRect();
    sky.style.setProperty('--cx', b.left - s.left + W * 0.5 + 'px');
    sky.style.setProperty('--cy', b.top - s.top + H * 0.5 + 'px');
    airSize();
    moonSize = clamp(R * 0.225, 30, 74);
    shipSize = clamp(R * 0.205, 34, 62);
    for (const [c, size] of [
      [luna, moonSize],
      [craft, shipSize],
    ])
      c.style.width = c.style.height = size + 'px';
    layoutDetails();
  }
  // Precompute orthographic lunar UVs and illumination, then rotate the relief map in longitude.
  const drawMoon = (() => {
    const c = luna.getContext('2d'),
      n = luna.width,
      buf = c.createImageData(n, n),
      data = buf.data;
    const coords = new Float32Array(n * n),
      rows = new Uint32Array(n * n),
      light = new Float32Array(n * n),
      cold = new Float32Array(n * n);
    for (let i = 0; i < n * n; i++) {
      const x = ((i % n) + 0.5 - n * 0.5) / (n * 0.5 - 1),
        y = (((i / n) | 0) + 0.5 - n * 0.5) / (n * 0.5 - 1),
        r = hypot(x, y);
      if (r > 1.006) continue;
      const z = sqrt(max(0, 1 - r * r)),
        X = 0.966 * x + 0.259 * y,
        Y = 0.966 * y - 0.259 * x;
      coords[i] = 256 + (atan2(X, z) * 256) / PI;
      rows[i] = clamp((128 + (asin(clamp(Y, -1, 1)) * 256) / PI) | 0, 0, 255) * 512;
      const diffuse = max(0, -0.7 * x - 0.34 * y + 0.62 * z);
      light[i] = 0.07 + 0.85 * diffuse ** 0.54;
      cold[i] = 0.09 + (0.14 + 0.11 * max(0, -x * 0.35 + z * 0.65)) * (1 - diffuse * 0.72);
      data[i * 4 + 3] = clamp((1.006 - r) * 85, 0, 1) * 255;
    }
    let texture = null;
    const src = new Image();
    src.onload = () => {
      if (closed) return;
      const map = document.createElement('canvas');
      map.width = 512;
      map.height = 256;
      const g = map.getContext('2d');
      g.drawImage(src, 0, 0);
      texture = g.getImageData(0, 0, 512, 256).data;
      render(spaceTime);
    };
    src.src = moonUrl;
    function render(t) {
      const shift = ((t % 180) * 512) / 180 - 24;
      for (let i = 0; i < n * n; i++) {
        if (!data[4 * i + 3]) continue;
        const u = coords[i] + shift + 512,
          j = u | 0,
          f = u - j,
          v = rows[i];
        const gray = texture
          ? texture[4 * (v + (j & 511))] * (1 - f) + texture[4 * (v + ((j + 1) & 511))] * f
          : 175;
        const lum = gray * light[i],
          rim = gray * cold[i];
        data[4 * i] = lum * 0.88 + rim * 0.2;
        data[4 * i + 1] = lum * 0.94 + rim * 0.5;
        data[4 * i + 2] = lum * 1.04 + rim * 1.08;
      }
      c.putImageData(buf, 0, 0);
    }
    return render;
  })();
  // Single transparent debris field. Its entire silhouette stays below the interaction layer.
  const debris = new Image(),
    streak = document.createElement('i');
  debris.id = 'debris';
  debris.alt = '';
  debris.draggable = false;
  debris.src = debrisUrl;
  streak.className = 'meteor';
  sky.append(debris, streak);
  let skyX = 0,
    skyY = 0,
    earthBearing = 0,
    trail = null,
    nextTrail = 1.1 + Math.random() * 1.5;
  function layoutDetails() {
    const rect = sky.getBoundingClientRect(),
      f = field.getBoundingClientRect();
    skyX = f.left - rect.left;
    skyY = f.top - rect.top;
    const pin = (obj, size, x, y) => {
      const dx = clamp(W * x, size * 0.57, W - size * 0.57),
        dy = clamp(H * y, size * 0.57, H - size * 0.57);
      obj.style.transform = `translate3d(${dx - size / 2}px,${dy - size / 2}px,0)`;
      return atan2(H * 0.5 - dy, W * 0.5 - dx);
    };
    earthBearing = pin(craft, shipSize, 0.096, 0.162);
    pin(luna, moonSize, 0.895, 0.148);
    drawShip(spaceTime);
    const span = min(W * (W / H < 1.03 ? 0.33 : 0.225), H * 0.38, 300);
    debris.style.width = span + 'px';
    debris.style.height = span * 0.6 + 'px';
    debris.style.transform = `translate3d(${skyX + 0.018 * W}px,${skyY + H * 0.965 - span * 0.6}px,0)`;
  }
  function meteorTick(t) {
    if (reduced.matches || !R) {
      streak.style.opacity = '0';
      return;
    }
    if (!trail && t >= nextTrail) {
      const rand = Math.random,
        dir = rand() < 0.5 ? 1 : -1,
        low = rand() < 0.38;
      trail = {
        start: t,
        life: 0.7 + rand() * 0.56,
        x: dir > 0 ? 0.02 + rand() * 0.13 : 0.98 - rand() * 0.13,
        y: low ? 0.63 + rand() * 0.13 : 0.006 + rand() * 0.06,
        dx: dir * (0.17 + rand() * 0.19),
        dy: 0.085 + rand() * 0.13,
      };
    }
    if (!trail) return;
    const { start, life, x, y, dx, dy } = trail,
      p = (t - start) / life;
    if (p >= 1) {
      streak.style.opacity = '0';
      trail = null;
      nextTrail = t + 3.8 + Math.random() * 5.6;
      return;
    }
    const len = clamp(hypot(W * dx, H * dy) * 0.46, 42, 162);
    streak.style.width = len + 'px';
    streak.style.opacity = String(min(1, p * 5, (1 - p) * 3.8) * 0.94);
    streak.style.transform = `translate3d(${skyX + W * (x + p * dx) - len}px,${skyY + H * (y + p * dy)}px,0) rotate(${atan2(H * dy, W * dx)}rad) scaleX(${0.25 + 0.75 * sin(PI * p)})`;
  }
  // Orthographic spacecraft: calm orbital attitude, deep-space cool metallic shading, delicate Earth-facing optical sensor.
  function drawShip(t) {
    const c = craft.getContext('2d'),
      roll = 0.28 + (t * 2 * PI) / 36,
      yaw = 0.36 + (t * 2 * PI) / 52,
      bank = earthBearing - PI * 0.5;
    const a = cos(roll),
      b = sin(roll),
      u = cos(yaw),
      v = sin(yaw),
      faces = [];
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, 240, 240);
    c.translate(120, 120);
    c.scale(2.4, 2.4);
    c.rotate(bank);
    c.lineJoin = 'round';
    // Subtle translucent orbital arc tangent behind the craft
    const arcGrad = c.createLinearGradient(-48, 0, 48, 0);
    arcGrad.addColorStop(0, '#68b4ff00');
    arcGrad.addColorStop(0.32, '#68b4ff1e');
    arcGrad.addColorStop(0.5, '#8ed0ff30');
    arcGrad.addColorStop(0.68, '#68b4ff1e');
    arcGrad.addColorStop(1, '#68b4ff00');
    c.beginPath();
    c.arc(0, 190, 190, -PI / 2 - 0.26, -PI / 2 + 0.26);
    c.strokeStyle = arcGrad;
    c.lineWidth = 0.65;
    c.stroke();
    let wing = false;
    function project([x, y, z]) {
      if (wing)
        return [x * 0.975 + 0.22 * (y * b + z * a), y * a - z * b, 0.975 * (y * b + z * a) - 0.22 * x];
      return [x * u + z * v, y, z * u - x * v];
    }
    function face(points, fill, stroke, width = 0.35, bias = 0) {
      const p = points.map(project);
      faces.push({ p, fill, stroke, width, d: p.reduce((s, q) => s + q[2], 0) / p.length + bias });
    }
    function box(x, y, z, rx, ry, rz, pal) {
      for (let i = 0; i < 3; i++)
        for (const s of [-1, 1]) {
          const n = [0, 0, 0];
          n[i] = s;
          const [nx, ny, nz] = project(n);
          if (nz < 0) continue;
          const shade = clamp(0.28 + 0.66 * (-0.52 * nx - 0.5 * ny + 0.68 * nz), 0.18, 0.94);
          const points = [
            [-1, -1],
            [1, -1],
            [1, 1],
            [-1, 1],
          ].map(([j, k]) => {
            const q = [...n];
            q[(i + 1) % 3] = j;
            q[(i + 2) % 3] = k;
            return [x + rx * q[0], y + ry * q[1], z + rz * q[2]];
          });
          face(points, `rgb(${pal.map((m) => Math.round(m * shade)).join(',')})`, '#7ba7d636', 0.36);
        }
    }
    const foil = [168, 136, 92],
      silver = [138, 166, 198];
    box(0, 0, 0, 8, 10, 8, silver);
    box(0, -6, 0, 8.5, 2.6, 8.5, foil);
    box(0, 6, 0, 8.5, 2.5, 8.5, foil);
    for (const s of [-1, 1]) {
      wing = true;
      box(s * 11.5, 0, 0, 3.5, 1.25, 1.25, silver);
      // Deep indigo photovoltaic arrays with restrained specular glint.
      const spec = Math.pow(max(0, 1 - abs(abs(a) - 0.9)), 18),
        power = 0.44 + 0.4 * abs(a) + 0.2 * spec;
      for (let j = 0; j < 3; j++) {
        let x = 14 + j * 11;
        const p = (dx, y) => [s * (x + dx), y, 0];
        const grad = c.createLinearGradient(
          ...project(p(0, -9)).slice(0, 2),
          ...project(p(11, 9)).slice(0, 2),
        );
        grad.addColorStop(0, `rgb(${26 * power},${68 * power},${136 * power})`);
        grad.addColorStop(0.48, '#11254c');
        grad.addColorStop(1, `rgb(${14 * power},${40 * power},${86 * power})`);
        face([p(0, -9), p(10.5, -9), p(10.5, 9), p(0, 9)], grad, '#7fb2e658', 0.52);
        for (let k = 1; k < 5; k++)
          face([p(0.3, k * 3.6 - 9), p(10.2, k * 3.6 - 9)], null, '#6ba7e448', 0.3, 12);
        face([p(5.25, -9), p(5.25, 9)], null, '#c8af7a58', 0.36, 12);
      }
      for (const y of [-8.9, 8.9])
        face(
          [
            [14 * s, y, 0],
            [47 * s, y, 0],
          ],
          null,
          '#8cb2d85a',
          0.42,
          12,
        );
      wing = false;
      box(0, 0, 9.2 * s, 5.4, 3, 1.15, [34, 54, 78]);
      box(0, 0, 10.6 * s, 3.7, 2, 0.54, [66, 124, 172]);
    }
    box(0, -12, 0, 1.15, 3.4, 1.15, silver);
    const ring = (i) => [9 * cos((i * PI) / 10), -18, 9 * sin((i * PI) / 10)];
    for (let i = 0; i < 20; i++) {
      const shade = Math.round(112 + 46 * cos((i * PI) / 10 + yaw));
      face(
        [[0, -14, 0], ring(i), ring(i + 1)],
        `rgb(${shade},${shade + 10},${shade + 24})`,
        '#96bee634',
        0.3,
      );
      if (i % 5 === 0) face([ring(i), [0, -23, 0]], null, '#c8c4b466', 0.4);
    }
    box(0, -23, 0, 1.2, 1.4, 1.2, foil);
    for (let i = -1; i <= 1; i += 2)
      face(
        [
          [i * 5, 10, 0],
          [i * 9, 20, 0],
        ],
        null,
        '#7c9dc278',
        0.48,
      );
    for (const { p, fill, stroke, width } of faces.sort((i, j) => i.d - j.d)) {
      c.beginPath();
      c.moveTo(p[0][0], p[0][1]);
      for (let i = 1; i < p.length; i++) c.lineTo(p[i][0], p[i][1]);
      if (fill) {
        c.closePath();
        c.fillStyle = fill;
        c.fill();
      }
      if (stroke) {
        c.lineWidth = width;
        c.strokeStyle = stroke;
        c.stroke();
      }
    }
    // Restrained Earth-facing optical sensor aperture & faint nadir scan cone.
    const cone = c.createLinearGradient(0, 13, 0, 34);
    cone.addColorStop(0, '#7ce8ff28');
    cone.addColorStop(1, '#38a8ff00');
    c.fillStyle = cone;
    c.beginPath();
    c.moveTo(-3.2, 13.5);
    c.lineTo(3.2, 13.5);
    c.lineTo(9.5, 33);
    c.lineTo(-9.5, 33);
    c.closePath();
    c.fill();
    const glow = c.createRadialGradient(0, 13.6, 0, 0, 13.6, 8.2);
    glow.addColorStop(0, '#e8ffff');
    glow.addColorStop(0.26, '#7ce8ffbb');
    glow.addColorStop(0.62, '#28a4ff2e');
    glow.addColorStop(1, '#148fff00');
    c.fillStyle = glow;
    c.fillRect(-9, 5, 18, 17);
    c.fillStyle = '#ccf9ff';
    c.beginPath();
    c.ellipse(0, 13.6, 4.2, 1.5, 0, 0, PI * 2);
    c.fill();
  }
  function startSpace() {
    let prev = 0,
      painted = -1;
    function tick(now) {
      if (closed) return;
      if (!document.hidden && !reduced.matches && prev) spaceTime += min(0.15, (now - prev) / 1000);
      prev = now;
      meteorTick(spaceTime);
      if (spaceTime - painted >= 1 / 30) {
        drawMoon(spaceTime);
        drawShip(spaceTime);
        painted = spaceTime;
      }
      if (visible && !reduced.matches && !document.hidden) orbitRAF = requestAnimationFrame(tick);
    }
    function resume() {
      cancelAnimationFrame(orbitRAF);
      prev = 0;
      tick(0);
    }
    refreshSky = resume;
    document.addEventListener('visibilitychange', resume, { signal });
    reduced.addEventListener('change', resume, { signal });
    resume();
  }

  // Offline snapshot: fields interpolated in markup are escaped with safe(); IDs/states are checked in build and selectable only from static options.
  const aspect = 1.3;
  const image = bitmap,
    gl = ocean.getContext('webgl', {
      alpha: true,
      premultipliedAlpha: true,
      antialias: false,
      preserveDrawingBuffer: false,
    });
  let background, css;
  function renderer() {
    if (!gl) {
      cpu();
      return;
    }
    const program = gl.createProgram();
    function shader(type, src) {
      const s = gl.createShader(type);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(program, s);
    }
    shader(
      gl.VERTEX_SHADER,
      'attribute vec2 pos;varying vec2 uv;void main(){uv=pos;gl_Position=vec4(pos,0.,1.);}',
    );
    shader(
      gl.FRAGMENT_SHADER,
      `precision highp float;
 varying vec2 uv;
 uniform sampler2D tex;
 uniform vec3 view;
 uniform vec3 dims;
 void main(){
  vec2 px=uv*dims.xy*.5;
  vec2 n=px/dims.z;n.x/=${aspect};
  float r2=dot(n,n);
  float r=sqrt(r2);
  // Atmospheric outer halo around the 3D globe
  vec3 ldir=normalize(vec3(-.38,.34,.86));
  vec2 n2=r>1e-4?n/r:vec2(0.,1.);
  float sunSide=clamp(dot(n2,normalize(ldir.xy))*.35+.75,.35,1.15);
  // Outer glow is drawn once at full shell size, never in the map rectangle.
  vec4 air=vec4(0.);
  float aa=1.4/dims.z;
  if(r>1.+aa){gl_FragColor=air;return;}
  // 3D Orthographic Earth sphere
  float nz=sqrt(max(0.,1.-min(r2,1.)));
  vec3 N=vec3(n.x,n.y,nz);
  float X=nz*view.z-n.y*view.y;
  float Z=n.y*view.z+nz*view.y;
  float Y=n.x;
  float la=asin(clamp(Z,-1.,1.));
  float lo=atan(Y,X)+view.x;
  vec2 tuv=vec2(fract(.5+lo/6.2831853),clamp(.5-la/3.14159265,.001,.999));
  vec3 tx=texture2D(tex,tuv).rgb;
  float land=smoothstep(.21,.8,tx.g);
  float bank=max(0.,tx.b-tx.g);
  float deep=clamp((tx.r*255.-79.)/26.,0.,1.);
  float high=clamp((tx.r*255.-110.)/112.,0.,1.);
  vec3 sea=mix(vec3(.026,.098,.235),vec3(.068,.245,.465),deep);
  vec3 shelf=vec3(.11,.36,.60);
  sea=mix(sea,shelf,smoothstep(.65,1.,deep)*.45);
  vec3 rock=mix(vec3(.098,.228,.345),vec3(.275,.475,.615),high);
  vec3 albedo=mix(sea,rock,land)+bank*vec3(.16,.38,.56);
  // 3D diffuse shading + specular ocean highlight + Fresnel atmosphere rim
  float diff=max(0.,dot(N,ldir));
  float shade=.38+.72*pow(diff,.82);
  vec3 H=normalize(ldir+vec3(0.,0.,1.));
  float spec=pow(max(0.,dot(N,H)),30.)*(1.-land)*.26;
  float fresnel=pow(1.-nz,3.1);
  vec3 earth=albedo*shade+vec3(.52,.80,1.)*spec;
  earth=mix(earth,vec3(.24,.64,1.),fresnel*.56*sunSide);
  // Subtle limb crispness
  earth*=1.-.10*pow(1.-nz,1.6);
  float mask=1.-smoothstep(1.-aa,1.+aa,r);
  gl_FragColor=mix(air,vec4(earth,1.),mask);
 }`,
    );
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    let b = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, b);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    let a = gl.getAttribLocation(program, 'pos');
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.enableVertexAttribArray(a);
    let tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    let v = gl.getUniformLocation(program, 'view'),
      dm = gl.getUniformLocation(program, 'dims');
    background = () => {
      gl.viewport(0, 0, ocean.width, ocean.height);
      gl.uniform3f(v, L * rad, sin(B * rad), cos(B * rad));
      gl.uniform3f(dm, ocean.width, ocean.height, R * zoom * (ocean.width / W));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  }
  function cpu() {
    let c = document.createElement('canvas');
    c.width = 1024;
    c.height = 512;
    let g = c.getContext('2d'),
      o = ocean.getContext('2d');
    g.drawImage(image, 0, 0, 1024, 512);
    let tex = g.getImageData(0, 0, 1024, 512).data;
    background = () => {
      let w = ocean.width,
        h = ocean.height,
        sp = sin(B * rad),
        cp = cos(B * rad),
        re = R * zoom * (w / W),
        cx = w / 2,
        cy = h / 2;
      let buf = o.createImageData(w, h),
        dest = buf.data;
      for (let j = 0, d = 0; j < h; j++)
        for (let i = 0; i < w; i++, d += 4) {
          let nx = (i + 0.5 - cx) / (re * aspect),
            ny = (cy - j - 0.5) / re,
            r2 = nx * nx + ny * ny;
          if (r2 > 1) continue;
          let nz = sqrt(1 - r2),
            X = nz * cp - ny * sp,
            Z = ny * cp + nz * sp,
            Y = nx;
          let u = (512 + (atan2(Y, X) / PI + L / 180) * 512) & 1023,
            v = clamp((256 - (asin(clamp(Z, -1, 1)) * 512) / PI) | 0, 0, 511),
            p = (v * 1024 + u) * 4;
          let isL = tex[p + 1] > 128,
            val = tex[p] / 255,
            shade = 0.45 + 0.6 * max(0, nx * -0.35 + ny * 0.35 + nz * 0.86),
            fres = Math.pow(1 - nz, 3) * 0.5;
          let rr = isL ? 28 + val * 55 : 8 + val * 24,
            gg = isL ? 64 + val * 75 : 30 + val * 58,
            bb = isL ? 98 + val * 80 : 68 + val * 95;
          dest[d] = min(255, rr * shade + fres * 65);
          dest[d + 1] = min(255, gg * shade + fres * 160);
          dest[d + 2] = min(255, bb * shade + fres * 255);
          dest[d + 3] = 255;
        }
      o.putImageData(buf, 0, 0);
    };
  }
  function project(lon, lat) {
    let t = lat * rad,
      d = (lon - L) * rad,
      p = B * rad,
      ct = cos(t),
      X = ct * cos(d),
      Y = ct * sin(d),
      Z = sin(t);
    let zf = X * cos(p) + Z * sin(p),
      yu = Z * cos(p) - X * sin(p),
      re = R * zoom;
    return [W / 2 + re * aspect * Y, H / 2 - re * yu, zf];
  }
  function geoVec(lon, lat) {
    let t = lat * rad,
      l = lon * rad;
    return [cos(t) * cos(l), cos(t) * sin(l), sin(t)];
  }
  function drawArc(lon1, lat1, lon2, lat2, label, arcTags) {
    let a = geoVec(lon1, lat1),
      b = geoVec(lon2, lat2);
    let dot = clamp(a[0] * b[0] + a[1] * b[1] + a[2] * b[2], -1, 1),
      om = acos(dot);
    if (om < 1e-4) return;
    let so = sin(om),
      steps = max(24, Math.round(om * 40)),
      pts = [],
      mid = null;
    for (let i = 0; i <= steps; i++) {
      let f = i / steps,
        wa = sin((1 - f) * om) / so,
        wb = sin(f * om) / so;
      let vx = wa * a[0] + wb * b[0],
        vy = wa * a[1] + wb * b[1],
        vz = wa * a[2] + wb * b[2];
      let la = asin(clamp(vz, -1, 1)) / rad,
        lo = atan2(vy, vx) / rad;
      let p = project(lo, la);
      pts.push(p);
      if (i === Math.floor(steps / 2) && p[2] > 0) mid = p;
    }
    ctx.save();
    ctx.beginPath();
    let pen = false;
    for (let [x, y, zf] of pts) {
      if (zf > 0) {
        if (!pen) {
          ctx.moveTo(x, y);
          pen = true;
        } else ctx.lineTo(x, y);
      } else pen = false;
    }
    ctx.strokeStyle = '#ff9466cc';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    let end = pts[pts.length - 1];
    if (end[2] > 0) {
      circle(end[0], end[1], 3.4, '#0b182c', '#ff9466', 1.6);
    }
    if (mid && label) arcTags.push({ x: mid[0], y: mid[1], label });
    ctx.restore();
  }
  function lineGeo(fn, from, to, clr, w) {
    ctx.beginPath();
    ctx.lineWidth = w;
    ctx.strokeStyle = clr;
    let pen = false;
    for (let i = from; i <= to; i += 3) {
      let [x, y, zf] = project(...fn(i));
      if (zf > 0) {
        if (!pen) {
          ctx.moveTo(x, y);
          pen = true;
        } else ctx.lineTo(x, y);
      } else pen = false;
    }
    ctx.stroke();
  }
  function circle(x, y, r, ink, outline, width = 1, dash = []) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * PI);
    if (ink) {
      ctx.fillStyle = ink;
      ctx.fill();
    }
    if (outline) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  function paint(overlayOnly = false) {
    if (!ready || !R || closed) return;
    if (!overlayOnly) {
      airSize();
      background();
      if (!moving) layer.dataset.center = L.toFixed(3) + ',' + B.toFixed(3);
    }
    let c = ctx,
      re = R * zoom;
    c.clearRect(0, 0, W, H);
    c.save();
    c.beginPath();
    c.ellipse(W / 2, H / 2, re * aspect, re, 0, 0, 2 * PI);
    c.clip();
    if (showGrid) {
      for (let i = -180; i < 180; i += 30) lineGeo((t) => [i, t], -90, 90, '#8cc8ff24', 0.7);
      for (let i = -60; i <= 60; i += 30)
        lineGeo((t) => [t, i], -180, 180, i === 0 ? '#8cc8ff42' : '#8cc8ff24', i === 0 ? 1.05 : 0.7);
    }
    // Long-baseline beam arc for active selection
    const arcTags = [];
    if (active && active.lat != null && BEAMS[active.id]) {
      for (let t of BEAMS[active.id])
        drawArc(active.lon, active.lat, t.lon, t.lat, t.label + ' · ' + t.km, arcTags);
    }
    c.restore();
    const avoid = pinLayer(c),
      intersects = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    // Draw collision-free beam arc tags
    for (let tag of arcTags) {
      c.font = '500 11px "Segoe UI","Microsoft YaHei",sans-serif';
      let tw = c.measureText(tag.label).width + 12,
        th = 18;
      for (let dy of [20, -20, 34, -34]) {
        let tx = clamp(tag.x, tw / 2 + 4, W - tw / 2 - 4),
          ty = tag.y + dy,
          b = [tx - tw / 2 - 2, ty - th / 2 - 1, tx + tw / 2 + 2, ty + th / 2 + 1];
        if (b[1] < 2 || b[3] > H - 2 || avoid.some((a) => intersects(b, a))) continue;
        c.fillStyle = '#081426eb';
        c.beginPath();
        c.roundRect(tx - tw / 2, ty - th / 2, tw, th, 4);
        c.fill();
        c.strokeStyle = '#ff946666';
        c.lineWidth = 0.85;
        c.stroke();
        c.fillStyle = '#ffd2bc';
        c.fillText(tag.label, tx, ty + 0.5);
        avoid.push(b);
        break;
      }
    }
  }
  function resize() {
    let b = field.getBoundingClientRect();
    W = b.width;
    H = b.height;
    if (W < 40 || H < 50) return;
    R = min(W / aspect, H) * 0.413;
    spaceLayout();
    let d = min(devicePixelRatio || 1, 2);
    can.width = Math.round(W * d);
    can.height = Math.round(H * d);
    ctx.setTransform(d, 0, 0, d, 0, 0);
    let od = gl ? d : min(1, 440 / max(W, H));
    ocean.width = max(2, Math.round(W * od));
    ocean.height = max(2, Math.round(H * od));
    paint();
  }
  // Static labels. Only geographic points select a station.
  const board = $('#board'),
    buttons = new Map(),
    prior = new Map(),
    priority = new Map(),
    lastSeen = new Map();
  let picked = 0,
    goal = 1;
  const key = (r) => r.siteId + ':' + r.detectorId;
  for (const [index, r] of all.entries()) {
    const k = key(r),
      el = document.createElement('div');
    priority.set(k, index);
    el.className = 'plate';
    el.setAttribute('aria-hidden', 'true');
    el.hidden = true;
    el.dataset.detector = r.detectorId;
    el.dataset.site = r.siteId;

    el.innerHTML = '<span class="face"><span></span></span><small></small>';
    const face = el.firstChild;
    face.firstChild.textContent = r.name;
    const badge = images.badges[r.id];
    if (badge) {
      const image = new Image();
      image.alt = '';
      image.draggable = false;
      image.decoding = 'async';
      image.loading = 'lazy';
      image.src = imageURL(badge);
      face.prepend(image);
    } else {
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg'),
        path = document.createElementNS(svg.namespaceURI, 'path');
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '1.65');
      svg.setAttribute('stroke-linecap', 'round');
      path.setAttribute('d', symbol(r));
      svg.append(path);
      face.prepend(svg);
    }
    board.append(el);
    buttons.set(k, el);
  }
  const byRank = (a, b) => priority.get(key(a)) - priority.get(key(b));
  // Preserve all visible slots until the projection changes.
  let plateView = null;
  const halo = document.createElement('i');
  halo.className = 'pin-halo';
  board.append(halo);
  function hint(p) {
    halo.classList.toggle('lit', !!p);
    if (p) {
      halo.style.left = p.x - 15 + 'px';
      halo.style.top = p.y - 15 + 'px';
    }
  }
  function arrange() {
    if (
      plateView &&
      plateView.scope === scope &&
      W === plateView.W &&
      H === plateView.H &&
      zoom === plateView.zoom &&
      abs(L - plateView.L) < 1e-8 &&
      abs(B - plateView.B) < 1e-8 &&
      groups.some((g) => !g.dotOnly && g.items.includes(active))
    ) {
      return groups.map((g) => {
        const lead = g.points.find((p) => p.r === active) || g;
        return {
          ...g,
          x: lead.x,
          y: lead.y,
          r: lead.r,
          k: lead.k,
          fixed: g.dotOnly ? null : { left: g.left, top: g.top, width: g.slotWidth },
        };
      });
    }
    plateView = null;
    const spots = [];
    for (const r of scope) {
      const [x, y, z] = project(r.lon, r.lat);
      if (z > 0 && x >= 1 && x < W - 1 && y >= 1 && y < H - 1) spots.push({ x, y, r, k: key(r) });
    }
    // Bounded clusters avoid chaining across entire continents. A small hysteresis band prevents flicker.
    const piles = [],
      dist = clamp(
        (R * (W < 510 ? 0.34 : 0.215)) / Math.sqrt(zoom),
        W < 510 ? 13 : 21,
        W < 510 ? 42 : 80,
      );
    for (const s of spots) {
      let near = null,
        best = Infinity;
      for (const g of piles) {
        const d = hypot(g.x - s.x, g.y - s.y),
          same = prior.get(s.k) === g.seed,
          score = d / (same ? 1.14 : 1);
        if (score < best) {
          near = g;
          best = score;
        }
      }
      if (near && best < dist) near.points.push(s);
      else piles.push({ seed: s.k, x: s.x, y: s.y, points: [s] });
    }
    prior.clear();
    for (const g of piles) {
      for (const p of g.points) prior.set(p.k, g.seed);
      const front =
        g.points.find((p) => p.r === active) ||
        g.points.reduce((a, b) => ((lastSeen.get(b.k) || 0) > (lastSeen.get(a.k) || 0) ? b : a));
      Object.assign(g, front);
      g.items = g.points.map((p) => p.r);
    }
    return piles.sort((a, b) => Number(b.r === active) - Number(a.r === active) || byRank(a.r, b.r));
  }
  function pinLayer(c) {
    const piles = arrange(),
      live = new Set(),
      used = [],
      pins = piles.flatMap((p) => p.points),
      intersects = (b, a) => b[0] < a[2] && b[2] > a[0] && b[1] < a[3] && b[3] > a[1];
    groups = [];
    labels = [];
    for (const g of piles) {
      let el = buttons.get(g.k);
      g.el = el;
      el.hidden = false;
      const minWidth = g.fixed ? g.fixed.width + 'px' : '';
      if (el.style.width !== minWidth) el.style.width = minWidth;
      const on = g.r === active;
      el.dataset.selected = String(on);
      el.lastChild.hidden = false;
      el.lastChild.style.visibility = g.items.length > 1 ? 'visible' : 'hidden';
      el.lastChild.style.position = g.items.length > 1 ? 'static' : 'absolute';
      if (el.lastChild.textContent !== String(g.items.length)) el.lastChild.textContent = g.items.length;
    }
    for (const g of piles) {
      g.w = g.el.offsetWidth + (g.items.length === 1 ? 23 : 7);
      g.h = g.el.offsetHeight;
    }
    for (const g of piles) {
      if (g.dotOnly) {
        groups.push(g);
        continue;
      }
      const { x, y, el, w, h } = g;
      let best = null,
        score = Infinity;
      if (g.fixed) {
        const { left, top } = g.fixed;
        best = {
          left,
          top,
          b: [left - 5, top - 12, left + w + 12, top + h + 4],
          px: clamp(x, left + 8, left + w - 8),
          py: clamp(y, top, top + h),
        };
      } else
        for (const dir of [-1, 1])
          for (const gap of [W < 510 ? 18 : 28, 50, 78, 107])
            for (const off of [0, -0.4, 0.4, -0.86, 0.86]) {
              const left = clamp(x - w / 2 + (g.items.length === 1 ? 11 : 3) + off * w, 5, W - w - 14),
                top = clamp(y + dir * gap - (dir < 0 ? h : 0), 12, H - h - 5),
                b = [left - 5, top - 12, left + w + 12, top + h + 4];
              if (used.some((a) => intersects(b, a))) continue;
              const px = clamp(x, left + 8, left + w - 8),
                py = clamp(y, top, top + h),
                d = hypot(x - px, y - py);
              if (d > score || d > max(100, W * 0.16)) continue;
              const cost =
                d +
                abs(x - left - w / 2) * 0.24 +
                (dir === 1 ? 8 : 0) +
                (pins.some((p) => p.x > b[0] - 3 && p.x < b[2] + 3 && p.y > b[1] - 3 && p.y < b[3] + 3)
                  ? 140
                  : 0);
              if (cost < score) {
                best = { left, top, b, px, py };
                score = cost;
              }
            }
      if (!best && groups.length) {
        const close = groups
          .filter((p) => !p.dotOnly)
          .reduce((a, b) => (hypot(a.x - x, a.y - y) < hypot(b.x - x, b.y - y) ? a : b));
        if (
          !close.fixed &&
          hypot(close.x - g.x, close.y - g.y) < clamp((0.32 * R) / Math.sqrt(zoom), 45, 104)
        ) {
          close.items.push(...g.items);
          close.items.sort(byRank);
          close.points.push(...g.points);
        } else {
          g.dotOnly = true;
          groups.push(g);
        }
        continue;
      }
      if (!best) continue;
      Object.assign(g, best);
      used.push(g.b);
      live.add(el);
      groups.push(g);
    }
    plateView = { scope, W, H, L, B, zoom };
    for (const g of groups)
      if (!g.dotOnly && !g.fixed) g.slotWidth = parseFloat(getComputedStyle(g.el).width);
    for (const p of pins) circle(p.x, p.y, 3.2, '#82d5fa', '#06162b', 1.2);
    for (const g of groups) {
      if (g.dotOnly) continue;
      const { x, y, el, r, items, left, top, px, py } = g,
        n = items.length,
        on = r === active,
        ink = on ? css.signal : css.water;
      el.group = g;
      el.dataset.front = r.id;
      el.dataset.depth = String(min(3, n));
      el.style.transform = `translate3d(${left.toFixed(1)}px,${top.toFixed(1)}px,0)`;
      if (el.lastChild.textContent !== String(n)) el.lastChild.textContent = n;
      el.lastChild.style.position = n > 1 ? 'static' : 'absolute';
      el.lastChild.style.visibility = n > 1 ? 'visible' : 'hidden';
      el.dataset.anchor = x.toFixed(2) + ',' + y.toFixed(2);
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(px, py);
      c.strokeStyle = '#051020a0';
      c.lineWidth = 3;
      c.stroke();
      c.lineWidth = 1.2;
      c.strokeStyle = ink;
      c.stroke();
      if (on) circle(x, y, 10, '#ff946628', ink, 1.4);
      circle(x, y, on ? 5 : 4, ink, '#081831', 1.5);
    }
    for (const el of buttons.values())
      if (!live.has(el) && !el.hidden) {
        el.hidden = true;
        el.group = null;
        delete el.dataset.front;
        delete el.dataset.selected;
      }
    const member = groups.find((g) => g.r === active),
      rows = member && member.items.length > 1 ? member.items.slice() : [];
    if (rows.length !== nearby.length || rows.some((r, i) => r !== nearby[i])) {
      nearby = rows;
      renderPeers();
    }
    layer.dataset.zoom = zoom.toFixed(3);
    layer.dataset.detector = active?.detectorId || '';
    layer.dataset.site = active?.siteId || '';
    const level = zoom.toFixed(1) + '×';
    if ($('#level').textContent !== level) $('#level').textContent = level;
    return used;
  }
  function hit(x, y) {
    let best = 22,
      res = null;
    for (const g of groups)
      for (const p of g.points) {
        const d = hypot(x - p.x, y - p.y);
        if (d < best) {
          best = d;
          res = { g, r: p.r, p };
        }
      }
    return res;
  }
  function setAuto(on) {
    auto = on;
    $('#spin').setAttribute('aria-pressed', String(on));
    $('#spin').setAttribute('aria-label', on ? t('暂停自转', 'Pause rotation') : t('自转', 'Rotate'));
  }
  function setZoom(next) {
    const z = clamp(next, 1, 30),
      inward = z > zoom;
    const [x, y, d] = active?.lat != null ? project(active.lon, active.lat) : [0, 0, 0];
    const lock =
      d > 0 &&
      inward &&
      x >= 0 &&
      x <= W &&
      y >= 0 &&
      y <= H &&
      (zoom <= 1.1 || (abs(x - W / 2) * z) / zoom > W * 0.28 || (abs(y - H / 2) * z) / zoom > H * 0.28);
    focusAt(lock ? active : { lon: L, lat: B }, z);
    fly.ms = reduced.matches ? 1 : 190;
  }
  function wheelZoom(e) {
    setZoom(goal * Math.exp(clamp(-e.deltaY * (e.deltaMode === 1 ? 16 : 1) * 0.0019, -0.32, 0.32)));
  }
  can.onwheel = (e) => {
    if (!e.ctrlKey && !e.metaKey && !document.fullscreenElement) return;
    e.preventDefault();
    wheelZoom(e);
  };
  function stop() {
    goal = zoom;
    fly = null;
    vx = vy = 0;
    setAuto(false);
  }
  function schedule() {
    if (visible && !closed && !frame) frame = requestAnimationFrame(tick);
  }
  function tick(t) {
    frame = 0;
    let dt = clamp(t - (then || t - 16), 1, 40);
    then = t;
    if (fly) {
      let f = clamp((t - fly.start) / fly.ms, 0, 1),
        u = f * f * (3 - 2 * f);
      L = fly.l + fly.dl * u;
      B = fly.b + fly.db * u;
      if (fly.dz != null) zoom = fly.z + fly.dz * u;
      if (f === 1) fly = null;
    } else if (!drag) {
      if (auto) L += dt * 0.008;
      else {
        L += vx * dt;
        B = clamp(B + vy * dt, -90, 90);
        vx *= Math.exp(-dt / 205);
        vy *= Math.exp(-dt / 205);
        if (hypot(vx, vy) < 0.001) vx = vy = 0;
      }
    }
    L = (((L % 360) + 540) % 360) - 180;
    moving = !!(drag?.travel || auto || fly || vx || vy);
    paint();
    if (!drag && moving) schedule();
    else then = 0;
  }
  function focusAt(r, targetZoom) {
    stop();
    goal = targetZoom ?? zoom;
    let dx = abs(r.lat) === 90 ? 0 : ((r.lon - L + 540) % 360) - 180;
    let dz = targetZoom != null ? targetZoom - zoom : null;
    fly = {
      l: L,
      b: B,
      dl: dx,
      db: r.lat - B,
      z: zoom,
      dz,
      start: performance.now(),
      ms: reduced.matches ? 1 : clamp(hypot(dx, r.lat - B) * 3 + 260, 280, 790),
    };
    schedule();
  }
  let pointers = new Map(),
    pinchDist = 0;
  can.onpointerdown = (e) => {
    if (e.button !== 0) return;
    pointers.set(e.pointerId, { x: e.offsetX, y: e.offsetY });
    if (pointers.size === 2) {
      let [p1, p2] = [...pointers.values()];
      pinchDist = hypot(p1.x - p2.x, p1.y - p2.y);
      drag = null;
      stop();
      return;
    }
    if (drag) return;
    stop();
    can.setPointerCapture(e.pointerId);
    hint(null);
    drag = {
      id: e.pointerId,
      x: e.offsetX,
      y: e.offsetY,
      x0: e.offsetX,
      y0: e.offsetY,
      pressed: hit(e.offsetX, e.offsetY),
      t: e.timeStamp,
      travel: false,
    };
  };
  can.onpointermove = (e) => {
    let x = e.offsetX,
      y = e.offsetY;
    if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x, y });
    if (pointers.size === 2) {
      let [p1, p2] = [...pointers.values()],
        nd = hypot(p1.x - p2.x, p1.y - p2.y);
      if (pinchDist > 10) {
        setZoom(goal * (nd / pinchDist));
        pinchDist = nd;
      }
      return;
    }
    if (!drag) {
      const h = hit(x, y);
      hint(h?.p);
      if (!moving) can.style.cursor = h ? 'pointer' : 'grab';
      return;
    }
    if (e.pointerId !== drag.id) return;
    let a = drag;
    if (!a.travel && hypot(x - a.x0, y - a.y0) < 5) return;
    a.travel = true;
    let sens = 76 / (R * zoom),
      dx = ((a.x - x) * sens) / aspect,
      dy = (y - a.y) * sens,
      dt = max(6, e.timeStamp - a.t);
    vx = clamp(0.48 * vx + (0.52 * dx) / dt, -0.65, 0.65);
    vy = clamp(0.48 * vy + (0.52 * dy) / dt, -0.4, 0.4);
    L += dx;
    B = clamp(B + dy, -90, 90);
    a.x = x;
    a.y = y;
    a.t = e.timeStamp;
    schedule();
  };
  can.onpointerup = (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinchDist = 0;
    if (drag?.id !== e.pointerId) return;
    let d = drag;
    drag = null;
    if (!d.travel && d.pressed) {
      pickOnMap(d.pressed.r, d.pressed.g.items);
    }
    if (reduced.matches || e.timeStamp - d.t > 75) vx = vy = 0;
    schedule();
  };
  can.onlostpointercapture = can.onpointercancel = (e) => {
    pointers.delete(e.pointerId);
    if (drag?.id === e.pointerId) {
      drag = null;
      stop();
      schedule();
    }
  };
  can.onpointerleave = () => hint(null);
  can.onkeydown = (e) => {
    if (e.key === 'Enter') return picker(all);
    if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      return setZoom(zoom * 1.25);
    }
    if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      return setZoom(zoom / 1.25);
    }
    if (!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    stop();
    let step = 10 / zoom;
    L += e.key === 'ArrowRight' ? step : e.key === 'ArrowLeft' ? -step : 0;
    B = clamp(B + (e.key === 'ArrowUp' ? step * 0.8 : e.key === 'ArrowDown' ? -step * 0.8 : 0), -90, 90);
    schedule();
  };
  $('#grid').onclick = (e) => {
    showGrid = !showGrid;
    e.currentTarget.setAttribute('aria-pressed', showGrid);
    paint(true);
  };
  const toggleSpin = () => {
    let on = !auto;
    stop();
    setAuto(on);
    schedule();
  };
  const goHome = () => {
    focusAt(HOME, 1);
  };
  $('#spin').onclick = toggleSpin;
  $('#home').onclick = goHome;
  $('#zoomIn').onclick = () => setZoom(goal * 1.36);
  $('#zoomOut').onclick = () => setZoom(goal / 1.36);

  const shell = $('#shell'),
    mini = $('#mini');
  let closed = false;
  const fold = $('#fold');
  const exitFullscreen = $('#exit-fullscreen');
  exitFullscreen.title = exitFullscreen.getAttribute('aria-label');
  exitFullscreen.onclick = () => {
    if (document.fullscreenElement === layer) document.exitFullscreen().catch(() => {});
  };
  const events = new AbortController(),
    signal = events.signal;
  const reader = createReader({ shell, layer, card, root, signal, t, safe, link });
  const viewer = createViewer({ root, card, signal, t });
  function palette() {
    mode = 0;
    shell.classList.add('night');
    const s = getComputedStyle(shell);
    css = Object.fromEntries(
      ['signal', 'water', 'base', 'ink', 'shade'].map((k) => [k, s.getPropertyValue('--' + k).trim()]),
    );
    paint();
  }
  function setFold(folded) {
    shell.classList.toggle('folded', folded);
    fold.setAttribute('aria-expanded', String(!folded));
    fold.setAttribute(
      'aria-label',
      folded ? t('展开资料栏', 'Show details') : t('收起资料栏', 'Hide details'),
    );
    card.hidden = folded;
    if (folded) {
      reader.close();
      demo?.pause();
    }
    scheduleNews();
    resize();
  }
  fold.onclick = () => setFold(!card.hidden);

  card.onclick = mini.onclick = switchPeer;
  mini.onwheel = (e) => {
    if (mini.scrollWidth > mini.clientWidth && Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      e.preventDefault();
      mini.scrollLeft += e.deltaY;
    }
  };

  const observer = new ResizeObserver(resize);
  let visible = true;
  const visibility = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    shell.classList.toggle('offscreen', !visible);
    if (!visible) {
      demo?.pause();
      clearTimeout(newsTimer);
      cancelAnimationFrame(frame);
      frame = 0;
    } else {
      scheduleNews();
      schedule();
    }
    refreshSky?.();
  });
  visibility.observe(layer);

  const cleanup = () => {
    closed = true;
    reader.dispose();
    viewer.dispose();
    visibility.disconnect();
    railObserver.disconnect();
    stopDemo();
    clearTimeout(newsTimer);
    events.abort();
    cancelAnimationFrame(orbitRAF);
    skyObserver.disconnect();
    observer.disconnect();
    cancelAnimationFrame(frame);
    if (dialog.open) dialog.close();
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
    root.replaceChildren();
  };
  try {
    initNews();
    skyObserver.observe(sky);
    renderer();
    palette();
    apply();
    ready = true;
    setFold(false);
    observer.observe(field);
    startSpace();
    return cleanup;
  } catch (e) {
    cleanup();
    throw e;
  }
}
