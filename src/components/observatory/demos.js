// Schematic detector and event views; these are not measured events.
const { sin, cos, sqrt, atan2, asin, acos, PI, abs, max, min, hypot } = Math,
  clamp = (n, a, b) => min(b, max(a, n)),
  reduced = matchMedia('(prefers-reduced-motion:reduce)'),
  rad = PI / 180;
import { nuGlyph } from './icons.js';
const channels = [
  ['νμ CC', '长径迹', 'ν<sub>μ</sub> + N → μ⁻ + X', 'μ 子径迹'],
  ['νe CC', '级联', 'ν<sub>e</sub> + N → e⁻ + X', '电磁与强子级联'],
  ['ντ CC', '双级联', 'ν<sub>τ</sub> + N → τ⁻ + X', '高能时可见双级联'],
  ['全味 NC', '强子级联', 'ν<sub>α</sub> + N → ν<sub>α</sub> + X', '强子级联'],
];
const nuStudyValues = {
  penrose: [
    [-0.2512, 0.105836],
    [-0.614471, -0.394164],
    [0.336586, -0.703181],
    [0.924371, 0.105836],
    [0.336586, 0.914853],
    [-1.202256, 0.414853],
    [1.287642, -0.394164],
    [-0.614471, 1.22387],
    [-0.614471, -1.394164],
    [-1.565527, -0.703181],
    [0.336586, -1.703181],
    [1.287642, 1.22387],
    [-1.202256, 1.414853],
    [1.287642, -1.394164],
    [1.875427, 0.414853],
    [0.336586, 1.914853],
    [1.875427, -0.585147],
    [-0.614471, -2.012198],
    [-2.153313, 0.105836],
    [-0.614471, 2.22387],
    [-1.565527, -1.703181],
    [-2.153313, -0.894164],
    [1.875427, 1.414853],
    [-2.153313, 1.105836],
    [-1.565527, 1.914853],
    [-0.2512, -2.512198],
    [0.336586, 2.532887],
    [1.287642, 2.22387],
    [0.924371, -2.512198],
    [2.463213, 1.22387],
    [2.238699, -1.703181],
    [2.826484, 0.105836],
    [-2.741098, -0.703181],
    [1.875427, -2.203181],
    [2.826484, -0.894164],
    [-0.026686, 3.032887],
    [-1.202256, -2.821215],
    [-3.104369, 0.414853],
    [-2.741098, -1.703181],
    [-1.202256, 3.032887],
    [-2.153313, -2.512198],
    [2.463213, 2.22387],
    [0.336586, -3.321215],
    [-2.741098, 1.914853],
    [1.875427, -2.821215],
    [-3.104369, 1.414853],
    [0.924371, 3.341904],
    [-2.153313, 2.72387],
    [3.414269, -0.703181],
    [3.414269, 0.914853],
    [1.875427, 3.032887],
    [0.924371, -3.512198],
    [-0.614471, -3.630232],
    [-3.692154, -0.394164],
    [2.826484, -2.512198],
    [3.77754, 0.414853],
    [3.414269, -1.703181],
    [-3.692154, 1.22387],
    [-0.614471, 3.841904],
    [3.414269, 1.914853],
    [-3.692154, -1.394164],
    [-2.153313, 3.341904],
    [-1.202256, -3.821215],
    [-4.055426, 0.105836],
    [-2.153313, -3.512198],
    [0.336586, 4.150921],
  ],
};
const nuPlates = {
  rng: [
    ['rvpol', '垂直极化天线', '柱形偶极天线 · 对称馈电'],
    ['rlpda', '浅层 LPDA', '对数周期偶极天线 · 单元长度逐级变化'],
  ],
  grd: [
    ['garm', '三分量天线', '四条水平臂和一条竖直臂 · 三路读出'],
    ['gdu', '自主探测站', '支杆、通信天线与太阳能供电'],
  ],
  ig2: [
    ['g2lom', 'LOM-18 原型', '18 只小管 · 方位与数量投影示意'],
    ['rlpda', '浅层 LPDA', '射电站 · 对数周期偶极天线'],
  ],
  hnt: [
    ['huntom', '单管光学舱', '短轴 20 英寸 MCP-PMT 与耐压球壳'],
    ['huntmcp', '微通道板', '光电子沿微通道碰撞倍增 · 局部剖面'],
  ],
  nx27: [
    ['nxel', '电致发光区', '栅极与阳极间的强场使氙原子受激发光'],
    ['nxboard', '径迹板', 'SiPM 逐像素读取次级光斑'],
  ],
  le27: [
    ['lege', '锗晶体', '点接触锗的电荷收集示意'],
    ['lelar', '液氩光纤帘', '波长转换后沿光纤导光至 SiPM'],
  ],
  co27: [
    ['cocsi', '碘化铯', '早期 CsI[Na] 晶体与单端光电管'],
    ['coge', '点接触锗', '锗核反冲产生电离电荷'],
    ['coar', '单相液氩', '光电管收集波长转换后的闪烁光'],
  ],
  fa27: [['fafilm', '乳胶膜', '感光乳胶涂在基片两面 · 显影后扫描']],
  sn27: [['snpmt', '光电管组件', '反射集光器与朝内的光电倍增管']],
  sb27: [
    ['sbwire', '阳极丝面', '三组不同取向的平行丝'],
    ['arapuca', 'X-ARAPUCA', '波长转换与全反射光阱'],
  ],
  ic27: [
    ['icwire', '阳极丝面', '三层阳极丝给出互补投影'],
    ['icbars', '宇宙线标记条', '闪烁条与波移光纤耦合'],
  ],
  au27: [
    ['auwater', '地表水罐', '切伦科夫光由顶部三只光电管收集'],
    ['aufd', '荧光望远镜', '反射镜将光聚焦到像素化相机'],
  ],
  annie: [
    ['aflat', 'LAPPD', '双微通道板 · 28 条阳极微带'],
    ['awall', '水罐 PMT', '光阴极与逐级倍增结构'],
    ['amrd', '射程仪单元', '铁吸收板与交错闪烁条'],
  ],
  jp1: [
    ['jpmcp', 'MCP-PMT', '一吨原型机 · 8 英寸微通道板光电管'],
    ['jpshell', '磁屏蔽组件', '光电管支架与坡莫合金屏蔽'],
  ],
  tao: [
    ['tatile', 'SiPM 拼块', '32 个感光单元 · 两路读出'],
    ['taveto', '顶部闪烁条', '波移光纤与两端 SiPM 读出'],
  ],
  nova: [
    ['nocell', '液闪单元', '折返光纤的两端耦合至同一像素'],
    ['noapd', 'APD 阵列', '32 个像素 · 逐单元读出'],
  ],
  icecube: [
    ['dom', '标准 DOM', '10″ 下视光电倍增管'],
    ['egg', 'D-Egg', '上下双向 · 2 × 8″'],
    ['mdom', 'mDOM', '多向读出 · 24 × 3″'],
  ],
  juno: [
    ['mcp', 'MCP-PMT', '20″ 微通道板管'],
    ['dyn', '打拿极管', '20″ 倍增极管'],
    ['small', '小口径管', '3″ 光电倍增管 · 光子计数'],
  ],
  km: [['km', '多管 DOM', '上半球 12 管 · 下半球 19 管']],
  sk: [
    ['sk', '内区 PMT', '20″ 光电倍增管与防护罩'],
    ['od', '外区 PMT', '8″ 光电倍增管与波长移位板'],
  ],
  hk: [
    ['hk', '大口径管', '20″ 盒线型光电倍增管'],
    ['mpmt', '多管模块', '多向小口径光电倍增管'],
  ],
  DUNE: [
    ['apa', '阳极丝面', 'APA · 感应丝与收集丝'],
    ['crp', '电荷读出板', 'CRP · 多层穿孔电路板'],
    ['arapuca', 'X-ARAPUCA', '波长转换与全反射光阱'],
  ],
  T2K: [
    ['cube', '闪烁体单元', 'SuperFGD · 三向波移光纤'],
    ['tpc', '气体 TPC', '漂移区与微网读出'],
    ['sk', '远端 PMT', 'Super-K · 20″ 光电倍增管'],
  ],
  TRIDENT: [['tr', 'hDOM', '31 只 PMT · 24 组 SiPM 阵列']],
  'P-ONE': [
    ['pom', 'P-OM', '双半球 · 16 只 PMT'],
    ['pcal', 'P-CAL', '扩散光源与监测读出'],
  ],
  'Baikal-GVD': [['gvd', '光学模块', '10″ 下视光电倍增管']],
};
function nuDeviceArt(key, desc) {
  const gold = '#ffd18c',
    ice = '#96ddff',
    mint = '#75e0c5',
    pale = '#ddecff',
    dark = '#091830',
    wire = '#86a5ba';
  const each = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const grad = (id, colors, rad = false) => {
    const tag = rad ? 'radialGradient' : 'linearGradient';
    return `<${tag} id="da-${id}" ${rad ? 'cx="34%" cy="26%" r="78%"' : 'x1="0" y1="0" x2="1" y2="0"'}>${colors.map((v, i) => `<stop offset="${i / (colors.length - 1)}" stop-color="${v}"/>`).join('')}</${tag}>`;
  };
  const defs =
    grad('glass', ['#548bad5e', '#2a628b55', '#18396530', '#87d2fa72'], true) +
    grad('gold', ['#fffad1', '#ffd78d', '#e69543', '#713818', '#311828'], true) +
    grad('metal', ['#375270', '#b8d7e7', '#708eab', '#2c415f', '#7498b7']) +
    grad('bronze', ['#59382e', '#e4ae61', '#fff0b4', '#c37e36', '#7a4523']) +
    grad('board', ['#147477', '#37b8a8', '#0e676b']) +
    grad('vessel', ['#21435e', '#102b47', '#091a30', '#225070'], true) +
    grad('lens', ['#ccffff', '#73d6fb', '#2986ac', '#144563'], true);
  const C = (id) => `url(#da-${id})`,
    glass = C('glass'),
    metal = C('metal'),
    amber = C('gold'),
    brass = C('bronze'),
    board = C('board');
  const group = (trans, body) => `<g transform="${trans}">${body}</g>`,
    ellipse = (x, y, rx, ry, fill = 'none', stroke = 'none', sw = 1) =>
      `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`,
    circle = (x, y, r, f, s = 'none', sw = 1) => ellipse(x, y, r, r, f, s, sw),
    box = (x, y, w, h, f, s = 'none', r = 1) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${s}"/>`,
    path = (d, s = 'none', f = 'none', sw = 1) =>
      `<path d="${d}" stroke="${s}" fill="${f}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`,
    line = (x, y, u, v, s, sw = 1) => path(`M${x} ${y}L${u} ${v}`, s, 'none', sw);
  const leads = [];
  function tag(side, y, x, z, name, col = ice) {
    const left = side < 0,
      tx = left ? 10 : 338,
      ex = left ? 16 : 332,
      knee = left ? 58 : 290;
    leads.push(
      path(`M${ex} ${y + 7}H${knee}L${x} ${z}`, col + 'ab', 'none', 0.88) +
        circle(x, z, 2.2, col, dark, 0.65) +
        circle(ex, y + 7, 1.75, col) +
        `<text x="${tx}" y="${y}" text-anchor="${left ? 'start' : 'end'}" fill="${pale}" stroke="#0b1e33" stroke-width="3" paint-order="stroke" font-size="12.2">${name}</text>`,
    );
  }
  const pcb = (x, y, w) =>
    box(x, y, w, 8, board, mint) +
    each(6, (i) => box(x + 5 + (i * (w - 13)) / 5, y + 1, 3, 4, gold)) +
    box(x + w * 0.31, y - 7, w * 0.28, 8, '#172940', steel);
  const steel = '#7795b1';
  const tube = (x, y, scale, angle = 0) =>
    group(
      `translate(${x} ${y}) rotate(${angle}) scale(${scale})`,
      box(-11, 19, 22, 30, metal, '#a0b1bd') +
        path(
          'M-11 24 C-12 13 -32 13 -32 -5 C-32 -34 32 -34 32 -5 C32 13 12 13 11 24Z',
          ice,
          glass,
          1.3,
        ) +
        path('M-30 -4 C-29 -33 29 -33 30 -4 Q0 10 -30 -4Z', gold, amber, 1.3) +
        path('M-21 -14 Q-12 -24 4 -22', '#fff9d4', 'none', 1.5) +
        each(5, (i) => box(-8, 9 + i * 4, 16, 2, brass)) +
        box(-14, 44, 28, 5, board, mint),
    );
  const dome = (rx, ry) =>
    ellipse(174, 154, rx, ry, C('vessel'), ice, 1.35) +
    ellipse(174, 154, rx - 5, ry - 5, glass, '#6396b8', 0.9);
  const rim = (rx, ry) =>
    path(
      `M${174 - rx * 0.86} ${154 - ry * 0.45} Q${174 - rx * 0.63} ${154 - ry * 0.9} ${174 - rx * 0.22} ${154 - ry * 0.94}`,
      '#d3f5ff',
      'none',
      2.2,
    ) +
    box(174 - rx - 1, 150, rx * 2 + 2, 8, metal, '#a4cbe4', 2) +
    line(174 - rx, 154, 174 + rx, 154, '#142b41', 1.55);
  const ring = (count, rad, fn, offset = 0) =>
    each(count, (i) => {
      const a = ((i + offset) * 2 * Math.PI) / count;
      return fn(174 + rad * Math.cos(a), 154 + rad * Math.sin(a), i, a);
    });
  let art = '';
  const whole = key.startsWith('all-');
  if (whole) {
    const k = key.slice(4),
      water = C('vessel'),
      blue = C('lens'),
      sky = '#a7dafa',
      edge = '#6894ae',
      slate = '#15354c';
    const txt = (x, y, t, col = pale, size = 12, align = 'middle') =>
      `<text x="${x}" y="${y}" text-anchor="${align}" font-size="${size}" font-weight="500" fill="${col}" stroke="#0a2035" paint-order="stroke" stroke-width="3" stroke-linejoin="round">${t}</text>`;
    const span = (x, u, y, t) =>
      path(`M${x} ${y - 4}v8m0 -4H${u}m0 -4v8`, wire) + txt((x + u) / 2, y + 4, t, sky, 11.4);
    const arr = (x, y, u, v, col = mint) =>
      line(x, y, u, v, col, 1.25) +
      group(
        `translate(${u} ${v}) rotate(${(Math.atan2(v - y, u - x) * 180) / PI})`,
        path('M-6 -3L0 0L-6 3', col, 'none', 1.3),
      );
    const orb = (x, y, r = 3, hot = false) =>
      circle(x, y, r, hot ? amber : blue, hot ? gold : ice, 0.55) +
      path(`M${x - r} ${y}h${2 * r}`, dark, 'none', 0.52);
    const grille = (x, y, n, m, p, q, col) =>
      each(n, (i) => each(m, (j) => circle(x + j * p, y + i * q, 1.42, col)));
    const rack = (x, y, w, h, n, vert, col) =>
      box(x, y, w, h, water, col, 2) +
      each(n, (i) =>
        vert
          ? box(x + 1 + (i * (w - 2)) / n, y + 1, (w - 2) / n - 1, h - 2, col, 'none', 0.6)
          : box(x + 1, y + 1 + (i * (h - 2)) / n, w - 2, (h - 2) / n - 1, col, 'none', 0.6),
      );
    if (k === 'nx' || k === 'nxend') {
      if (k === 'nx') {
        art =
          box(18, 63, 312, 175, metal, sky, 61) +
          box(25, 71, 298, 159, water, edge, 52) +
          box(67, 86, 204, 129, '#22638960', gold, 4) +
          each(18, (i) => line(76 + i * 10, 87, 76 + i * 10, 214, '#7ab5df49')) +
          each(7, (j) => tube(50, 99 + j * 17, 0.205, 90)) +
          box(252, 85, 14, 131, board, mint) +
          rack(271, 84, 11, 134, 18, false, '#4fa4be') +
          each(3, (i) => arr(114, 118 + 33 * i, 218, 118 + 33 * i));
        tag(-1, 30, 49, 99, '能量面');
        tag(1, 30, 276, 94, '径迹面');
        tag(1, 263, 255, 208, '发光区', mint);
        tag(-1, 263, 79, 209, '场笼', gold);
        art += txt(174, 291, '高压氙气 · 电子向右漂移', sky);
      } else {
        art = circle(174, 150, 123, metal, sky) + circle(174, 150, 115, water, wire);
        for (let i = -8; i <= 8; i++)
          for (let j = -8; j <= 8; j++)
            if (i * i + j * j < 68) art += box(169 + 13 * i, 145 + 13 * j, 10, 10, board, mint, 1);
        art += txt(174, 293, 'SiPM 成像面 · 模块抽样', sky);
      }
    } else if (k === 'le' || k === 'lefib') {
      const close = k === 'lefib';
      if (!close)
        art =
          box(32, 38, 284, 229, water, sky, 24) +
          box(79, 51, 190, 201, metal, wire, 33) +
          box(84, 56, 180, 191, '#133e58', ice, 30) +
          box(139, 24, 70, 42, metal, steel, 4);
      art += group(
        close ? 'translate(-41 -37) scale(1.24)' : 'translate(0 0)',
        box(101, 68, 146, 6, metal) +
          each(4, (j) => {
            const x = 116 + j * 38;
            return (
              line(x, 73, x, 228, wire) +
              each(
                6,
                (i) =>
                  box(x - 12, 84 + i * 24, 24, 18, brass, gold, 3) +
                  ellipse(x, 84 + i * 24, 12, 3, metal, wire, 0.5),
              )
            );
          }) +
          each(10, (j) => {
            const x = 99 + 15 * j;
            return (
              path(`M${x} 78v145q0 13 12 0V78`, mint, 'none', close ? 1.3 : 0.68) +
              box(x - 2, 75, 6, 5, board, mint)
            );
          }),
      );
      tag(-1, 26, 105, 93, '光纤帘', mint);
      tag(1, 27, 212, 105, '锗晶体', gold);
      art += txt(174, 289, close ? '液氩闪烁光 → 光纤 → SiPM' : '水屏蔽   /   液氩   /   高纯锗串', sky);
    } else if (k === 'co') {
      art =
        box(19, 111, 310, 63, '#274154', edge, 6) +
        each(19, (i) => line(25 + i * 16, 117, 22 + i * 16, 166, '#7399af50', 1.4)) +
        box(88, 35, 77, 47, metal, ice, 9) +
        ellipse(126, 59, 18, 10, brass, gold) +
        arr(15, 58, 105, 58, amber) +
        txt(50, 43, '质子束', gold) +
        txt(204, 62, '汞靶') +
        txt(246, 145, '屏蔽层', sky);
      for (const [j, name] of ['CsI[Na]', '液氩', '高纯锗'].entries()) {
        const x = 64 + 109 * j;
        art +=
          path(`M126 72L${x} 216`, ice, 'none', 1.1) +
          box(x - 31, 194, 62, 51, metal, wire, 6) +
          box(x - 24, 201, 48, 37, water, ice, 4) +
          box(x - 12, 208, 24, 23, j === 1 ? blue : brass, sky, 4) +
          txt(x, 266, name);
      }
      art += txt(174, 291, '共用脉冲源 · 不同阶段的靶材', sky, 11.5);
    } else if (k === 'fa' || k === 'faz') {
      const z = k === 'faz',
        n = z ? 6 : 19;
      art = each(n, (i) => {
        const x = (z ? 45 : 28) + i * (z ? 43 : 8);
        return (
          box(x, 65, z ? 30 : 5, 161, metal, wire) +
          box(x + (z ? 32 : 5), 65, z ? 7 : 2, 161, board, mint)
        );
      });
      if (!z)
        art +=
          box(191, 62, 6, 167, board, mint) +
          each(
            3,
            (i) =>
              box(214 + i * 39, 73, 31, 142, water, edge) +
              box(215 + i * 39, 79, 29, 23, brass) +
              box(215 + i * 39, 186, 29, 23, brass),
          ) +
          txt(267, 43, '下游谱仪');
      art +=
        arr(16, 146, 326, 146, ice) +
        txt(175, 279, z ? '钨板 1.1 mm  /  乳胶膜 0.34 mm' : '前向束流 · 靶堆层数抽样', sky);
      tag(-1, 34, z ? 58 : 61, 80, z ? '钨板' : '乳胶靶堆');
      tag(1, 242, z ? 252 : 194, 207, z ? '乳胶膜' : '接口跟踪器', mint);
    } else if (k === 'sn' || k === 'snrope') {
      art =
        circle(174, 148, 123, water, sky) +
        ring(28, 112, (x, y, i, a) => tube(x, y, 0.23, (a * 180) / PI - 90), 0.5) +
        circle(174, 148, 83, '#a9833f60', gold, 2) +
        box(166, 31, 16, 39, metal, wire);
      if (k === 'snrope')
        for (let j = -3; j <= 3; j++) {
          const d = j * 23;
          art +=
            path(
              `M${174 + d * 1.6} 268Q${174 + d * 1.3} 236 ${174 + d} 154Q174 ${-20 + abs(j) * 9} ${174 - d} 154`,
              mint,
              'none',
              1.4,
            ) + box(167 + d * 1.6, 267, 14, 5, metal, wire);
        }
      art +=
        txt(174, 151, k === 'snrope' ? '约束绳网' : '液体闪烁体', pale, 14) +
        span(91, 257, 290, '球径 12 m');
      tag(-1, 37, 86, 86, '光电管', gold);
      tag(1, 40, 235, 91, '有机玻璃');
    } else if (['ic', 'iccrt', 'sb', 'sbend'].includes(k)) {
      const ic = k.startsWith('ic'),
        side = k === 'sb',
        crt = k === 'iccrt';
      if (side) {
        art =
          box(29, 62, 289, 173, water, ice, 4) +
          each(8, (i) => rack(39 + i * 34, 74, 29, 150, 12, false, '#366787')) +
          each(7, (j) => each(4, (i) => orb(57 + j * 39, 94 + i * 36, 7, true))) +
          arr(30, 252, 302, 252) +
          txt(166, 278, '束流方向 · 侧视', sky);
        tag(-1, 33, 59, 92, '光电管', gold);
        tag(1, 33, 264, 80, '阳极组件');
      } else {
        const n = ic ? 2 : 1;
        art = each(n, (j) => {
          const x = ic ? 104 + j * 140 : 174,
            d = ic ? 63 : 121;
          return (
            box(x - d, 65, 2 * d, 165, water, sky, 6) +
            box(x - 2, 70, 4, 155, brass, gold) +
            each(2, (i) => {
              const s = i ? 1 : -1;
              return (
                rack(x + s * (d - 9) - 4, 72, 8, 151, 18, false, '#55a4c2') +
                each(4, (k) => arr(x + 10 * s, 94 + k * 36, x + (d - 20) * s, 94 + k * 36))
              );
            })
          );
        });
        if (crt)
          art += each(
            2,
            (j) =>
              rack(26, 46 + j * 192, 296, 11, 24, true, '#46b594') +
              rack(24 + j * 288, 60, 12, 174, 14, false, '#46b594'),
          );
        tag(-1, 22, ic ? 104 : 174, 79, '中央阴极', gold);
        tag(1, 22, ic ? 296 : 286, 108, '阳极丝面');
        art += txt(174, 278, crt ? '绿色 · 外部宇宙线标记层' : '电子向两侧漂移', mint);
      }
    } else if (k === 'au' || k === 'autop') {
      if (k === 'autop') {
        for (let j = -4; j <= 4; j++)
          for (let i = -5; i <= 5; i++) {
            const x = 174 + 25 * i + 12.5 * (j % 2),
              y = 149 + 21.65 * j;
            if (Math.hypot(x - 174, y - 149) < 124) art += orb(x, y, 3.1);
          }
        art += each(4, (j) =>
          group(
            `translate(174 149) rotate(${j * 90 + 35})`,
            path('M0 -139L-55 -40H55Z', gold, '#ffc96e1d') + box(-6, -141, 12, 8, brass, gold),
          ),
        );
        art += txt(174, 292, '主网相邻水罐间距 1.5 km', sky);
      } else {
        art =
          path('M16 233L330 233V258H16Z', edge, water) +
          path('M302 182L66 49L133 207Z', gold, '#ecc26318') +
          each(
            6,
            (i) =>
              box(21 + 42 * i, 211, 32, 21, blue, ice, 4) + ellipse(37 + 42 * i, 211, 16, 4, metal, sky),
          ) +
          box(274, 180, 54, 52, metal, wire) +
          path('M274 180L296 151L327 180Z', sky, water) +
          box(275, 181, 18, 17, brass, gold) +
          txt(91, 189, '地表水罐', sky) +
          txt(251, 135, '荧光望远镜', gold) +
          txt(154, 79, '大气观测视场', gold) +
          txt(174, 286, '混合探测 · 侧视', pale);
      }
    } else if (k === 'rn' || k === 'gra') {
      const rno = k === 'rn';
      art =
        path('M16 61Q105 53 164 62T332 60V267H16Z', edge, water) +
        each(6, (j) =>
          path(`M17 ${69 + 7 * j}Q104 ${61 + 7 * j} 165 ${69 + 7 * j}T331 ${68 + 7 * j}`, '#75b9df32'),
        );
      art +=
        box(153, 39, 42, 19, metal, sky, 3) +
        box(159, 42, 30, 12, board, mint) +
        txt(174, 25, '采集箱') +
        txt(30, 130, '冰层', edge, 11.5);
      for (const [i, x] of [73, 174, 275].entries()) {
        art +=
          path(`M174 58L${x} 66V254`, wire, 'none', 1.4) +
          box(x - 6, 68, 12, 192, '#94c5fa0c', '#72aace50', 5);
        for (let j = -1; j <= 1; j++)
          art += group(
            `translate(${x + j * 24} 73) rotate(${j ? j * 28 : 180})`,
            line(0, -7, 0, 9, mint) +
              each(4, (m) => line(-3 - m, -5 + m * 3.8, 3 + m, -5 + m * 3.8, mint, 1.1)),
          );
        const ds = !rno
          ? i === 1
            ? [110, 160, 192, 210, 228, 246]
            : [151, 220, 246]
          : i === 1
            ? [113, 143, 172, 181, 190, 210, 222, 234, 246]
            : [199, 214, 229];
        for (const [j, y] of ds.entries()) {
          const hor = rno ? (i === 1 ? j === 2 || j === 4 : j === 1) : false;
          art +=
            box(x - 3.8, y - 4, 7.6, 8, hor ? brass : blue, hor ? gold : ice, 1.4) +
            line(x - 4, y, x + 4, y, dark, 0.7);
        }
        if (i !== 1 && rno) art += orb(x, 246, 4.6, true);
      }
      art +=
        txt(102, 97, '浅层天线', mint, 11.4) +
        txt(244, 149, rno ? '辅助串' : '深层天线', sky, 11.6) +
        line(252, 156, 274, 166, sky);
      if (rno)
        art +=
          path('M187 205h6v47h-6', mint) +
          txt(225, 232, '相控阵', mint, 11.6) +
          txt(174, 289, '孔深约 100 m · 三孔平面呈等边三角形', sky, 11.8);
      else art += txt(174, 289, '单站剖面 · 天线位置示意', sky);
    } else if (k === 'gr') {
      art =
        path('M12 215L12 89L42 55L67 84L127 229L163 240L238 186L280 129L334 88V267H12Z', edge, water) +
        each(7, (j) =>
          path(
            `M15 ${125 + j * 14}L34 ${103 + j * 14}L65 ${132 + j * 14}L94 ${204 + j * 7}`,
            '#729fba50',
          ),
        );
      art +=
        path('M93 145L311 86L238 179Z', mint, '#4fcead1f', 0.9) +
        path('M95 144L293 127', gold, 'none', 1.25) +
        txt(169, 77, '近水平视场', mint) +
        line(169, 83, 185, 119, mint);
      for (let i = 0; i < 10; i++) {
        const x = 190 + i * 15,
          y = i < 4 ? 221 - 11 * i : 185 - 17 * (i - 3);
        art +=
          line(x, y, x, y - 16, sky, 1.25) +
          path(`M${x - 6} ${y - 19}l6 4 6 -4m-6 4v-9`, gold, 'none', 1.35) +
          box(x - 4, y - 3, 8, 4, board, mint);
      }
      art +=
        txt(49, 193, '岩层', sky) +
        txt(248, 243, '接收阵列', gold) +
        txt(174, 290, '迎向山谷的坡面 · 侧视示意', sky);
    } else if (k === 'gp') {
      for (let ring = 0; ring < 2; ring++)
        for (let a = -5; a <= 5; a++)
          for (let b = -5; b <= 5; b++) {
            const r = max(abs(a), abs(b), abs(a + b)),
              s = ring ? 8.5 : 24;
            if (r > 5 || (!ring && r < 2)) continue;
            art += orb(174 + s * (a + 0.5 * b), 148 + s * 0.866 * b, ring ? 1.92 : 3.2, !!ring);
          }
      art +=
        path('M54 148L114 44H234L294 148L234 252H114Z', edge, 'none', 0.65) +
        txt(174, 20, '疏阵与加密区 · 俯视', sky) +
        txt(174, 283, '每点代表一座自主天线站', pale, 11.8);
      tag(-1, 242, 150, 172, '加密区', gold);
      tag(1, 49, 258, 86, '外区');
    } else if (k === 'gen') {
      art =
        path('M16 61L328 61V266H16Z', edge, water) +
        each(4, (i) => line(17, 70 + i * 6, 327, 70 + i * 6, '#8adfff22'));
      for (const [i, x] of [35, 77, 119, 138, 156, 174, 192, 210, 229, 271, 313].entries()) {
        const old = i > 2 && i < 8,
          N = old ? 19 : 15;
        art +=
          line(x, 63, x, 251, wire, 0.86) +
          each(N, (j) => orb(x, 114 + (136 * j) / (N - 1), old ? 1.75 : 2.8, !old)) +
          box(x - 6, 56, 12, 5, board, mint);
        if (!old) art += path(`M${x} 56v-17m-7 -4l7 4 7 -4`, mint, 'none', 1.3);
      }
      art +=
        txt(174, 26, '地表闪烁体与天线', mint) +
        txt(174, 106, '既有 IceCube', sky, 11.5) +
        txt(174, 289, '光学扩展 · 新串间距约 240 m', gold);
    } else if (k === 'hu' || k === 'huc') {
      const cal = k === 'huc';
      art =
        path('M15 45Q54 37 104 45T202 45T333 44V260H15Z', edge, water) +
        path('M15 251L77 246L126 252L216 247L286 252L333 246V263H15Z', edge, slate);
      if (cal) {
        art +=
          each(4, (i) => {
            const x = 50 + 83 * i,
              y = [115, 171, 90, 146][i];
            return (
              line(x, y, x, 250, wire) +
              orb(x, y, 13) +
              box(x - 11, 244, 22, 7, metal, wire) +
              txt(x, y - 22, 'OM ' + (i + 1), sky, 11.5)
            );
          }) +
          orb(174, 205, 8, true) +
          txt(174, 229, 'LED', gold) +
          txt(174, 25, '南海海试 · 约 1,600 m 水深') +
          txt(174, 285, '四个接收单元与一个刻度光源', sky);
      } else {
        art +=
          each(9, (i) => {
            const x = 35 + 34.6 * i;
            return (
              line(x, 60, x, 249, sky, 0.85) +
              ellipse(x, 61, 5, 7, brass, gold) +
              box(x - 8, 245, 16, 6, metal, wire) +
              each(24, (j) => orb(x, 78 + j * 6.8, 2.52))
            );
          }) +
          txt(174, 24, '探测串立面 · 早期方案', sky) +
          txt(174, 286, '每串 24 个光学模块 · 仅画局部', pale, 11.7);
      }
    } else if (k === 'ice') {
      art =
        path('M24 54L88 32H259L322 54V252L254 270H88L24 252Z', edge, water) +
        path('M24 54L88 73H260L322 54M88 73V270M260 73V269', edge, 'none', 0.8);
      for (let i = 0; i < 6; i++)
        art += path(`M25 ${76 + i * 31}q70 12 140 1t156 0`, '#87c5ec1c', 'none', 4);
      art += each(10, (i) => {
        const x = 44 + i * 27.6,
          y = 54 + 7 * Math.sin(i * 0.38);
        return (
          line(x, y, x, 244, wire, 0.75) +
          box(x - 6, y - 3, 12, 4, metal, ice, 1) +
          each(16, (j) => orb(x, 104 + 9.2 * j, 1.9))
        );
      });
      art +=
        box(132, 186, 84, 62, '#45c5b61c', '#7de0c38a', 6) +
        each(8, (i) => {
          const x = 137 + 10.5 * i;
          return (
            line(x, 66, x, 241, mint, 0.68) + each(13, (j) => circle(x, 191 + 4.25 * j, 1.45, mint))
          );
        }) +
        txt(174, 222, 'DeepCore', mint) +
        txt(174, 20, 'IceTop  ·  地表阵列') +
        txt(174, 91, '冰下光学阵列', sky, 12) +
        txt(312, 107, '1,450 m', pale, 11, 'end') +
        txt(312, 248, '2,450 m', pale, 11, 'end') +
        txt(174, 291, '常规串距约 125 m · 局部示意', sky, 11.6);
    } else if (['tr', 'gvd', 'po', 'orca', 'arca'].includes(k)) {
      const tr = k === 'tr',
        lake = k === 'gvd',
        po = k === 'po',
        orca = k === 'orca',
        ar = k === 'arca';
      const N = lake ? 36 : tr || po ? 20 : 18,
        spacing = lake ? 15 : po ? 50 : tr ? 30 : orca ? 9 : 36;
      const pts = [],
        ringPts = (x, y, n, r, a = 0, hot = false) => {
          for (let i = 0; i < n; i++)
            pts.push([x + r * cos(a + (i * 2 * PI) / n), y + r * sin(a + (i * 2 * PI) / n), hot]);
        };
      art =
        txt(
          116,
          23,
          tr
            ? '彭罗斯布阵 · 局部'
            : lake
              ? '双簇俯视'
              : po
                ? '七簇俯视'
                : ar
                  ? '双区块示意'
                  : '单区块示意',
        ) +
        txt(284, 23, '单串立面') +
        line(228, 37, 228, 273, '#7298af63');
      if (tr) {
        for (const [x, y] of nuStudyValues.penrose)
          pts.push([115 + x * 23, 142 + y * 23, Math.abs(x) + Math.abs(y) < 1.7]);
        for (let i = 0; i < pts.length; i++)
          for (let j = i + 1; j < pts.length; j++) {
            const [x, y] = pts[i],
              [u, v] = pts[j];
            if (Math.hypot(x - u, y - v) < 28) art += line(x, y, u, v, '#6eabc279', 0.8);
          }
      } else if (lake) {
        for (const [x, y] of [
          [71, 94],
          [161, 189],
        ]) {
          art +=
            circle(x, y, 48, glass, edge) +
            each(7, (i) =>
              line(x, y, x + 48 * cos((i * 2 * PI) / 7), y + 48 * sin((i * 2 * PI) / 7), edge, 0.7),
            );
          pts.push([x, y, true]);
          ringPts(x, y, 7, 48);
        }
      } else if (po) {
        for (let i = 0; i < 7; i++) {
          const x = 116 + (i ? 67 * cos((i * PI) / 3) : 0),
            y = 144 + (i ? 67 * sin((i * PI) / 3) : 0);
          art += circle(x, y, 31, glass, edge, 0.75);
          ringPts(x, y, 7, 23);
          ringPts(x, y, 3, 8, 0.2, true);
        }
      } else {
        for (const [x, y, r] of ar
          ? [
              [80, 92, 57],
              [151, 192, 57],
            ]
          : [[116, 144, 99]]) {
          art += circle(x, y, r, glass, edge, 0.85);
          for (let i = 0; i < 115; i++) {
            const a = 2.399963 * i + 0.04 * sin(i * 1.8),
              d = r * 0.93 * sqrt(i / 115);
            pts.push([x + d * cos(a), y + d * sin(a), i === 0]);
          }
        }
      }
      art += pts.map(([x, y, b]) => orb(x, y, ar ? 1.68 : lake ? 5.2 : po ? 2.7 : 3.25, b)).join('');
      art += txt(
        116,
        269,
        tr
          ? '每点代表一串'
          : lake
            ? '中心 1 串 · 外围 7 串'
            : po
              ? '每簇 10 串'
              : ar
                ? '每区块设计 115 串'
                : '设计 115 串',
        sky,
        11.7,
      );
      art +=
        line(262, 54, 262, 257, ice, 1.1) +
        line(266, 54, 266, 257, wire, 0.68) +
        ellipse(264, 48, 6, 9, brass, gold) +
        box(251, 256, 26, 6, metal, wire) +
        path('M244 263H331M249 268H325', edge) +
        each(N, (j) => orb(264, 66 + (j * 179) / (N - 1), lake ? 2.13 : 3.35, lake && j % 12 === 0));
      if (lake)
        art += each(
          3,
          (i) =>
            path(`M274 ${65 + i * 61}h5v55h-5`, mint) +
            txt(304, 98 + i * 61, `第 ${i + 1} 段`, pale, 11),
        );
      else
        art +=
          txt(302, 51, '浮体', gold, 11.5) +
          line(271, 48, 285, 48, wire) +
          txt(302, 157, tr ? 'hDOM' : po ? '模块' : 'DOM', mint, 11.5) +
          line(269, 153, 282, 153, wire) +
          txt(304, 252, '锚座', sky, 11.5);
      art += txt(
        174,
        293,
        `${N} 层  ·  层距 ${spacing} m  ·  ${lake ? '湖底' : '海底'}锚定`,
        pale,
        11.8,
      );
    } else if (k === 'sk' || k === 'hk') {
      const hk = k === 'hk';
      art =
        path('M66 44A108 17 0 0 1 282 44V262A108 14 0 0 1 66 262Z', sky, metal, 1.25) +
        ellipse(174, 44, 108, 17, water, ice, 1.15) +
        ellipse(174, 44, 100, 13, glass, edge, 0.85) +
        each(13, (i) => {
          const x = 79 + 15.8 * i,
            depth = 12 * sqrt(max(0, 1 - ((x - 174) / 100) ** 2));
          return line(x, 44 - depth, x, 44 + depth, edge, 0.7);
        }) +
        box(66, 44, 216, 218, metal, sky, 2) +
        box(69, 47, 210, 212, '#286787', ice, 3) +
        box(84, 62, 180, 182, dark, ice, 2) +
        box(89, 67, 170, 172, water, steel, 2);
      art += each(13, (i) =>
        path(`M94 ${80 + i * 12}Q174 ${62 + i * 12} 254 ${80 + i * 12}`, '#8ed7f632', 'none', 0.72),
      );
      art +=
        '<g opacity=".32">' +
        each(13, (j) =>
          each(19, (i) => {
            const a = (i - 9) * 0.153,
              x = 174 + 72 * sin(a),
              y = 88 + j * 11 - 9 * cos(a);
            return ellipse(
              x,
              y,
              2.65 * cos(a) + 0.4,
              2.8,
              hk && i % 4 === 0 && j % 3 === 1 ? blue : amber,
            );
          }),
        ) +
        '</g>';
      art += ellipse(174, 153, 63, 39, '#0a213998', 'none');
      for (let i = 0; i < 4; i++) {
        const inn = each(15, (j) => {
          const x = -77 + 11 * j;
          if (hk && j % 4 === 3)
            return (
              circle(x, -79, 4.6, blue, mint, 0.8) +
              each(3, (u) =>
                circle(x + 2 * cos((2 * PI * u) / 3), -79 + 2 * sin((2 * PI * u) / 3), 0.97, pale),
              )
            );
          return tube(x, -79, 0.133, 180);
        });
        const out = each(8, (j) => tube(-73 + 21 * j, -98, 0.082));
        art += group(
          `translate(174 153) rotate(${i * 90})`,
          inn +
            out +
            line(-90, -89, 90, -89, wire, 1.2) +
            each(18, (j) => path(`M${-90 + 10 * j} -89l5 3 5 -3`, steel, 'none', 0.68)),
        );
      }
      art +=
        txt(174, 143, '内探测器', pale, 15) +
        txt(174, 171, 'ID', sky, 12) +
        span(67, 281, 292, hk ? '直径 68 m' : '直径 39.3 m') +
        txt(174, 17, hk ? '高 71 m' : '高 41.4 m', sky, 12);
      tag(-1, 24, 76, 56, '外区 OD', mint);
      tag(1, 24, 255, 65, '隔光层');
      tag(-1, 260, 99, 211, '内向管', gold);
      tag(1, 257, hk ? 253 : 272, hk ? 197 : 205, hk ? '多管模块' : '外向管', mint);
    } else if (['jn', 'tao', 'jp'].includes(k)) {
      const jn = k === 'jn',
        tao = k === 'tao',
        R = jn ? 88 : tao ? 78 : 79,
        outer = jn ? 104 : tao ? 88 : 105;
      if (jn || tao) {
        art = box(57, 46, 234, 223, metal, wire, 5) + box(61, 50, 226, 215, water, sky, 3);
        if (tao)
          art +=
            each(2, (j) => rack(64 + j * 206, 52, 14, 211, 9, false, '#3883a2')) +
            box(80, 55, 188, 203, metal, edge, 15) +
            box(83, 58, 182, 197, water, steel, 14);
        art += each(tao ? 4 : 3, (j) =>
          rack(90 + 3 * (j % 2), 23 + 5 * j, 165, 4.6, 18, true, '#54c8b7'),
        );
      } else
        art =
          circle(174, 154, 125, water, edge) +
          ring(20, 124, (x, y, i, a) =>
            path(
              `M${x} ${y}L${174 + outer * cos(a + 0.16)} ${154 + outer * sin(a + 0.16)}L${174 + 124 * cos(a + 0.314)} ${154 + 124 * sin(a + 0.314)}`,
              edge,
            ),
          );
      art +=
        circle(174, 154, outer, glass, tao ? brass : steel, tao ? 6 : 2) +
        circle(174, 154, R, '#b7813540', gold, 2) +
        circle(174, 154, R - 3, glass, sky, 0.8);
      art += ring(
        tao ? 64 : jn ? 42 : 24,
        outer - 4,
        (x, y, i, a) =>
          group(
            `translate(${x} ${y}) rotate(${(a * 180) / PI - 90})`,
            tao ? box(-3.4, -2.8, 6.8, 5.6, board, mint, 0.4) : tube(0, 0, jn ? 0.155 : 0.26, 0),
          ),
        0.5,
      );
      if (jn) art += ring(42, 96, (x, y) => circle(x, y, 1.45, ice));
      art +=
        txt(174, 146, tao ? '掺钆液闪' : jn ? '液体闪烁体' : '球形靶', pale, 14) +
        txt(174, 174, tao ? '2.8 吨' : jn ? '2 万吨' : '一吨原型', gold, 12);
      if (jn) {
        tag(-1, 23, 101, 30, '径迹仪', mint);
        tag(1, 25, 280, 76, '水池');
        tag(-1, 255, 102, 222, '光电管', gold);
        tag(1, 255, 234, 218, '有机玻璃');
        art += span(87, 261, 289, '球内径 35.4 m');
      } else if (tao) {
        tag(-1, 23, 98, 33, '闪烁条', mint);
        tag(1, 24, 276, 71, '水箱');
        tag(-1, 252, 110, 211, 'SiPM', mint);
        tag(1, 251, 237, 218, '铜壳', gold);
        art += span(96, 252, 289, '球径 1.8 m');
      } else {
        tag(-1, 31, 94, 76, '支撑架');
        tag(1, 34, 248, 87, '光电管', gold);
        tag(-1, 266, 87, 228, '磁屏蔽', mint);
        art += txt(185, 294, '60 只 8 英寸光电管 · 截面示意', sky, 11.5);
      }
    } else if (k === 'hd' || k === 'vd') {
      const vd = k === 'vd';
      art = box(28, 54, 292, 194, metal, sky, 5) + box(33, 59, 282, 184, water, edge, 3);
      for (let j = 0; j < 22; j++)
        art += vd
          ? line(42 + j * 12.5, 69, 42 + j * 12.5, 234, '#a4d1ee24')
          : line(43, 68 + j * 7.9, 304, 68 + j * 7.9, '#a4d1ee24');
      if (vd) {
        art +=
          box(37, 149, 274, 5, brass, gold) +
          each(2, (i) => rack(37, i ? 232 : 62, 274, 8, 21, true, '#539bb9')) +
          each(
            6,
            (i) => arr(54 + 48 * i, 136, 54 + 48 * i, 82) + arr(54 + 48 * i, 167, 54 + 48 * i, 220),
          );
        tag(-1, 27, 95, 65, '上读出面');
        tag(1, 268, 234, 235, '下读出面');
        art += txt(174, 156, '中央阴极', gold);
      } else {
        art +=
          each(3, (i) => rack(38 + 132 * i, 64, 8, 174, 23, false, '#539bb9')) +
          each(2, (i) => box(106 + 132 * i, 64, 4, 174, brass, gold)) +
          each(4, (i) =>
            each(5, (j) =>
              arr(
                75 + 66 * i + (i % 2 ? -13 : 13),
                88 + j * 32,
                75 + 66 * i + (i % 2 ? 16 : -16),
                88 + j * 32,
              ),
            ),
          );
        tag(-1, 26, 108, 73, '阴极', gold);
        tag(1, 26, 174, 71, '阳极丝面');
        art += txt(174, 267, '液氩漂移区', pale);
      }
      art += txt(174, 292, '箭头表示电离电子漂移方向', mint, 11.5);
    } else if (k === 'an' || k === 'sandi') {
      const ins = k === 'sandi';
      art =
        box(55, 63, 154, 174, metal, steel, 6) +
        box(60, 68, 144, 164, water, sky, 4) +
        each(13, (i) => tube(70 + i * 10.4, 76, 0.13, 180) + tube(70 + i * 10.4, 224, 0.13)) +
        each(12, (i) => tube(68, 92 + 10.5 * i, 0.13, 90) + tube(196, 92 + 10.5 * i, 0.13, -90));
      art +=
        rack(22, 70, 12, 160, 15, false, '#5099b3') +
        rack(36, 70, 10, 160, 15, false, '#4793a5') +
        each(
          11,
          (i) =>
            box(222 + i * 9, 79, 3.3, 142, metal, wire) + box(226 + i * 9, 74, 2.5, 152, board, mint),
        );
      if (ins)
        art +=
          line(117, 65, 117, 116, wire) +
          line(147, 65, 147, 116, wire) +
          box(108, 116, 48, 65, '#8d643d', gold, 5) +
          ellipse(132, 116, 24, 5, brass, gold) +
          txt(132, 153, 'SANDI');
      else art += txt(132, 142, '掺钆水', sky, 14) + txt(132, 172, '26 吨', gold);
      tag(-1, 32, 34, 83, '反符合');
      tag(1, 31, 282, 97, 'μ 子射程仪', mint);
      tag(1, 245, 235, 213, '铁板');
      art +=
        arr(21, 270, 109, 270) +
        txt(22, 261, '束流', mint, 12, 'start') +
        txt(224, 286, ins ? '水基液闪测试' : '铁板与闪烁条交替排列', sky, 11.6);
    } else if (k === 'nd') {
      art =
        box(55, 29, 238, 244, metal, sky, 5) +
        box(63, 37, 222, 228, water, wire, 4) +
        each(2, (i) => {
          const y = i ? 199 : 47;
          return (
            box(73, y, 202, 55, glass, sky, 4) +
            each(12, (j) => line(86 + j * 16, y + 4, 86 + j * 16, y + 51, edge, 0.75)) +
            txt(174, y + 32, '高角度 TPC')
          );
        });
      art +=
        box(73, 110, 202, 82, '#d79b513d', gold, 2) +
        each(20, (i) => line(78 + i * 10, 110, 78 + i * 10, 192, '#ffda8070', 0.7)) +
        each(8, (i) => line(73, 116 + i * 10, 275, 116 + i * 10, '#ffda8070', 0.7)) +
        txt(174, 156, 'SuperFGD', pale, 15) +
        arr(9, 151, 69, 151) +
        txt(30, 140, '束流', mint, 11) +
        txt(174, 293, '升级靶区 · 纵剖面', sky);
    } else if (k === 'no') {
      art =
        path('M31 81L87 52H302L247 81Z', sky, glass) +
        box(31, 81, 216, 143, water, sky) +
        path('M247 81L302 52V195L247 224Z', sky, slate) +
        each(27, (i) => {
          const x = 31 + 8 * i;
          return (
            line(x, 81, x + 56, 52, i % 2 ? mint : edge) + line(x, 81, x, 224, i % 2 ? mint : edge, 1.3)
          );
        });
      art +=
        group('translate(247 81) skewY(-27)', rack(0, 0, 55, 143, 9, true, '#3e829f')) +
        group('translate(278 102) skewY(-27)', rack(0, 0, 55, 143, 20, false, '#57ad9e')) +
        txt(137, 156, '液闪阵列', pale, 14) +
        arr(31, 254, 209, 254) +
        txt(119, 245, '束流方向', mint) +
        txt(171, 289, '竖直单元测 x  ·  水平单元测 y', sky) +
        txt(273, 35, '相邻层展开', pale, 11.8);
    }
  } else if (key === 'rvpol') {
    art =
      box(141, 37, 66, 227, glass, ice, 8) +
      box(148, 43, 52, 92, metal, wire, 4) +
      box(148, 170, 52, 88, metal, wire, 4) +
      box(159, 135, 30, 35, board, mint, 3) +
      each(5, (i) => line(161, 141 + i * 5, 187, 141 + i * 5, gold)) +
      line(174, 17, 174, 45, ice, 3) +
      line(174, 258, 174, 284, ice, 3);
    tag(-1, 65, 149, 85, '上臂');
    tag(1, 118, 181, 151, '馈电点', mint);
    tag(-1, 226, 150, 204, '下臂');
    tag(1, 266, 207, 222, '外壳');
  } else if (key === 'rlpda') {
    art =
      box(169, 32, 10, 236, metal, ice, 2) +
      each(9, (i) => {
        const w = 103 * 0.81 ** i,
          y = 250 - (205 * (1 - 0.81 ** i)) / (1 - 0.81 ** 8);
        return line(174 - w, y, 174 + w, y, ice, 2.3) + circle(174, y, 2.75, amber, gold);
      }) +
      line(174, 266, 174, 289, mint, 2);
    tag(-1, 44, 156, 45, '短振子');
    tag(1, 225, 262, 250, '长振子');
    tag(1, 112, 175, 134, '馈线', gold);
  } else if (key === 'garm' || key === 'gdu') {
    const full = key === 'gdu',
      Y = full ? 76 : 151,
      reach = full ? 80 : 112;
    art =
      box(170, Y, 8, full ? 172 : 107, metal, ice, 2) +
      each(5, (i) => {
        const a = [-0.36, 0.36, PI - 0.36, PI + 0.36, -PI / 2][i],
          dx = reach * cos(a),
          dy = i === 4 ? (full ? -48 : -107) : reach * sin(a);
        return path(`M174 ${Y}l${dx} ${dy}`, i < 4 ? ice : gold, 'none', 2.6);
      }) +
      circle(174, Y, 8, brass, gold);
    if (full) {
      art +=
        path('M111 256L168 185L252 255Z', ice, C('vessel')) +
        group(
          'translate(165 186) skewX(-29)',
          box(0, 0, 68, 70, '#195079', ice) +
            each(5, (i) => line(0, i * 14, 68, i * 14, wire)) +
            each(4, (i) => line(i * 17, 0, i * 17, 70, wire)),
        ) +
        ellipse(184, 147, 14, 21, glass, wire);
      tag(-1, 169, 178, 146, '通信天线');
      tag(1, 254, 192, 223, '太阳能板', mint);
      tag(-1, 42, 111, 53, '天线臂');
    } else {
      tag(-1, 63, 86, 117, '南北分量');
      tag(1, 69, 174, 53, '竖直分量', gold);
      tag(1, 206, 268, 116, '东西分量');
      tag(-1, 236, 174, 151, '前置放大', mint);
    }
  } else if (key === 'g2lom') {
    art =
      box(103, 23, 142, 258, C('vessel'), ice, 69) +
      box(109, 30, 130, 244, glass, wire, 64) +
      each(2, (i) =>
        group(
          `translate(174 152) rotate(${i * 180})`,
          each(5, (j) => {
            const a = (j - 2) * 0.72;
            return tube(51 * sin(a), -64 - 38 * cos(a), 0.38, (a * 180) / PI);
          }) +
            tube(-45, -26, 0.38, -90) +
            tube(45, -26, 0.38, 90) +
            ellipse(-16, -50, 10, 10, amber, gold) +
            ellipse(16, -50, 10, 10, amber, gold),
        ),
      ) +
      box(98, 147, 152, 10, metal, wire, 3) +
      pcb(136, 130, 76) +
      pcb(136, 166, 76);
    tag(-1, 42, 111, 73, '耐压壳');
    tag(1, 52, 207, 61, '小口径管', gold);
    tag(-1, 226, 147, 169, '读出板', mint);
    tag(1, 247, 239, 152, '固定环');
  } else if (key === 'huntom') {
    art =
      dome(113, 113) +
      group(
        'translate(174 154) rotate(180)',
        path('M-98 0A98 82 0 0 1 98 0Q86 47 29 53L25 83H-25L-29 53Q-86 47 -98 0Z', ice, glass, 1.5) +
          path('M-95 0A95 78 0 0 1 95 0Q0 26 -95 0Z', gold, amber, 1.2) +
          box(-21, 45, 42, 15, board, mint) +
          each(5, (j) => line(-88 + 44 * j, 0, -14 + 7 * j, 45, gold, 0.8)),
      ) +
      rim(113, 113);
    tag(-1, 29, 99, 70, '耐压球壳');
    tag(1, 50, 188, 106, '微通道板', mint);
    tag(-1, 271, 112, 200, '光阴极', gold);
    tag(1, 261, 278, 156, '接合环');
  } else if (key === 'huntmcp') {
    art =
      box(61, 46, 226, 7, brass, gold) +
      box(61, 251, 226, 9, metal, ice) +
      each(2, (j) =>
        group(
          `translate(74 ${96 + j * 66})`,
          box(-13, 0, 226, 54, board, mint) +
            each(13, (i) => line(16 * i + (j ? 9 : 0), 3, 16 * i + (j ? 0 : 9), 51, dark, 6)),
        ),
      ) +
      path(
        'M156 56L154 97L161 149L163 164L153 215L137 249M153 215L172 249M153 215L156 249',
        gold,
        'none',
        1.7,
      );
    tag(-1, 25, 91, 48, '光阴极', gold);
    tag(1, 80, 256, 115, '微通道');
    tag(-1, 222, 138, 198, '电子倍增', gold);
    tag(1, 282, 233, 257, '阳极');
  } else if (key === 'nxel') {
    art =
      box(51, 52, 246, 198, C('vessel'), ice, 6) +
      box(137, 55, 78, 192, '#78dcde29') +
      each(2, (i) => each(18, (j) => circle(137 + i * 78, 61 + j * 10.5, 2.2, brass, gold))) +
      each(
        6,
        (i) =>
          path(`M66 ${78 + i * 28}h80l55 ${i % 2 ? 7 : -7}`, mint, 'none', 1.1) +
          circle(175, 78 + i * 28, 3, amber) +
          path(`M175 ${78 + i * 28}l90 -22m-90 22l90 22`, ice, 'none', 0.8),
      ) +
      each(11, (j) => box(267, 64 + j * 16, 16, 12, board, mint, 2));
    tag(-1, 28, 137, 84, '栅极');
    tag(1, 29, 215, 71, '阳极');
    tag(-1, 264, 169, 205, '电致发光', gold);
    tag(1, 266, 276, 195, 'SiPM', mint);
  } else if (key === 'nxboard') {
    art =
      box(68, 47, 212, 211, board, mint, 5) +
      each(8, (j) =>
        each(
          8,
          (i) =>
            box(78 + i * 24, 57 + j * 24, 20, 20, metal, wire, 2) +
            box(81 + i * 24, 60 + j * 24, 14, 14, C('lens'), ice, 1),
        ),
      ) +
      pcb(113, 262, 122);
    tag(-1, 25, 90, 64, '感光单元');
    tag(1, 268, 224, 264, '读出端', mint);
  } else if (['lege', 'coge'].includes(key)) {
    art =
      box(63, 72, 222, 154, metal, ice, 16) +
      box(70, 80, 208, 141, C('vessel'), ice, 13) +
      ellipse(174, 76, 108, 24, metal, ice) +
      box(157, 218, 34, 9, brass, gold) +
      path('M174 227v30h64', mint, 'none', 2) +
      pcb(221, 254, 48) +
      each(6, (j) => path(`M${86 + 35 * j} 116Q${86 + 35 * j} 176 174 218`, wire, 'none', 0.9));
    if (key === 'lege') art += box(161, 60, 26, 89, dark, wire, 10) + ellipse(174, 65, 12, 5, dark, ice);
    tag(-1, 30, 99, 98, '外电极');
    tag(1, 35, 246, 147, '高纯锗');
    tag(-1, 258, 174, 221, '点接触', gold);
    tag(1, 276, 251, 255, '前放', mint);
  } else if (key === 'lelar') {
    art =
      box(49, 38, 250, 227, C('vessel'), wire, 6) +
      each(13, (i) => path(`M${69 + i * 17} 71v154q6 21 12 0V71`, mint, 'none', 2)) +
      pcb(62, 62, 230) +
      each(5, (i) => path(`M142 163L${70 + 35 * i} ${113 + i * 17}`, ice, 'none', 1.4)) +
      circle(142, 163, 6, amber);
    tag(-1, 21, 127, 61, 'SiPM');
    tag(1, 278, 260, 224, '波移光纤', mint);
    tag(-1, 278, 142, 163, '氩闪烁光', gold);
  } else if (key === 'cocsi' || key === 'coar') {
    const ar = key === 'coar';
    art =
      box(71, 48, 206, 209, metal, ice, 15) +
      box(82, 57, 184, 191, C('vessel'), wire, 9) +
      box(92, ar ? 111 : 81, 164, 106, ar ? glass : brass, ice, 4) +
      (ar ? each(3, (i) => tube(121 + i * 53, 100, 0.59, 180)) : tube(174, 209, 0.72)) +
      each(10, (i) => line(158, 149, 106 + 15 * i, ar ? 114 : 185, ice, 0.8)) +
      circle(158, 149, 4, amber);
    tag(-1, 30, 81, 81, ar ? '低温罐' : '屏蔽层');
    tag(1, 49, 228, 136, ar ? '液氩' : '晶体', gold);
    tag(1, 258, 172, ar ? 87 : 210, '光电管', mint);
  } else if (key === 'fafilm') {
    art =
      each(3, (i) => box(44, 86 + i * 42, 260, 42, i === 1 ? metal : glass, ice, 1)) +
      each(
        27,
        (j) =>
          circle(73 + j * 3.8, 91 + j * 1.2, 1.9, amber) +
          circle(194 + j * 3.8, 172 + j * 1.2, 1.9, amber),
      ) +
      line(174, 124, 194, 172, wire, 1.4);
    tag(-1, 53, 84, 98, '显影银粒', gold);
    tag(1, 50, 236, 147, '基片');
    tag(1, 240, 231, 190, '乳胶层');
  } else if (key === 'snpmt') {
    art =
      tube(174, 150, 2.19) +
      path('M110 145L47 48H65L122 117M238 145L301 48H283L226 117', ice, metal, 2) +
      ellipse(174, 47, 126, 14, glass, ice);
    tag(-1, 22, 86, 90, '集光器');
    tag(1, 165, 217, 127, '光阴极', gold);
    tag(1, 263, 195, 235, '管座');
  } else if (key === 'sbwire' || key === 'icwire') {
    art = each(3, (i) =>
      group(
        `translate(${94 + i * 79} ${133 + i * 22}) skewY(-14)`,
        box(-54, -86, 108, 172, C('vessel'), ice, 3) +
          each(23, (j) => {
            const y = -77 + j * 7;
            return key === 'icwire'
              ? line(
                  -47,
                  y * (i ? 0.68 : 1) + (i === 1 ? 24 : i === 2 ? -24 : 0),
                  47,
                  y * (i ? 0.68 : 1) + (i === 1 ? -24 : i === 2 ? 24 : 0),
                  [ice, mint, gold][i],
                  0.9,
                )
              : i === 2
                ? line(j * 4 - 44, -77, j * 4 - 44, 77, gold, 0.9)
                : line(
                    -47,
                    y * 0.72 + (i ? -24 : 24),
                    47,
                    y * 0.72 + (i ? 24 : -24),
                    i ? mint : ice,
                    0.9,
                  );
          }),
      ),
    );
    tag(-1, 23, 65, 83, '感应面');
    tag(1, 39, 169, 104, '感应面', mint);
    tag(1, 270, 265, 206, '收集面', gold);
  } else if (key === 'icbars') {
    art = each(2, (i) =>
      group(
        `translate(174 ${95 + i * 104}) skewY(${i ? -12 : 12})`,
        each(
          7,
          (j) =>
            box(-112, -31 + j * 10, 224, 8, board, mint) +
            line(-112, -27 + j * 10, 112, -27 + j * 10, gold) +
            box(113, -31 + j * 10, 8, 8, metal, ice),
        ),
      ),
    );
    tag(-1, 22, 102, 65, '闪烁条');
    tag(1, 42, 286, 117, 'SiPM');
    tag(-1, 272, 99, 208, '波移光纤', gold);
  } else if (key === 'auwater') {
    art =
      box(49, 86, 250, 145, metal, ice, 10) +
      box(60, 103, 228, 118, C('vessel'), pale, 5) +
      each(3, (j) => tube(102 + 72 * j, 113, 0.46, 180)) +
      path('M98 60h152l12 24H86Z', ice, board) +
      each(6, (j) => line(102 + j * 26, 61, 101 + j * 26, 83, wire)) +
      line(271, 83, 271, 27, wire, 1.5);
    tag(-1, 31, 131, 69, '太阳能板');
    tag(1, 52, 243, 118, '光电管', gold);
    tag(-1, 250, 61, 181, '反射内衬');
    tag(1, 250, 198, 190, '纯水');
  } else if (key === 'aufd') {
    art =
      path('M63 67H260Q336 152 260 237H63Z', wire, C('vessel')) +
      path('M260 67Q336 152 260 237', ice, 'none', 6) +
      box(60, 77, 8, 150, glass, ice) +
      box(157, 116, 17, 72, board, mint, 4) +
      each(6, (i) => {
        const y = 88 + 25 * i,
          x = 291 - ((y - 152) / 15) ** 2;
        return path(`M25 ${y}H${x}L174 152`, gold, 'none', 1.05);
      });
    tag(-1, 38, 64, 101, '入射窗');
    tag(1, 39, 290, 106, '反射镜');
    tag(-1, 249, 169, 176, '像素相机', mint);
  } else if (key === 'aflat') {
    art =
      box(68, 58, 212, 182, C('vessel'), steel, 6) +
      box(72, 63, 204, 17, glass, ice) +
      box(77, 81, 194, 5, brass, gold);
    for (let k = 0; k < 2; k++) {
      let y = 109 + 41 * k;
      art +=
        box(77, y, 194, 24, metal, ice, 2) +
        each(26, (i) => {
          const x = 83 + i * 7.3;
          return line(x, y + 2, x + (k ? -4 : 4), y + 22, dark, 3);
        });
    }
    art +=
      box(76, 208, 196, 17, board, mint) +
      each(28, (i) => box(78 + 6.9 * i, 208, 4, 14, brass)) +
      path('M151 28l13 12 -8 6 14 13 -7 6 12 16', ice, 'none', 2) +
      path('M175 86v21l5 25v16l-5 26 -17 34h34l-17 -34', gold, '#ffd17542', 1.5) +
      each(13, (i) => circle(175 + (i - 6) * 2.5, 200 + Math.sin(i * 4) * 6, 1.45, gold));
    tag(-1, 27, 90, 69, '入射窗');
    tag(1, 42, 244, 84, '光阴极', gold);
    tag(-1, 150, 101, 121, '微通道板');
    tag(1, 125, 237, 162, '反向倾斜孔道');
    tag(-1, 257, 107, 215, '微带阳极', mint);
    tag(1, 241, 181, 193, '电子云', gold);
  } else if (key === 'awall' || key === 'jpmcp' || key === 'jpshell') {
    const m = key !== 'awall';
    art =
      path(
        'M149 228V187C149 161 88 157 88 104C88 15 260 15 260 104C260 157 199 161 199 187V228Z',
        ice,
        glass,
        1.6,
      ) +
      path('M92 103C92 20 256 20 256 103Q174 67 92 103', gold, amber, 1.2) +
      path('M115 65Q132 48 165 48', '#fff3ce', 'none', 2.6) +
      path('M99 114L144 154H204L249 114L216 164H132Z', steel, metal) +
      box(143, 224, 62, 21, metal, ice, 4) +
      box(140, 221, 68, 6, board, mint) +
      path('M174 245V259Q174 271 189 271H228', steel, 'none', 5);
    if (m)
      art +=
        each(
          2,
          (j) =>
            box(143, 165 + 13 * j, 62, 10, metal, ice) +
            each(11, (i) => line(146 + 5 * i, 166 + 13 * j, 149 + 5 * i, 174 + 13 * j, dark, 1.4)),
        ) + box(151, 199, 46, 4, brass, gold);
    else
      art +=
        each(8, (i) =>
          group(
            `translate(${174 + (i % 2 ? 7 : -7)} ${146 + i * 7.5}) rotate(${i % 2 ? 14 : -14})`,
            box(-11, -2, 22, 4, brass, gold),
          ),
        ) + box(155, 210, 38, 3, board, mint);
    if (key === 'jpshell') {
      art +=
        path('M76 102V164L123 197V250H225V197L272 164V102', steel, 'none', 7) +
        each(7, (i) => ellipse(174, 104 + i * 10, 96 - i * 2, 12, 'none', '#81d9e2bb', 1.3)) +
        line(63, 206, 285, 206, mint, 4);
      tag(-1, 42, 128, 63, '8″ 光电管');
      tag(1, 54, 262, 131, '磁屏蔽层');
      tag(-1, 245, 94, 206, '支撑网架', mint);
      tag(1, 257, 184, 235, '防水封装');
    } else {
      for (const x of [127, 174, 218]) art += path(`M${x} 82Q${x} 117 174 151`, mint, 'none', 1.25);
      tag(-1, 25, 115, 73, '光阴极', gold);
      tag(1, 30, 253, 88, '玻璃管壳');
      tag(-1, 169, 129, 143, '聚焦电极');
      tag(1, 140, 185, 171, m ? '微通道板' : '倍增极', gold);
      tag(-1, 252, 154, 229, '管座');
      tag(1, 246, 190, m ? 201 : 211, '阳极', mint);
    }
  } else if (key === 'amrd') {
    for (let i = 0; i < 3; i++) {
      const x = 56 + 49 * i,
        y = 67 + 15 * i;
      art += group(
        `translate(${x} ${y}) skewY(-14)`,
        box(0, 0, 110, 140, metal, ice, 2) +
          box(14, 5, 110, 140, C('vessel'), mint, 2) +
          each(10, (j) =>
            i === 1
              ? box(17 + 10.5 * j, 9, 8.5, 132, board, mint)
              : box(17, 9 + 13.3 * j, 104, 11, board, mint),
          ),
      );
    }
    art +=
      path('M43 102L300 184', gold, 'none', 2.2) +
      each(3, (i) => circle(119 + 49 * i, 126 + 15.6 * i, 4, gold, pale));
    tag(-1, 21, 61, 84, '铁吸收板');
    tag(1, 46, 149, 91, '竖直闪烁条', mint);
    tag(-1, 244, 119, 126, 'μ 子径迹', gold);
    tag(1, 245, 243, 192, '水平闪烁条', mint);
  } else if (key === 'tatile') {
    art =
      box(75, 54, 198, 198, metal, ice, 6) +
      box(80, 59, 188, 188, C('vessel'), mint, 3) +
      each(4, (j) =>
        each(8, (i) => {
          const x = 83 + i * 22.75,
            y = 62 + j * 45.5;
          return (
            box(x, y, 21, 43, glass, ice, 1) +
            each(6, (k) => line(x + 3 + 2.95 * k, y + 2, x + 3 + 2.95 * k, y + 41, '#82d6c873', 0.8)) +
            each(12, (k) => line(x + 1, y + 3 + 3.25 * k, x + 20, y + 3 + 3.25 * k, '#91dffe73', 0.75)) +
            box(x + 8, y + 1, 5, 2, gold)
          );
        }),
      );
    art += box(94, 251, 160, 9, board, mint) + each(12, (i) => box(101 + i * 12.6, 251, 5, 11, brass));
    tag(-1, 22, 84, 58, '拼块基板');
    tag(1, 23, 211, 90, 'SiPM 单元', mint);
    tag(-1, 264, 108, 255, '读出端', gold);
    tag(1, 266, 258, 222, '微单元阵列');
  } else if (key === 'nocell' || key === 'taveto') {
    const nv = key === 'nocell';
    art =
      box(39, 91, 270, 124, metal, ice, 8) +
      box(45, 97, 258, 112, nv ? '#164666' : '#145560', ice, 4) +
      box(55, 103, 238, 100, glass, steel, 5);
    if (nv) {
      art +=
        path('M57 145L219 117C288 107 302 195 226 192L57 152', '#0a2433', 'none', 7) +
        path('M57 145L219 117C288 107 302 195 226 192L57 152', mint, 'none', 4) +
        box(38, 134, 22, 32, board, ice, 2) +
        box(41, 142, 12, 14, brass, gold);
      tag(-1, 38, 62, 94, 'PVC 槽壁');
      tag(1, 41, 270, 133, '波移光纤', mint);
      tag(-1, 245, 48, 151, 'APD 像素', gold);
      tag(1, 245, 215, 160, '液体闪烁体');
    } else {
      art +=
        each(8, (j) => line(50, 111 + j * 12, 297, 111 + j * 12, mint, 2.5)) +
        each(
          4,
          (i) =>
            box(36, 106 + i * 24, 15, 21, board, gold) + box(296, 106 + i * 24, 15, 21, board, gold),
        );
      tag(-1, 44, 47, 126, 'SiPM', gold);
      tag(1, 47, 220, 123, '波移光纤', mint);
      tag(-1, 241, 120, 197, '塑料闪烁条');
      tag(1, 241, 303, 179, 'SiPM', gold);
    }
  } else if (key === 'noapd') {
    art =
      box(87, 43, 174, 218, board, mint, 7) +
      box(117, 56, 114, 189, metal, ice, 5) +
      box(128, 61, 92, 178, dark, ice, 3) +
      each(16, (i) =>
        each(2, (j) => {
          let x = 142 + 38 * j,
            y = 65 + i * 10.7;
          return (
            box(x, y, 25, 8, C('lens'), steel, 1) +
            circle(x + 8, y + 4, 2.6, mint) +
            circle(x + 17, y + 4, 2.6, mint)
          );
        }),
      ) +
      each(
        12,
        (i) =>
          line(101, 70 + 14 * i, 117, 70 + 14 * i, gold, 1.6) +
          line(231, 70 + 14 * i, 247, 70 + 14 * i, gold, 1.6),
      );
    tag(-1, 21, 106, 83, '前端连接');
    tag(1, 21, 189, 80, '光纤端面', mint);
    tag(-1, 262, 148, 203, 'APD 像素', gold);
    tag(1, 262, 224, 223, '定位框');
  } else if (['dom', 'gvd', 'egg'].includes(key)) {
    const egg = key === 'egg',
      rx = egg ? 83 : 98,
      ry = egg ? 123 : 98;
    art =
      dome(rx, ry) +
      box(158, 154 - ry - 8, 32, 11, metal, steel) +
      path(`M174 ${145 - ry}V${134 - ry}Q174 ${127 - ry} 191 ${127 - ry}H209`, steel, 'none', 4);
    if (egg) {
      art += tube(174, 89, 1.72) + tube(174, 219, 1.72, 180) + pcb(111, 148, 126) + rim(rx, ry);
      tag(-1, 32, 130, 73, '上向 PMT', gold);
      tag(1, 69, 248, 117, '耐压玻璃壳');
      tag(-1, 245, 143, 234, '下向 PMT', gold);
      tag(1, 211, 227, 149, '读出电路', mint);
    } else {
      art +=
        tube(174, 195, 1.9, 180) +
        box(163, 68, 22, 33, brass, gold) +
        pcb(105, 103, 138) +
        pcb(98, 128, 152) +
        each(4, (i) => path(`M${133 + 24 * i} 112v8l${i < 2 ? -7 : 7} 8`, mint)) +
        rim(rx, ry);
      tag(-1, 28, 106, 91, '耐压玻璃壳');
      tag(1, 35, 178, 79, '高压供电', gold);
      tag(1, 102, 228, 130, '读出主板', mint);
      tag(-1, 231, 145, 218, '下视 PMT', gold);
      tag(1, 256, 219, 219, '光学耦合层');
    }
  } else if (['tr', 'km', 'mdom', 'pom', 'pcal', 'mpmt'].includes(key)) {
    const cap = key === 'mpmt',
      tr = key === 'tr',
      km = key === 'km',
      cal = key === 'pcal',
      po = key === 'pom';
    const r = cap ? 100 : 103;
    art = dome(r, r);
    const nx = cap ? 12 : tr || km ? 12 : cal ? 4 : po ? 5 : 8,
      inner = cap ? 6 : tr || km ? 6 : cal ? 0 : po ? 3 : 4;
    const face = (x, y, rad) =>
      circle(x, y, rad + 2, '#071928', '#78a5c7', 1.3) +
      circle(x, y, rad, amber, '#ffe4ad', 1) +
      path(
        `M${x - rad * 0.72} ${y - rad * 0.26}q${rad * 0.34} ${-rad * 0.6} ${rad * 0.92} ${-rad * 0.5}`,
        '#fff9d9',
        'none',
        1.35,
      );
    if (tr || km || key === 'mdom') {
      // Section through the pressure sphere, showing the ring levels and opposed tubes.
      const angles = tr ? [55, 73, 107, 125, 150] : km ? [57, 74, 107, 123, 148] : [33, 72, 108, 147];
      art +=
        circle(174, 154, 51, '#122e44', '#577a9a') +
        pcb(139, 131, 70) +
        pcb(137, 162, 74) +
        box(156, 111, 36, 16, metal, steel);
      for (const deg of angles) {
        const th = (deg * Math.PI) / 180;
        for (const sign of [-1, 1])
          art += tube(
            174 + sign * 80 * Math.sin(th),
            154 - 80 * Math.cos(th),
            tr || km ? 0.398 : 0.52,
            deg * sign,
          );
      }
      if (tr || km) art += tube(174, 234, 0.44, 180);
      if (tr)
        for (const angle of [39, 90, 139, 165])
          for (const sign of [-1, 1])
            art += group(
              `translate(174 154) rotate(${sign * angle})`,
              box(-6, -96, 12, 6, board, mint) + line(0, -96, 0, -90, dark),
            );
      art +=
        rim(r, r) +
        box(158, 40, 32, 16, metal, '#a0cde8') +
        path('M174 39V28Q174 21 184 21H211', steel, 'none', 4);
      tag(-1, 23, 104, 86, '耐压球壳');
      tag(1, 43, 194, 134, '读出主板', mint);
      tag(1, 230, 248, 182, '3″ PMT', gold);
      if (tr) tag(-1, 256, 113, 226, 'SiPM 阵列', mint);
      else tag(-1, 249, 163, 163, '供电电路', mint);
    } else {
      art +=
        circle(174, 154, 94, '#233d50', '#6591af') +
        ring(nx, 73, (x, y) => face(x, y, cal ? 19 : po ? 17 : 13), 0.25);
      if (inner) art += ring(inner, 39, (x, y) => face(x, y, po ? 17 : 12), 0.5);
      if (cap) art += face(174, 154, 13);
      if (cal)
        art +=
          circle(155, 139, 23, C('lens'), ice) +
          circle(149, 133, 13, '#e1ffffaa') +
          box(192, 164, 18, 18, board, mint) +
          circle(201, 173, 5, '#dff7ff');
      if (po) art += ring(5, 57, (x, y) => circle(x, y, 3, mint), 0.76);
      art +=
        circle(174, 154, r - 5, 'none', '#90bfd6', 3) + ring(24, 99, (x, y) => circle(x, y, 1.8, ice));
      tag(-1, 26, 104, 82, '耐压玻璃');
      tag(1, 32, 236, 154 + 73 * Math.sin((0.5 * Math.PI) / nx), '光电倍增管', gold);
      tag(-1, 252, 102, 224, '支撑法兰');
      if (cal) tag(1, 237, 157, 139, '扩散球', mint);
      else tag(1, 253, 204, 179, po ? '光学耦合垫' : '反射锥', ice);
    }
  } else if (['mcp', 'dyn', 'small', 'sk', 'hk', 'od'].includes(key)) {
    const mcp = key === 'mcp',
      protect = key === 'sk',
      outer = key === 'od';
    if (protect) art += path('M70 143C70 8 278 8 278 143L245 215H103Z', '#91d4f9', '#6dbae515', 2.2);
    art += path(
      'M151 238V197Q150 182 120 166C40 111 91 42 174 42C257 42 308 111 228 166Q198 182 197 197V238Z',
      ice,
      glass,
      1.55,
    );
    art +=
      path('M86 109C86 28 262 28 262 109Q174 68 86 109Z', gold, amber, 1.4) +
      path('M104 80Q122 56 155 55', '#ffefd0', 'none', 2.1);
    art += path(
      'M87 114Q107 175 151 180L142 151Q120 151 87 114M261 114Q241 175 197 180L206 151Q228 151 261 114',
      steel,
      metal,
    );
    for (const x of [123, 174, 225]) art += path(`M${x} 82Q${x} 123 174 151`, mint + 'b0', 'none', 1.1);
    if (mcp) {
      art +=
        each(
          2,
          (i) =>
            box(150, 153 + 12 * i, 48, 10, metal, ice) +
            each(8, (j) => line(151 + j * 5.5, 162 + i * 12, 155 + j * 5.5, 154 + i * 12, dark, 1.4)),
        ) + box(149, 184, 50, 4, brass, gold);
    } else {
      art +=
        each(8, (i) =>
          group(
            `translate(${174 + (i % 2 ? 6 : -6)} ${149 + i * 6.8}) rotate(${i % 2 ? 13 : -13})`,
            box(-10, -2.5, 20, 4.5, brass, gold),
          ),
        ) + box(156, 205, 36, 4, board, mint);
    }
    if (key === 'hk') art += path('M142 143H206L187 158H161Z', gold, brass);
    art +=
      each(7, (i) => line(160 + i * 4.5, 211, 160 + i * 4.5, 238, steel)) +
      box(147, 224, 54, 24, metal, ice, 4) +
      box(142, 221, 64, 6, board, mint) +
      path('M174 248V263Q174 274 186 274H225', steel, 'none', 5);
    if (outer) art += box(61, 114, 226, 8, board, mint);
    if (key === 'small') {
      art = group('translate(174 154) scale(.74 .88) translate(-174 -154)', art);
      art +=
        box(149, 230, 50, 23, metal, steel, 4) +
        each(6, (i) => line(154 + i * 8, 252, 154 + i * 8, 263, brass, 2));
    }
    tag(-1, 26, 120, 66, '光阴极', gold);
    tag(1, 34, protect ? 267 : 252, protect ? 98 : 87, protect ? '防护罩' : '玻璃管壳');
    tag(-1, 189, 129, 153, '聚焦电极', ice);
    tag(1, 177, 183, 163, mcp ? '微通道板' : '倍增极', gold);
    tag(-1, 257, 151, 234, '管座');
    tag(1, 239, 190, mcp ? 186 : 207, '阳极', mint);
    if (outer) tag(1, 103, 278, 117, '波移板', mint);
  } else if (key === 'arapuca') {
    art =
      box(36, 114, 276, 94, metal, ice, 8) +
      box(42, 118, 264, 82, '#0c263d', steel, 5) +
      box(51, 104, 234, 14, C('lens'), ice, 2) +
      box(51, 99, 234, 5, brass, gold) +
      box(57, 144, 222, 29, '#197574', mint, 3) +
      box(45, 141, 11, 35, board, mint) +
      box(280, 141, 11, 35, board, mint) +
      each(6, (i) => line(282, 145 + i * 5, 289, 145 + i * 5, '#b7fff1'));
    art +=
      path('M129 33l18 67', '#bea4fb', 'none', 2.4) +
      path('M147 100l26 54', ice, 'none', 2.2) +
      path('M173 154l25 18 33 -27 33 27 16 -14', mint, 'none', 2.2) +
      circle(147, 100, 3, gold) +
      circle(173, 154, 3, pale) +
      path('M279 158l-8 2 5 5Z', 'none', mint);
    tag(-1, 30, 147, 100, '第一波移层', gold);
    tag(1, 42, 236, 112, '二向色滤光片');
    tag(-1, 243, 131, 153, '波移导光板', mint);
    tag(1, 241, 286, 156, 'SiPM', mint);
    tag(1, 189, 300, 199, '反射腔');
  } else if (key === 'cube') {
    const A = 'M76 101L174 55L272 101L174 149Z',
      B = 'M76 101L174 149V256L76 206Z',
      C = 'M174 149L272 101V206L174 256Z';
    art = path(A, ice, '#487799') + path(B, ice, '#193d61') + path(C, ice, '#225674');
    for (const [x, y, x2, y2, col] of [
      [45, 106, 280, 223, gold],
      [55, 231, 297, 113, mint],
      [176, 31, 176, 281, ice],
    ])
      art +=
        line(x, y, x2, y2, col, 6) + line(x, y, x2, y2, '#f2ffffbc', 1.2) + circle(x2, y2, 4, col, dark);
    art +=
      path(A, ice, '#9ae4fe22') +
      path(B, ice, '#8cdeff1c') +
      path(C, ice, '#75ceff18') +
      box(169, 274, 14, 9, metal, ice);
    tag(-1, 29, 121, 81, '闪烁体单元');
    tag(1, 43, 176, 69, 'Z 向光纤');
    tag(-1, 241, 91, 214, 'Y 向光纤', mint);
    tag(1, 244, 254, 210, 'X 向光纤', gold);
  } else if (key === 'tpc') {
    art =
      box(63, 60, 210, 191, glass, steel, 7) +
      box(73, 71, 190, 169, '#183d58', ice) +
      box(161, 68, 7, 174, brass, gold);
    for (let i = 0; i < 19; i++)
      for (let x of [82, 174]) art += line(x + i * 4, 79, x + i * 4, 232, '#79afcc32');
    for (const x of [70, 250])
      for (let i = 0; i < 6; i++)
        art +=
          box(x, 76 + i * 27, 16, 24, board, mint, 2) +
          each(4, (j) => line(x + 3, 81 + i * 27 + j * 4, x + 13, 81 + i * 27 + j * 4, '#152f4e'));
    art +=
      path('M97 205Q157 175 232 109', gold, 'none', 2.5) +
      each(15, (i) => circle(97 + 9 * i, 205 - i * 5 - i * i * 0.11, 2.2, pale));
    for (const x of [98, 237])
      art +=
        line(165, 150, x, 150, mint, 1.6) + path(`M${x} 150l${x < 165 ? 6 : -6} -4v8Z`, 'none', mint);
    tag(-1, 29, 164, 79, '中央阴极', gold);
    tag(1, 36, 257, 101, '微网读出', mint);
    tag(-1, 258, 115, 168, '气体漂移区');
    tag(1, 256, 205, 131, '带电径迹', gold);
  } else {
    const crp = key === 'crp';
    for (let i = 0; i < 3; i++) {
      const fg = [ice, mint, gold][i];
      const body =
        box(0, 0, 113, 163, '#0f2b40ef', fg, 3) +
        box(6, 6, 101, 151, '#10293e', steel) +
        each(12, (j) => box(10 + 8 * j, -4, 4, 4, brass));
      let face = '';
      if (crp)
        face =
          each(10, (j) => each(15, (k) => circle(12 + j * 9.8, 11 + k * 10.1, 2.25, dark, fg, 0.73))) +
          each(9, (j) => line(16 + j * 9.8, 9, 16 + j * 9.8, 154, fg + '75', 0.9));
      else
        face = each(30, (j) => {
          const u = 9 + j * 3.28,
            slope = [0.5, -0.5, 0][i];
          return line(
            max(8, min(105, u - slope * 74)),
            slope ? max(8, 82 + (slope > 0 ? 8 - u : 105 - u) / slope) : 8,
            max(8, min(105, u + slope * 74)),
            slope ? min(155, 82 + (slope > 0 ? 105 - u : 8 - u) / slope) : 155,
            fg + 'c0',
            0.85,
          );
        });
      art += group(
        `translate(${59 + 58 * i} ${71 + 13 * i}) skewY(-13)`,
        body +
          face +
          each(4, (j) => circle(3.4 + (j % 2) * 106, 4 + 154 * Math.floor(j / 2), 1.65, pale)),
      );
    }
    tag(-1, 23, 78, 87, crp ? '第一感应层' : 'U 感应丝', ice);
    tag(1, 35, 149, 99, crp ? '第二感应层' : 'V 感应丝', mint);
    tag(1, 254, 253, 211, crp ? '电荷收集层' : 'X 收集丝', gold);
    tag(-1, 252, 59, 215, crp ? '支撑框' : '阳极框架');
  }
  return `<svg ${whole ? `data-assembly="${key}"` : ''} xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${desc} · 结构示意" viewBox="0 0 348 306" preserveAspectRatio="xMidYMid meet"><defs>${defs}</defs>${art}${leads.join('')}</svg>`;
}
// Fit the entire event once, not the changing set of visible hits. Units: CSS pixels.
function nuFrame(w, h, points, project, pads = [0.055, 0.055, 0.06, 0.06]) {
  let l = Infinity,
    r = -Infinity,
    u = Infinity,
    b = -Infinity;
  for (const p of points) {
    const [x, y] = project(p);
    l = min(l, x);
    r = max(r, x);
    u = min(u, y);
    b = max(b, y);
  }
  const [a, d, f, g] = pads.map((v) => v * min(w, h));
  const k = min((w - a - d) / max(0.01, r - l), (h - f - g) / max(0.01, b - u));
  return [k, (w + a - d - k * (r + l)) / 2, (h + f - g - k * (b + u)) / 2];
}
function nuDrum(r, h) {
  return Array.from({ length: 128 }, (_, i) => [
    r * cos((PI * (i >> 1)) / 32),
    r * sin((PI * (i >> 1)) / 32),
    i % 2 ? h : -h,
  ]);
}
function nuBlock(x, y, z) {
  return Array.from({ length: 8 }, (_, i) => [i & 1 ? x : -x, i & 2 ? y : -y, i & 4 ? z : -z]);
}
const nuAssemblies = {
  rng: [['all-rn', '冰下射电站', '首批台站 · 三孔深层阵列与近地表天线']],
  grd: [
    ['all-gr', '山地阵列', '山坡上的天线阵列与近水平视场'],
    ['all-gp', '敦煌原型阵列', 'GRANDProto300 · 疏阵与中心加密区示意'],
  ],
  ig2: [
    ['all-gen', '联合阵列', '地表与冰内光学阵列 · Gen2 扩展方案'],
    ['all-gra', '冰内射电站', 'Gen2 射电阵列 · 单站设计示意，天线抽样绘制'],
  ],
  hnt: [
    ['all-hu', '深水阵列', 'HUNT 规划构型 · 水下探测串局部'],
    ['all-huc', '南海试验单元', '2025 年海试 · 单元组成示意，非实测坐标'],
  ],
  nx27: [
    ['all-nx', '氙气室', 'NEXT-100 · 纵向漂移与两端读出'],
    ['all-nxend', '端面', '阳极侧 SiPM 径迹面 · 局部格点示意'],
  ],
  le27: [
    ['all-le', '低温罐', '锗串、液氩与外围水屏蔽'],
    ['all-lefib', '光纤帘', '移去外罐 · 晶体串与波移光纤'],
  ],
  co27: [['all-co', '多靶走廊', 'SNS 汞靶与地下探测器 · 分期配置示意']],
  fa27: [
    ['all-fa', '乳胶靶堆', 'FASERν 靶堆与下游谱仪'],
    ['all-faz', '夹层', '钨板和乳胶膜交替布置 · 局部放大'],
  ],
  sn27: [
    ['all-sn', '中央球', '液闪靶与光电管支架'],
    ['all-snrope', '绳网', '向下锚定的绳网抵消浮力'],
  ],
  sb27: [
    ['all-sb', '液氩室', '束流方向与阳极读出布局'],
    ['all-sbend', '端面', '共用中央阴极 · 两侧各漂移 2 m'],
  ],
  ic27: [
    ['all-ic', '双罐系统', '两只低温罐 · 四个漂移区'],
    ['all-iccrt', '外部覆盖', '宇宙线标记层包覆两只低温罐'],
  ],
  au27: [
    ['all-au', '混合阵列', '地表阵列与外围荧光站的视场'],
    ['all-autop', '俯视', '三角网格局部与外围望远镜 · 俯视示意'],
  ],
  icecube: [['all-ice', '冰下阵列', 'IceCube · 冰下阵列与 DeepCore 加密区']],
  orca: [['all-orca', '密集阵列', 'ORCA · 单个阵列区块的布设示意']],
  arca: [['all-arca', '双区块阵列', 'ARCA · 两个阵列区块的设计布局']],
  TRIDENT: [['all-tr', '海铃阵列', '彭罗斯布阵局部与探测串立面 · 设计方案']],
  'Baikal-GVD': [['all-gvd', '湖底阵列', '相邻探测簇与单串读出分段']],
  'P-ONE': [['all-po', '深海阵列', '七簇布局与单簇探测串 · 设计方案']],
  sk: [['all-sk', '水罐剖面', 'Super-K · 内外探测区由支撑结构隔光']],
  hk: [['all-hk', '水罐剖面', 'Hyper-K · 大口径管与多管模块混合布设方案']],
  juno: [['all-jn', '中央球与水池', 'JUNO · 液闪球、光电管阵列与水屏蔽']],
  jp1: [['all-jp', '一吨原型机', '锦屏 · 球形靶与光电管支撑网架']],
  tao: [['all-tao', '中央球与反符合', 'TAO · 低温中央探测器与外部反符合系统']],
  DUNE: [
    ['all-hd', '水平漂移室', 'FD1 · 液氩时间投影室与水平漂移单元'],
    ['all-vd', '垂直漂移室', 'FD2 · 中央阴极与上下读出面'],
  ],
  T2K: [
    ['all-nd', '近端 ND280', 'ND280 · 升级靶区与上下气体径迹室'],
    ['all-sk', '远端 Super-K', 'Super-K · 远端水切伦科夫探测器'],
  ],
  annie: [
    ['all-an', '水罐与射程仪', 'ANNIE · 束流从左侧入射'],
    ['all-sandi', 'SANDI 测试配置', '水基液闪筒置于掺钆水罐内的测试配置'],
  ],
  nova: [['all-no', '正交分层阵列', 'NOvA · 相邻液闪层的单元方向相互垂直']],
};
// A group is one physical object. Retain genuine subsystem choices.
const nuAltViews = {
  annie: [['水罐与射程仪', ['all-an', 'all-sandi'], ['装入 SANDI', '移除 SANDI']]],
  jp1: [['MCP-PMT', ['jpmcp', 'jpshell'], ['查看磁屏蔽', '查看管体']]],
  grd: [['自主探测站', ['gdu', 'garm'], ['放大天线', '查看全站']]],
  hnt: [['单管光学舱', ['huntom', 'huntmcp'], ['查看倍增区', '查看球舱']]],
  nx27: [['氙气室', ['all-nx', 'all-nxend'], ['看端面', '看纵剖']]],
  le27: [['低温罐', ['all-le', 'all-lefib'], ['查看光纤帘', '查看全罐']]],
  fa27: [['乳胶靶堆', ['all-fa', 'all-faz'], ['放大夹层', '查看全靶']]],
  sn27: [['中央球', ['all-sn', 'all-snrope'], ['查看绳网', '查看剖面']]],
  sb27: [['液氩室', ['all-sb', 'all-sbend'], ['看端面', '看侧视']]],
  ic27: [['双罐系统', ['all-ic', 'all-iccrt'], ['显示外层', '剖开外层']]],
  au27: [['混合阵列', ['all-au', 'all-autop'], ['看俯视', '看侧视']]],
};
function nuFixedPlayer(box, canvas, spec) {
  const { events, descriptions, duration, station, init, paint, legend } = spec,
    rawViews = [...(nuAssemblies[station] || []), ...nuPlates[spec.parts || station]];
  const map = nuAltViews[station] || [],
    devices = [],
    byCode = new Map(rawViews.map((r) => [r[0], r]));
  for (const r of rawViews) {
    const g = map.find((m) => m[1].includes(r[0]));
    if (!g) devices.push({ name: r[1], codes: [r[0]] });
    else if (!devices.some((d) => d.codes === g[1]))
      devices.push({ name: g[0], codes: g[1], actions: g[2] });
  }
  let variant = 0;
  const el = (s) => box.querySelector(s),
    play = el('[data-play]'),
    reset = el('[data-reset]'),
    select = el('select'),
    selector = el('.select'),
    bar = el('.filters'),
    stage = el('.ice-stage'),
    key = el('.ice-key'),
    trace = el('.jn-trace'),
    caption = el('.ic-caption');
  const art = document.createElement('div'),
    fixed = document.createElement('span');
  art.className = 'nu-plate';
  fixed.className = 'nu-device-name';
  selector.after(fixed);
  stage.append(art);
  box.classList.add('nu-fixed');
  const alt = document.createElement('button');
  alt.type = 'button';
  alt.className = 'nu-swap';
  alt.hidden = true;
  bar.append(alt);
  function measure() {
    if (dead || !box.isConnected) return;
    const meter = document.createElement('span'),
      cs = getComputedStyle(select);
    meter.style.cssText =
      'position:absolute;visibility:hidden;white-space:pre;width:max-content;pointer-events:none';
    meter.style.font = cs.font;
    meter.style.letterSpacing = cs.letterSpacing;
    box.append(meter);
    let longest = 0;
    for (const o of select.options) {
      meter.textContent = o.text;
      longest = max(longest, meter.getBoundingClientRect().width);
    }
    meter.remove();
    const width = Math.ceil(longest + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 7);
    bar.style.setProperty('--nu-choice', width + 'px');
    bar.dataset.labelWidth = String(longest);
  }
  const css = document.createElement('style');
  css.textContent = `
 #card .nu-fixed .ice-stage{cursor:default;isolation:isolate;position:relative;touch-action:auto;user-select:none;max-height:none}
 #card .nu-fixed .ice-stage canvas,#card .nu-fixed .nu-plate{touch-action:auto!important;pointer-events:none!important;cursor:default!important}
 #card .nu-fixed.module .ice-stage canvas,#card .nu-fixed.module .ice-key,#card .nu-fixed [hidden]{display:none!important}
 #card .nu-fixed .nu-plate{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:radial-gradient(ellipse at 46% 42%,#153a53,#071a2c 84%)}
 #card .nu-fixed .nu-plate svg{width:100%;height:100%;display:block;overflow:visible;font-family:inherit}
 #card .nu-fixed .nu-device-name{font-size:13px;color:var(--ink);padding:0 8px;line-height:30px}
 #shell #card .nu-fixed.ice-demo .ice-line .filters{flex:0 0 auto!important;min-width:0;width:max-content!important;max-width:calc(100% - 57px);gap:2px}
 #shell #card .nu-fixed .ice-line .filters .select{width:var(--nu-choice,110px)!important;flex:0 0 var(--nu-choice,110px)!important;min-width:0}
 #shell #card .nu-fixed .ice-line .filters select{width:100%!important;box-sizing:border-box;letter-spacing:normal;padding:0 21px 0 6px}
 #shell #card .nu-fixed .ice-line .filters select::picker(select){width:var(--nu-choice)!important;min-width:var(--nu-choice)!important;box-sizing:border-box;padding:3px}
 #shell #card .nu-fixed .ice-line .filters select option{font:inherit;padding:5px 4px;white-space:nowrap;gap:2px}
 #shell #card .nu-fixed .ice-line .filters select option::checkmark{display:none}
 #shell #card .nu-fixed .ice-line .filters select option:checked{color:var(--water);background:color-mix(in srgb,var(--water) 12%,transparent)}
 #shell #card .nu-fixed .ice-line .filters .nu-swap{width:auto;flex:none;padding:0 7px;font-size:12px;line-height:1;color:var(--water);white-space:nowrap;background:color-mix(in srgb,var(--water) 8%,transparent)}
 #shell #card .nu-fixed .ice-line .filters .nu-swap:hover{background:color-mix(in srgb,var(--water) 17%,transparent)}
 #shell #card .nu-fixed .ice-line .filters .nu-swap:focus-visible{outline:1px solid var(--water);outline-offset:-2px}
 #shell #card .nu-fixed .ice-line .filters .nu-swap[hidden]{display:none!important}
 @container icebox (width < 300px){#shell #card .nu-fixed .ice-line .filters .nu-swap{padding:0 4px;font-size:11px}#shell #card .nu-fixed .ice-line .filters button:not(.nu-swap){width:26px}}
 #shell .nu-fixed.module .ice-line .filters.solo{width:auto!important;background:none;padding-inline:0}
 #card .nu-fixed.module .ic-caption{min-height:0;margin-top:8px}
 #card .nu-fixed .ic-caption{line-height:18px;text-wrap:balance}
 #card .nu-fixed.module .ice-stage{margin-top:6px;container-type:size}
 @container (height < 245px){#card .nu-plate svg[data-assembly] text{font-size:14px;stroke-width:3.5px}}
 @container (height < 180px){#card .nu-plate svg[data-assembly] text{font-size:15px}}
 @container icebox (height < 260px){#card .nu-fixed.module .ic-caption{font-size:11px;margin-top:3px;line-height:15px}}
 `;
  box.prepend(css);
  for (const node of box.querySelectorAll('[title]')) node.removeAttribute('title');
  canvas.removeAttribute('tabindex');
  reset.ariaLabel = '从头播放';
  let isArt = false,
    which = 0,
    device = 0,
    playing = false,
    raf = 0,
    last = 0,
    t = 0,
    dead = false;
  function sync() {
    play.innerHTML = nuGlyph(playing ? 'pause' : 'play');
    play.ariaLabel = playing ? '暂停' : t === 1 ? '重播' : '播放';
  }
  function pause() {
    playing = false;
    cancelAnimationFrame(raf);
    raf = 0;
    sync();
  }
  function draw() {
    if (!dead && !isArt) paint(t);
  }
  function frame(now) {
    if (!playing || dead || isArt) return;
    t = min(1, t + min(100, max(0, now - last)) / duration);
    last = now;
    draw();
    if (t === 1) pause();
    else raf = requestAnimationFrame(frame);
  }
  function resume() {
    if (playing || isArt || dead) return;
    if (t === 1) t = 0;
    playing = true;
    last = performance.now();
    sync();
    draw();
    raf = requestAnimationFrame(frame);
  }
  function start(manual = false) {
    pause();
    t = !manual && reduced.matches ? 1 : 0;
    init(which);
    draw();
    sync();
    if (!t) resume();
  }
  function display() {
    const d = devices[device],
      [code, name, desc] = byCode.get(d.codes[variant]);
    alt.hidden = !isArt || !d.actions;
    alt.textContent = alt.hidden ? '' : d.actions[variant];
    art.dataset.view = code;
    if (isArt) {
      art.innerHTML = nuDeviceArt(code, name + ' · ' + desc);
      caption.textContent = desc;
      return;
    }
    canvas.ariaLabel = events[which] + ' · 事例演示';
    caption.textContent = '事例示意：' + descriptions[which];
    if (legend) {
      const keys = legend(which);
      key.hidden = !keys;
      if (keys) {
        el('.ice-key span').textContent = keys[0];
        el('.ice-key .charge').lastChild.textContent = keys[1];
      }
    }
    start();
  }
  function switchTab(value) {
    pause();
    isArt = value;
    variant = 0;
    device = 0;
    if (value) {
      const raw = spec.assembly
        ? spec.assembly(which)
        : (station === 'T2K' && which >= 2) || (station === 'annie' && which === 2)
          ? 1
          : 0;
      const code = rawViews[raw][0];
      device = devices.findIndex((d) => d.codes.includes(code));
      variant = devices[device].codes.indexOf(code);
    }
    box.classList.toggle('module', isArt);
    art.hidden = !isArt;
    canvas.hidden = isArt;
    if (trace) trace.hidden = isArt;
    key.hidden = isArt;
    reset.hidden = play.hidden = isArt;
    const solo = isArt && devices.length === 1;
    fixed.hidden = !solo;
    selector.hidden = solo;
    fixed.textContent = solo ? devices[0].name : '';
    bar.classList.toggle('solo', solo);
    select.ariaLabel = isArt ? '探测器构造' : '演示通道';
    select.replaceChildren(
      ...(isArt ? devices.map((d) => d.name) : events).map((s, i) => new Option(s, String(i))),
    );
    select.value = String(isArt ? device : which);
    measure();
    for (const b of box.querySelectorAll('[data-ic-view]'))
      b.setAttribute('aria-pressed', String((b.dataset.icView === 'dom') === isArt));
    display();
  }
  alt.onclick = () => {
    variant = (variant + 1) % devices[device].codes.length;
    display();
  };
  select.onchange = () => {
    variant = 0;
    if (isArt) device = +select.value;
    else which = +select.value;
    display();
  };
  play.onclick = () => (playing ? pause() : resume());
  reset.onclick = () => start(true);
  for (const b of box.querySelectorAll('[data-ic-view]')) {
    b.ariaLabel = b.dataset.icView === 'dom' ? '探测器构造' : '事例演示';
    b.onclick = () => {
      const next = b.dataset.icView === 'dom';
      if (next !== isArt) switchTab(next);
    };
  }
  const ro = new ResizeObserver(() => {
    if (!dead && !isArt && canvas.clientWidth && canvas.clientHeight) {
      const r = min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * r);
      canvas.height = Math.round(canvas.clientHeight * r);
      canvas.getContext('2d').setTransform(r, 0, 0, r, 0, 0);
      draw();
    }
  });
  const metrics = new ResizeObserver(measure);
  metrics.observe(box);
  document.fonts.ready.then(() => {
    if (!dead) measure();
  });
  switchTab(false);
  ro.observe(canvas);
  if (trace) ro.observe(trace);
  return {
    pause,
    dispose() {
      dead = true;
      pause();
      ro.disconnect();
      metrics.disconnect();
    },
  };
}
function mountIce(sheet) {
  let channel = 0;
  const box = document.createElement('div');
  box.className = 'ice-demo jn-demo';
  sheet.append(box);
  // Markup uses only fixed local labels and scheme-checked, escaped reference links.
  box.innerHTML = `<div class="ice-line"><div class="filters"><label class="select"><select aria-label="演示通道"></select><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m3 6 5 5 5-5"/></svg></label><button data-play></button><button data-reset aria-label="从头播放">${nuGlyph('reset')}</button></div>
 <div class="ic-dots"><button data-ic-view="event" aria-label="事例演示" aria-pressed="true"></button><button data-ic-view="dom" aria-label="探测器构造" aria-pressed="false"></button></div></div>
 <div class="ice-stage"><canvas role="img"></canvas><div class="ice-key"><span>到光时间</span>早<i></i>晚<span class="charge"><b></b><b></b><b></b>相对积分电荷</span></div></div><div class="ic-caption" aria-live="polite"></div> `;
  const el = (s) => box.querySelector(s),
    canvas = el('canvas'),
    c = canvas.getContext('2d'),
    play = el('[data-play]'),
    select = el('select');

  let t = 0,
    yaw = 0.36,
    pitch = 0.32,
    w = 0,
    h = 0;
  const mix = (a, b, f) => a.map((x, i) => x + (b[i] - x) * f),
    dist = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
  const strings = [],
    sensors = [];
  for (let row = -3; row <= 3; row++)
    for (let col = -3; col <= 3; col++) {
      if (abs(row + col) > 3) continue;
      const x = (col + row / 2) * 0.31,
        y = row * 0.2685;
      strings.push([
        [x, y, -0.85],
        [x, y, 0.85],
      ]);
      for (let z = -8; z <= 8; z++) sensors.push([x, y, z * 0.105]);
    }
  let v, end, start, hits;
  function model() {
    v = channel === 0 ? [-0.65, 0.04, 0.55] : channel === 2 ? [-0.37, 0.04, 0.34] : [-0.05, 0.04, 0.02];
    end =
      channel === 0 ? [0.83, -0.11, -0.62] : channel === 2 ? [0.42, -0.07, -0.39] : [0.87, -0.16, -0.48];
    start = [-1.04, 0.12, 0.91];
    hits = [];
    // Simple direct-light timing in dimensionless units. For a track minimize
    // path along muon + optical path to DOM. Cascades are local light sources.
    const L = dist(v, end),
      axis = end.map((x, i) => (x - v[i]) / L),
      n = 1.32;
    for (const p of sensors) {
      const along = axis.reduce((a, x, i) => a + x * (p[i] - v[i]), 0),
        rho = sqrt(max(0, dist(p, v) ** 2 - along ** 2));
      let d = 0,
        radius = [0.245, 0.51, 0.35, 0.385][channel];
      if (channel === 0) d = clamp(along - rho / sqrt(n * n - 1), 0, L);
      if (channel === 2 && dist(p, end) < dist(p, v)) d = L;
      const src = mix(v, end, d / L),
        r = dist(p, src);
      if (r > radius) continue;
      hits.push({
        p,
        src,
        d,
        r,
        time: d + n * r,
        relativeCharge: 0.07 + 0.93 * (1 - r / radius) ** 2.4,
      });
    }
    hits.sort((a, b) => a.time - b.time);
    const span = hits[hits.length - 1].time;
    for (const hit of hits) {
      hit.begin = hit.d / span;
      hit.at = hit.time / span;
      hit.color = ['#ff7962', '#ffac62', '#ffd771', '#a6f2a0', '#68efcf', '#4ccefa', '#52abff'][
        min(6, Math.floor(7 * hit.at))
      ];
    }
  }
  function draw() {
    if (w < 2 || h < 2) return;
    const co = cos(yaw),
      si = sin(yaw),
      cp = cos(pitch),
      sp = sin(pitch);
    const unit = ([x, y, z]) => [x * co - y * si, (x * si + y * co) * sp - z * cp];
    const [sc, cx, cy] = nuFrame(w, h, [...strings.flat(), start, end], unit, [
      0.07,
      max(0.104, 24 / min(w, h)),
      0.08,
      0.065,
    ]);
    const project = ([x, y, z]) => [
      cx + sc * (x * co - y * si),
      cy + sc * ((x * si + y * co) * sp - z * cp),
    ];
    function line(a, b, color, width = 1) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.beginPath();
      c.moveTo(...a);
      c.lineTo(...b);
      c.stroke();
    }
    function ball(p, r, color, lit = false) {
      const [x, y] = p;
      c.fillStyle = color;
      c.beginPath();
      c.arc(x, y, r, 0, PI * 2);
      c.fill();
      if (lit) {
        const g = c.createRadialGradient(x - r * 0.32, y - r * 0.44, 0, x, y, r);
        g.addColorStop(0, '#ffffffbf');
        g.addColorStop(0.44, '#ffffff08');
        g.addColorStop(1, '#07182844');
        c.fillStyle = g;
        c.fill();
      }
    }
    function flare(p, r, color) {
      const [x, y] = p,
        g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color + 'd0');
      g.addColorStop(0.3, color + '55');
      g.addColorStop(1, color + '00');
      c.fillStyle = g;
      c.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    function arrow(a, b) {
      const angle = atan2(b[1] - a[1], b[0] - a[0]);
      line(a, b, '#fff7d7', 1.6);
      for (const s of [-0.45, 0.45])
        line(b, [b[0] - 8 * cos(angle + s), b[1] - 8 * sin(angle + s)], '#fff7d7', 1.7);
    }
    c.clearRect(0, 0, w, h);
    for (const z of [-0.85, 0.85]) {
      const corner = (i) => project([0.93 * cos((PI * i) / 3), 0.93 * sin((PI * i) / 3), z]);
      for (let i = 0; i < 6; i++) line(corner(i), corner(i + 1), '#81c9ff47');
    }
    for (const [a, b] of strings) line(project(a), project(b), '#90caff42', 0.7);
    for (const p of sensors) ball(project(p), 0.95, '#a1d7ff72');
    const A = project(start),
      B = project(v),
      C = project(end),
      phase = clamp((t - 0.16) / 0.54, 0, 1),
      nu = project(mix(start, v, min(t / 0.16, 1)));
    c.setLineDash([4, 4]);
    line(A, nu, '#ffce9e', 1.4);
    if (channel === 3 && t > 0.16) line(B, mix(B, C, clamp((t - 0.16) / 0.22, 0, 1)), '#ffce9e', 1.3);
    c.setLineDash([]);
    c.font = 'italic 16px Cambria, serif';
    c.fillStyle = '#ffe1be';
    c.fillText(
      ['νμ', 'νe', 'ντ', 'να'][channel],
      clamp(A[0] - 10, 5, w - 23),
      clamp(A[1] - 5, 17, h - 4),
    );
    if (t < 0.16) {
      flare(nu, 13, '#ffaf6b');
      ball(nu, 3, '#ffe5b9');
    }
    if (t >= 0.16 && t < 0.86) {
      c.save();
      c.globalAlpha = clamp((0.86 - t) / 0.16, 0, 1);
      flare(B, 19 + 10 * sin(clamp((t - 0.16) / 0.15, 0, 1) * PI), '#66e3ff');
      ball(B, 2.8, '#ffffff');
      if (channel === 0 || channel === 2) {
        const head = mix(B, C, min(1, (phase * hits[hits.length - 1].time) / dist(v, end)));
        line(B, head, '#beeeff', 1.7);
        flare(head, 12, '#69e3ff');
      }
      c.restore();
    }
    for (const [i, hit] of hits.entries()) {
      const p = project(hit.p);
      if (t < 0.16 || phase < hit.begin) continue;
      if (phase < hit.at) {
        const from = project(hit.src),
          to = mix(from, p, (phase - hit.begin) / (hit.at - hit.begin));
        if (channel !== 1 || i % 2 === 0) {
          line(from, to, '#56e5ff79', 0.8);
          ball(to, 1.4, '#adf7ff');
        }
      } else {
        const r = 5.8 * sqrt(hit.relativeCharge) * min(1.2, sc / 80);
        if (t < 0.62 && phase - hit.at < 0.09) flare(p, 10, hit.color);
        ball(p, r, hit.color, true);
      }
    }
    if (t >= 0.82) {
      const f = clamp((t - 0.82) / 0.13, 0, 1);
      c.save();
      c.globalAlpha = clamp(f * 2, 0, 1);
      if (channel === 0 || channel === 2) arrow(B, mix(B, C, f));
      if (channel !== 0)
        for (const p of channel === 2 ? [B, C] : [B]) {
          c.beginPath();
          c.arc(...p, sc * (channel === 2 ? 0.31 : 0.44) * (1.35 - 0.35 * f), 0, 2 * PI);
          c.strokeStyle = '#ffe8bdc0';
          c.lineWidth = 1;
          c.stroke();
        }
      c.restore();
    }
    const edge = strings.reduce((a, b) => (project(a[0])[0] > project(b[0])[0] ? a : b)),
      top = project(edge[1]),
      bot = project(edge[0]),
      x = min(w - 10, top[0] + 12),
      ink = '#b3d8f4';
    if (bot[1] - top[1] > 36 && x < w - 4) {
      c.save();
      line([x, top[1]], [x, bot[1]], ink, 0.85);
      c.font = '11px Consolas, monospace';
      c.textAlign = 'right';
      c.strokeStyle = '#061426';
      for (const [p, dir, name] of [
        [top, 1, '1450 m'],
        [bot, -1, '2450 m'],
      ]) {
        const y = p[1];
        line(p, [x + 4, y], ink);
        for (const k of [-1, 1]) line([x, y], [x + k * 3, y + dir * 6], ink);
        c.strokeStyle = '#07182e';
        c.lineWidth = 3;
        c.fillStyle = ink;
        const ty = y - dir * 8 + 3;
        if (ty > 10 && ty < h - 2) {
          c.strokeText(name, x + 3, ty);
          c.fillText(name, x + 3, ty);
        }
      }
      if (bot[1] - top[1] > 86) {
        c.translate(x, (top[1] + bot[1]) / 2);
        c.rotate(-PI / 2);
        c.fillStyle = '#081c33';
        c.fillRect(-24, -8, 48, 16);
        c.textAlign = 'center';
        c.fillStyle = ink;
        c.fillText('1 km', 0, 4);
      }
      c.restore();
    }
  }
  const eventNames = channels.map((a) => a[0]),
    eventDesc = ['μ 子长径迹', '电磁与强子级联', '高能 τ 双级联', '中性流强子级联'];
  return nuFixedPlayer(box, canvas, {
    events: eventNames,
    descriptions: eventDesc,
    station: 'icecube',
    duration: 11500,
    init(i) {
      channel = i;
      [yaw, pitch] = [
        [0.39, 0.29],
        [0.65, 0.41],
        [0.24, 0.27],
        [0.405, 0.36],
      ][i];
      model();
    },
    paint(value) {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      t = value;
      if (w && h) draw();
    },
  });
}

function mountJuno(sheet) {
  let channel = 0;
  const box = document.createElement('div');
  box.className = 'ice-demo jn-demo';
  sheet.append(box);
  box.innerHTML = `<div class="ice-line"><div class="filters"><label class="select"><select aria-label="演示通道"></select><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m3 6 5 5 5-5"/></svg></label><button data-play></button><button data-reset aria-label="从头播放">${nuGlyph('reset')}</button></div>
 <div class="ic-dots"><button data-ic-view="event" aria-label="事例演示" aria-pressed="true"></button><button data-ic-view="dom" aria-label="探测器构造" aria-pressed="false"></button></div></div>
 <div class="ice-stage"><canvas role="img"></canvas><canvas class="jn-trace" aria-hidden="true"></canvas><div class="ice-key"><span>到光时间</span>早<i></i>晚<span class="charge"><b></b><b></b><b></b>相对光子数</span></div></div><div class="ic-caption" aria-live="polite"></div>`;
  const el = (s) => box.querySelector(s),
    canvas = el('canvas'),
    c = canvas.getContext('2d'),
    play = el('[data-play]'),
    select = el('select');
  const zoom = 1;
  let dx = 0,
    dy = 0;
  let t = 0,
    yaw = 0.42,
    pitch = 0.26,
    w = 0,
    h = 0;
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const mix = (a, b, f) => [
    a[0] + (b[0] - a[0]) * f,
    a[1] + (b[1] - a[1]) * f,
    a[2] + (b[2] - a[2]) * f,
  ];
  const R_AV = 0.8,
    R_PMT = 0.9,
    R_WP = 0.98,
    H_WP = 1.02;
  const pmts = [],
    wpPmts = [];
  const N_PMT = 220,
    golden = PI * (3 - sqrt(5));
  for (let i = 0; i < N_PMT; i++) {
    const z = 1 - (2 * (i + 0.5)) / N_PMT,
      r = sqrt(max(0, 1 - z * z)),
      th = golden * i;
    pmts.push([cos(th) * r * R_PMT, sin(th) * r * R_PMT, z * R_PMT]);
  }
  for (let row = -2; row <= 2; row++)
    for (let j = 0; j < 10; j++) {
      const th = (j * PI) / 5 + (row % 2 ? PI / 10 : 0);
      wpPmts.push([cos(th) * R_WP, sin(th) * R_WP, row * 0.38]);
    }
  let ev = {};
  function model() {
    const hits = [],
      wpHits = [];
    if (channel === 0) {
      const v1 = [-0.22, 0.08, 0.12],
        v2 = [0.24, -0.12, -0.08],
        nu0 = [-0.98, 0.34, 0.52];
      const mid1 = [-0.04, -0.06, 0.09],
        mid2 = [0.12, 0.04, -0.04];
      for (const p of pmts) {
        const d1 = dist(p, v1),
          d2 = dist(p, v2);
        hits.push({
          p,
          t1: 0.14 + d1 * 0.19,
          q1: clamp(1.25 / (d1 * d1 + 0.22), 0.15, 1.2),
          t2: 0.58 + d2 * 0.19,
          q2: clamp(0.95 / (d2 * d2 + 0.26), 0.12, 0.95),
        });
      }
      ev = { type: 'ibd', nu0, v1, v2, path: [v1, mid1, mid2, v2], hits, wpHits };
    } else if (channel === 1) {
      const v1 = [0.06, -0.08, 0.05],
        nu0 = [-0.92, -0.52, 0.78];
      for (const p of pmts) {
        const d1 = dist(p, v1);
        hits.push({ p, t1: 0.18 + d1 * 0.22, q1: clamp(0.92 / (d1 * d1 + 0.25), 0.12, 1.0) });
      }
      ev = { type: 'es', nu0, v1, hits, wpHits };
    } else if (channel === 2) {
      const bursts = [
        { v: [-0.32, 0.18, 0.24], t0: 0.1, q: 1.05 },
        { v: [0.28, -0.22, 0.16], t0: 0.24, q: 0.95 },
        { v: [-0.08, -0.28, -0.26], t0: 0.4, q: 1.15 },
        { v: [0.24, 0.26, -0.2], t0: 0.56, q: 0.9 },
        { v: [-0.24, -0.04, 0.3], t0: 0.7, q: 1.0 },
      ];
      for (const p of pmts) {
        const flashes = bursts.map((b) => {
          const r = dist(p, b.v);
          return { at: b.t0 + r * 0.05, q: clamp(b.q / (r * r + 0.32), 0.18, 1.35) };
        });
        hits.push({ p, flashes });
      }
      ev = { type: 'sn', bursts, hits, wpHits };
    } else {
      const a = [-0.36, 0.16, 1.22],
        b = [0.34, -0.2, -1.08],
        L = dist(a, b),
        ax = [(b[0] - a[0]) / L, (b[1] - a[1]) / L, (b[2] - a[2]) / L];
      for (const p of pmts) {
        const along = ax[0] * (p[0] - a[0]) + ax[1] * (p[1] - a[1]) + ax[2] * (p[2] - a[2]);
        const rho = sqrt(max(0, dist(p, a) ** 2 - along * along));
        const tc = clamp(along / L, 0, 1);
        hits.push({
          p,
          t1: 0.1 + tc * 0.58 + rho * 0.12,
          q1: clamp(1.35 / (rho * rho + 0.16), 0.22, 1.45),
        });
      }
      for (const p of wpPmts) {
        const along = ax[0] * (p[0] - a[0]) + ax[1] * (p[1] - a[1]) + ax[2] * (p[2] - a[2]);
        const rho = sqrt(max(0, dist(p, a) ** 2 - along * along));
        const tc = clamp(along / L, 0, 1);
        wpHits.push({
          p,
          t1: 0.08 + tc * 0.58 + rho * 0.1,
          q1: clamp(1.1 / (rho * rho + 0.22), 0.2, 1.25),
        });
      }
      ev = { type: 'muon', a, b, hits, wpHits };
    }
  }
  let fitScale = 1,
    viewKey = '';
  function modelSize() {
    return fitScale;
  }
  function fitView() {
    const key = w + ':' + h + ':' + channel;
    if (viewKey === key || !w || !h) return;
    dx = -w / 2;
    dy = -h / 2;
    fitScale = 1;
    [fitScale, dx, dy] = nuFrame(
      w,
      h,
      [
        ...nuDrum(R_WP, H_WP),
        ...nuBlock(0.54, 0.32, 0.08).map(([x, y, z]) => [x, y, H_WP + 0.08 + z]),
        ev.nu0,
        ev.a,
        ev.b,
      ].filter(Boolean),
      proj,
      [0.063, 0.063, 0.052, 0.054],
    );
    dx -= w / 2;
    dy -= h / 2;
    viewKey = key;
  }
  function proj([x, y, z]) {
    const cy = cos(yaw),
      sy = sin(yaw),
      cp = cos(pitch),
      sp = sin(pitch);
    const x1 = x * cy - y * sy,
      y1 = x * sy + y * cy,
      y2 = y1 * cp - z * sp,
      z2 = y1 * sp + z * cp;
    const s = modelSize() * zoom,
      per = 4.1 / (4.1 - y2 * 0.85);
    return [w * 0.5 + dx + x1 * s * per, h * 0.5 + dy - z2 * s * per, y2, per * zoom];
  }
  function hitColor(frac) {
    const f = clamp(frac, 0, 1);
    if (f < 0.5) {
      const u = f * 2;
      return `rgb(${Math.round(255 - u * 120)},${Math.round(118 + u * 126)},${Math.round(64 + u * 156)})`;
    }
    const u = (f - 0.5) * 2;
    return `rgb(${Math.round(135 - u * 72)},${Math.round(244 - u * 96)},${Math.round(220 + u * 35)})`;
  }
  function drawRing(radius, z, segs, stroke, lw = 1, dash = null) {
    c.save();
    c.strokeStyle = stroke;
    c.lineWidth = lw;
    if (dash) c.setLineDash(dash);
    c.beginPath();
    for (let i = 0; i <= segs; i++) {
      const th = (i * 2 * PI) / segs,
        p = proj([cos(th) * radius, sin(th) * radius, z]);
      if (i) c.lineTo(p[0], p[1]);
      else c.moveTo(p[0], p[1]);
    }
    c.stroke();
    c.restore();
  }
  const trace = el('.jn-trace'),
    g = trace.getContext('2d');
  function drawScope() {
    const sw = trace.clientWidth,
      sh = trace.clientHeight;
    if (!sw || !sh) return;
    const u = min(devicePixelRatio || 1, 2);
    if (trace.width !== Math.round(sw * u) || trace.height !== Math.round(sh * u)) {
      trace.width = Math.round(sw * u);
      trace.height = Math.round(sh * u);
      g.setTransform(u, 0, 0, u, 0, 0);
    }
    g.clearRect(0, 0, sw, sh);
    g.lineWidth = 1;
    g.font = '11px system-ui,sans-serif';
    g.textAlign = 'center';
    const start = 16,
      end = sw - 16,
      base = sh - 6,
      X = (f) => start + f * (end - start);
    const pts =
      channel === 0
        ? [
            [0.14, '快信号', '#79e4ff'],
            [0.58, '慢信号', '#ffcc77'],
          ]
        : channel === 1
          ? [[0.18, '电子反冲', '#79e4ff']]
          : channel === 2
            ? ev.bursts.map((b) => [b.t0, '', '#ffcc77'])
            : [[0.35, 'μ 子穿越', '#79e4ff']];
    g.strokeStyle = 'rgba(169,202,227,.35)';
    g.beginPath();
    g.moveTo(start, base);
    g.lineTo(end, base);
    g.stroke();
    for (const [pos, label, col] of pts) {
      g.globalAlpha = t >= pos ? 1 : 0.45;
      g.fillStyle = col;
      g.fillText(label, X(pos), 13);
      g.globalAlpha = 1;
      if (t < pos) continue;
      const a = X(pos),
        d = channel === 3 ? sw * 0.24 : sw * 0.036,
        peak = base - (sh - 24) * (channel === 0 && pos > 0.5 ? 0.72 : 1);
      g.strokeStyle = col;
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(a - d, base);
      g.quadraticCurveTo(a - d * 0.2, base, a, peak);
      g.quadraticCurveTo(a + d * 0.18, base, a + d, base);
      g.stroke();
    }
    g.fillStyle = '#adc4d9';
    g.textAlign = 'right';
    g.fillText('时序示意', end, 13);
    g.strokeStyle = '#9ab7d4';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(X(t), 17);
    g.lineTo(X(t), base + 2);
    g.stroke();
  }
  function draw() {
    fitView();
    if (!w || !h) return;
    c.clearRect(0, 0, w, h);

    drawRing(R_WP, H_WP, 40, 'rgba(110,185,240,.34)', 1.2);
    drawRing(R_WP, -H_WP, 40, 'rgba(110,185,240,.28)', 1.1);
    for (let j = 0; j < 8; j++) {
      const th = (j * PI) / 4,
        a = proj([cos(th) * R_WP, sin(th) * R_WP, H_WP]),
        b = proj([cos(th) * R_WP, sin(th) * R_WP, -H_WP]);
      c.strokeStyle = 'rgba(110,185,240,.14)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
      c.stroke();
    }
    for (let l = 0; l < 3; l++)
      for (let s = -2; s <= 2; s++) {
        const z = H_WP + 0.08 + l * 0.04,
          a = proj([-0.54, s * 0.16, z]),
          b = proj([0.54, s * 0.16, z]);
        const lit = ev.type === 'muon' && t > 0.05 && abs(s) <= 1;
        c.strokeStyle = lit ? 'rgba(126,245,232,.95)' : 'rgba(86,216,204,.35)';
        c.lineWidth = lit ? 2.4 : 1.4;
        c.beginPath();
        c.moveTo(a[0], a[1]);
        c.lineTo(b[0], b[1]);
        c.stroke();
      }
    const o = proj([0, 0, 0]),
      avR = modelSize() * zoom * R_AV;
    const avGrad = c.createRadialGradient(
      o[0] - avR * 0.25,
      o[1] - avR * 0.25,
      avR * 0.08,
      o[0],
      o[1],
      avR,
    );
    avGrad.addColorStop(0, 'rgba(255,215,130,.12)');
    avGrad.addColorStop(1, 'rgba(28,58,88,.08)');
    c.fillStyle = avGrad;
    c.beginPath();
    c.arc(o[0], o[1], avR, 0, 2 * PI);
    c.fill();
    c.strokeStyle = 'rgba(205,230,250,.28)';
    c.lineWidth = 1.2;
    c.beginPath();
    c.arc(o[0], o[1], avR, 0, 2 * PI);
    c.stroke();
    const renderList = [];
    for (const h0 of ev.hits) {
      const q = proj(h0.p);
      let active = false,
        frac = 0,
        charge = 0;
      if (h0.flashes) {
        const f = h0.flashes.findLast((v) => t >= v.at);
        if (f) {
          frac = f.at;
          charge =
            f.q *
            clamp((t - f.at) / 0.016, 0, 1) *
            (f === h0.flashes.at(-1) ? 1 : clamp(1 - (t - f.at) / 0.115, 0, 1));
          active = charge > 0;
        }
      } else if (t >= h0.t1) {
        active = true;
        frac = clamp((h0.t1 - 0.1) / 0.78, 0, 1);
        charge = h0.q1 * clamp((t - h0.t1) / 0.08, 0, 1);
      }
      if (h0.t2 != null && t >= 0.5) active = false;
      if (h0.t2 != null && t >= h0.t2) {
        active = true;
        frac = clamp((h0.t2 - 0.1) / 0.78, 0, 1);
        charge = h0.q2 * clamp((t - h0.t2) / 0.08, 0, 1);
      }
      renderList.push({ q, active, frac, charge, wp: false });
    }
    for (const h0 of ev.wpHits) {
      const q = proj(h0.p),
        active = t >= h0.t1,
        charge = active ? h0.q1 * clamp((t - h0.t1) / 0.08, 0, 1) : 0;
      renderList.push({ q, active, frac: clamp((h0.t1 - 0.08) / 0.78, 0, 1), charge, wp: true });
    }
    renderList.sort((a, b) => a.q[2] - b.q[2]);
    for (const it of renderList) {
      const [px, py, depth, sc] = it.q;
      if (!it.active) {
        c.fillStyle = it.wp
          ? 'rgba(115,180,235,.18)'
          : depth > 0
            ? 'rgba(200,218,236,.24)'
            : 'rgba(150,175,200,.11)';
        c.beginPath();
        c.arc(px, py, max(1.1, 1.6 * sc), 0, 2 * PI);
        c.fill();
      } else {
        const r = clamp(modelSize() * 0.022, 0.9, 2.7) * sqrt(it.charge) * sc;
        const col = hitColor(it.frac);
        c.fillStyle = col;
        c.globalAlpha = depth > 0 ? 0.92 : 0.52;
        c.beginPath();
        c.arc(px, py, r, 0, 2 * PI);
        c.fill();
        c.globalAlpha = 1;
      }
    }
    if (ev.type === 'ibd') {
      const pNu = proj(ev.nu0),
        p1 = proj(ev.v1),
        p2 = proj(ev.v2);
      c.save();
      c.strokeStyle = 'rgba(155,232,255,.55)';
      c.lineWidth = 1.4;
      c.setLineDash([4, 4]);
      const nuTip = proj(mix(ev.nu0, ev.v1, clamp(t / 0.14, 0, 1)));
      c.beginPath();
      c.moveTo(pNu[0], pNu[1]);
      c.lineTo(nuTip[0], nuTip[1]);
      c.stroke();
      c.restore();
      if (t >= 0.14) {
        const wf = clamp((t - 0.14) / 0.28, 0, 1) * avR * 1.15;
        c.strokeStyle = `rgba(121,242,255,${max(0, 0.68 * (1 - wf / (avR * 1.15)))})`;
        c.lineWidth = 2;
        c.beginPath();
        c.arc(p1[0], p1[1], wf, 0, 2 * PI);
        c.stroke();
        c.fillStyle = '#e8fbff';
        c.beginPath();
        c.arc(p1[0], p1[1], 4.2, 0, 2 * PI);
        c.fill();
      }
      if (t > 0.18) {
        const prog = clamp((t - 0.18) / 0.4, 0, 1),
          pts = ev.path;
        c.save();
        c.strokeStyle = 'rgba(255,204,112,.85)';
        c.lineWidth = 1.6;
        c.setLineDash([3, 3]);
        c.beginPath();
        const segs = pts.length - 1,
          tot = prog * segs;
        for (let i = 0; i <= Math.floor(tot); i++) {
          const pp = proj(pts[min(i, segs)]);
          if (i) c.lineTo(pp[0], pp[1]);
          else c.moveTo(pp[0], pp[1]);
        }
        if (tot < segs) {
          const i = Math.floor(tot),
            pp = proj(mix(pts[i], pts[i + 1], tot - i));
          c.lineTo(pp[0], pp[1]);
        }
        c.stroke();
        c.restore();
      }
      if (t >= 0.58) {
        const wf = clamp((t - 0.58) / 0.3, 0, 1) * avR * 1.15;
        c.strokeStyle = `rgba(255,196,96,${max(0, 0.78 * (1 - wf / (avR * 1.15)))})`;
        c.lineWidth = 2.2;
        c.beginPath();
        c.arc(p2[0], p2[1], wf, 0, 2 * PI);
        c.stroke();
        c.fillStyle = '#ffe7a8';
        c.beginPath();
        c.arc(p2[0], p2[1], 4.2, 0, 2 * PI);
        c.fill();
      }
    } else if (ev.type === 'es') {
      const pNu = proj(ev.nu0),
        p1 = proj(ev.v1),
        nuTip = proj(mix(ev.nu0, ev.v1, clamp(t / 0.18, 0, 1)));
      c.save();
      c.strokeStyle = 'rgba(155,232,255,.55)';
      c.lineWidth = 1.4;
      c.setLineDash([4, 4]);
      c.beginPath();
      c.moveTo(pNu[0], pNu[1]);
      c.lineTo(nuTip[0], nuTip[1]);
      c.stroke();
      c.restore();
      if (t >= 0.18) {
        const wf = clamp((t - 0.18) / 0.34, 0, 1) * avR * 1.15;
        c.strokeStyle = `rgba(121,242,255,${max(0, 0.72 * (1 - wf / (avR * 1.15)))})`;
        c.lineWidth = 2;
        c.beginPath();
        c.arc(p1[0], p1[1], wf, 0, 2 * PI);
        c.stroke();
        c.fillStyle = '#e8fbff';
        c.beginPath();
        c.arc(p1[0], p1[1], 4.2, 0, 2 * PI);
        c.fill();
      }
    } else if (ev.type === 'sn') {
      for (const b of ev.bursts) {
        if (t < b.t0) continue;
        const pb = proj(b.v),
          wf = clamp((t - b.t0) / 0.046, 0, 1) * avR * 0.9;
        c.strokeStyle = `rgba(255,210,115,${max(0, 0.68 * (1 - wf / (avR * 0.9)))})`;
        c.lineWidth = 1.8;
        c.beginPath();
        c.arc(pb[0], pb[1], wf, 0, 2 * PI);
        c.stroke();
        c.fillStyle = '#fff2c2';
        c.beginPath();
        c.arc(pb[0], pb[1], 3.6, 0, 2 * PI);
        c.fill();
      }
    } else {
      const pa = proj(ev.a),
        tip = proj(mix(ev.a, ev.b, clamp((t - 0.05) / 0.65, 0, 1)));
      c.strokeStyle = 'rgba(120,210,255,.92)';
      c.lineWidth = 2.8;
      c.beginPath();
      c.moveTo(pa[0], pa[1]);
      c.lineTo(tip[0], tip[1]);
      c.stroke();
      c.fillStyle = '#e8f8ff';
      c.beginPath();
      c.arc(tip[0], tip[1], 4, 0, 2 * PI);
      c.fill();
    }
    drawScope();
  }
  const eventNames = ['逆 β 衰变', '电子散射', '超新星爆发', '宇宙线 μ 子'];
  const eventDesc = [
    '正电子瞬发与中子俘获 · 间距放大',
    '反冲电子单次闪光',
    '超新星爆发 · 多个独立顶点',
    '宇宙线 μ 子穿越水池和液闪',
  ];
  return nuFixedPlayer(box, canvas, {
    events: eventNames,
    descriptions: eventDesc,
    station: 'juno',
    duration: 6000,
    init(i) {
      channel = i;
      viewKey = '';
      [yaw, pitch] = [
        [0.48, 0.14],
        [-0.43, 0.17],
        [0.74, 0.18],
        [0.34, 0.12],
      ][i];
      model();
    },
    paint(value) {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      t = value;
      if (w && h) draw();
    },
  });
}

function mountKm3(sheet, mode) {
  const isOrca = mode === 'orca';
  const box = document.createElement('div');
  box.className = 'ice-demo jn-demo km-demo';
  sheet.append(box);
  box.innerHTML = `<div class="ice-line"><div class="filters"><label class="select"><select aria-label="演示通道"></select><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m3 6 5 5 5-5"/></svg></label><button data-play></button><button data-reset aria-label="从头播放">${nuGlyph('reset')}</button></div>
 <div class="ic-dots"><button data-ic-view="event" aria-label="事例演示" aria-pressed="true"></button><button data-ic-view="dom" aria-label="探测器构造" aria-pressed="false"></button></div></div>
 <div class="ice-stage"><canvas role="img"></canvas><div class="ice-key"><span>到光时间</span>早<i></i>晚<span class="charge"><b></b><b></b><b></b>相对光量</span></div></div><div class="ic-caption" aria-live="polite"></div>`;
  const el = (s) => box.querySelector(s),
    canvas = el('canvas'),
    c = canvas.getContext('2d'),
    play = el('[data-play]'),
    select = el('select');
  let w = 0,
    h = 0,
    yaw = 0.46,
    pitch = 0.28,
    dx = 0,
    dy = 0,
    zoom = 1,
    channel = 0,
    t = 0;
  const strings = [];
  const rings = [0, 1, 2, 3],
    rStep = isOrca ? 0.2 : 0.224;
  for (const rg of rings) {
    if (!rg) {
      strings.push([0, 0]);
      continue;
    }
    const n = rg * 6;
    for (let j = 0; j < n; j++) {
      const th = (j * 2 * PI) / n + rg * 0.22;
      strings.push([cos(th) * rg * rStep, sin(th) * rg * rStep]);
    }
  }
  const Z_BOT = -0.76,
    Z_TOP = 0.76,
    DOMS = 18,
    doms = [];
  for (let si = 0; si < strings.length; si++) {
    const [sx, sy] = strings[si];
    for (let di = 0; di < DOMS; di++) {
      const frac = di / (DOMS - 1);
      doms.push({ si, di, frac, p: [sx, sy, Z_BOT + (Z_TOP - Z_BOT) * frac] });
    }
  }
  const dist = (a, b) => sqrt((a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2);
  const mix = (a, b, u) => [
    a[0] + (b[0] - a[0]) * u,
    a[1] + (b[1] - a[1]) * u,
    a[2] + (b[2] - a[2]) * u,
  ];
  let fitScale = 1,
    viewKey = '';
  function size() {
    return fitScale;
  }
  function fitView() {
    const key = w + ':' + h + ':' + channel;
    if (viewKey === key || !w || !h) return;
    dx = -w / 2;
    dy = -h / 2;
    fitScale = 1;
    [fitScale, dx, dy] = nuFrame(
      w,
      h,
      [
        ...nuDrum(isOrca ? 0.76 : 0.86, 0.76).filter((p) => p[2] < 0),
        ...strings.map(([x, y]) => [x, y, Z_TOP]),
        ev.nu0,
        ev.a,
        ev.b,
      ].filter(Boolean),
      proj,
      [0.062, 0.062, 0.069, 0.064],
    );
    dx -= w / 2;
    dy -= h / 2;
    viewKey = key;
  }
  function proj(p) {
    const cy = cos(yaw),
      sy = sin(yaw),
      cp = cos(pitch),
      sp = sin(pitch);
    const x1 = p[0] * cy - p[1] * sy,
      y1 = p[0] * sy + p[1] * cy;
    const z2 = p[2] * cp - y1 * sp,
      y2 = p[2] * sp + y1 * cp;
    const f = 5 / (5 - y2),
      s = size();
    return [w * 0.5 + dx + x1 * s * f, h * 0.5 + dy - z2 * s * f, y2, f];
  }
  function hitColor(frac) {
    const u = clamp(frac, 0, 1);
    if (u < 0.5) {
      const k = u * 2;
      return `rgb(${Math.round(255 - 40 * k)},${Math.round(74 + 162 * k)},${Math.round(58 + 46 * k)})`;
    }
    const k = (u - 0.5) * 2;
    return `rgb(${Math.round(215 - 155 * k)},${Math.round(236 - 18 * k)},${Math.round(104 + 151 * k)})`;
  }
  function drawRing(r, z, n, col, lw) {
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.beginPath();
    for (let i = 0; i <= n; i++) {
      const th = (i * 2 * PI) / n,
        q = proj([cos(th) * r, sin(th) * r, z]);
      if (i) c.lineTo(q[0], q[1]);
      else c.moveTo(q[0], q[1]);
    }
    c.stroke();
  }
  let ev;
  // Schematic hits on a representative group of strings, not measured event data.
  function model() {
    const hits = [];
    if (channel === 0 || (!isOrca && channel === 3)) {
      const horizontal = channel === 3;
      const [a, b] = horizontal
        ? [
            [-0.93, 0.15, -0.14],
            [0.93, -0.16, -0.07],
          ]
        : isOrca
          ? [
              [-0.3, 0.12, -0.85],
              [0.17, -0.14, 0.36],
            ]
          : [
              [-0.66, 0.22, -0.84],
              [0.65, -0.24, 0.83],
            ];
      // Direct light in uniform water. Path = muon flight + optical path (beta ~ 1).
      const axis = b.map((v, i) => v - a[i]),
        L = dist(a, b),
        n = 1.34;
      for (const d of doms) {
        const along = axis.reduce((v, x, i) => v + x * (d.p[i] - a[i]), 0) / L;
        const r = sqrt(max(0, dist(a, d.p) ** 2 - along ** 2)),
          u = (along - r / sqrt(n * n - 1)) / L;
        if (u < 0 || u > 1) continue;
        const optical = n * dist(d.p, mix(a, b, u));
        const loss = horizontal
          ? Math.exp(-((u - 0.26) ** 2) / 0.004) +
            Math.exp(-((u - 0.52) ** 2) / 0.003) +
            Math.exp(-((u - 0.76) ** 2) / 0.005)
          : 0;
        const reach = (horizontal ? 0.157 : isOrca ? 0.125 : 0.17) + 0.1 * loss;
        if (r < reach)
          hits.push({
            d,
            t1: 0.06 + (u + optical / L) * 0.63,
            q1: (0.19 + 0.86 * (1 - r / reach)) * (1 + 0.55 * loss),
          });
      }
      const rate = 0.84 / max(0.63, ...hits.map((p) => p.t1 - 0.06));
      for (const hit of hits) hit.t1 = 0.06 + (hit.t1 - 0.06) * rate;
      ev = { type: horizontal ? 'uhe' : 'track', a, b, hits, duration: 0.63 * rate };
    } else if (channel === 1 || (isOrca && channel === 2)) {
      const v = channel === 1 ? [0.1, -0.06, 0.04] : [-0.11, 0.08, -0.1],
        nu0 = [-0.47, -0.12, -0.98],
        reach = isOrca ? (channel === 2 ? 0.218 : 0.245) : 0.29;
      for (const d of doms) {
        const r = dist(d.p, v);
        if (r < reach) hits.push({ d, t1: 0.18 + (0.57 * r) / reach, q1: 0.2 + 1.12 * (1 - r / reach) });
      }
      ev = { type: 'shower', v, nu0, hits };
    } else if (!isOrca) {
      const v1 = [-0.3, 0.1, -0.27],
        v2 = [0.29, -0.1, 0.32],
        nu0 = [-0.78, 0.26, -0.75];
      for (const d of doms) {
        const a = dist(d.p, v1),
          b = dist(d.p, v2),
          r = min(a, b);
        if (r < 0.29)
          hits.push({ d, t1: (a < b ? 0.16 : 0.5) + r * 1.05, q1: 0.2 + 1.14 * (1 - r / 0.29) });
      }
      ev = { type: 'tau', v1, v2, nu0, hits };
    } else {
      doms.forEach((d, i) => {
        const u = ((i * 2654435761) >>> 0) / 4294967296;
        if (u < 0.13) hits.push({ d, t1: 0.04 + ((i * 73) % 90) / 100, q1: 0.28 + u * 3, bg: true });
      });
      ev = { type: 'bg', hits };
    }
    const lo = min(...hits.map((p) => p.t1)),
      hi = max(...hits.map((p) => p.t1));
    for (const hit of hits) hit.frac = (hit.t1 - lo) / max(0.001, hi - lo);
    ev.lookup = new Map(hits.map((p) => [p.d, p]));
  }
  function draw() {
    fitView();
    if (!w || !h) return;
    c.clearRect(0, 0, w, h);

    drawRing(isOrca ? 0.76 : 0.86, Z_BOT, 40, 'rgba(88,150,204,.30)', 1.2);
    const sway = 0;
    for (const [sx, sy] of strings) {
      const a = proj([sx, sy, Z_BOT]),
        b = proj([sx + sway, sy, Z_TOP]);
      c.strokeStyle = 'rgba(92,162,216,.18)';
      c.lineWidth = 1;
      c.beginPath();
      c.moveTo(a[0], a[1]);
      c.lineTo(b[0], b[1]);
      c.stroke();
      c.fillStyle = 'rgba(232,184,92,.45)';
      c.beginPath();
      c.arc(b[0], b[1], 1.7, 0, 2 * PI);
      c.fill();
    }
    const hitMap = ev.lookup;
    const render = [];
    for (const d of doms) {
      const p = [d.p[0] + sway * d.frac, d.p[1], d.p[2]],
        q = proj(p),
        h0 = hitMap.get(d);
      let active = false,
        frac = 0,
        charge = 0;
      if (h0 && t >= h0.t1) {
        if (h0.bg) {
          active = true;
          frac = h0.frac;
          charge = h0.q1;
        } else {
          active = true;
          frac = h0.frac;
          charge = h0.q1 * clamp((t - h0.t1) / 0.08, 0, 1);
        }
      }
      render.push({ q, active, frac, charge, bg: Boolean(h0?.bg) });
    }
    render.sort((a, b) => a.q[2] - b.q[2]);
    for (const it of render) {
      const [px, py, depth, sc] = it.q;
      if (!it.active) {
        c.fillStyle = depth > 0 ? 'rgba(180,212,238,.22)' : 'rgba(130,165,198,.10)';
        c.beginPath();
        c.arc(px, py, clamp(size() * 0.009, 0.6, 1.32) * sc, 0, 2 * PI);
        c.fill();
      } else {
        const r = clamp(size() * 0.029, 1.5, 4.3) * sqrt(it.charge) * sc;
        c.fillStyle = hitColor(it.frac);
        c.globalAlpha = depth > 0 ? 0.94 : 0.54;
        c.beginPath();
        c.arc(px, py, r, 0, 2 * PI);
        c.fill();
        c.globalAlpha = 1;
      }
    }
    if (ev.type === 'track' || ev.type === 'uhe') {
      const pa = proj(ev.a),
        tip = proj(mix(ev.a, ev.b, clamp((t - 0.06) / ev.duration, 0, 1)));
      c.strokeStyle = ev.type === 'uhe' ? 'rgba(255,222,128,.96)' : 'rgba(116,226,255,.94)';
      c.lineWidth = ev.type === 'uhe' ? 3.2 : 2.4;
      c.beginPath();
      c.moveTo(pa[0], pa[1]);
      c.lineTo(tip[0], tip[1]);
      c.stroke();
      if (t > 0.1) {
        c.save();
        c.translate(tip[0], tip[1]);
        c.rotate(atan2(tip[1] - pa[1], tip[0] - pa[0]));
        c.fillStyle = '#eefcff';
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(-10, -4);
        c.lineTo(-10, 4);
        c.fill();
        c.restore();
      }
    } else if (ev.type === 'shower') {
      const pNu = proj(ev.nu0),
        pv = proj(ev.v),
        nuTip = proj(mix(ev.nu0, ev.v, clamp(t / 0.18, 0, 1)));
      c.save();
      c.strokeStyle = 'rgba(155,232,255,.55)';
      c.lineWidth = 1.4;
      c.setLineDash([4, 4]);
      c.beginPath();
      c.moveTo(pNu[0], pNu[1]);
      c.lineTo(nuTip[0], nuTip[1]);
      c.stroke();
      c.restore();
      if (t >= 0.18) {
        const wf = clamp((t - 0.18) / 0.46, 0, 1) * min(w, h) * 0.24 * zoom;
        c.strokeStyle = `rgba(121,242,255,${max(0, 0.72 * (1 - wf / (min(w, h) * 0.24 * zoom)))})`;
        c.lineWidth = 2;
        c.beginPath();
        c.arc(pv[0], pv[1], wf, 0, 2 * PI);
        c.stroke();
        c.fillStyle = '#fff2c2';
        c.beginPath();
        c.arc(pv[0], pv[1], 4.6, 0, 2 * PI);
        c.fill();
      }
    } else if (ev.type === 'tau') {
      const pNu = proj(ev.nu0),
        p1 = proj(ev.v1),
        p2 = proj(ev.v2),
        nuTip = proj(mix(ev.nu0, ev.v1, clamp(t / 0.16, 0, 1)));
      c.save();
      c.strokeStyle = 'rgba(155,232,255,.55)';
      c.lineWidth = 1.4;
      c.setLineDash([4, 4]);
      c.beginPath();
      c.moveTo(pNu[0], pNu[1]);
      c.lineTo(nuTip[0], nuTip[1]);
      c.stroke();
      c.restore();
      if (t >= 0.16) {
        const wf = clamp((t - 0.16) / 0.28, 0, 1) * min(w, h) * 0.15 * zoom;
        c.strokeStyle = `rgba(120,242,255,${max(0, 0.7 * (1 - wf / (min(w, h) * 0.15 * zoom)))})`;
        c.lineWidth = 1.8;
        c.beginPath();
        c.arc(p1[0], p1[1], wf, 0, 2 * PI);
        c.stroke();
        c.fillStyle = '#e8fbff';
        c.beginPath();
        c.arc(p1[0], p1[1], 4.2, 0, 2 * PI);
        c.fill();
      }
      if (t > 0.18) {
        const tip = proj(mix(ev.v1, ev.v2, clamp((t - 0.18) / 0.32, 0, 1)));
        c.strokeStyle = 'rgba(128,248,220,.92)';
        c.lineWidth = 2.4;
        c.beginPath();
        c.moveTo(p1[0], p1[1]);
        c.lineTo(tip[0], tip[1]);
        c.stroke();
      }
      if (t >= 0.5) {
        const wf = clamp((t - 0.5) / 0.32, 0, 1) * min(w, h) * 0.2 * zoom;
        c.strokeStyle = `rgba(255,204,108,${max(0, 0.78 * (1 - wf / (min(w, h) * 0.2 * zoom)))})`;
        c.lineWidth = 2;
        c.beginPath();
        c.arc(p2[0], p2[1], wf, 0, 2 * PI);
        c.stroke();
        c.fillStyle = '#ffe8aa';
        c.beginPath();
        c.arc(p2[0], p2[1], 4.6, 0, 2 * PI);
        c.fill();
      }
    }
  }
  const eventNames = isOrca
    ? ['上行 μ 子', '电子簇射', 'ντ 出现', '海水光学本底']
    : ['高能 μ 子', '高能簇射', 'ντ 双级联', '近水平径迹'];
  const eventDesc = isOrca
    ? ['上行 μ 子短径迹', '电子与强子级联', 'ντ 出现 · 单级联事例', '海水中的零散光学噪声']
    : ['高能 μ 子穿行径迹', '高能级联', 'τ 产生与衰变 · 双级联', '近水平 μ 子与局部能损'];
  return nuFixedPlayer(box, canvas, {
    events: eventNames,
    descriptions: eventDesc,
    station: mode,
    parts: 'km',
    duration: 5500,
    init(i) {
      channel = i;
      viewKey = '';
      [yaw, pitch] = (
        isOrca
          ? [
              [0.41, 0.24],
              [0.61, 0.38],
              [-0.29, 0.31],
              [0.19, 0.42],
            ]
          : [
              [0.33, 0.24],
              [-0.32, 0.34],
              [0.47, 0.22],
              [0.16, 0.36],
            ]
      )[i];
      model();
    },
    paint(value) {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      t = value;
      if (w && h) draw();
    },
  });
}

function mountOrca(sheet) {
  return mountKm3(sheet, 'orca');
}
function mountArca(sheet) {
  return mountKm3(sheet, 'arca');
}
function mountKamioka(sheet, mode) {
  const isHk = mode === 'hk';
  const box = document.createElement('div');
  box.className = 'ice-demo jn-demo km-demo ka-demo';
  sheet.append(box);
  box.innerHTML = `<div class="ice-line"><div class="filters"><label class="select"><select aria-label="演示通道"></select><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m3 6 5 5 5-5"/></svg></label><button data-play></button><button data-reset aria-label="从头播放">${nuGlyph('reset')}</button></div>
 <div class="ic-dots"><button data-ic-view="event" aria-label="事例演示" aria-pressed="true"></button><button data-ic-view="dom" aria-label="探测器构造" aria-pressed="false"></button></div></div>
 <div class="ice-stage"><canvas role="img"></canvas><div class="ice-key"><span>到光时间</span>早<i></i>晚<span class="charge"><b></b><b></b><b></b>相对光量</span></div></div><div class="ic-caption" aria-live="polite"></div>`;
  const el = (s) => box.querySelector(s),
    canvas = el('canvas'),
    c = canvas.getContext('2d'),
    play = el('[data-play]'),
    select = el('select');
  let w = 0,
    h = 0,
    yaw = 0.17,
    pitch = 0.12,
    dx = 0,
    dy = 0,
    zoom = 1,
    channel = 0,
    t = 0;
  // Subsampled cylinder; hit widths, intensities and animation times are schematic.
  const R = 0.82,
    H = R * (isHk ? 71 / 68 : 41.4 / 39.3),
    sensors = [];
  for (let k = 0; k < 30; k++)
    for (let j = 0; j < 84; j++) {
      const a = ((j + 0.5 * (k % 2)) * 2 * PI) / 84;
      sensors.push([R * cos(a), R * sin(a), H * ((2 * (k + 0.5)) / 30 - 1)]);
    }
  for (const sign of [-1, 1])
    for (let i = 0; i < 13; i++) {
      const r = ((i + 0.5) * R) / 13,
        N = Math.round(2 * PI * (i + 0.5));
      for (let j = 0; j < N; j++)
        sensors.push([r * cos((2 * PI * j) / N), r * sin((2 * PI * j) / N), sign * H]);
    }
  let fitScale = 1,
    viewKey = '';
  function size() {
    return fitScale;
  }
  function fitView() {
    const key = w + ':' + h + ':' + channel;
    if (viewKey === key || !w || !h) return;
    dx = -w / 2;
    dy = -h / 2;
    fitScale = 1;
    [fitScale, dx, dy] = nuFrame(w, h, nuDrum(R, H), proj, [
      0.064,
      0.064,
      channel === (isHk ? 3 : 2) ? min(0.19, 26 / min(w, h)) : 0.065,
      0.064,
    ]);
    dx -= w / 2;
    dy -= h / 2;
    viewKey = key;
  }
  const dist = (a, b) =>
    sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1]) + (a[2] - b[2]) * (a[2] - b[2]));
  const norm = (v) => {
    const l = sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1;
    return [v[0] / l, v[1] / l, v[2] / l];
  };
  const mix = (a, b, u) => [
    a[0] + (b[0] - a[0]) * u,
    a[1] + (b[1] - a[1]) * u,
    a[2] + (b[2] - a[2]) * u,
  ];
  function proj(p) {
    const cy = cos(yaw),
      sy = sin(yaw),
      cp = cos(pitch),
      sp = sin(pitch);
    const x1 = p[0] * cy - p[1] * sy,
      y1 = p[0] * sy + p[1] * cy;
    const z2 = p[2] * cp - y1 * sp,
      y2 = p[2] * sp + y1 * cp;
    const f = 6 / (6 - y2),
      s = size();
    return [w * 0.5 + dx + x1 * s * f, h * 0.5 + dy - z2 * s * f, y2, f];
  }
  function hitColor(frac) {
    const u = clamp(frac, 0, 1);
    if (u < 0.5) {
      const k = u * 2;
      return `rgb(${Math.round(255 - 40 * k)},${Math.round(74 + 162 * k)},${Math.round(58 + 46 * k)})`;
    }
    const k = (u - 0.5) * 2;
    return `rgb(${Math.round(215 - 155 * k)},${Math.round(236 - 18 * k)},${Math.round(104 + 151 * k)})`;
  }
  function drawCircle(r, z, n, col, lw) {
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.beginPath();
    for (let i = 0; i <= n; i++) {
      const th = (i * 2 * PI) / n,
        q = proj([cos(th) * r, sin(th) * r, z]);
      if (i) c.lineTo(q[0], q[1]);
      else c.moveTo(q[0], q[1]);
    }
    c.stroke();
  }
  const dot = (a, b) => a.reduce((r, x, i) => r + x * b[i], 0),
    add = (a, b, m) => a.map((x, i) => x + m * b[i]);
  let events = [];
  function model() {
    const vertex = [-0.08, 0.04, -0.03],
      dir = norm([0.16, 1, 0.06]);
    events = [];
    function flash(v, d, at, span, kind, strength = 1) {
      const track = kind === 'mu',
        cloud = kind === 'capture',
        len = track ? 0.26 : 0.04,
        n = 1.334,
        hits = [];
      for (let i = 0; i < sensors.length; i++) {
        const p = sensors[i],
          u = add(p, v, -1),
          r = dist(p, v),
          z = dot(d, u),
          rho = sqrt(max(0, r * r - z * z));
        const x = z - rho / sqrt(n * n - 1),
          along = clamp(x, 0, len);
        const source = add(v, d, along),
          range = dist(p, source),
          off = Math.acos(clamp(z / r, -1, 1)) - Math.acos(1 / n);
        const hash = ((i * 2654435761) >>> 0) / 4294967296;
        const q = cloud
          ? hash < 0.1
            ? 0.38 + 0.56 * hash * 10
            : 0
          : track
            ? Math.exp(-((min(x, 0) / 0.035) ** 2) - (max(0, x - len) / 0.105) ** 2) *
              (1 - (0.46 * along) / len)
            : Math.exp(-((off / 0.156) ** 2)) * (0.4 + 0.6 * hash);
        if (q < 0.14) continue;
        hits.push({
          i,
          p,
          source,
          at: at + span * along,
          end: at + span * (along + n * range),
          q: clamp((strength * q) / (0.42 + range * range), 0.12, 1.35),
        });
      }
      events.push({ v, d, at, span, len, kind, hits });
    }
    if (channel < 2) {
      const mu = isHk ? channel === 1 : channel === 0;
      flash(vertex, dir, 0.12, 0.385, mu ? 'mu' : 'electron');
    } else if (isHk ? channel === 2 : channel === 3) {
      // Free proton at rest: equal-energy photons from a transverse pi0 decay in its rest frame.
      const p = (938.272 ** 2 - 134.977 ** 2) / (2 * 938.272),
        v = [0, 0, 0];
      flash(v, [1, 0, 0], 0.12, 0.38, 'electron');
      for (const sign of [-1, 1]) flash(v, norm([-p, 0, sign * 134.977]), 0.12, 0.38, 'gamma', 0.72);
    } else if (!isHk) {
      flash(vertex, dir, 0.085, 0.165, 'electron');
      flash([-0.066, 0.035, -0.024], dir, 0.64, 0.16, 'capture', 0.63);
    } else {
      [
        [-0.27, 0.07, 0.22],
        [0.32, -0.21, -0.23],
        [-0.14, 0.11, -0.31],
        [0.24, 0.1, 0.38],
        [-0.31, -0.2, -0.06],
      ].forEach((v, i) =>
        flash(v, norm([sin(i * 2), cos(i * 2), 0.2]), 0.04 + i * 0.185, 0.07, 'electron', 0.84),
      );
    }
    for (const e of events) {
      e.lo = min(...e.hits.map((x) => x.end));
      e.hi = max(...e.hits.map((x) => x.end));
    }
  }
  function dotAt(p, r, color) {
    c.fillStyle = color;
    c.beginPath();
    c.arc(p[0], p[1], r, 0, 2 * PI);
    c.fill();
  }
  function line(a, b, color, lw = 1) {
    c.beginPath();
    c.moveTo(a[0], a[1]);
    c.lineTo(b[0], b[1]);
    c.strokeStyle = color;
    c.lineWidth = lw;
    c.stroke();
  }
  function draw() {
    fitView();
    if (!w || !h) return;
    c.clearRect(0, 0, w, h);

    for (const z of [-H, H]) drawCircle(R, z, 72, 'rgba(138,196,228,.49)', 1.1);
    for (let i = 0; i < 12; i++) {
      const a = (i * PI) / 6;
      line(
        proj([R * cos(a), R * sin(a), H]),
        proj([R * cos(a), R * sin(a), -H]),
        'rgba(132,183,223,.10)',
      );
    }
    for (let i = 0; i < sensors.length; i += 3) {
      const p = proj(sensors[i]);
      dotAt(p, 0.78, p[2] > 0 ? '#91c9ec42' : '#87c4e622');
    }
    const sequential = events.length > 1 && events[1].at !== events[0].at;
    const current = events.findLast((e) => t >= e.at);
    const hits = [];
    for (const e of events) {
      if (
        t < e.at ||
        (sequential && e !== current) ||
        (!isHk && channel === 2 && e === events[0] && t > 0.46)
      )
        continue;
      const o = proj(e.v),
        phase = (t - e.at) / e.span;
      const end = proj(add(e.v, e.d, min(e.len, phase)));
      if (e.kind !== 'capture') line(o, end, '#eef9ff', 2.1);
      dotAt(o, 2.8, e.kind === 'capture' ? '#ffce78' : '#eefaff');
      for (const hit of e.hits) {
        if (t < hit.at) continue;
        const p = proj(hit.p);
        if (t < hit.end) {
          if (hit.i % 9 === 0) {
            const from = proj(hit.source),
              to = proj(mix(hit.source, hit.p, (t - hit.at) / (hit.end - hit.at)));
            line(from, to, '#86f2ff4f');
            dotAt(to, 1.3, '#b2f5ff');
          }
          continue;
        }
        const u = sequential
          ? (hit.end - events[0].lo) / (events.at(-1).hi - events[0].lo)
          : (hit.end - e.lo) / max(0.001, e.hi - e.lo);
        hits.push({ p, q: hit.q, u });
      }
    }
    hits.sort((a, b) => a.p[2] - b.p[2]);
    for (const { p, q, u } of hits) {
      c.globalAlpha = p[2] > 0 ? 0.97 : 0.68;
      dotAt(p, clamp(size() * 0.022, 1.7, 5) * sqrt(q), hitColor(u));
    }
    c.globalAlpha = 1;
    if (sequential) {
      const msg = !isHk
        ? t < 0.085
          ? '逆 β 衰变'
          : t < 0.46
            ? '正电子 · 瞬发'
            : t < 0.64
              ? '中子慢化与扩散'
              : '钆俘获 · 延迟'
        : `独立事例  ${events.filter((e) => t >= e.at).length} / ${events.length}`;
      c.font = '11px system-ui,sans-serif';
      c.fillStyle = '#e2ebfb';
      c.textAlign = 'left';
      c.fillText(msg, 10, 17);
    }
  }
  const eventNames = isHk
    ? ['电子味出现', 'μ 型事例', '质子衰变', '超新星爆发']
    : ['大气 μ 型环', '电子型环', '掺钆中子标记', '质子衰变'];
  const eventDesc = isHk
    ? ['电子味出现 · e 型环', 'μ 味样本 · μ 型环', '质子衰变 · e⁺ 与双 γ', '超新星爆发 · 多事例']
    : [
        'μ 子径迹 · 环缘清晰',
        '电子簇射 · 环缘弥散',
        '正电子瞬发与钆俘获延迟信号',
        '质子衰变 · e⁺ 与双 γ',
      ];
  return nuFixedPlayer(box, canvas, {
    events: eventNames,
    descriptions: eventDesc,
    station: mode,
    duration: 5500,
    init(i) {
      channel = i;
      viewKey = '';
      [yaw, pitch] = (
        isHk
          ? [
              [0.15, 0.105],
              [0.17, 0.095],
              [1.09, 0.28],
              [-0.61, 0.25],
            ]
          : [
              [0.17, 0.095],
              [0.15, 0.105],
              [0.43, 0.215],
              [1.09, 0.28],
            ]
      )[i];
      model();
    },
    paint(value) {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      t = value;
      if (w && h) draw();
    },
  });
}

function mountSk(sheet) {
  return mountKamioka(sheet, 'sk');
}
function mountHk(sheet) {
  return mountKamioka(sheet, 'hk');
}
function mountDune(sheet) {
  return nuStudyPlayer(sheet, 'DUNE', duneScenes);
}
function mountTrident(sheet) {
  return nuStudyPlayer(sheet, 'TRIDENT', seaScenes);
}
function mountGvd(sheet) {
  return nuStudyPlayer(sheet, 'Baikal-GVD', seaScenes);
}
function mountPone(sheet) {
  return nuStudyPlayer(sheet, 'P-ONE', seaScenes);
}
function mountT2k(sheet) {
  return nuStudyPlayer(sheet, 'T2K', t2kScenes);
}
function nuStudyPlayer(sheet, site, factory) {
  const key = '到光时间',
    quantity = '相对光量';
  const box = document.createElement('div');
  box.className = 'ice-demo jn-demo nu5-demo';
  sheet.append(box);
  box.innerHTML = `<div class="ice-line"><div class="filters"><label class="select"><select aria-label="演示通道"></select><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m3 6 5 5 5-5"/></svg></label><button data-play></button><button data-reset aria-label="从头播放">${nuGlyph('reset')}</button></div>
 <div class="ic-dots"><button data-ic-view="event" aria-label="事例演示" aria-pressed="true"></button><button data-ic-view="dom" aria-label="探测器构造" aria-pressed="false"></button></div></div>
 <div class="ice-stage"><canvas role="img"></canvas><div class="ice-key"><span>${key}</span>早<i></i>晚<span class="charge"><b></b><b></b><b></b>${quantity}</span></div></div><div class="ic-caption" aria-live="polite"></div>`;
  const el = (s) => box.querySelector(s),
    canvas = el('canvas'),
    c = canvas.getContext('2d'),
    play = el('[data-play]'),
    select = el('select');
  let w = 0,
    h = 0,
    yaw = 0.17,
    pitch = 0.12,
    dx = 0,
    dy = 0,
    zoom = 1,
    channel = 0,
    t = 0;
  let fitScale = 1,
    viewKey = '';
  function size() {
    return fitScale;
  }
  function fitView() {
    const key = w + ':' + h + ':' + channel;
    if (viewKey === key || !w || !h) return;
    dx = -w / 2;
    dy = -h / 2;
    fitScale = 1;
    [fitScale, dx, dy] = nuFrame(
      w,
      h,
      site === 'DUNE'
        ? nuBlock(0.86, 0.57, 0.61)
        : site === 'T2K'
          ? channel < 2
            ? [...nuBlock(0.81, 0.42, 0.78), [-0.98, 0, -0.12]]
            : nuDrum(0.78, 0.82)
          : [
              ...event.xy.flatMap(([x, y]) => [
                [x, y, event.H],
                [x, y, -event.H],
              ]),
              event.start,
              event.a,
              event.b,
            ],
      proj,
      event.xy ? [0.052, max(0.095, 28 / min(w, h)), 0.06, 0.066] : [0.055, 0.055, 0.06, 0.06],
    );
    dx -= w / 2;
    dy -= h / 2;
    viewKey = key;
  }
  function proj(p) {
    const cy = cos(yaw),
      sy = sin(yaw),
      cp = cos(pitch),
      sp = sin(pitch);
    const x1 = p[0] * cy - p[1] * sy,
      y1 = p[0] * sy + p[1] * cy;
    const z2 = p[2] * cp - y1 * sp,
      y2 = p[2] * sp + y1 * cp;
    const f = 1,
      s = size();
    return [w * 0.5 + dx + x1 * s * f, h * 0.5 + dy - z2 * s * f, y2, f];
  }
  function hitColor(frac) {
    return ['#ff7962', '#ffac62', '#ffd771', '#a6f2a0', '#68efcf', '#4ccefa', '#52abff'][
      min(6, Math.floor(7 * clamp(frac, 0, 1)))
    ];
  }
  function drawCircle(r, z, n, col, lw) {
    c.strokeStyle = col;
    c.lineWidth = lw;
    c.beginPath();
    for (let i = 0; i <= n; i++) {
      const th = (i * 2 * PI) / n,
        q = proj([cos(th) * r, sin(th) * r, z]);
      if (i) c.lineTo(q[0], q[1]);
      else c.moveTo(q[0], q[1]);
    }
    c.stroke();
  }
  const blue = '#71dcff',
    mint = '#73ebc7',
    gold = '#ffd182',
    white = '#e1f3ff',
    muted = '#88a9c6',
    steel = '#517a9a',
    faint = '#547c9e66';
  const mix = (a, b, u) => a.map((x, i) => x + u * (b[i] - x)),
    dist = (a, b) => Math.hypot(...a.map((x, i) => x - b[i]));
  const clamp01 = (x) => clamp(x, 0, 1);
  function line(a, b, col = steel, width = 1, dash = []) {
    c.strokeStyle = col;
    c.lineWidth = width;
    c.setLineDash(dash);
    c.beginPath();
    c.moveTo(a[0], a[1]);
    c.lineTo(b[0], b[1]);
    c.stroke();
    c.setLineDash([]);
  }
  function dot(p, r, col) {
    c.fillStyle = col;
    c.beginPath();
    c.arc(p[0], p[1], r, 0, PI * 2);
    c.fill();
  }
  function point(p, r, col, lit = false) {
    const q = proj(p);
    dot(q, r, col);
    if (lit) {
      const [x, y] = q,
        g = c.createRadialGradient(x - r * 0.32, y - r * 0.44, 0, x, y, r);
      g.addColorStop(0, '#ffffffbf');
      g.addColorStop(0.44, '#ffffff08');
      g.addColorStop(1, '#07182844');
      dot(q, r, g);
    }
  }
  const seg = (a, b, ...opts) => line(proj(a), proj(b), ...opts);
  function ray(a, b, u, col = white, width = 2) {
    if (u <= 0) return;
    const p = proj(a),
      q = proj(mix(a, b, clamp01(u))),
      ang = atan2(q[1] - p[1], q[0] - p[0]);
    line(p, q, col, width);
    for (const s of [-0.5, 0.5]) line(q, [q[0] - 6 * cos(ang + s), q[1] - 6 * sin(ang + s)], col, width);
  }
  function frameBox(center, dims, col = steel) {
    const p = Array.from({ length: 8 }, (_, i) =>
      center.map((x, k) => x + dims[k] * (((i >> k) & 1) - 0.5)),
    );
    p.forEach((v, i) => {
      for (let k = 1; k <= 4; k *= 2) if (!(i & k)) seg(v, p[i + k], col);
    });
  }
  function loop(p, r, col, axis = 2, width = 1) {
    let prev;
    for (let i = 0; i <= 48; i++) {
      const a = (2 * PI * i) / 48,
        q = p.slice();
      q[(axis + 1) % 3] += r * cos(a);
      q[(axis + 2) % 3] += r * sin(a);
      if (prev) seg(prev, q, col, width);
      prev = q;
    }
  }
  function waterScale(e, length) {
    const at = e.xy.reduce((a, b) => (proj([...a, 0])[0] > proj([...b, 0])[0] ? a : b)),
      hi = proj([...at, e.H]),
      lo = proj([...at, -e.H]);
    const x = max(hi[0], proj(e.b)[0], proj(e.a)[0]) + 13,
      y = (hi[1] + lo[1]) / 2,
      span = lo[1] - hi[1];
    if (span < 74 || x > w - 12 || x < 26 || hi[1] < 4 || lo[1] > h - 4) return;
    c.save();
    const color = '#b3d8f4';
    line([x, hi[1]], [x, lo[1]], color, 0.85);
    for (const [p, d] of [
      [hi, 1],
      [lo, -1],
    ]) {
      line(p, [x + 4, p[1]], color);
      for (const a of [-3, 3]) line([x, p[1]], [x + a, p[1] + d * 6], color);
    }
    c.translate(x, y);
    c.rotate(-PI / 2);
    c.fillStyle = '#081c33';
    c.fillRect(-24, -8, 48, 16);
    c.font = '11px Consolas,monospace';
    c.textAlign = 'center';
    c.fillStyle = color;
    c.fillText(length, 0, 4);
    c.restore();
  }
  const api = {
    waterScale,
    blue,
    mint,
    gold,
    white,
    muted,
    steel,
    faint,
    mix,
    dist,
    clamp01,
    point,
    seg,
    ray,
    loop,
    frameBox,
    size,
    hitColor,
  };
  const { eventNames, eventDesc, view, make, render, legend } = factory(api, site);
  let event;
  function model() {
    event = make(channel);
  }
  function draw() {
    fitView();
    if (!w || !h) return;
    c.clearRect(0, 0, w, h);
    c.lineJoin = 'round';
    c.lineCap = 'round';
    render(channel, t, event);
  }
  return nuFixedPlayer(box, canvas, {
    events: eventNames,
    descriptions: eventDesc,
    station: site,
    duration: 8200,
    legend,
    init(i) {
      channel = i;
      viewKey = '';
      [yaw, pitch] = view(false, channel);
      model();
    },
    paint(value) {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      t = value;
      if (w && h) draw();
    },
  });
}
function duneScenes(A) {
  const {
    blue,
    mint,
    gold,
    white,
    steel,
    faint,
    mix,
    clamp01,
    point,
    seg,
    ray,
    frameBox,
    size,
    hitColor,
  } = A;
  const eventNames = ['νe CC', 'νμ CC', 'p → K⁺ν̄', '超新星 νe'];
  const eventDesc = [
    '电子簇射与反冲质子',
    'μ 子长径迹与短质子径迹',
    'K⁺ 停止后衰变为 μ⁺，随后产生正电子',
    '电子径迹与氩核退激 γ 的转换信号',
  ];
  const view = (_, k) =>
    [
      [-0.54, 0.46],
      [-0.37, 0.36],
      [-0.43, 0.5],
      [-0.69, 0.49],
    ][k];
  const legend = () => ['漂移时间', '相对电荷'];
  function volume(vertical = false) {
    frameBox([0, 0, 0], [1.72, 1.12, 1.2], steel);
    if (vertical) {
      for (const z of [-0.6, 0.6]) {
        frameBox([0, 0, z], [1.72, 1.12, 0.018], blue);
        for (let j = -5; j <= 5; j++) seg([j * 0.14, -0.56, z], [j * 0.14, 0.56, z], faint);
      }
      frameBox([0, 0, 0], [1.72, 1.12, 0.016], gold);
    } else {
      frameBox([0, -0.56, 0], [1.72, 0.015, 1.2], gold);
      frameBox([0, 0.56, 0], [1.72, 0.015, 1.2], blue);
      for (let j = -6; j <= 6; j++) seg([j * 0.12, 0.56, -0.6], [j * 0.12, 0.56, 0.6], '#4ba0c377');
    }
  }
  function make(k) {
    const v = [-0.53, -0.29, -0.12],
      hits = [];
    function deposit(a, b, N, q, lo, hi, spread = 0) {
      for (let i = 0; i <= N; i++) {
        const u = i / N,
          p = mix(a, b, u);
        p[1] += spread * u * sin(i * 1.763);
        p[2] += spread * u * cos(i * 2.4);
        hits.push({
          p,
          q: q * (0.92 + 0.15 * cos(2 * i)),
          at: lo + (hi - lo) * u,
          lag: (0.56 - p[1]) / 1.12,
        });
      }
    }
    if (k < 2) deposit(v, [-0.26, -0.04, -0.39], 12, 1.35, 0, 0.12);
    if (k === 0) {
      deposit(v, [-0.31, -0.24, -0.05], 9, 0.69, 0, 0.05);
      for (let j = 0; j < 5; j++)
        deposit(
          [-0.31, -0.24, -0.05],
          [0.55 + 0.15 * sin(j), 0.12 + 0.16 * cos(j * 1.7), 0.17 + 0.23 * sin(j * 2.25)],
          9,
          0.66,
          0.05,
          0.24,
          0.09,
        );
    }
    if (k === 1) deposit(v, [0.79, 0.31, 0.37], 49, 0.67, 0, 0.23, 0.008);
    if (k === 2) {
      const kaon = [-0.18, -0.11, -0.04],
        mu = [0.45, 0.2, 0.37];
      deposit(v, kaon, 14, 1.45, 0, 0.07);
      deposit(kaon, mu, 24, 0.82, 0.09, 0.16);
      deposit(mu, [0.68, 0.29, 0.18], 11, 0.61, 0.2, 0.24, 0.04);
    }
    if (k === 3) {
      deposit(v, [0.06, -0.16, 0.18], 22, 0.91, 0, 0.2, 0.051);
      for (const a of [
        [0.22, 0.08, -0.27],
        [-0.19, -0.18, 0.36],
        [0.35, -0.2, 0.02],
      ])
        deposit(a, [a[0] + 0.11, a[1] + 0.01, a[2] - 0.05], 6, 0.62, 0.08, 0.18, 0.03);
    }
    return hits;
  }
  function render(k, t, hits) {
    volume();
    const f = clamp01((t - 0.28) / 0.69);
    for (const { p, q, lag, at } of hits) {
      if (t < at) continue;
      const x = [p[0], p[1] + 1.12 * min(f, lag), p[2]];
      point(p, clamp(size() * 0.007, 0.65, 1.05), '#d7e7f3ba');
      if (f > 0 && f < lag) seg(p, x, '#4693bb22');
      point(x, clamp(size() * 0.018, 1.4, 2.8) * sqrt(q), hitColor(lag), true);
    }
    if (t > 0.26) {
      for (const i of [0, Math.floor(hits.length * 0.65), hits.length - 1]) {
        const p = hits[i].p;
        seg(p, [p[0], 0.56, p[2]], '#92e6f699', 1, [3, 4]);
      }
    }
  }
  return { eventNames, eventDesc, view, make, render, legend };
}
function t2kScenes(A) {
  const {
    blue,
    mint,
    gold,
    white,
    steel,
    faint,
    mix,
    clamp01,
    point,
    seg,
    ray,
    frameBox,
    loop,
    size,
    hitColor,
  } = A;
  const eventNames = ['ND280 · μ⁻', 'ND280 · μ⁺', '远端 e 型环', '远端 μ 型环'];
  const eventDesc = [
    '磁场中 μ⁻ 的弯曲径迹',
    '相同磁场下 μ⁺ 反向弯曲',
    '电子簇射 · 环缘弥散',
    'μ 子径迹 · 环缘清晰',
  ];
  const view = (_, k) =>
    [
      [-0.21, 0.27],
      [-0.21, 0.27],
      [0.07, 0.115],
      [0.07, 0.115],
    ][k];
  const legend = (k) => (k >= 2 ? ['到光时间', '相对电荷'] : null);
  function nd() {
    frameBox([0, 0, 0], [1.62, 0.84, 1.56], faint);
    frameBox([-0.1, 0, 0], [1.07, 0.66, 0.52], gold);
    for (let j = -4; j <= 4; j++)
      seg([-0.1 + 0.11 * j, 0.33, -0.26], [-0.1 + 0.11 * j, 0.33, 0.26], '#efcc8377');
    for (const z of [-0.525, 0.525]) frameBox([-0.1, 0, z], [1.07, 0.7, 0.4], blue);
  }
  function make(k) {
    const hits = [];
    if (k >= 2) {
      for (let i = 0; i < [58, 47][k - 2]; i++) {
        const a = i * 2.4,
          spread = k === 2 ? 0.127 : 0.026,
          u = 0.724 + spread * (cos(i * 4.52) + 0.45 * sin(i * 9.7)),
          d = [sin(u) * cos(a), cos(u), sin(u) * sin(a)],
          r = min(0.78 / Math.hypot(d[0], d[1]), 0.82 / abs(d[2]));
        hits.push({ p: d.map((x) => x * r), time: 0.17 + 0.49 * r, q: 0.25 + 0.48 * cos(i * 0.4) ** 2 });
      }
    }
    return hits;
  }
  function render(k, t, hits) {
    if (k < 2) {
      nd();
      const v = [-0.24, 0.02, -0.12];
      seg([-0.98, 0, -0.12], mix([-0.98, 0, -0.12], v, clamp01(t / 0.15)), mint, 1.4, [5, 4]);
      if (t < 0.15) return;
      point(v, 4, white);
      let prev = v;
      for (let j = 1; j <= 44; j++) {
        const f = j / 44;
        if (f > (t - 0.15) / 0.73) break;
        const sign = k === 0 ? -1 : 1,
          a = 0.14 + 0.81 * f * sign,
          p = [
            v[0] + (cos(0.14) - cos(a)) * sign * 1.03,
            v[1],
            v[2] + (sin(a) - sin(0.14)) * sign * 1.03,
          ];
        seg(prev, p, k === 0 ? blue : gold, 2.5);
        if (j % 3 === 0) point(p, 2.8, white);
        prev = p;
      }
      if (!k) ray(v, [-0.01, -0.05, -0.23], clamp01((t - 0.15) / 0.17), gold);
      return;
    }
    if (k >= 2) {
      for (const s of [-1, 1]) loop([0, 0, s * 0.82], 0.78, steel);
      for (let j = 0; j < 12; j++) {
        const a = (j * PI) / 6;
        seg([0.78 * cos(a), 0.78 * sin(a), -0.82], [0.78 * cos(a), 0.78 * sin(a), 0.82], faint);
      }
      point([0, 0, 0], 3, white);
      for (const [i, v] of hits.entries()) {
        if (t >= v.time)
          point(
            v.p,
            clamp(size() * 0.025, 1.6, 4.5) * sqrt(v.q),
            hitColor((v.time - 0.54) / 0.18),
            true,
          );
        else if (i % 10 === 0 && t > 0.17)
          seg([0, 0, 0], mix([0, 0, 0], v.p, (t - 0.17) / (v.time - 0.17)), '#6de7ff8c');
      }
      return;
    }
  }
  return { eventNames, eventDesc, view, make, render, legend };
}
function seaScenes(A, site) {
  const {
    blue,
    mint,
    gold,
    white,
    steel,
    faint,
    mix,
    dist,
    clamp01,
    point,
    seg,
    ray,
    loop,
    frameBox,
    size,
    hitColor,
  } = A;
  const tr = site === 'TRIDENT',
    gv = site === 'Baikal-GVD';
  const eventNames = ['νμ CC', 'νe CC', 'ντ CC', '全味 NC'];
  const eventDesc = [
    gv ? 'μ 子径迹 · 跨簇符合' : tr ? 'μ 子穿行径迹' : '近水平 μ 子径迹',
    '电磁与强子级联',
    'τ 产生与衰变 · 双级联',
    '强子级联 · 出射中微子不可见',
  ];
  const view = (_, k) =>
    (tr
      ? [
          [0.21, 0.36],
          [0.44, 0.51],
          [0.31, 0.32],
          [-0.36, 0.43],
        ]
      : gv
        ? [
            [0.29, 0.31],
            [0.51, 0.38],
            [-0.54, 0.33],
            [0.28, 0.42],
          ]
        : [
            [0.37, 0.3],
            [0.17, 0.36],
            [0.26, 0.28],
            [-0.32, 0.4],
          ])[k];
  const legend = () => ['到光时间', '相对电荷'];
  const circle = (n, r, x = 0, y = 0, a = 0) =>
    Array.from({ length: n }, (_, i) => [
      x + r * cos(a + (2 * PI * i) / n),
      y + r * sin(a + (2 * PI * i) / n),
    ]);
  const tri = nuStudyValues.penrose.slice(0, 40).map(([x, y]) => [x * 0.205, y * 0.205]);
  const group = (x = 0, y = 0, r = 0.18) => [[x, y], ...circle(7, r, x, y)];
  const sector = (x, y) => [...circle(3, 0.084, x, y), ...circle(7, 0.255, x, y)];
  function make(k) {
    const xy = tr
      ? tri
      : gv
        ? [...group(-0.45, 0), ...group(0.45, 0)]
        : [...sector(-0.48, 0), ...sector(0.38, -0.05), ...sector(0.01, 0.46)];
    const N = gv ? 36 : 20,
      H = gv ? 0.7875 : tr ? 0.532 : 0.76;
    const v = gv ? [-0.35, 0.06, -0.12] : tr ? [-0.04, -0.02, -0.04] : [0.21, -0.05, -0.08];
    const a =
      k === 0
        ? tr
          ? [-0.56, 0.05, -0.49]
          : gv
            ? [-0.76, -0.02, -0.37]
            : [-0.85, 0.08, -0.13]
        : k === 2
          ? gv
            ? [-0.47, 0.02, -0.34]
            : tr
              ? [-0.2, 0.02, -0.22]
              : [-0.44, 0.01, -0.14]
          : v;
    const b =
      k === 0
        ? tr
          ? [0.56, -0.08, 0.48]
          : gv
            ? [0.78, 0.08, 0.41]
            : [0.82, -0.01, 0.14]
        : k === 2
          ? gv
            ? [-0.33, 0.08, 0.3]
            : tr
              ? [0.18, -0.04, 0.2]
              : [0.36, -0.02, 0.13]
          : [0.63, 0.01, 0.59];
    const L = dist(a, b),
      ax = b.map((x, i) => (x - a[i]) / L),
      n = 1.34,
      hits = [],
      sensors = [];
    const reach = (
      tr ? [0.156, 0.3, 0.228, 0.23] : gv ? [0.15, 0.25, 0.18, 0.19] : [0.174, 0.35, 0.238, 0.28]
    )[k];
    // Finite, constant-index direct-light model. Illustrative visibility radii, not yields.
    for (const [x, y] of xy)
      for (let i = 0; i < N; i++) {
        const p = [x, y, H * ((2 * i) / (N - 1) - 1)];
        sensors.push(p);
        let emit = 0;
        if (k === 0) {
          const along = ax.reduce((s, j, l) => s + j * (p[l] - a[l]), 0),
            rho = sqrt(max(0, dist(a, p) ** 2 - along ** 2));
          emit = along - rho / sqrt(n * n - 1);
          if (emit < 0 || emit > L) continue;
        }
        if (k === 2 && dist(p, b) < dist(p, a)) emit = L;
        const src = mix(a, b, emit / L),
          r = dist(p, src);
        if (r > reach) continue;
        const q = 0.07 + 0.93 * (1 - r / reach) ** 2.4;
        hits.push({ p, src, emit, time: emit + n * r, q, r: 5.8 * 1.2 * sqrt(q) });
      }
    hits.sort((a, b) => a.time - b.time);
    const end = max(k === 0 || k === 2 ? L : 0, ...hits.map((x) => x.time)),
      start = k === 0 || k === 2 ? add(a, ax, -0.31) : [a[0] - 0.56, 0.1, a[2] - 0.5];
    return { xy, H, hits, sensors, a, b, start, L, end };
  }
  function add(v, u, s) {
    return v.map((x, i) => x + u[i] * s);
  }
  function render(k, t, e) {
    const sc = size(),
      u = clamp01((t - 0.16) / 0.54) * e.end;
    for (const [x, y] of e.xy) seg([x, y, -e.H], [x, y, e.H], '#90caff42', 0.7);
    for (const p of e.sensors) point(p, 0.95, '#a1d7ff72');
    A.waterScale?.(e, tr ? '570 m' : gv ? '525 m' : '950 m');
    seg(e.start, mix(e.start, e.a, clamp01(t / 0.16)), '#ffce9e', 1.3, [4, 4]);
    if (t < 0.16) {
      point(mix(e.start, e.a, t / 0.16), 2.7, '#ffcb7e');
      return;
    }
    point(e.a, 2.6, white);
    if (k === 0 || k === 2) {
      const fraction = clamp01(u / e.L);
      ray(e.a, e.b, fraction, '#d3f3ff', 1.5);
      if (k === 2 && u >= e.L) point(e.b, 2.7, white);
    }
    if (k === 3) seg(e.a, mix(e.a, e.b, clamp01((t - 0.16) / 0.24)), '#ffce9e', 1.15, [4, 4]);
    for (const [i, hit] of e.hits.entries()) {
      if (u < hit.emit) continue;
      if (u < hit.time) {
        if (i % 2 === 0) {
          const q = mix(hit.src, hit.p, (u - hit.emit) / max(0.0001, hit.time - hit.emit));
          seg(hit.src, q, '#56e5ff79', 0.8);
          point(q, 1.4, '#adf7ff');
        }
        continue;
      }
      const r = 5.8 * sqrt(hit.q) * min(1.2, sc / 80);
      point(hit.p, r, hitColor(hit.time / e.end), true);
    }
  }
  return { eventNames, eventDesc, view, make, render, legend };
}
// Fixed observation planes, schematic sensor samples, no recorded events.
function mountLightStudy(sheet, id) {
  const box = document.createElement('div');
  box.className = 'ice-demo jn-demo light-four';
  sheet.append(box);
  box.innerHTML = `<div class="ice-line"><div class="filters"><label class="select"><select aria-label="演示通道"></select><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m3 6 5 5 5-5"/></svg></label><button data-play></button><button data-reset aria-label="从头播放">${nuGlyph('reset')}</button></div>
 <div class="ic-dots"><button data-ic-view="event" aria-label="事例演示" aria-pressed="true"></button><button data-ic-view="dom" aria-label="探测器构造" aria-pressed="false"></button></div></div>
 <div class="ice-stage"><canvas role="img"></canvas><div class="ice-key"><span>到光时间</span>早<i></i>晚<span class="charge"><b></b><b></b><b></b>相对电荷</span></div></div><div class="ic-caption" aria-live="polite"></div>`;
  const canvas = box.querySelector('canvas'),
    c = canvas.getContext('2d');
  const cyan = '#83e2ff',
    amber = '#ffd082',
    mint = '#83edd2',
    white = '#e5f5fc',
    soft = '#96b9d3',
    lineCol = '#5583a8',
    quiet = '#6087a65e';
  const sat = (x) => clamp(x, 0, 1),
    mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f),
    dst = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])),
    norm = (v) => v.map((x) => x / Math.hypot(...v)),
    dot = (a, b) => a.reduce((r, x, i) => r + x * b[i], 0),
    noise = (i) => {
      const n = sin(i * 153.187 + 9.46) * 8312.159;
      return n - Math.floor(n);
    };
  const colors = ['#ff7962', '#ffac62', '#ffd771', '#a6f2a0', '#68efcf', '#4ccefa', '#52abff'],
    color = (f) => colors[min(6, Math.floor(sat(f) * 7))];
  function line(a, b, col = lineCol, width = 1, dash = []) {
    c.strokeStyle = col;
    c.lineWidth = width;
    c.setLineDash(dash);
    c.beginPath();
    c.moveTo(...a);
    c.lineTo(...b);
    c.stroke();
    c.setLineDash([]);
  }
  function rect(x, y, w, h, fill, edge, r = 1) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (edge) {
      c.lineWidth = 0.85;
      c.strokeStyle = edge;
      c.stroke();
    }
  }
  function circle(p, r, col, edge) {
    if (!(r > 0)) return;
    c.beginPath();
    c.arc(...p, r, 0, PI * 2);
    if (col) {
      c.fillStyle = col;
      c.fill();
    }
    if (edge) {
      c.lineWidth = 1;
      c.strokeStyle = edge;
      c.stroke();
    }
  }
  function mark(p, r, col) {
    circle(p, r, col);
    if (r > 1.8) circle([p[0] - 0.23 * r, p[1] - 0.3 * r], r * 0.31, '#ffffff65');
  }
  function arrow(a, b, col = white, width = 1.6) {
    line(a, b, col, width);
    const d = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (const s of [-0.5, 0.5]) line(b, [b[0] - 6 * cos(d + s), b[1] - 6 * sin(d + s)], col, width);
  }
  function label(x, y, s, col = soft, align = 'center', sz = 12) {
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.font = `${sz}px system-ui,"Microsoft YaHei",sans-serif`;
    c.strokeStyle = '#081b30';
    c.lineWidth = 2.7;
    c.strokeText(s, x, y);
    c.fillStyle = col;
    c.fillText(s, x, y);
  }
  function pulse(x, y, r, t, col) {
    if (t < 0 || t >= 1) return;
    c.save();
    c.globalAlpha = (1 - t) * 0.8;
    circle([x, y], max(1, r * t), null, col);
    c.restore();
  }
  const api = {
    c,
    cyan,
    amber,
    mint,
    white,
    soft,
    lineCol,
    quiet,
    sat,
    mix,
    dst,
    norm,
    dot,
    noise,
    color,
    line,
    rect,
    circle,
    mark,
    arrow,
    label,
    pulse,
  };
  const scene =
    id === 'annie'
      ? nuAnnieScene(api)
      : id === 'nova'
        ? nuNovaScene(api)
        : nuSphereScene(api, id === 'tao');
  let evt;
  function paint(t) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    c.clearRect(0, 0, w, h);
    c.save();
    c.lineCap = 'round';
    c.lineJoin = 'round';
    const round = id === 'jp1' || id === 'tao',
      small = h < (round ? 0.84 : 0.735) * w;
    const fit = min(
      w / (round && !small ? 305 : 342),
      h / (small ? 166 : id === 'annie' ? 264 : round ? 304 : 310),
    );
    c.translate(w / 2, h / 2);
    c.scale(fit, fit);
    c.translate(-168, small ? -148 : round ? -145 : -148);
    scene.render(evt, t, small);
    c.restore();
  }
  return nuFixedPlayer(box, canvas, {
    station: id,
    events: scene.names,
    descriptions: scene.desc,
    legend: () => null,
    duration: 7600,
    init: (i) => {
      evt = scene.make(i);
    },
    paint,
  });
}
function nuAnnieScene(A) {
  const {
    c,
    cyan,
    amber,
    mint,
    white,
    soft,
    lineCol,
    quiet,
    sat,
    mix,
    dst,
    noise,
    line,
    rect,
    circle,
    mark,
    arrow,
    label,
    pulse,
  } = A;
  const names = ['μ 子带电流', '中子俘获', 'SANDI 测试', '穿入 μ 子'];
  const desc = [
    '水中 μ 子产生切伦科夫光，射程仪记录下游径迹。',
    '瞬发 μ 子信号之后，钆俘获中子产生延迟闪光。',
    'μ 子穿过水基液闪靶，增加近各向同性的闪烁光。',
    '入射 μ 子先触发前置反符合层，再穿过水罐。',
  ];
  // Longitudinal tank section; sample the two generator lines of a Cherenkov cone.
  function make(k) {
    const a = k === 3 ? [57, 174] : [88, 168],
      slope = k === 0 ? -0.245 : k === 1 ? -0.132 : -0.18;
    const at = (x) => a[1] + (x - a[0]) * slope;
    const hits = [],
      theta = Math.acos(1 / 1.334),
      angle = Math.atan(slope);
    for (let j = 0; j < 24; j++) {
      const x = max(a[0], 58) + ((206 - max(a[0], 58)) * (j + 0.1)) / 24,
        y = at(x),
        phi = angle + (j % 2 ? theta : -theta),
        u = cos(phi),
        v = sin(phi),
        r = min((212 - x) / u, ((v > 0 ? 221 : 75) - y) / v);
      hits.push({
        from: [x, y],
        to: [x + u * r, y + v * r],
        start: 0.09 + (0.36 * (x - a[0])) / (212 - a[0]),
        end: 0.09 + (0.36 * (x - a[0] + 1.334 * r * Math.cos(angle))) / (212 - a[0]),
        q: 1.1 + noise(j) * 2.2,
        col: cyan,
      });
    }
    if (k === 1 || k === 2) {
      const p = k === 1 ? [98, 162] : [133, at(133)];
      for (let j = 0; j < 19; j++) {
        const phi = ((j + 0.16) * 2 * PI) / 19,
          u = cos(phi),
          v = sin(phi),
          r = min(((u > 0 ? 212 : 57) - p[0]) / u, ((v > 0 ? 221 : 75) - p[1]) / v),
          s = k === 1 ? 0.745 : 0.27 + 0.08 * noise(j);
        hits.push({
          from: p,
          to: [p[0] + u * r, p[1] + v * r],
          start: s,
          end: s + (k === 1 ? 0.00127 : 0.0029) * r,
          q: 1.4 + noise(47 + j) * 1.64,
          col: amber,
        });
      }
    }
    return { k, a, at, hits };
  }
  function render({ k, a, at, hits }, t, small) {
    const y0 = small ? 93 : 75,
      y1 = small ? 203 : 221;
    const tr = (p) => [p[0], 148 + (p[1] - 148) * (small ? 0.75 : 1)];
    const titleY = small ? 79 : 37,
      foot = small ? 217 : 262;
    label(31, titleY, '反符合', soft, 'center', 11);
    label(134, titleY, '掺钆水罐', soft);
    label(270, titleY, '射程仪', soft);
    rect(57, y0, 155, y1 - y0, '#11446694', '#6498b4', 6);
    for (let i = 0; i < 21; i++) for (const y of [y0, y1]) circle([61 + i * 7.3, y], 1.65, '#85a7bd');
    for (let j = 1; j < 16; j++)
      for (const x of [57, 212]) circle([x, y0 + ((y1 - y0) * j) / 16], 1.6, '#85a7bd');
    for (let j = 0; j < 2; j++)
      for (let i = 0; i < 12; i++)
        rect(
          28 + j * 7,
          y0 + 3 + (i * (y1 - y0 - 6)) / 12,
          4,
          (y1 - y0 - 6) / 12 - 1,
          k === 3 && t > 0.045 && i === Math.floor(((at(28 + j * 7) - 75) * 12) / 146)
            ? amber
            : '#396380',
          null,
        );
    for (let i = 0; i < 11; i++) {
      const x = 230 + 8 * i;
      rect(x, y0 + 7, 4, y1 - y0 - 14, '#38516a');
      line([x + 5, y0 + 7], [x + 5, y1 - 7], quiet, 1.9);
      if (i < (k === 0 ? 7 : k === 1 ? 5 : 11) && t > 0.45 + (x + 5 - 212) / 450) {
        const y = tr([x, at(x)])[1];
        rect(x + 4, y - 3, 3, 6, mint);
      }
    }
    if (k === 2) {
      rect(115, tr([0, 127])[1], 39, small ? 33 : 44, '#e7b86826', amber, 4);
      label(134, tr([0, 114])[1], 'SANDI', amber, 'center', 10);
    }
    if (k !== 3) {
      line(tr([6, 168]), tr(mix([6, 168], a, sat(t / 0.09))), amber, 1.25, [4, 4]);
      label(15, tr(a)[1] - 10, 'νμ', amber);
    } else line(tr([7, at(7)]), tr([min(57, 7 + 556 * t), at(min(57, 7 + 556 * t))]), white, 1.6);
    if (t > 0.09) {
      const x = min(
        k === 0 ? 284 : k === 1 ? 270 : 319,
        a[0] + (212 - a[0]) * min(1, (t - 0.09) / 0.36) + max(0, t - 0.45) * 450,
      );
      arrow(tr(a), tr([x, at(x)]), white, 1.6);
      if (k !== 3) mark(tr(a), 3, white);
    }
    for (const h of hits) {
      if (t < h.start) continue;
      const p = tr(h.from),
        q = tr(h.to);
      if (t < h.end) {
        const z = mix(p, q, (t - h.start) / (h.end - h.start));
        line(p, z, h.col + '86', 0.88);
        circle(z, 1.4, h.col);
      } else {
        if (k === 1 && h.col === cyan && t > 0.71) c.globalAlpha = 0.26;
        mark(q, h.q, h.col);
        c.globalAlpha = 1;
      }
    }
    if (!small && k === 1)
      label(135, 57, t < 0.72 ? '瞬发光' : '钆俘获', t < 0.72 ? cyan : amber, 'center', 10);
    if (k === 1 && t > 0.74) {
      mark(tr([98, 162]), 3, amber);
      pulse(98, tr([98, 162])[1], 41, (t - 0.74) / 0.245, amber);
    }
    if (!small) {
      label(33, foot - 4, '束流', soft);
      arrow([54, foot - 4], [99, foot - 4], soft);
      label(
        205,
        foot - 4,
        k === 1 ? '黄 · 钆俘获' : k === 2 ? '黄 · 闪烁光' : k === 3 ? '黄 · 穿入标记' : '绿 · 径迹击中',
        k === 0 ? mint : amber,
      );
    }
  }
  return { names, desc, make, render };
}
function nuSphereScene(A, tao) {
  const {
    c,
    cyan,
    amber,
    mint,
    white,
    soft,
    quiet,
    lineCol,
    sat,
    mix,
    dst,
    norm,
    dot,
    noise,
    line,
    circle,
    mark,
    arrow,
    label,
    pulse,
  } = A;
  const names = tao
    ? ['逆 β · 钆俘获', '逆 β · 氢俘获', '中心 γ 标定', '宇宙线 μ 子']
    : ['反冲电子', '穿行 μ 子', 'γ 散射', '中子俘获'];
  const desc = tao
    ? [
        '正电子瞬发，随后钆俘获中子。时间间隔已压缩。',
        '氢俘获释放 2.2 MeV γ，形成延迟信号。',
        '中心标定源的光量与到光时间用于校准响应。',
        '顶部闪烁条与中央探测器同时响应。',
      ]
    : [
        '慢液闪中，方向性切伦科夫光先于大部分闪烁光到达。',
        'μ 子沿途发光，早到光保留径迹方向。',
        'γ 在不同位置散射，反冲电子激发闪烁光。',
        '氢核俘获中子，2.2 MeV γ 通过次级电子产生可见光。',
      ];
  const N = tao ? 196 : 60;
  const sensors = Array.from({ length: N }, (_, i) => {
    const z = 1 - (2 * (i + 0.5)) / N,
      r = sqrt(1 - z * z),
      a = i * PI * (3 - sqrt(5));
    return [r * cos(a), r * sin(a), z];
  });
  function make(k) {
    const ibd = tao && k < 2,
      mu = tao ? k === 3 : k === 1,
      dual = !tao && k < 2;
    const v = mu ? [-0.27, 0.04, 0.81] : tao && k === 2 ? [0, 0, 0] : [-0.22, 0.08, -0.1],
      b = mu ? [0.31, -0.08, -0.81] : [0.11, 0.07, 0.04],
      dir = norm(b.map((x, i) => x - v[i])),
      len = dst(v, b),
      delayed = [-0.18, 0.03, -0.04],
      hits = [];
    function hit(p, src, emit, prop, amplitude, col) {
      const d = dst(p, src);
      hits.push({
        p,
        src,
        emit,
        arr: emit + prop * d,
        r: Math.min(4.1, 1.06 + amplitude / (0.62 + d * 0.88)),
        col,
      });
    }
    sensors.forEach((p, i) => {
      const d = dst(p, v),
        a = dot(
          dir,
          p.map((x, j) => x - v[j]),
        );
      if (dual) {
        const rho = sqrt(max(0, d * d - a * a)),
          u = a - rho / sqrt(1.49 ** 2 - 1);
        if (u >= 0 && u <= len) hit(p, mix(v, b, u / len), 0.09 + u * 0.103, 0.153, 2.55, cyan);
      }
      if (!tao) {
        if (noise(i * 3 + 18 + k * 17) > (mu ? 0.56 : k === 3 ? 0.32 : 0.49)) return;
        const f = mu ? noise(i + 38) : k === 2 ? Math.floor(3 * noise(i + 38)) / 2 : 0,
          src = k === 2 ? mix(v, [0.32, -0.07, 0.28], f) : mix(v, b, f);
        hit(
          p,
          src,
          (dual ? 0.29 : 0.14) + 0.32 * noise(i + 67) + f * 0.135,
          0.157,
          1.55 + 1.6 * noise(i + 95),
          amber,
        );
      } else {
        const f = mu ? noise(i * 23 + 3) : 0,
          src = mix(v, b, f),
          p0 = noise(7 * i + 1);
        if (p0 < (mu ? 0.42 : ibd ? 0.27 : 0.19))
          hit(
            p,
            src,
            0.1 + f * 0.43 + 0.06 * noise(i + 42),
            ibd ? 0.158 : 0.234,
            1.65 + 1.75 * noise(i + 19),
            cyan,
          );
        if (ibd && noise(i + 188) < (k === 0 ? 0.325 : 0.163))
          hit(
            p,
            delayed,
            0.67 + 0.035 * noise(i + 319),
            0.168,
            (k === 0 ? 2.2 : 1.5) + noise(i + 59),
            amber,
          );
      }
    });
    return { v, b, hits, ibd, mu, dual, k, delayed };
  }
  function render(e, t, small) {
    const { v, b, hits, ibd, mu, dual, k, delayed } = e,
      R = small ? 70 : ibd ? 111 : mu ? 118 : 122,
      X = small ? 105 : 168,
      Y = small ? 148 : ibd ? 145 : 136,
      sc = R / 105;
    const project = (p) => [X + R * p[0], Y - R * p[2]],
      org = project(v),
      fin = project(b);
    circle([X, Y], R + 4 * sc, '#10375377', '#568aa9');
    circle([X, Y], R * 0.92, '#102a454d', tao ? '#ae8455' : '#728fa9');
    c.save();
    c.translate(X, Y);
    c.strokeStyle = '#769cbc46';
    c.lineWidth = 0.8;
    for (const u of [-0.6, 0, 0.6]) {
      c.beginPath();
      c.ellipse(0, R * u, R * sqrt(1 - u * u), R * 0.105, 0, 0, 2 * PI);
      c.stroke();
    }
    c.beginPath();
    c.ellipse(0, 0, R * 0.32, R, 0, 0, 2 * PI);
    c.stroke();
    c.restore();
    for (const p of sensors) {
      const [x, y] = project(p);
      if (tao) {
        c.fillStyle = p[1] > 0 ? '#779bb8aa' : '#5b7f994d';
        c.fillRect(x - 1, y - 1, 2, 2);
      } else circle([x, y], 1.95, p[1] > 0 ? '#92b8d4a6' : '#5b85985c');
    }
    if (tao && mu) {
      for (let i = 0; i < 12; i++)
        line(
          [X - 72 + i * 12, Y - R - 10],
          [X - 62 + i * 12, Y - R - 10],
          i === 4 && t > 0.06 ? mint : lineCol,
          3,
        );
    }
    if (ibd || (dual && !mu)) {
      line(
        [X - R - 15, Y + R * 0.35],
        mix([X - R - 15, Y + R * 0.35], org, sat(t / 0.09)),
        soft,
        1.2,
        [4, 4],
      );
    }
    if (mu) {
      if (t > 0.08) arrow(org, mix(org, fin, sat((t - 0.08) / (tao ? 0.43 : 0.18))), white, 1.65);
    } else if (dual && t > 0.09) arrow(org, mix(org, fin, sat((t - 0.09) / 0.07)), white, 1.65);
    if (t > 0.09) mark(org, 2.8, white);
    if (!tao && k === 2) {
      const steps = [v, mix(v, [0.32, -0.07, 0.28], 0.5), [0.32, -0.07, 0.28]];
      for (let j = 1; j < 3; j++) {
        const u = sat((t - 0.1 - 0.06 * (j - 1)) / 0.06);
        if (u) {
          line(project(steps[j - 1]), project(mix(steps[j - 1], steps[j], u)), white, 1, [2, 3]);
          if (u === 1) circle(project(steps[j]), 2.3, white);
        }
      }
    }
    if (ibd && t > 0.67) {
      pulse(...project(delayed), R * 0.96, (t - 0.67) / 0.25, amber);
      mark(project(delayed), 2.4, amber);
    }
    for (const [i, h] of hits.entries()) {
      if (t < h.emit) continue;
      const p = project(h.p),
        s = project(h.src);
      if (t < h.arr) {
        if (i % 3 === 0 || (dual && h.col === cyan)) {
          const q = mix(s, p, (t - h.emit) / (h.arr - h.emit));
          line(s, q, h.col + '82', 0.93);
          circle(q, 1.45, h.col);
        }
      } else if (h.col === cyan && ibd && t > 0.58) {
        c.save();
        c.globalAlpha = 0.35;
        circle(p, h.r * max(0.7, sc), null, cyan);
        c.restore();
      } else mark(p, h.r * max(0.7, sc), h.col);
    }
    const a = ibd ? '正电子' : dual ? '切伦科夫光' : '闪烁光',
      z = ibd ? (k ? '氢俘获' : '钆俘获') : dual ? '闪烁光' : '';
    function legend(x, y, text, col) {
      circle([x, y], 3, col);
      label(x + 9, y, text, col, 'left', 11.5);
    }
    if (small) {
      legend(208, z ? 131 : 148, a, tao || dual ? cyan : amber);
      if (z) legend(208, 161, z, amber);
    } else {
      legend(z ? 85 : 141, 276, a, tao || dual ? cyan : amber);
      if (z) legend(201, 276, z, amber);
    }
    if (ibd)
      label(
        small ? 250 : 168,
        small ? 190 : 13,
        t < 0.59 ? '瞬发' : t < 0.67 ? '中子慢化' : k ? '氢俘获 · 2.2 MeV' : '钆俘获 · 约 8 MeV',
        t < 0.59 ? cyan : amber,
        'center',
        11,
      );
    if (dual) {
      const early = hits.filter((h) => h.col === cyan && t >= h.arr);
      for (const h of early) circle(project(h.p), 3.8 * max(0.76, sc), null, cyan);
    }
  }
  return { names, desc, make, render };
}
function nuNovaScene(A) {
  const {
    c,
    cyan,
    amber,
    mint,
    white,
    soft,
    lineCol,
    quiet,
    sat,
    noise,
    line,
    rect,
    circle,
    mark,
    arrow,
    label,
  } = A;
  const names = ['νμ 带电流', 'νe 带电流', '中性流 π⁰', '贯穿 μ 子'];
  const desc = [
    'μ 子留下长径迹，顶点附近有短强子径迹。',
    '电子在顶点附近起簇，簇射沿束流方向展宽。',
    'π⁰ 衰变为两个 γ，转换后形成分离的电磁簇射。',
    '宇宙线 μ 子贯穿探测层，两个投影记录同一路径。',
  ];
  function make(k) {
    const pixels = new Map();
    function hit(x, y, z, q) {
      const v = z % 2,
        index = Math.round((v ? y : x) + 11);
      if (z < 0 || z > 83 || index < 0 || index > 22) return;
      const key = v + ':' + z + ':' + index;
      const h = pixels.get(key) || { v, z, index, q: 0 };
      h.q += q;
      pixels.set(key, h);
    }
    function shower(z0, dx, dy, length, seed) {
      for (let j = 0; j < length; j++) {
        const width = 0.36 + 0.068 * j,
          power = Math.sin((PI * (j + 0.7)) / (length + 1));
        for (let m = 0; m < 1 + Math.floor(power * 5); m++) {
          const d = seed + j * 37 + m;
          hit(
            (z0 - 12 + j) * dx + width * (noise(d) + noise(d + 3) - 1) * 2,
            (z0 - 12 + j) * dy + width * (noise(d + 8) + noise(d + 9) - 1) * 2,
            z0 + j,
            0.18 + 0.75 * power * noise(d + 5),
          );
        }
      }
    }
    if (k < 3) {
      for (let j = 0; j < 9; j++) hit(-0.52 * j, 0.35 * j, 12 + j, 0.62 + 0.13 * j);
      for (let j = 0; j < 6; j++) hit(0.43 * j, -0.24 * j, 12 + j, 0.63);
    }
    if (k === 0 || k === 3)
      for (let z = k === 3 ? 0 : 12; z < (k === 3 ? 84 : 77); z++)
        hit(
          (z - 12) * 0.11 - (k === 3 ? 3.4 : 0),
          -(z - 12) * 0.087 + (k === 3 ? 4 : 0),
          z,
          0.63 + 0.19 * noise(z) + (k === 0 && z > 71 ? 0.16 * (z - 71) : 0),
        );
    if (k === 1) shower(12, 0.082, 0.057, 42, 29);
    if (k === 2) {
      shower(18, 0.18, 0.11, 29, 64);
      shower(22, -0.141, -0.24, 24, 57);
    }
    const hits = [...pixels.values()].sort((a, b) => a.z - b.z);
    return { k, hits, last: hits.at(-1).z };
  }
  function render({ k, hits, last }, t, small) {
    const step = small ? 2.48 : 4.62,
      dx = 6.75,
      L = 29,
      H = step * 23,
      top = small ? 83 : 24,
      gap = small ? 16 : 30;
    for (let v = 0; v < 2; v++) {
      const y = top + v * (H + gap);
      rect(L, y, 42 * dx, H, '#0b2138', lineCol);
      for (let j = 1; j < 42; j++)
        line([L + j * dx, y], [L + j * dx, y + H], j % 6 === 0 ? '#45708d85' : '#29496185', 0.65);
      for (let j = 1; j < 23; j++)
        line([L, y + j * step], [L + 42 * dx, y + j * step], '#2e52666b', 0.55);
      label(L - 10, y + H / 2, v ? 'y' : 'x', cyan, 'center', 13);
      label(L, y - 8, v ? '侧视 · y–z' : '俯视 · x–z', soft, 'left', small ? 10 : 11);
      if (k !== 3) {
        const x = L + 6 * dx;
        line([L, y + H / 2], [L + 6 * dx * sat(t / 0.126), y + H / 2], amber, 1.5, [3, 3]);
        if (t >= 0.126) circle([x, y + H / 2], 2.4, amber);
      }
      for (const p of hits) {
        if (
          p.v !== v ||
          t < (k === 3 ? 0 : 0.126) + (0.76 * (p.z - (k === 3 ? 0 : 12))) / (last - (k === 3 ? 0 : 12))
        )
          continue;
        const x = L + Math.floor(p.z / 2) * dx,
          yy = y + (22 - p.index) * step;
        rect(
          x + 0.5,
          yy + 0.22,
          dx - 1,
          step - 0.43,
          p.q < 0.48 ? '#74accb' : p.q < 1.02 ? cyan : p.q < 1.55 ? amber : '#ff806a',
          null,
          0.47,
        );
      }
    }
    if (!small) {
      label(30, 285, '沉积能量', soft, 'left', 11);
      ['#74accb', cyan, amber, '#ff806a'].forEach((col, i) => rect(91 + 14 * i, 281, 12, 8, col));
      label(204, 285, '束流', soft, 'left', 11);
      arrow([238, 285], [302, 285], mint);
      label(315, 285, 'z', mint);
    }
  }
  return { names, desc, make, render };
}
function mountAstroStudy(sheet, id) {
  const box = document.createElement('div');
  box.className = 'ice-demo jn-demo astro-four';
  sheet.append(box);
  box.innerHTML = `<div class="ice-line"><div class="filters"><label class="select"><select aria-label="演示通道"></select><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m3 6 5 5 5-5"/></svg></label><button data-play></button><button data-reset aria-label="从头播放">${nuGlyph('reset')}</button></div>
 <div class="ic-dots"><button data-ic-view="event" aria-label="事例演示" aria-pressed="true"></button><button data-ic-view="dom" aria-label="探测器构造" aria-pressed="false"></button></div></div>
 <div class="ice-stage"><canvas role="img"></canvas><div class="ice-key"><span>到光时间</span>早<i></i>晚<span class="charge"><b></b><b></b><b></b>相对电荷</span></div></div><div class="ic-caption" aria-live="polite"></div>`;
  const canvas = box.querySelector('canvas'),
    c = canvas.getContext('2d');
  const cyan = '#83e2ff',
    amber = '#ffd082',
    mint = '#83edd2',
    white = '#e5f5fc',
    soft = '#96b9d3',
    lineCol = '#5583a8',
    quiet = '#6087a65e';
  const sat = (x) => clamp(x, 0, 1),
    mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f),
    dst = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])),
    norm = (v) => v.map((x) => x / Math.hypot(...v)),
    dot = (a, b) => a.reduce((r, x, i) => r + x * b[i], 0),
    noise = (i) => {
      const n = sin(i * 153.187 + 9.46) * 8312.159;
      return n - Math.floor(n);
    };
  const colors = ['#ff7962', '#ffac62', '#ffd771', '#a6f2a0', '#68efcf', '#4ccefa', '#52abff'],
    color = (f) => colors[min(6, Math.floor(sat(f) * 7))];
  function line(a, b, col = lineCol, width = 1, dash = []) {
    c.strokeStyle = col;
    c.lineWidth = width;
    c.setLineDash(dash);
    c.beginPath();
    c.moveTo(...a);
    c.lineTo(...b);
    c.stroke();
    c.setLineDash([]);
  }
  function rect(x, y, w, h, fill, edge, r = 1) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (edge) {
      c.lineWidth = 0.85;
      c.strokeStyle = edge;
      c.stroke();
    }
  }
  function circle(p, r, col, edge) {
    if (!(r > 0)) return;
    c.beginPath();
    c.arc(...p, r, 0, PI * 2);
    if (col) {
      c.fillStyle = col;
      c.fill();
    }
    if (edge) {
      c.lineWidth = 1;
      c.strokeStyle = edge;
      c.stroke();
    }
  }
  function mark(p, r, col) {
    circle(p, r, col);
    if (r > 1.8) circle([p[0] - 0.23 * r, p[1] - 0.3 * r], r * 0.31, '#ffffff65');
  }
  function arrow(a, b, col = white, width = 1.6) {
    line(a, b, col, width);
    const d = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (const s of [-0.5, 0.5]) line(b, [b[0] - 6 * cos(d + s), b[1] - 6 * sin(d + s)], col, width);
  }
  function label(x, y, s, col = soft, align = 'center', sz = 12) {
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.font = `${sz}px system-ui,"Microsoft YaHei",sans-serif`;
    c.strokeStyle = '#081b30';
    c.lineWidth = 2.7;
    c.strokeText(s, x, y);
    c.fillStyle = col;
    c.fillText(s, x, y);
  }
  function pulse(x, y, r, t, col) {
    if (t < 0 || t >= 1) return;
    c.save();
    c.globalAlpha = (1 - t) * 0.8;
    circle([x, y], max(1, r * t), null, col);
    c.restore();
  }
  // Signal paths are schematic. Waveforms are dimensionless examples, not acquired traces.
  const series = {
    rng: [
      ['冰内级联', '相控触发', '深孔标定', '空气簇射'],
      [
        '冰内级联发出的 Askaryan 脉冲依次到达三个孔。',
        '补偿相对时延后，主串四路脉冲相干叠加。',
        '辅助串发射已知脉冲，用接收时差校准各通道。',
        '朝上的浅层天线标记下行宇宙线簇射。',
      ],
    ],
    grd: [
      ['掠地 τ · 强子', '掠地 τ · 电子', '下行宇宙线', '多站定向'],
      [
        'τ 逸出岩层后衰变，强子引发空气簇射。',
        'τ 衰变产生的电子引发电磁簇射。',
        '下行宇宙线形成的射电足迹扫过原型阵列。',
        '由多站脉冲时差拟合波前法向在地面的投影。',
      ],
    ],
    ig2: [
      ['冰内 μ 子', '电子级联', '地表反符合', '冰内射电'],
      [
        '沿 μ 子径迹产生的切伦科夫光跨串到达。',
        '紧凑级联照亮邻近的光学模块。',
        '地表先记录空气簇射，伴随 μ 子随后穿入冰内。',
        '超高能级联产生射电脉冲，由射电站独立记录。',
      ],
    ],
    hnt: [
      ['跨串径迹', '单级联', 'τ 双级联', 'LED 刻度'],
      [
        '早到的切伦科夫光约束 μ 子方向。',
        '强子级联的到光时间随传播距离增加。',
        '两处分离的亮区对应 τ 的产生和衰变。',
        '南海样机配置：比较四个接收单元的脉冲到时。',
      ],
    ],
  };
  const [names, descriptions] = series[id],
    gen = id === 'ig2';
  let channel = 0,
    ev;
  const assembly = (i) => Number(gen || id === 'hnt' ? i === 3 : id === 'grd' && i >= 2);
  const trace = (x, y, L, ph, peaks, amp, col) => {
    line([x, y], [x + L, y], quiet, 0.8);
    c.beginPath();
    for (let j = 0; j <= L * ph; j++) {
      let v = 0.04 * sin(j * 0.59 + y) + 0.024 * sin(j * 1.55);
      for (const d of peaks) {
        const u = (j / L - d) * 41;
        v += u * Math.exp(0.5 - 0.5 * u * u);
      }
      const a = x + j,
        b = y - v * amp;
      if (!j) c.moveTo(a, b);
      else c.lineTo(a, b);
    }
    c.strokeStyle = col;
    c.lineWidth = 1.25;
    c.stroke();
  };
  function radio(t, H) {
    const beam = !gen && channel === 1,
      cal = !gen && channel === 2,
      air = !gen && channel === 3;
    const top = air ? max(42, H * 0.24) : max(29, H * 0.115),
      base = H * 0.665;
    rect(12, top, 312, base - top + 8, '#15426985', null, 4);
    line([13, top], [323, top], cyan, 1.45);
    for (let j = 1; j <= 4; j++) {
      c.beginPath();
      c.moveTo(13, top + j * 6);
      c.bezierCurveTo(130, top + j * 4, 216, top + j * 7, 322, top + j * 6);
      c.strokeStyle = '#6498b435';
      c.stroke();
    }
    const cols = cal ? [43, 179, 287] : gen ? [145, 213, 279] : [151, 220, 289],
      source = cal ? [43, base - 7] : air ? [26, 10] : [46, base + 3];
    const levels = (i) =>
      gen
        ? i === 1
          ? [0.18, 0.52, 0.72, 0.81, 0.9, 1]
          : [0.55, 0.83, 1]
        : i === 1
          ? [0.1, 0.27, 0.45, 0.56, 0.65, 0.76, 0.84, 0.92, 1]
          : [0.45, 0.73, 1];
    const tip = air ? [108, top * 0.69] : cal ? source : [78, base - 48];
    const ends = air
      ? cols.map((x) => [x, top - 4])
      : beam
        ? [0, 1, 2, 3].map((i) => [220, base - i * 0.08 * (base - top)])
        : cols
            .map((x, i) => [x, top + (base - top) * levels(i).at(i === 1 ? -1 : -2)])
            .slice(cal ? 1 : 0);
    const d = ends.map((q) => dst(q, air ? tip : source)),
      t0 = air ? 0.26 : 0.2,
      times = d.map((v) => t0 + (0.42 * v) / max(...d));
    for (const [i, x] of cols.entries()) {
      line([x, top + 1], [x, base], lineCol, 1.2);
      for (const y of levels(i)) rect(x - 2.4, top + (base - top) * y - 2.5, 4.8, 5, soft, null, 1);
      for (let j = 0; j < 3; j++) {
        const a = x - 13 + j * 13;
        line([a - 5, top - 4], [a + 5, top - 4], mint, 1.6);
        line([a, top - 7], [a, top], mint);
      }
    }
    if (air || gen) label(220, top - 17, air ? '浅层天线' : '射电站', soft, 'center', 11.8);
    else cols.forEach((x, i) => label(x, top - 17, i === 1 ? '主串' : '辅助串', soft, 'center', 11.8));
    if (!cal) {
      const p = air ? source : [16, base + 9];
      if (!air) line(p, mix(p, source, sat(t / 0.14)), amber, 1.5, [4, 3]);
      if (t > 0.14) arrow(source, mix(source, tip, sat((t - 0.14) / 0.1)), white, 1.45);
      label(air ? 88 : 23, air ? 11 : base - 17, air ? '宇宙线' : 'ν', amber);
    }
    if (t > 0.14 && !air) {
      mark(source, 3.5, amber);
      pulse(...source, 16, (t - 0.14) / 0.18, amber);
    }
    if (cal) label(43, base - 27, '标定源', amber);
    if (!cal && !air && t > 0.19) label(74, base - 61, '级联', white);
    if (beam) for (let i = 0; i < 4; i++) mark(ends[i], 2.45, mint);
    for (const [i, q] of ends.entries()) {
      const a = air ? tip : source,
        u = sat((t - t0) / (times[i] - t0));
      if (!u) continue;
      const p = mix(a, q, u);
      line(a, p, cyan + '88', 1.1);
      mark(p, u === 1 ? 3.4 : 2.35, u === 1 ? amber : cyan);
      if (!air && u === 1) pulse(...q, 10, (t - times[i]) / 0.11, cyan);
    }
    const y0 = H * 0.766,
      step = (H * 0.179) / max(1, ends.length - 1);
    if (beam) {
      const f = sat((t - 0.73) / 0.11),
        lo = min(...times),
        span = max(...times) - lo;
      for (let i = 0; i < 4; i++) {
        const y = y0 + i * H * 0.058;
        label(14, y, `V${i + 1}`, soft, 'left', 10);
        trace(
          35,
          y,
          148,
          t < times[i] ? 0 : sat((t - times[i]) / 0.09),
          [0.5 + ((times[i] - lo) / max(0.00001, span) - 0.5) * 0.38 * (1 - f)],
          min(6, H * 0.023),
          cyan,
        );
      }
      label(254, y0, '延时求和', amber, 'center', 11);
      trace(198, y0 + H * 0.104, 116, sat((t - 0.81) / 0.17), [0.5], H * 0.068, amber);
    } else
      for (const [i, q] of ends.entries()) {
        const y = y0 + step * i;
        label(16, y, (air ? '浅层 ' : cal ? '接收 ' : '孔 ') + (i + 1), soft, 'left', 10.7);
        trace(65, y, 245, sat(t), [times[i]], min(step * 0.38, 12), i === 1 ? mint : cyan);
      }
  }
  function mountain(t, H) {
    const down = channel >= 2,
      elec = channel === 1,
      plan = channel === 3;
    if (plan) {
      const sx = 0.91,
        sy = -0.414,
        pts = [];
      for (let j = 0; j < 9; j++)
        for (let i = 0; i < 15; i++) {
          const x = 25 + i * 20.5,
            y = H * (0.17 + j * 0.086),
            r = Math.hypot((x - 163) / 156, (y - H * 0.51) / (H * 0.39));
          if (r > 1) continue;
          pts.push([x, y]);
        }
      const time = ([x, y]) =>
        0.12 + (0.65 * ((x - 21) * sx + (y - H * 0.9) * sy)) / (296 * sx - H * 0.78 * sy);
      for (const p of pts) {
        const u = t - time(p);
        mark(p, u > 0 ? 3.2 : 1.85, u > 0 ? color(time(p)) : lineCol);
        if (u > 0) pulse(...p, 7, u / 0.085, cyan);
      }
      c.save();
      c.beginPath();
      c.rect(12, H * 0.125, 312, H * 0.76);
      c.clip();
      for (let j = 0; j < 3; j++) {
        const s = ((t - 0.12 - j * 0.034) / 0.65) * (296 * sx - H * 0.78 * sy),
          x = 21 + s * sx,
          y = H * 0.9 + s * sy;
        line([x + sy * 420, y - sx * 420], [x - sy * 420, y + sx * 420], cyan + '88', 1.45);
      }
      c.restore();
      if (t > 0.67)
        arrow(
          [80, H * 0.51 + 40],
          mix([80, H * 0.51 + 40], [256, H * 0.51 - 40], sat((t - 0.67) / 0.26)),
          white,
          2,
        );
      label(15, 13, '俯视 · 站点到时', soft, 'left');
      label(158, H - 13, '早', amber);
      for (let i = 0; i < 7; i++) rect(176 + i * 14, H - 17, 13, 7, color(i / 6));
      label(288, H - 13, '晚', cyan);
      return;
    }
    const ridge = (x) =>
      H * (down ? 0.82 + 0.034 * sin(x * 0.041) : 0.87 - 0.00199 * (x - 139) + 0.017 * sin(x * 0.049));
    c.beginPath();
    c.moveTo(10, H - 16);
    if (!down) {
      c.lineTo(10, H * 0.25);
      c.lineTo(42, H * 0.12);
      c.lineTo(78, H * 0.4);
      c.lineTo(124, H * 0.89);
    }
    for (let x = down ? 10 : 126; x <= 326; x += 2) c.lineTo(x, ridge(x));
    c.lineTo(326, H - 16);
    c.closePath();
    c.fillStyle = '#1b4146';
    c.fill();
    c.strokeStyle = '#6aabaa';
    c.lineWidth = 1;
    c.stroke();
    const src = down ? [25, H * 0.14] : [13, H * 0.66],
      v = down ? [66, H * 0.25] : [47, H * 0.59],
      out = [88, H * 0.54],
      a = down ? v : elec ? [138, H * 0.45] : [121, H * 0.5],
      end = down ? [253, H * 0.82] : elec ? [294, H * 0.345] : [302, H * 0.39];
    const seg = (p, q, b, e, col, ds = []) => {
      if (t > b) line(p, mix(p, q, sat((t - b) / (e - b))), col, 1.85, ds);
    };
    seg(src, v, 0, 0.15, amber, down ? [] : [4, 3]);
    label(27, down ? H * 0.081 : H * 0.74, down ? '宇宙线' : 'ντ', amber);
    if (!down) {
      seg(v, a, 0.15, 0.36, mint);
      if (t > 0.15) {
        mark(v, 3.1, amber);
        label(88, H * 0.435, 'τ', mint);
      }
      if (t > 0.36) label(a[0] + 4, a[1] - 18, elec ? 'e⁻' : '强子', white);
    }
    if (!down) {
      label(231, H * 0.13, '空气簇射', soft);
      if (t > 0.54) label(279, H * 0.71, '射电足迹', amber);
    }
    const begin = down ? 0.15 : 0.36,
      tip = sat((t - begin) / 0.34);
    if (t > begin) {
      mark(a, 3.25, white);
      const spread = elec ? 0.056 : 0.097;
      for (let j = 0; j < (elec ? 21 : 32); j++) {
        let p = a;
        const r = 0.56 + 0.44 * noise(j + 1);
        for (let b = 1; b <= 22; b++) {
          const u = min(b / 22, tip, r),
            q = mix(a, end, u);
          q[1] += H * spread * sin(u * PI * 0.92) * (noise(j + 12) * 1.7 - 0.85 + 0.16 * sin(j + b));
          line(p, q, elec ? '#87d5ff99' : j % 4 ? '#f2d09e88' : '#88ddffa0', 0.8);
          p = q;
          if (u >= tip || u >= r) break;
        }
      }
    }
    const emit = mix(a, end, 0.4);
    for (let j = 0; j < 13; j++) {
      const x = down ? 76 + j * 20 : 158 + j * 13.4,
        y = ridge(x) - 3;
      const at = begin + 0.16 + dst(emit, [x, y - 12]) / max(465, H * 1.56),
        lit = abs(x - (down ? 250 : elec ? 293 : 297)) < (down ? 65 : 45);
      const u = sat((t - begin - 0.16) / (at - begin - 0.16));
      if (lit && u > 0) line(emit, mix(emit, [x, y - 12], u), '#7edbff74', 1.05);
      const col = lit && t >= at ? amber : soft;
      line([x, y], [x, y - 11], col, 1.1);
      line([x - 4, y - 12], [x + 4, y - 12], col, 1.3);
      if (col === amber) mark([x, y - 12], 3.4, col);
    }
    if (down) label(170, H - 10, '原型阵列 · 下行本底', soft, 'center', 11);
    else {
      label(56, H - 10, '岩层出射', mint, 'center', 11);
      label(271, H - 10, '山坡阵列', soft, 'center', 11);
    }
  }
  function opticalData(k) {
    const veto = gen && k === 2,
      tau = !gen && k === 2,
      track = k === 0 || veto;
    const v = veto
      ? [-0.58, 0.05, 0.94]
      : k === 0
        ? [-0.75, 0.08, -0.62]
        : tau
          ? [-0.34, 0.04, -0.28]
          : [0.06, 0.03, 0.025];
    const b = veto ? [0.67, -0.15, -0.9] : tau ? [0.35, -0.05, 0.34] : [0.81, -0.14, 0.6],
      L = dst(v, b),
      ax = norm(b.map((x, i) => x - v[i])),
      n = gen ? 1.32 : 1.34;
    const xy = [],
      dots = [],
      hits = [];
    if (gen) {
      for (let i = 0; i < 43; i++) {
        const a = i * 2.39996,
          r = 0.93 * sqrt((i + 0.5) / 43);
        xy.push([r * cos(a), r * sin(a)]);
      }
    } else for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) xy.push([i * 0.25, j * 0.292]);
    const h = gen ? 0.79 : 0.69;
    for (const [x, y] of xy)
      for (let j = 0; j < 24; j++) {
        const p = [x, y, h * ((2 * j) / 23 - 1)];
        dots.push(p);
        let from = v,
          emit = 0;
        if (track) {
          const d = p.map((a, i) => a - v[i]),
            u = dot(d, ax),
            rho = sqrt(max(0, dot(d, d) - u * u));
          emit = u - rho / sqrt(n * n - 1);
          if (emit < 0 || emit > L) continue;
          from = mix(v, b, emit / L);
        } else if (tau && dst(p, b) < dst(p, v)) {
          from = b;
          emit = L;
        }
        const r = dst(from, p),
          reach = track ? (gen ? 0.275 : 0.225) : tau ? 0.255 : gen ? 0.38 : 0.315;
        if (r > reach) continue;
        hits.push({ p, from, emit, time: emit + n * r, q: 0.085 + 0.91 * (1 - r / reach) ** 1.7 });
      }
    hits.sort((a, b) => a.time - b.time);
    return {
      v,
      b,
      L,
      h,
      xy,
      dots,
      hits,
      track,
      veto,
      tau,
      end: max(track || tau ? L : 0, ...hits.map((p) => p.time)),
    };
  }
  function optical(t, H) {
    const { v, b, L, h, xy, dots, hits, track, veto, tau, end } = ev;
    const angle = (gen ? [0.32, 0.48, 0.26] : [0.34, 0.43, 0.24])[channel],
      tilt = (gen ? [0.28, 0.41, 0.19] : [0.24, 0.43, 0.26])[channel];
    const proj = ([x, y, z]) => [
      x * cos(angle) - y * sin(angle),
      (x * sin(angle) + y * cos(angle)) * sin(tilt) - z * cos(tilt),
    ];
    const start = veto
      ? [-0.78, 0.09, 1.32]
      : track
        ? [-0.95, 0.105, -0.775]
        : tau
          ? [-0.91, 0.11, -0.76]
          : [-0.85, 0.13, -0.62];
    const [s, X, Y] = nuFrame(
      336,
      H - 22,
      [
        ...xy.flatMap(([x, y]) => [
          [x, y, -h],
          [x, y, h],
        ]),
        start,
        v,
        b,
      ],
      proj,
      [0.058, 0.058, 0.066, 0.04],
    );
    const Q = (p) => {
      const [x, y] = proj(p);
      return [X + s * x, Y + s * y];
    };
    for (const [x, y] of xy) {
      line(Q([x, y, -h]), Q([x, y, h]), '#81bfeb40', 0.76);
      if (!gen) mark(Q([x, y, h]), 1.9, '#c6a364');
    }
    for (const p of dots) circle(Q(p), H < 200 ? 0.73 : 1.04, '#91cef078');
    const at = veto ? 0.25 : 0.14,
      u = sat((t - at) / 0.71) * end;
    if (veto) {
      const y = H * 0.124;
      for (let j = 0; j < 11; j++) {
        const x = 33 + 27 * j;
        rect(x, y, 13, 4, t > 0.075 + 0.012 * j && j < 5 ? amber : soft, null, 1);
      }
      label(319, y - 10, '地表', mint, 'right', 11);
      const q = Q(v);
      line([q[0] - 19, 13], mix([q[0] - 19, 13], q, sat(t / at)), amber, 1.8);
    } else line(Q(start), Q(mix(start, v, sat(t / at))), amber, 1.3, [4, 3]);
    if (t > at) {
      mark(Q(v), 2.6, white);
      if (track || tau) arrow(Q(v), Q(mix(v, b, sat(u / L))), white, 1.55);
      if (tau && u >= L) mark(Q(b), 3.1, white);
    }
    for (const [i, p] of hits.entries()) {
      if (t < at || u < p.emit) continue;
      if (u < p.time) {
        if (i % 3 === 0) {
          const q = Q(mix(p.from, p.p, (u - p.emit) / max(0.0001, p.time - p.emit)));
          line(Q(p.from), q, '#93edff75', 0.8);
          mark(q, 1.4, cyan);
        }
      } else mark(Q(p.p), min(5.4, 3.25 + s * 0.015) * sqrt(p.q), color(p.time / end));
    }
    label(19, H - 9, '早', soft, 'left', 11);
    for (let i = 0; i < 7; i++) rect(40 + 10 * i, H - 12, 9, 6, color(i / 6));
    label(122, H - 9, '晚', soft, 'center', 11);
    [1.4, 2.3, 3.4].forEach((r, i) => circle([209 + 10 * i, H - 9], r, soft));
    label(243, H - 9, '相对电荷', soft, 'left', 11);
  }
  function calibration(t, H) {
    const a = [53, H * 0.46];
    label(53, H * 0.46 - 21, 'LED', amber);
    mark(a, 6, amber);
    pulse(...a, 39, (t - 0.06) / 0.31, amber);
    for (let j = 0; j < 4; j++) {
      const p = [147 + j * 42, H * [0.19, 0.56, 0.32, 0.7][j]],
        u = dst(a, p),
        at = 0.08 + (0.58 * u) / 268,
        f = sat((t - 0.08) / (at - 0.08));
      line(p, [p[0], H * 0.81], lineCol);
      line(a, mix(a, p, f), amber, 1.2, [4, 2]);
      mark(mix(a, p, f), 2.5, amber);
      circle(p, 8, '#183b56', cyan);
      mark(p, 5, t >= at ? cyan : lineCol);
      label(p[0], p[1] - 18, 'OM ' + (j + 1), soft, 'center', 11);
      if (t >= at) pulse(...p, 19, (t - at) / 0.15, cyan);
      trace(12 + j * 81, H * 0.908, 72, sat(t), [at], H * 0.049, cyan);
      label(48 + j * 81, H * 0.82, `OM ${j + 1}`, soft, 'center', 10.5);
    }
  }
  function paint(t) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    // The first paint can precede ResizeObserver. Never render with the previous backing store.
    const ratio = min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    const H = clamp((h * 336) / w, 170, 419),
      f = min(w / 336, h / H);
    c.clearRect(0, 0, w, h);
    c.save();
    c.translate((w - 336 * f) / 2, (h - H * f) / 2);
    c.scale(f, f);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    if (id === 'rng' || (gen && channel === 3)) radio(t, H);
    else if (id === 'grd') mountain(t, H);
    else if (!gen && channel === 3) calibration(t, H);
    else optical(t, H);
    c.restore();
  }
  return nuFixedPlayer(box, canvas, {
    station: id,
    events: names,
    descriptions,
    assembly,
    legend: () => null,
    duration: 7200,
    init(i) {
      channel = i;
      ev = (gen || id === 'hnt') && i < 3 ? opticalData(i) : null;
    },
    paint,
  });
}
function mountNewStudy(sheet, id) {
  const box = document.createElement('div');
  box.className = 'ice-demo jn-demo nu-eight';
  sheet.append(box);
  box.innerHTML = `<div class="ice-line"><div class="filters"><label class="select"><select aria-label="演示通道"></select><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><path d="m3 6 5 5 5-5"/></svg></label><button data-play></button><button data-reset aria-label="从头播放">${nuGlyph('reset')}</button></div>
 <div class="ic-dots"><button data-ic-view="event" aria-label="事例演示" aria-pressed="true"></button><button data-ic-view="dom" aria-label="探测器构造" aria-pressed="false"></button></div></div>
 <div class="ice-stage"><canvas role="img"></canvas><div class="ice-key"><span>到光时间</span>早<i></i>晚<span class="charge"><b></b><b></b><b></b>相对电荷</span></div></div><div class="ic-caption" aria-live="polite"></div>`;
  const canvas = box.querySelector('canvas'),
    c = canvas.getContext('2d');
  const cyan = '#83e2ff',
    amber = '#ffd082',
    mint = '#83edd2',
    white = '#e5f5fc',
    soft = '#96b9d3',
    lineCol = '#5583a8',
    quiet = '#6087a65e';
  const sat = (x) => clamp(x, 0, 1),
    mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f),
    dst = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])),
    norm = (v) => v.map((x) => x / Math.hypot(...v)),
    dot = (a, b) => a.reduce((r, x, i) => r + x * b[i], 0),
    noise = (i) => {
      const n = sin(i * 153.187 + 9.46) * 8312.159;
      return n - Math.floor(n);
    };
  const colors = ['#ff7962', '#ffac62', '#ffd771', '#a6f2a0', '#68efcf', '#4ccefa', '#52abff'],
    color = (f) => colors[min(6, Math.floor(sat(f) * 7))];
  function line(a, b, col = lineCol, width = 1, dash = []) {
    c.strokeStyle = col;
    c.lineWidth = width;
    c.setLineDash(dash);
    c.beginPath();
    c.moveTo(...a);
    c.lineTo(...b);
    c.stroke();
    c.setLineDash([]);
  }
  function rect(x, y, w, h, fill, edge, r = 1) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (edge) {
      c.lineWidth = 0.85;
      c.strokeStyle = edge;
      c.stroke();
    }
  }
  function circle(p, r, col, edge) {
    if (!(r > 0)) return;
    c.beginPath();
    c.arc(...p, r, 0, PI * 2);
    if (col) {
      c.fillStyle = col;
      c.fill();
    }
    if (edge) {
      c.lineWidth = 1;
      c.strokeStyle = edge;
      c.stroke();
    }
  }
  function mark(p, r, col) {
    circle(p, r, col);
    if (r > 1.8) circle([p[0] - 0.23 * r, p[1] - 0.3 * r], r * 0.31, '#ffffff65');
  }
  function arrow(a, b, col = white, width = 1.6) {
    line(a, b, col, width);
    const d = Math.atan2(b[1] - a[1], b[0] - a[0]);
    for (const s of [-0.5, 0.5]) line(b, [b[0] - 6 * cos(d + s), b[1] - 6 * sin(d + s)], col, width);
  }
  function label(x, y, s, col = soft, align = 'center', sz = 12) {
    c.textAlign = align;
    c.textBaseline = 'middle';
    c.font = `${sz}px system-ui,"Microsoft YaHei",sans-serif`;
    c.strokeStyle = '#081b30';
    c.lineWidth = 2.7;
    c.strokeText(s, x, y);
    c.fillStyle = col;
    c.fillText(s, x, y);
  }
  function pulse(x, y, r, t, col) {
    if (t < 0 || t >= 1) return;
    c.save();
    c.globalAlpha = (1 - t) * 0.8;
    circle([x, y], max(1, r * t), null, col);
    c.restore();
  }
  const sets = {
    nx27: [
      ['双电子候选', '单电子本底', '双点沉积', '电致发光'],
      [
        '两条电子径迹的末端电离增强，形成双端亮斑。',
        '单电子通常只有一个高电离末端。',
        'γ 在两个分离位置沉积能量，可由径迹图分辨。',
        '初级光定时，漂移电子进入强场区后发出次级光。',
      ],
    ],
    le27: [
      ['局域沉积', '跨晶体散射', '液氩反符合', '表面事例'],
      [
        '双电子在同一锗晶体内形成局域沉积。',
        'γ 在两只锗晶体中先后沉积能量。',
        '伴随的氩闪烁光标记锗外能量沉积。',
        '近表面电荷收集可产生不同的脉冲形状。',
      ],
    ],
    co27: [
      ['瞬发 νμ', '延迟 νe', '延迟 ν̄μ', '电子反冲'],
      [
        'π⁺ 静止衰变产生 νμ，核反冲激发晶体闪烁。',
        'μ⁺ 衰变产生 νe，锗核反冲形成电离信号。',
        'μ⁺ 衰变产生反 μ 中微子，氩核反冲激发闪烁。',
        '电子反冲是低能闪烁测量的一类本底。',
      ],
    ],
    fa27: [
      ['电子簇射', 'μ 子长径迹', 'τ 衰变折点', '中性流顶点'],
      [
        '逐层重建顶点起始的电磁簇射。',
        '用穿过多层钨板的长径迹识别 μ 子。',
        '短母径迹在次级顶点改变方向，示意单叉衰变。',
        '顶点处有强子径迹，出射中微子不留带电径迹。',
      ],
    ],
    sn27: [
      ['太阳 ν 散射', '逆 β 衰变', '掺碲双 β', '贯穿 μ 子'],
      [
        '反冲电子激发液闪，发出单次闪光。',
        '先见正电子信号，随后氢俘获中子。间隔已压缩。',
        '掺碲方案：两电子在同一顶点沉积能量，光量相加。',
        '宇宙线 μ 子沿穿越球体的径迹连续发光。',
      ],
    ],
    sb27: [
      ['μ 味带电流', '电子簇射', 'π⁰ 双光子', '双区漂移'],
      [
        'μ 子留下长径迹，顶点另有短强子径迹。',
        '电子簇射的电荷投影到阳极丝面。',
        '两个 γ 分别转换，在顶点之后形成两个簇射。',
        '两侧的电离电子背离中央阴极，向各自阳极漂移。',
      ],
    ],
    ic27: [
      ['电子起簇', 'γ 转换', 'μ 味带电流', '宇宙线标记'],
      [
        '电子从顶点起簇，初段通常只有一条带电径迹。',
        'γ 飞过一段距离才转化为电子对，转换前没有电离径迹。',
        'μ 子的长径迹与顶点附近强子活动可分离。',
        '外层闪烁条与罐内贯穿径迹形成时空符合。',
      ],
    ],
    au27: [
      ['掠地 τ', '深层下行', '倾斜宇宙线', '混合观测'],
      [
        'τ 逸出岩层后衰变，年轻簇射在地面产生宽脉冲。',
        '中微子在低空反应，地面仍能看到电磁成分。',
        '高空起簇，地面以 μ 子为主，时间分布较窄。',
        '荧光望远镜记录纵向发展，水罐取样地面粒子。',
      ],
    ],
  };
  const [names, descriptions] = sets[id];
  let k = 0;
  const appear = (t, a, b) => sat((t - a) / (b - a));
  function flare(p, t, col) {
    if (t < 0) return;
    mark(p, 3.4, col);
    pulse(...p, 17, t / 0.19, col);
  }
  function wave(x, y, w, h, peak, width, t, col) {
    line([x, y], [x + w, y], quiet);
    c.beginPath();
    for (let j = 0; j <= w * sat(t); j++) {
      const z = (j / w - peak) / width;
      c.lineTo(x + j, y - h * Math.exp(-z * z * 0.55));
    }
    c.lineWidth = 1.45;
    c.strokeStyle = col;
    c.stroke();
  }
  function gas(t, H) {
    const a = H * 0.16,
      b = H * 0.76,
      Y = (a + b) / 2;
    rect(24, a, 283, b - a, '#13426f60', lineCol, 13);
    rect(257, a + 4, 17, b - a - 8, '#62ddb836', mint);
    for (let i = 0; i < 9; i++)
      rect(
        32,
        a + 5 + (i * (b - a - 10)) / 9,
        12,
        (b - a - 10) / 9 - 2,
        t > 0.11 ? amber : quiet,
        null,
        2,
      );
    for (let i = 0; i < 18; i++)
      rect(282, a + 3 + (i * (b - a - 6)) / 18, 12, (b - a - 6) / 18 - 1, quiet);
    label(42, a - 12, 'PMT', amber);
    label(268, a - 12, 'EL', mint);
    label(304, a - 12, 'SiPM', cyan, 'center', 10.5);
    const many = k === 0 || k === 2;
    for (let j = 0; j < (many ? 2 : 1); j++)
      for (let i = 0; i <= 40; i++) {
        const u = i / 40,
          q = j ? -1 : 1,
          x = (k === 2 && j ? 134 : 151) + q * u * (k === 3 ? 22 : 65) + 3 * sin(i * 0.7),
          y = Y + q * H * (0.16 * u + 0.012 * sin(i * 0.31) + (k === 2 ? 0.057 : 0));
        if (t < 0.06 + u * 0.13) continue;
        const en = i > 34 ? 2.75 : 1.35,
          f = appear(t, 0.24, 0.86),
          v = min(265, x + f * 222);
        circle([x, y], en, '#ffd68a96');
        if (t > 0.24 && v < 265) circle([v, y], 1.5, cyan);
        if (v >= 265) {
          mark([288, y], en, mint);
          if (v - x > 222 * f - 17) {
            line([v, y], [288, y], mint);
            mark([v, y], 2.6, white);
          }
        }
      }
    if (t > 0.12) line([146, Y], [44, Y], amber, 1.1, [2, 4]);
    wave(21, H * 0.95, 288, H * 0.115, 0.12, 0.016, t, amber);
    wave(21, H * 0.95, 288, H * 0.146, 0.61, 0.11, t, mint);
    label(55, H * 0.83, 'S1', amber, 'center', 10);
    label(237, H * 0.84, 'S2', mint, 'center', 10);
  }
  function ge(t, H) {
    const h = (0.64 * H) / 5;
    rect(45, H * 0.125, 232, H * 0.73, '#1e658659', lineCol, 18);
    for (let j = 0; j < 4; j++) {
      const x = 68 + j * 55;
      for (let i = 0; i < 5; i++) {
        const y = H * 0.17 + i * h;
        rect(x, y, 37, h - 3, '#75563990', amber, 3);
      }
      line([x - 7, H * 0.15], [x - 7, H * 0.82], mint, 0.9);
    }
    const p = [k === 3 ? 123 : 142, H * 0.49],
      q = k === 2 ? [172, H * 0.32] : [202, H * 0.32];
    if (!k && t < 0.3) {
      const u = appear(t, 0, 0.3);
      circle(p, 3 + 9 * (1 - u), null, amber + 'b0');
      mark(p, 1 + u * 2, white);
    }
    if (k) line([23, H * 0.63], mix([23, H * 0.63], p, sat(t / 0.3)), amber, 1.2, [3, 3]);
    if (t > 0.3) {
      rect(123, H * 0.426, 37, h - 3, '#ffc47741', amber, 3);
      if (k === 0) {
        const f = appear(t, 0.3, 0.41);
        line(p, mix(p, [p[0] - 8, p[1] - 6], f), amber, 1.9);
        line(p, mix(p, [p[0] + 9, p[1] + 4], f), cyan, 1.9);
      }
      const u = appear(t, 0.4, 0.84);
      for (let j = 0; j < 6; j++) {
        const a = [140 + j * 1.6, H * 0.49];
        mark(mix(a, [142, H * 0.426 + h - 3], u), 1.65, mint);
        mark(mix(a, [124 + j * 6, H * 0.426], u), 1.3, cyan);
      }
    }
    flare(p, t - 0.3, white);
    if (k === 1 || k === 2) {
      if (t > 0.3) line(p, mix(p, q, appear(t, 0.3, 0.58)), cyan, 1.4, [4, 3]);
      flare(q, t - 0.58, k === 2 ? mint : white);
    }
    if (k === 2 && t > 0.58)
      for (let i = 0; i < 15; i++) {
        let e = [i % 2 ? 171 : 116, H * (0.18 + 0.55 * noise(i + 7))];
        line(q, mix(q, e, appear(t, 0.58, 0.75)), mint + '99');
        if (t > 0.75) mark(e, 2.1, mint);
      }
    label(159, H * 0.068, '锗晶体串  ·  液氩', soft);
    if (t > 0.58 && k === 1) rect(178, H * 0.298, 37, h - 3, '#ffc47740', amber, 3);
    label(
      165,
      H * 0.927,
      t < 0.32
        ? ''
        : k === 0
          ? '单晶体 · 局域沉积'
          : k === 1
            ? '两只晶体符合'
            : k === 2
              ? '锗与液氩符合'
              : '表面沉积',
      k === 0 ? cyan : amber,
    );
  }
  function recoil(t, H) {
    const late = k === 1 || k === 2,
      at = late ? 0.53 : 0.24,
      src = [45, H * 0.38],
      target = [226, H * 0.38];
    rect(151, H * 0.15, 149, H * 0.49, '#1c45675e', lineCol, 9);
    label(225, H * 0.08, ['碘化铯', '高纯锗', '液氩', '碘化铯'][k], soft);
    mark(src, 7, amber);
    label(44, H * 0.55, late ? 'μ⁺ 衰变' : 'π⁺ 衰变', amber, 'center', 11);
    if (late && t < 0.38) pulse(...src, 17, t / 0.38, mint);
    if (t > at - 0.21) arrow(src, mix(src, target, appear(t, at - 0.21, at)), cyan);
    label(105, H * 0.29, ['νμ', 'νe', 'ν̄μ', 'νμ'][k], cyan);
    for (let i = 0; i < (k === 3 ? 1 : 19); i++) {
      const r = 2.3 * sqrt(i);
      circle([target[0] + r * cos(i * 2.4), target[1] + r * sin(i * 2.4)], 2.3, i % 2 ? amber : soft);
    }
    if (t >= at) {
      line(target, mix(target, [305, H * 0.16], appear(t, at, at + 0.15)), cyan, 1, [4, 3]);
      const e = mix(target, [k === 3 ? 278 : 241, H * 0.49], appear(t, at, at + 0.12));
      arrow(target, e, white);
      for (let i = 0; i < 17; i++) {
        const u = appear(t, at + 0.08, at + 0.36),
          q =
            k === 1
              ? [285, H * (0.23 + 0.32 * noise(i + 8))]
              : [153 + 140 * noise(i + 1), H * (i % 2 ? 0.18 : 0.61)];
        if (u) mark(mix(e, q, u), 1.8, k === 1 ? mint : amber);
      }
    }
    wave(28, H * 0.87, 276, H * 0.14, at, 0.025, t, amber);
    label(28, H * 0.94, '束流脉冲', soft, 'left', 10.5);
    label(302, H * 0.94, '相对时间 →', soft, 'right', 10.5);
    label(
      225,
      H * 0.71,
      k === 3 ? '电子反冲' : k === 1 ? '核反冲 · 电荷' : '核反冲 · 闪烁光',
      k === 1 ? mint : amber,
      'center',
      11,
    );
  }
  function films(t, H) {
    const y = H * 0.48;
    for (let i = 0; i < 29; i++) {
      const x = 34 + 9.5 * i;
      rect(x, H * 0.14, 7, H * 0.7, '#6786a531');
      line([x, H * 0.14], [x, H * 0.84], quiet, 1.15);
    }
    const v = [82, y];
    line([12, y], mix([12, y], v, sat(t / 0.16)), amber, 1.3, [4, 3]);
    label(33, y - 13, 'ν', amber);
    if (t > 0.16) mark(v, 3.5, white);
    function track(a, b, lo, hi, col) {
      if (t < lo) return;
      const d = appear(t, lo, hi);
      line(a, mix(a, b, d), col, 1.15);
      for (let x = 34; x < 309; x += 9.5) {
        const f = (x - a[0]) / (b[0] - a[0]);
        if (f >= 0 && f <= d) circle(mix(a, b, f), 1.9, col);
      }
    }
    for (let j = 0; j < 5; j++)
      track(v, [132 + 55 * noise(4 + j), H * (0.22 + 0.52 * noise(17 + j))], 0.18, 0.54, amber);
    if (k === 0) {
      track(v, [156, y + 3], 0.16, 0.38, cyan);
      for (let j = 0; j < 18; j++)
        track(
          [110 + j * 4, y + 2],
          [236 + noise(j + 31) * 70, H * (0.25 + 0.47 * noise(j + 91))],
          0.23 + 0.017 * j,
          0.87,
          cyan,
        );
    }
    if (k === 1) track(v, [318, y - H * 0.17], 0.17, 0.87, cyan);
    if (k === 2) {
      const q = [144, y - 6];
      track(v, q, 0.16, 0.36, mint);
      track(q, [305, H * 0.75], 0.36, 0.86, cyan);
      if (t > 0.36) {
        flare(q, t - 0.36, mint);
        line([172, H * 0.225], q, mint + '88', 0.85, [2, 2]);
        label(178, H * 0.195, '衰变顶点', mint);
      }
    }
    label(170, H * 0.066, '钨板与乳胶膜 · 逐层重建', soft);
    label(170, H * 0.925, ['电子簇射', '穿出 μ 子', 'τ 短径迹 · 间距放大', '强子顶点'][k], cyan);
  }
  function sphere(t, H) {
    const R = min(141, (H - 38) / 2),
      o = [168, H * 0.5],
      P = (x, y) => [o[0] + x * R, o[1] + y * R];
    circle(o, R, '#12405a82', soft);
    circle(o, R * 0.77, '#b283342a', amber);
    const v = P(-0.22, 0.11);
    if (k !== 3 && t > 0.14) {
      const p = k === 1 && t > 0.66 ? P(-0.11, 0.06) : v,
        phase = k === 1 && t > 0.66 ? t - 0.66 : t - 0.14;
      pulse(...p, 0.65 * R, phase / 0.32, k === 1 && t > 0.66 ? amber : cyan);
      if (k === 0) arrow(v, P(-0.08, 0.06), white, 1.4);
    }
    if (k === 3)
      line(P(-0.61, -0.76), mix(P(-0.61, -0.76), P(0.61, 0.76), appear(t, 0.06, 0.66)), white, 1.7);
    else if (k !== 2) line(P(-1.08, 0.38), mix(P(-1.08, 0.38), v, sat(t / 0.12)), soft, 1, [3, 3]);
    for (let j = 0; j < 64; j++) {
      const a = (2 * PI * j) / 64,
        q = P(cos(a), sin(a));
      circle(q, 1.9, lineCol);
      for (let b = 0; b < (k === 1 || k === 2 ? 2 : 1); b++) {
        const f = k === 3 ? noise(j + 6) : 0,
          p =
            k === 3
              ? P(-0.43 + 0.86 * f, -0.56 + 1.12 * f)
              : b
                ? P(k === 1 ? -0.11 : -0.19, k === 1 ? 0.06 : 0.1)
                : v,
          at = k === 3 ? 0.12 + 0.42 * f : k === 1 && b ? 0.66 : 0.14;
        if (noise(j * 3 + 13 * b + k) > 0.53 || t < at) continue;
        const u = appear(t, at, at + (dst(p, q) / R) * (k === 1 ? 0.18 : 0.29)),
          col = b ? amber : cyan;
        if (u < 1) {
          const z = mix(p, q, u);
          line(p, z, col + '63');
          mark(z, 1.75, col);
        } else if (k === 1 && !b && t > 0.6) circle(q, 3, null, cyan + '66');
        else mark(q, 2.65, col);
        if (k !== 3) mark(p, 3, col);
      }
    }
    label(
      168,
      H - 9,
      k === 1
        ? t < 0.55
          ? '快信号 · 正电子'
          : t < 0.66
            ? '中子慢化'
            : '慢信号 · 氢俘获'
        : k === 2
          ? '双电子 · 同一闪光'
          : k === 3
            ? '穿行 μ 子'
            : '反冲电子',
      k === 1 && t > 0.6 ? amber : cyan,
      'center',
      11,
    );
  }
  function lar(t, H) {
    const ic = id === 'ic27',
      cross = k === 3,
      mu = ic ? k === 2 : k === 0,
      gamma = ic ? k === 1 : k === 2,
      lo = 0.16 * H,
      hi = 0.82 * H,
      cols = ic ? [95, 241] : [168],
      d = ic ? 63 : 134;
    for (const m of cols) {
      rect(m - d, lo, d * 2, hi - lo, '#173f5e8a', lineCol, 3);
      line([m, lo], [m, hi], amber, 2);
      for (const sign of [-1, 1]) {
        const x = m + sign * (d - 4);
        line([x, lo], [x, hi], mint, 2);
        for (let j = 1; j < 15; j++)
          line([x - 3, lo + ((hi - lo) * j) / 15], [x + 3, lo + ((hi - lo) * j) / 15], soft, 0.65);
      }
    }
    if (ic)
      for (let i = 0; i < 16; i++)
        for (let j = 0; j < 2; j++) {
          const x = 25 + i * 18;
          rect(
            x,
            j ? hi + 6 : lo - 11,
            16,
            5,
            cross && ((!j && i === 2 && t > 0.06) || (j && i === 13 && t > 0.34)) ? amber : lineCol,
          );
        }
    const v = cross ? [70, lo] : [ic ? 42 : 54, H * 0.64];
    if (!cross) line([10, v[1]], mix([10, v[1]], v, sat(t / 0.11)), soft, 1, [2, 3]);
    if (t > 0.11) flare(v, t - 0.11, amber);
    if (t > 0.11 && t < 0.33)
      for (let j = 0; j < 5; j++) {
        const q = [cols[0] - d + 5, lo + (hi - lo) * (0.12 + j * 0.18)];
        line(v, mix(v, q, appear(t, 0.11, 0.26)), amber + '72', 0.9);
      }
    const add = (p, at, q) => {
      if (t < at) return;
      const m = ic && p[0] > 168 ? 241 : cols[0];
      if (abs(p[0] - m) > d - 4 || abs(p[0] - m) < 1) return;
      const x = m + (p[0] < m ? -1 : 1) * (d - 4),
        u = sat((((t - 0.38) / 0.55) * (d - 4)) / max(0.1, abs(p[0] - x)));
      circle(p, 1.28, '#b7c5d4c9');
      const e = mix(p, [x, p[1]], u);
      if (u < 1 && u > 0) line(p, e, cyan + '28', 0.7);
      mark(e, q, u === 1 ? mint : cyan);
    };
    if (cross || mu) {
      const end = cross ? [ic ? 264 : 275, hi] : [ic ? 145 : 151, H * 0.245];
      for (let j = 0; j <= 64; j++) add(mix(v, end, j / 64), 0.11 + (0.24 * j) / 64, 1.75);
      if (ic && cross && t > 0.06) line([63, lo - 9], v, amber, 1.6);
    } else
      for (let b = 0; b < (gamma && !ic ? 2 : 1); b++) {
        const p = gamma ? [v[0] + (ic ? 23 : 37), v[1] - (b ? 0.03 : 0.12) * H] : v;
        if (gamma && t > 0.12) line(v, mix(v, p, appear(t, 0.12, 0.17)), amber, 0.9, [2, 3]);
        for (let j = 0; j < 90; j++) {
          const f = j / 90;
          add(
            [
              p[0] + f * (ic ? 70 : 59),
              p[1] + H * f * ((b ? 0.1 : -0.23) + 0.21 * (noise(j + 39 * b) - 0.5)),
            ],
            (gamma ? 0.17 : 0.12) + 0.18 * f,
            1.45,
          );
        }
      }
    if (!cross)
      for (let j = 0; j < 13; j++) add([v[0] + j * 0.9, v[1] + H * 0.008 * j], 0.12 + 0.003 * j, 1.75);
    label(168, H * 0.056, ic ? 'T600 · 两罐四区' : '中央阴极 · 双向漂移', soft, 'center', 11);
    label(
      168,
      H * 0.94,
      t < 0.38 ? '闪烁光定时' : t < 0.78 ? '电荷漂移' : '阳极投影',
      t < 0.38 ? amber : mint,
      'center',
      11,
    );
  }
  function auger(t, H) {
    const tau = k === 0,
      old = k === 2,
      hy = k === 3,
      y = H * 0.73;
    line([12, y], [324, y], lineCol, 1.3);
    const start = tau
        ? [16, y + H * 0.06]
        : old
          ? [15, H * 0.12]
          : hy
            ? [118, H * 0.075]
            : [18, H * 0.18],
      p = tau ? [124, H * 0.653] : old ? [56, H * 0.21] : hy ? [140, H * 0.2] : [168, H * 0.47],
      end = hy ? [220, y] : tau ? [274, H * 0.491] : [272, y];
    if (tau) {
      c.beginPath();
      c.moveTo(12, y + H * 0.091);
      c.lineTo(12, y - H * 0.091);
      c.lineTo(63, y);
      c.lineTo(90, y + H * 0.091);
      c.closePath();
      c.fillStyle = '#315461';
      c.fill();
      label(36, y - H * 0.14, '岩层', soft, 'center', 10.5);
      label(121, H * 0.49, '空气中衰变', mint, 'center', 11);
      label(247, H * 0.215, '簇射横向展开', soft, 'center', 11);
      line([245, H * 0.25], [231, H * 0.4], lineCol);
      label(280, H * 0.845, '地面取样', amber, 'center', 10.5);
      if (t > 0.26) flare(p, t - 0.26, white);
      line(start, mix(start, [63, y], sat(t / 0.12)), amber, 1.5, [3, 2]);
      if (t > 0.12) arrow([63, y], mix([63, y], p, appear(t, 0.12, 0.26)), mint);
      label(77, y - H * 0.17, 'τ', mint);
    } else line(start, mix(start, p, sat(t / 0.26)), amber, 1.4, old || hy ? [] : [4, 3]);
    for (let j = 0; j < 37; j++) {
      const q = [
          end[0] + (noise(j + 2) - 0.5) * 81,
          tau ? min(y, H * (0.3 + 0.52 * noise(j + 78))) : end[1],
        ],
        u = appear(t, 0.26 + 0.05 * noise(j), 0.79 + noise(j + 9) * 0.1);
      if (u > 0) {
        const e = mix(p, q, u);
        const mid = mix(p, e, 0.54);
        mid[1] += (noise(j + 85) - 0.5) * u * H * (old ? 0.07 : 0.17);
        line(p, mid, old ? '#bbd8ff52' : '#78ddff65', 0.9);
        line(mid, e, old ? '#bbd8ff52' : '#78ddff65', 0.9);
        mark(e, 1.5, j % 4 ? cyan : amber);
      }
    }
    if (hy) {
      rect(16, y - 24, 30, 24, quiet, soft);
      for (let j = 0; j < 6; j++)
        if (t > 0.29 + j * 0.08) line(mix(p, end, 0.13 * j), [41, y - 19], mint + 'ab');
      label(49, y - 40, '荧光站', mint);
    }
    for (let j = 0; j < 11; j++) {
      const x = 55 + j * 25,
        lit = abs(x - end[0]) < 48 && t > 0.72 + (0.13 * j) / 10;
      rect(x - 7, y - 10, 15, 10, lit ? amber : lineCol, soft, 2);
    }
    label(162, H * 0.067, ['掠地出射', '低空起簇', '高空起簇', '混合观测'][k], soft, 'center', 11.5);
    label(63, H * 0.92, '水罐信号', soft, 'center', 11);
    wave(110, H * 0.94, 197, H * 0.13, 0.48, old ? 0.025 : 0.138, appear(t, 0.73, 0.98), amber);
  }
  const scene = {
    nx27: gas,
    le27: ge,
    co27: recoil,
    fa27: films,
    sn27: sphere,
    sb27: lar,
    ic27: lar,
    au27: auger,
  }[id];
  function paint(t) {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = min(devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      c.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    const H = clamp((h * 336) / w, 182, id === 'sn27' ? 348 : 394),
      f = min(w / 336, h / H);
    c.clearRect(0, 0, w, h);
    c.save();
    c.translate((w - 336 * f) / 2, (h - H * f) / 2);
    c.scale(f, f);
    c.lineCap = 'round';
    c.lineJoin = 'round';
    scene(t, H);
    c.restore();
  }
  return nuFixedPlayer(box, canvas, {
    station: id,
    events: names,
    descriptions,
    assembly: (i) => Number(i === 3 && ['ic27', 'sb27'].includes(id)),
    legend: () => null,
    duration: 7200,
    init(i) {
      k = i;
    },
    paint,
  });
}
export const deepDemos = {
  icecube: mountIce,
  juno: mountJuno,
  orca: mountOrca,
  arca: mountArca,
  'super-kamiokande': mountSk,
  'hyper-kamiokande': mountHk,
  dune: mountDune,
  trident: mountTrident,
  'baikal-gvd': mountGvd,
  'p-one': mountPone,
  t2k: mountT2k,
  annie: (sheet) => mountLightStudy(sheet, 'annie'),
  'jinping-neutrino-experiment': (sheet) => mountLightStudy(sheet, 'jp1'),
  tao: (sheet) => mountLightStudy(sheet, 'tao'),
  nova: (sheet) => mountLightStudy(sheet, 'nova'),
  'rno-g': (sheet) => mountAstroStudy(sheet, 'rng'),
  grand: (sheet) => mountAstroStudy(sheet, 'grd'),
  'icecube-gen2': (sheet) => mountAstroStudy(sheet, 'ig2'),
  hunt: (sheet) => mountAstroStudy(sheet, 'hnt'),
  next: (sheet) => mountNewStudy(sheet, 'nx27'),
  legend: (sheet) => mountNewStudy(sheet, 'le27'),
  coherent: (sheet) => mountNewStudy(sheet, 'co27'),
  faser: (sheet) => mountNewStudy(sheet, 'fa27'),
  'sno-plus': (sheet) => mountNewStudy(sheet, 'sn27'),
  sbnd: (sheet) => mountNewStudy(sheet, 'sb27'),
  icarus: (sheet) => mountNewStudy(sheet, 'ic27'),
  'pierre-auger': (sheet) => mountNewStudy(sheet, 'au27'),
};
