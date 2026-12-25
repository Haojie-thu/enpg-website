import index from './papers.json';
const colors = [
  '#cca6ff',
  '#8bc1ff',
  '#72d8e7',
  '#80dfac',
  '#ffcf72',
  '#ffae82',
  '#ff99ac',
  '#bcc8e1',
];
function tint(tag) {
  let hash = 0;
  for (const ch of tag) hash = (hash * 33 + ch.charCodeAt(0)) >>> 0;
  return colors[hash % colors.length];
}
export function paperCloud(sheet, a, reader, t) {
  const { keys, ids } = index.stations[a.id] || { keys: [], ids: [] };
  const scoped = ids.map((i) => index.papers[i]),
    zh = index.tag_zh;
  const counts = new Map();
  for (const paper of scoped)
    for (const tag of new Set(paper.tags))
      if (tag && !keys.includes(tag)) counts.set(tag, (counts.get(tag) || 0) + 1);
  const tags = [...counts]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
  let chosen = '';
  sheet.innerHTML = `<section class="nu-pubs"><h2 class="nu-caption">${t('相关论文', 'Related papers')}</h2><input class="pub-search" type="search" aria-label="${t('搜索标签', 'Search tags')}" placeholder="${t('搜索中英文标签', 'Search tags in Chinese or English')}"><small class="pub-stats"></small><div class="pub-cloud"></div></section>`;
  const field = sheet.querySelector('input'),
    cloud = sheet.querySelector('.pub-cloud'),
    count = sheet.querySelector('small');

  function paint() {
    const shown = tags.filter(({ tag }) =>
      [tag, zh[tag]].some((x) => x?.toLowerCase().includes(field.value.trim().toLowerCase())),
    );
    const visible = new Set(shown.map((x) => x.tag));
    const total = field.value.trim()
      ? scoped.filter((p) => p.tags.some((t) => visible.has(t))).length
      : scoped.length;
    count.textContent = t(
      `${shown.length} 个标签 · ${total} 篇`,
      `${shown.length} tags · ${total} papers`,
    );
    cloud.replaceChildren();
    const width = Math.floor(cloud.getBoundingClientRect().width),
      limit = Math.floor((cloud.getBoundingClientRect().height + 6) / 38);
    // Measure a bounded prefix in the actual UI font. Start each row with the
    // most frequent remaining tag; look ahead for a snug shorter companion.
    const batch = shown.slice(0, Math.max(24, limit * 12)).map(({ tag, count }) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.dataset.pubTag = tag;
      b.title = zh[tag] ? tag + ' · ' + zh[tag] : tag;
      b.setAttribute('aria-pressed', String(tag === chosen));
      b.style.setProperty('--tag', tint(tag));
      b.style.fontSize = Math.min(15, 11 + count) + 'px';
      const text = document.createElement('span'),
        n = document.createElement('small');
      text.textContent = tag;
      n.textContent = count;
      b.append(text, n);
      return b;
    });
    cloud.append(...batch);
    const pool = batch.map((b) => ({ b, w: Math.ceil(b.getBoundingClientRect().width) }));
    cloud.replaceChildren();
    for (let row = 0; row < limit && pool.length; row++) {
      const line = [pool.shift()];
      let left = width - line[0].w;
      while (left > 45 && pool.length) {
        let pick = -1,
          best = Infinity;
        for (let i = 0; i < Math.min(32, pool.length); i++) {
          const gap = left - 7 - pool[i].w;
          if (gap < 0) continue;
          const score = gap + i * 1.6;
          if (score < best) {
            pick = i;
            best = score;
          }
        }
        if (pick < 0) break;
        const item = pool.splice(pick, 1)[0];
        line.push(item);
        left -= item.w + 7;
      }
      line.forEach(({ b, w }, i) => {
        b.style.width =
          w +
          (line.length === 1 && !pool.length
            ? 0
            : Math.floor(left / line.length) + (i < left % line.length ? 1 : 0)) +
          'px';
        cloud.append(b);
      });
    }
    if (!shown.length)
      cloud.textContent = tags.length
        ? t('没有匹配的标签', 'No matching tags')
        : t('暂无相关标签', 'No related tags in this snapshot');
  }
  function open(b, keep = false) {
    chosen = b.dataset.pubTag;
    for (const el of cloud.children) el.setAttribute('aria-pressed', String(el === b));
    reader.showPapers(
      b,
      chosen,
      scoped
        .filter((p) => p.tags?.includes(chosen))
        .sort(
          (x, y) =>
            y.year - x.year || y.month - x.month || String(y.arxiv).localeCompare(String(x.arxiv)),
        ),
      () => {
        chosen = '';
        b.setAttribute('aria-pressed', 'false');
      },
      keep,
    );
  }
  field.oninput = () => {
    reader.closePapers();
    paint();
  };
  cloud.onclick = (e) => {
    const b = e.target.closest('[data-pub-tag]');
    if (b) {
      reader.closePapers();
      open(b);
    }
  };
  paint();
  const watcher = new ResizeObserver(() => {
    if (cloud.isConnected) paint();
  });
  watcher.observe(cloud);
  return () => {
    watcher.disconnect();
    reader.closePapers();
  };
}
