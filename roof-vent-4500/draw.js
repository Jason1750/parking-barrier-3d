// 剖面与节点 SVG。所有尺寸从 geo.js 取。
const Draw = (() => {
  const F = Fab, r0 = v => Math.round(v), c8 = Math.cos(F.SL), s8 = Math.sin(F.SL);
  const COL = { 75: '#c8401f', 50: '#2f6fb3', 40: '#d99a1e' };
  const NAME = { C1: ['柱', 'เสา'], R1: ['斜梁', 'จันทัน'], T1: ['下横杆', 'คานยึดล่าง'], T2: ['上横杆', 'คานยึดบน'], A1: ['挑臂 上根', 'แขนยื่น ท่อนบน'], A2: ['挑臂 下根', 'แขนยื่น ท่อนล่าง'], V1: ['上立撑', 'ค้ำตั้งบน'], K1: ['内斜撑', 'ค้ำเฉียงใน'], K2: ['下撑', 'ค้ำล่าง'], K3: ['下端小撑', 'ค้ำเล็กปลายล่าง'], B1: ['上斜撑', 'ค้ำเฉียงบน'], G1: ['弧形肋', 'โครงโค้ง'], H1: ['顶部横杆', 'คานบนสุด'], P1: ['檩条', 'แป'], E1: ['开口边梁', 'คานขอบช่องเปิด'], E2: ['网片支撑梁', 'คานรับตะแกรง'], L1: ['柱间下系杆', 'เหล็กยึดล่างระหว่างเสา'] };
  const SEC = { 75: '□75×75×3.2', 50: '□50×50×2.3', 40: '□40×40×2.3' };
  const wOf = k => F.M[k] ? F.M[k].w : k === 'E2' ? 40 : 50;
  function sheet(vb, W) {                       // vb=[x0,z0,w,h]（z 向上）；W=像素宽
    const k = W / vb[2], H = vb[3] * k, o = [], X = x => ((x - vb[0]) * k), Y = z => ((vb[1] + vb[3] - z) * k), pt = p => X(p[0]).toFixed(1) + ' ' + Y(p[1]).toFixed(1);
    const g = {
      k, poly: (P, c, s = 'var(--ink)', w = .8, x = '') => { o.push(`<path d="M${P.map(pt).join('L')}Z" fill="${c}" stroke="${s}" stroke-width="${w}" ${x}/>`); return g; },
      line: (P, s = 'var(--ink)', w = 1, x = '') => { o.push(`<path d="M${P.map(pt).join('L')}" fill="none" stroke="${s}" stroke-width="${w}" ${x}/>`); return g; },
      text: (p, t, a = 'middle', dx = 0, dy = 0, cls = '', rot = 0) => { const x = X(p[0]) + dx, y = Y(p[1]) + dy; o.push(`<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="${a}" class="${cls}"${rot ? ` transform="rotate(${rot.toFixed(1)} ${x.toFixed(1)} ${y.toFixed(1)})"` : ''}>${t}</text>`); return g; },
      // 对齐尺寸：p→q，向法线方向偏移 off 像素
      dim: (p, q, off, t, { th = '', in: ins = false } = {}) => {
        const a = [X(p[0]), Y(p[1])], b = [X(q[0]), Y(q[1])], L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [d[1], -d[0]], A = [a[0] + n[0] * off, a[1] + n[1] * off], B = [b[0] + n[0] * off, b[1] + n[1] * off], sg = Math.sign(off) || 1;
        const l = (u, v) => `M${u[0].toFixed(1)} ${u[1].toFixed(1)}L${v[0].toFixed(1)} ${v[1].toFixed(1)}`, tk = c => l([c[0] - (d[0] + n[0]) * 4, c[1] - (d[1] + n[1]) * 4], [c[0] + (d[0] + n[0]) * 4, c[1] + (d[1] + n[1]) * 4]);
        o.push(`<path class="dl" d="${l([a[0] + n[0] * 3 * sg, a[1] + n[1] * 3 * sg], [A[0] + n[0] * 5 * sg, A[1] + n[1] * 5 * sg])}${l([b[0] + n[0] * 3 * sg, b[1] + n[1] * 3 * sg], [B[0] + n[0] * 5 * sg, B[1] + n[1] * 5 * sg])}${l(A, B)}"/><path class="tk" d="${tk(A)}${tk(B)}"/>`);
        let an = Math.atan2(d[1], d[0]) * 180 / Math.PI; if (an > 90.5) an -= 180; if (an <= -89.5) an += 180;
        const r = an * Math.PI / 180, up = [Math.sin(r), -Math.cos(r)], m = [(A[0] + B[0]) / 2 + up[0] * 5, (A[1] + B[1]) / 2 + up[1] * 5];
        o.push(`<text class="dt" x="${m[0].toFixed(1)}" y="${m[1].toFixed(1)}" text-anchor="middle" transform="rotate(${an.toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)})">${t ?? r0(Math.hypot(q[0] - p[0], q[1] - p[1]))}${th ? `<tspan class="t2"> ${th}</tspan>` : ''}</text>`); return g;
      },
      // 引线标注：点 p，文字像素偏移
      call: (p, dx, dy, zh, th, sub = '', a = null) => { const x = X(p[0]), y = Y(p[1]), x2 = x + dx, y2 = y + dy, e = a || (dx < 0 ? 'end' : 'start'), s = e === 'end' ? -1 : 1; o.push(`<path class="ld" d="M${x} ${y}L${x2} ${y2}l${s * 8} 0"/><circle cx="${x}" cy="${y}" r="2.6"/><text x="${x2 + s * 12}" y="${y2 + 1}" text-anchor="${e}"><tspan class="b">${zh}</tspan>${th ? `<tspan class="t2" x="${x2 + s * 12}" dy="15">${th}</tspan>` : ''}${sub ? `<tspan x="${x2 + s * 12}" dy="15">${sub}</tspan>` : ''}</text>`); return g; },
      raw: s => { o.push(s); return g; }, X, Y,
      out: () => `<svg viewBox="0 0 ${W} ${H.toFixed(0)}" width="${W}" height="${H.toFixed(0)}" role="img">${o.join('')}</svg>`
    }; return g;
  }
  const both = P => [P, F.mir(P)];
  function body(g, o = {}) {                    // 剖面公共底图
    const G = 'var(--steel)', X = F.X;
    // 主体结构（灰）
    for (const s of [-1, 1]) for (const [y, w, h] of [[345, 200, 10], [229, 8, 222], [113, 200, 10]]) g.poly([[s * X - w / 2, y - h / 2], [s * X + w / 2, y - h / 2], [s * X + w / 2, y + h / 2], [s * X - w / 2, y + h / 2]], G, 'var(--dim)', 1.2);
    for (const s of [-1, 1]) g.poly([[s * X - 90, 108], [s * X + 90, 108], [s * X + 90, -190], [s * X - 90, -190]], G, 'none', 0, 'opacity=".8"');
    g.poly([[-3700, -297], [0, 0], [3700, -297], [3700, -720], [0, -430], [-3700, -720]], G, 'none', 0, 'opacity=".55"');
    // 围护板
    for (const P of both(F.PANEL)) g.line(P, 'var(--skin)', 2);
    const e = F.add(F.ridge, F.along, F.Lr + 30), up = 24;
    for (const P of both([[0, 2815 + 3], [e[0], e[1] + 3], [e[0] + F.upw[0] * up, e[1] + 3 + F.upw[1] * up], [0, 2815 + 3 + up]])) g.poly(P, 'var(--skin)', 'none');
    // PVC
    for (const P of both(F.pvc)) g.line(P, 'var(--pvc)', Math.max(3, 60 * g.k), 'stroke-linejoin="round" opacity=".75"');
    // 构件
    for (const [k, m] of Object.entries(F.M)) for (const P of (['T1', 'T2', 'H1'].includes(k) ? [m.poly] : both(m.poly))) g.poly(P, COL[m.w]);
    for (const [k, a] of Object.entries(F.LONG)) for (const q of a) for (const P of both(q)) g.poly(P, 'var(--panel)', 'var(--ink)', 1.4);
    // 丝网
    g.line([[-1370, F.zTop + 8], [1370, F.zTop + 8]], 'var(--mesh)', 3, 'stroke-dasharray="4 2"');
    // 钣金
    for (const P of both(F.GUT)) g.line(P, 'var(--gut)', 2.4); for (const P of both(F.FLP)) g.line(P, 'var(--fl)', 2.4);
    g.line(F.CAP.map(p => [p[0], p[1] + 2815 + 34]), 'var(--fl)', 2.4);
    return g;
  }
  const V = {
    sec: W => {
      const g = sheet([-6300, -900, 12600, 6350], W); body(g);
      const L = -4220, zt = F.zTop;
      g.line([[0, 5000], [0, -760]], 'var(--dim)', 1, 'stroke-dasharray="10 4 2 4"');
      g.dim([-4220, zt], [4220, zt], 74, '8440'); g.dim([-4220, zt], [-1350, zt], 46, '2870'); g.dim([-1350, zt], [1350, zt], 46, '2700'); g.dim([1350, zt], [4220, zt], 46, '2870');
      g.dim([-2250, -300], [2250, -300], -34 - 60 * g.k, '4500', { th: 'ช่องคอ' });
      g.dim([-3116, 3795], [-2250, 3795], 20, '866');
      const lv = [0, 350, 935, 1170, 2815, 4130]; for (let i = 0; i < lv.length; i++) g.line([[-4900, lv[i]], [lv[i] === 2815 ? 0 : lv[i] > 4000 ? -1350 : -2250, lv[i]]], 'var(--line)', .8, 'stroke-dasharray="8 3 2 3"');
      g.dim([-4900, 0], [-4900, 4130], 40, '4130'); [[0, 350], [350, 935], [935, 1170], [1170, 2815], [2815, 4130]].forEach(([a, b]) => g.dim([-4900, a], [-4900, b], 12, String(b - a)));
      const rp = s => F.add(F.ridge, F.along, s), R = p => [-p[0], p[1]];
      [[0, F.PU[0]], [F.PU[0], F.PU[1]], [F.PU[1], F.PU[2]], [F.PU[2], F.PU[3]]].forEach(([a, b]) => g.dim(R(rp(a)), R(rp(b)), 26, String(r0(b - a))));
      g.dim([-2925, 2330], [-2250, 2330], -26, '675');
      const c = (k, p, dx, dy, a) => g.call(p, dx, dy, k + ' ' + NAME[k][0], NAME[k][1], (k[0] === 'A' ? '2×' : '') + SEC[wOf(k)], a), S = W / 1100;
      const mid = (k, s = 1) => { const m = F.M[k].poly, n = m.length, q = [0, 1].map(i => m.reduce((a, p) => a + p[i], 0) / n); return [q[0] * s, q[1]]; };
      const bx = 5150, at = (p, z) => [(bx - p[0]) * g.k, -(z - p[1]) * g.k];
      const at2 = (p, q) => [(q[0] - p[0]) * g.k, -(q[1] - p[1]) * g.k];
      const list = [['G1', [3960, 3180], 4150], ['V1', mid('V1', -1), 3500], ['A1', [3700, 2170], 2850], ['C1', [2250, 1900], 2200], ['K2', mid('K2', -1), 1550], ['K3', mid('K3', -1), 900], ['T1', [1500, 935], 250]];
      for (const [k, p, z] of list) c(k === 'A1' ? 'A1' : k, p, ...at(p, z), 'start');
      c('H1', [-700, zt - 25], -10 * S, 44 * S + 8, 'start'); c('B1', mid('B1'), 60 * S, 6, 'start'); c('R1', [-700, 2675], 18 * S, 34 * S, 'start'); c('T2', [420, 2447], 10 * S, 34 * S, 'start'); c('K1', [-1750, 1660], 40 * S, 20 * S, 'start');
      g.call([500, 4138], 14 * S, 40 * S, '不锈钢 304 丝网', 'ลวดตาข่ายสแตนเลส 304', '1″ 孔，线径 1.2 mm', 'start');
      g.call([-3560, 3700], ...at2([-3560, 3700], [-4420, 4980]), '弧面板 PG 760 SB 0.47', 'เมทัลชีทโค้ง PG 760 SB 0.47', '支承跨距 ช่วงพาด 2500', 'end');
      g.call([-1500, 2632], ...at2([-1500, 2632], [-2000, 2960]), '内屋面 รุ่น 720', 'หลังคาชั้นใน รุ่น 720', '', 'start');
      g.raw(`<text x="${g.X(-3230)}" y="${g.Y(1560)}" text-anchor="middle" class="b">PVC 2″ @5000</text>`);
      for (const [p, r, n] of [[[-2830, 2400], 260, '详图 1'], [[0, 2810], 300, '详图 2'], [[-2450, 320], 330, 'Flashing-1']]) g.raw(`<circle cx="${g.X(p[0])}" cy="${g.Y(p[1])}" r="${r * g.k}" fill="none" stroke="var(--red)" stroke-width="1.4"/>`);
      g.raw(`<text class="rd" x="${g.X(-3130)}" y="${g.Y(2640)}" text-anchor="end">详图 1</text><text class="rd" x="${g.X(-300)}" y="${g.Y(3020)}" text-anchor="end">详图 2</text><text class="rd" x="${g.X(-2800)}" y="${g.Y(130)}" text-anchor="end">Flashing-1</text>`);
      return g.out();
    },
    rib: W => {
      const g = sheet([-5450, -450, 6050, 5150], W), so = F.shell(0), si = F.shell(-50);
      g.poly(F.M.G1.poly, COL[50]); g.line([[0, 4550], [0, -200]], 'var(--dim)', 1, 'stroke-dasharray="10 4 2 4"'); g.line([[-5000, 0], [300, 0]], 'var(--dim)', 1, 'stroke-dasharray="10 4 2 4"');
      F.ARC.forEach((a, i) => { const p = F.add(a.c, F.u(a.a), a.R), q = F.add(a.c, F.u(a.b), a.R), m = F.u((a.a + a.b) / 2); if (i < 3) { const n = F.u(a.b), z = F.add(a.c, n, a.R + 60), y = F.add(a.c, n, a.R - 110); g.line([y, z], 'var(--red)', 1.6); }
        const mp = F.add(a.c, m, a.R), ins = F.add(a.c, m, a.R - (i === 0 ? 420 : 560)); g.line([ins, mp], 'var(--dim)', 1); g.text(ins, 'R' + a.R, 'middle', 0, i === 0 ? 16 : 4, 'dt'); });
      const N = ['P0', 'P1', 'P2', 'P3', 'P4'], pts = [...F.ARC.map(a => F.add(a.c, F.u(a.a), a.R)), F.add(F.ARC[3].c, F.u(F.ARC[3].b), F.ARC[3].R)];
      const off = [[20, -34], [-22, -34], [-40, 6], [-40, 14], [-46, 26]];
      pts.forEach((p, i) => { g.raw(`<circle cx="${g.X(p[0])}" cy="${g.Y(p[1])}" r="4" fill="var(--red)"/>`); g.text(p, `${N[i]} (${r0(p[0])}, ${r0(p[1])})`, i === 0 ? 'start' : 'end', off[i][0], off[i][1], 'b'); });
      g.dim([-1350, 4130], [0, 4130], 60, '1350'); g.dim([-4220, 4130], [-1350, 4130], 60, '2870'); g.text([0, 0], '(0, 0)', 'start', 8, -8, 'b'); g.text([0, 0], '气楼中线 × 主梁屋脊顶面', 'end', -10, 18); g.text([0, 0], 'เส้นศูนย์กลาง × สันคานหลัก', 'end', -10, 34, 't2');
      return g.out();
    },
    d1: W => {
      const g = sheet([-3330, 2010, 1040, 660], W); body(g); const u = [c8, s8], a = F.gB, G = F.GUT;
      g.dim(G[2], G[3], 30, '160'); g.dim(G[1], G[2], 40, '135'); g.dim(G[3], G[4], 26, '75'); g.dim(G[4], G[5], 62, '50');
      const e = F.add(F.ridge, F.along, F.Lr), f = F.add(F.ridge, F.along, F.Lr + 30); g.dim(F.add(f, F.upw, 30), F.add(e, F.upw, 30), 14, '30');
      g.call(F.add(G[2], u, 60), -14, -262, '彩板天沟 0.5 mm', 'รางน้ำเมทัลชีท 0.5 มม.', '展开宽 ความกว้างแผ่คลี่ 430', 'start');
      g.call(F.add(F.ridge, F.along, F.Lr - 60), 20, -110, '内屋面 720 型 0.40 mm', 'หลังคาชั้นใน รุ่น 720 หนา 0.40 มม.', '', 'start');
      g.call(F.add(F.add(F.ridge, F.along, F.Lr - 34), F.dn, 25), 60, 118, 'P1 檩条', 'P1 แป', '□50×50×2.3', 'start');
      g.call(F.add(F.pvc[0], [.139, -.99], 200), -40, 30, 'PVC 2″，间距 5000', 'ท่อ PVC 2″ ระยะ 5000', '贴框架，中心偏 80 ชิดโครง เยื้อง 80', 'end'); g.call([-3150, 2235], -10, 60, 'A1、A2 挑臂', 'แขนยื่น', '2×□50×50×2.3', 'end'); g.call([-2965, 2560], -40, -10, 'V1 上立撑', 'ค้ำตั้งบน', '□50×50×2.3', 'end'); g.call(F.add(F.add(F.ridge, F.along, 2560), F.dn, 45), 70, 22, 'R1 斜梁', 'จันทัน', '□75×75×3.2', 'start');
      return g.out();
    },
    d2: W => {
      const g = sheet([-480, 2510, 960, 500], W); body(g); const t = p => [p[0], p[1] + 2849];
      g.dim(t(F.CAP[1]), [220, t(F.CAP[3])[1]], 90, '440'); g.dim(t(F.CAP[0]), t(F.CAP[1]), 16, '26'); g.dim(t(F.CAP[3]), t(F.CAP[4]), 16, '26');
      g.dim(F.mir([F.ridge])[0], F.mir([F.add(F.ridge, F.along, 200)])[0], -(75 * g.k + 26), '200');
      g.call([90, 2849 - 90 * Math.tan(F.SL)], 170, -96, '彩板脊盖 0.40 mm', 'ฝาปิดสัน เมทัลชีท 0.40 มม.', '展开宽 ความกว้างแผ่คลี่ 496', 'start'); g.call([-198, 2761], -40, 175, 'P1 檩条', 'แป', '□50×50×2.3', 'end'); g.call([-60, 2770], -20, 175, 'R1 斜梁，脊部对接焊', 'จันทัน เชื่อมชนที่สัน', '□75×75×3.2', 'end');
      return g.out();
    },
    gut: W => prof(F.GUT, W, ['10', '135', '160', '75', '50'], [-22, -34, -34, -26, 26], '展开宽 430 mm　彩板 0.5 mm', 'ความกว้างแผ่คลี่ 430 มม. เมทัลชีท 0.5 มม.', [1, 1, 1, 1], 'var(--gut)'),
    dr: W => {
      const g = sheet([-900, -1350, 19600, 11950], W), D = F.DR, y0 = 8000, h = 620, n = 8, px = i => D.first + i * D.pitch;
      g.poly([[0, y0], [17500, y0], [17500, y0 + h], [0, y0 + h]], 'var(--gut)', 'none', 0, 'opacity=".35"').line([[0, y0], [17500, y0]], 'var(--gut)', 3);
      for (let i = 0; i < n; i++) { g.line([[i * 2500, y0 - 300], [i * 2500, y0 + h + 260]], COL[50], 3); g.text([i * 2500, y0 + h + 260], '第' + (i + 1) + '榀', 'middle', 0, -6, 'b'); }
      for (let i = 0; i < 4; i++) { const x = px(i) - D.side * 1.6; g.poly([[x - 70, y0], [x + 10, y0], [x + 10, y0 - 1250], [x - 70, y0 - 1250]], 'var(--pvc)'); if (i < 3) g.dim([px(i), y0 - 1250], [px(i + 1), y0 - 1250], -26, '5000'); }
      g.dim([0, y0 - 1250], [2500, y0 - 1250], -26, '2500');
      for (const x of [D.of1, D.of1 + D.ofp]) g.poly([[x - 110, y0 + 190], [x + 110, y0 + 190], [x + 110, y0 + 420], [x - 110, y0 + 420]], 'var(--mesh)');
      for (let i = 0; i < 7; i++) g.dim([i * 2500, y0 + h + 260], [i * 2500 + 2500, y0 + h + 260], 26, '2500');
      g.dim([0, y0 + h + 260], [D.of1, y0 + h + 260], 58, '1250'); g.dim([D.of1, y0 + h + 260], [D.of1 + D.ofp, y0 + h + 260], 58, '16000');
      g.call([D.of1 + 110, y0 + 300], 40, 4, '溢水口', 'ช่องน้ำล้น', '', 'start'); g.call([px(0) - 160, y0 - 700], 34, 8, '落水管 PVC 2″', 'ท่อระบาย PVC 2″', '', 'start');
      // 放大图 A：溢水口外立面；B：落水管与框架
      const T = (o, s) => p => [o[0] + p[0] * s, o[1] + p[1] * s], a = T([1300, 2300], 15), b = T([12300, 2900], 15), R = (t, x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(t);
      g.poly(R(a, 0, 0, 400, 135), 'var(--gut)', 'var(--ink)', 1, 'fill-opacity=".35"').poly(R(a, 125, D.inv, 275, D.inv + D.oh), 'var(--panel)', 'var(--ink)', 2);
      g.line([a([0, 75]), a([400, 75])], 'var(--red)', 1.4, 'stroke-dasharray="7 4"');
      g.dim(a([0, 0]), a([0, 135]), -26, '135'); g.dim(a([125, 0]), a([275, 0]), -26, '150'); g.dim(a([300, 0]), a([300, 40]), 0.01, '40'); g.dim(a([300, 40]), a([300, 90]), 0.01, '50');
      g.text(a([400, 75]), '内侧立边顶 75', 'start', 8, -4, 'rd'); g.text(a([400, 75]), 'ขอบด้านในสูง 75', 'start', 8, 13, 't2');
      g.text(a([200, -42]), 'A  溢水口，开在天沟外侧立边', 'middle', 0, 14, 'b'); g.text(a([200, -42]), 'ช่องน้ำล้น เจาะที่ขอบด้านนอกของรางน้ำ', 'middle', 0, 31, 't2');
      g.poly(R(b, -200, 0, 200, 135), 'var(--gut)', 'var(--ink)', 1, 'fill-opacity=".35"'); g.poly(R(b, -D.side - 30, -190, -D.side + 30, 0), 'var(--pvc)');
      for (const z of [-50, -100]) g.poly(R(b, -25, z, 25, z + 50), COL[50]); g.poly(R(b, -25, 0, 25, 170), COL[50]);
      g.line([b([0, 190]), b([0, -200])], 'var(--dim)', 1, 'stroke-dasharray="10 4 2 4"').line([b([-D.side, 20]), b([-D.side, -200])], 'var(--dim)', 1, 'stroke-dasharray="10 4 2 4"');
      g.dim(b([-D.side, -190]), b([0, -190]), -18, '80'); g.call(b([25, -60]), 30, 6, 'A1、A2 挑臂', 'แขนยื่น', '', 'start'); g.call(b([25, 155]), 30, -4, 'V1 上立撑', 'ค้ำตั้งบน', '', 'start'); g.call(b([-D.side - 30, -120]), -30, 0, 'PVC 2″ 外径 60', 'ท่อ PVC 2″ OD 60', '天沟底开孔 φ60 เจาะรู φ60', 'end');
      g.text(b([0, -42]), 'B  落水管贴框架一侧', 'middle', 0, 162 * 15 * g.k + 14 + 24, 'b'); g.text(b([0, -42]), 'ท่อระบายชิดข้างโครง', 'middle', 0, 162 * 15 * g.k + 31 + 24, 't2');
      return g.out();
    },
    fl: W => prof(F.FL, W, ['15', '100', '90', '210', '250', '70'], [26, 40, -30, 56, 30, 30], '展开宽 735 mm　彩板 0.47 mm', 'ความกว้างแผ่คลี่ 735 มม. เมทัลชีท 0.47 มม.', [-1, -1, 1, 1, -1]),
    mesh: W => {
      const g = sheet([-1900, -2500, 3800, 3250], W), E = 'var(--mesh)', by = 60, H = [[-1370, -470, 0], [-600, 600, 26], [470, 1370, 0]], z1 = -650, z0 = -1950;
      // 横剖面（丝网高度为示意）
      g.poly([[-1350, by - 50], [1350, by - 50], [1350, by], [-1350, by]], COL[50], 'none', 0, 'opacity=".35"');
      for (const s of [-1, 1]) { g.poly([[s * 1325, by - 50], [s * 1375, by - 50], [s * 1375, by], [s * 1325, by]], COL[50]); g.poly([[s * 520, by - 40], [s * 480, by - 40], [s * 480, by], [s * 520, by]], COL[40]); }
      for (const [a, b, u] of H) g.line([[a, by + 14 + u], [b, by + 14 + u]], E, 4);
      g.dim([-1350, by], [-500, by], 34, '850'); g.dim([-500, by], [500, by], 34, '1000'); g.dim([500, by], [1350, by], 34, '850'); g.dim([-1350, by], [1350, by], 64, '2700');
      g.call([-1350, by - 25], -26, 40, 'E1 开口边梁', 'คานขอบช่องเปิด', '□50×50×2.3', 'end'); g.call([500, by - 30], 40, 44, 'E2 网片支撑梁，2 根', 'คานรับตะแกรง 2 เส้น', '□40×40×2.3，顶面与 E1 平', 'start');
      // 平面
      for (const [a, b, u] of H) g.poly([[a, z0], [b, z0], [b, z1], [a, z1]], E, E, 1.6, `fill-opacity="${u ? .28 : .14}"`);
      for (const s of [-1, 1]) { g.line([[s * 1350, z0 - 60], [s * 1350, z1 + 60]], COL[50], 5); g.line([[s * 500, z0 - 60], [s * 500, z1 + 60]], COL[40], 5); }
      g.dim([-1370, z0], [-470, z0], -30, '900'); g.dim([470, z0], [1370, z0], -30, '900'); g.dim([-600, z0], [600, z0], -58, '1200'); g.dim([470, z1], [600, z1], 26, '130'); g.dim([-600, z1], [-470, z1], 26, '130');
      for (const [x, t] of [[-950, '0.9 m 卷'], [0, '1.2 m 卷，压在上面'], [950, '0.9 m 卷']]) g.text([x, (z0 + z1) / 2], t, 'middle', 0, -4, 'b'); for (const [x, t] of [[-950, 'ม้วน 0.9 ม.'], [0, 'ม้วน 1.2 ม. วางทับด้านบน'], [950, 'ม้วน 0.9 ม.']]) g.text([x, (z0 + z1) / 2], t, 'middle', 0, 14, 't2');
      g.text([-1420, (z0 + z1) / 2], '气楼长向', 'end', -6, -4); g.text([-1420, (z0 + z1) / 2], 'แนวยาว', 'end', -6, 13, 't2'); g.line([[-1500, z0 + 150], [-1500, z0 + 420]], 'var(--ink)', 1.4).line([[-1530, z0 + 350], [-1500, z0 + 420], [-1470, z0 + 350]], 'var(--ink)', 1.4);
      g.raw(`<text x="${W / 2}" y="${g.Y(-2290)}" text-anchor="middle" class="b">接缝压在 E2 上，用不锈钢丝约每 150 mm 绑扎；卷与卷端头搭接 150，中间留 30–40 mm 自然下垂</text><text x="${W / 2}" y="${g.Y(-2290) + 19}" text-anchor="middle" class="t2">รอยทาบอยู่บน E2 มัดด้วยลวดสแตนเลสทุกประมาณ 150 มม. ปลายม้วนทาบ 150 มม. ปล่อยให้หย่อน 30–40 มม.</text>`);
      return g.out();
    },
    p760: W => {
      const g = sheet([-90, -190, 940, 420], W), P = [[-33, 0]]; for (let i = 0; i < 5; i++) { const c = i * 190; P.push([c - 33, 0], [c - 9.5, 24], [c + 9.5, 24], [c + 33, 0]); if (i < 4) for (const s of [c + 66, c + 95, c + 124]) P.push([s - 14, 0], [s - 9.5, 2], [s + 9.5, 2], [s + 14, 0]); }
      g.line(P, 'var(--skin)', 3.5, 'stroke-linejoin="round"'); for (let i = 0; i < 4; i++) g.dim([i * 190, 24], [i * 190 + 190, 24], 34, '190'); g.dim([0, 24], [760, 24], 66, '760');
      g.dim([223, 0], [347, 0], -34, '124'); g.dim([347, 0], [413, 0], -34, '66'); g.dim([793, 24], [793, 0], 18, '24'); g.dim([370.5, 24], [389.5, 24], 12, '19');
      g.raw(`<text x="${W / 2}" y="${g.Y(-105)}" text-anchor="middle" class="b">PG 760 SB　0.47 mm　มอก. 1128-2562　螺钉固定</text><text x="${W / 2}" y="${g.Y(-105) + 18}" text-anchor="middle" class="t2">ระบบยึดสกรู ใช้กับแผ่นโค้งสองข้าง</text><text x="${W / 2}" y="${g.Y(-105) + 42}" text-anchor="middle">肋沿气楼长向铺，跨在两榀弧肋之间，跨距 2500</text><text x="${W / 2}" y="${g.Y(-105) + 60}" text-anchor="middle" class="t2">วางลอนตามแนวยาว พาดระหว่างโครงโค้ง ช่วงพาด 2500</text>`); return g.out();
    },
    rc: W => { const P = F.RC; return prof(P, W, ['77', '158', '97', '97', '158', '77'], [28, 28, 28, 28, 28, 28], '展开宽 664 mm　彩板 0.47 mm', 'ความกว้างแผ่คลี่ 664 มม. เมทัลชีท 0.47 มม.', [1, -1, 1, -1, 1], 'var(--fl)', g => { g.dim([P[0][0], P[0][1]], [P[6][0], P[6][1]], -40, '600'); }); }
  };
  function prof(P, W, L, off, t1, t2, sg, c = 'var(--fl)', extra) {
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = Math.max(x1 - x0, (y1 - y0) * 1.5) * 1.5, h = Math.max((y1 - y0) * 1.5, w * .5);
    const g = sheet([(x0 + x1) / 2 - w / 2, (y0 + y1) / 2 - h * .54, w, h], W); g.line(P, c, 3.5, 'stroke-linejoin="round"');
    for (let i = 0; i < L.length; i++) g.dim(P[i], P[i + 1], off[i], L[i]);
    // 折弯内角
    for (let i = 1; i < P.length - 1; i++) { const a = [P[i - 1][0] - P[i][0], P[i - 1][1] - P[i][1]], b = [P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]], an = Math.acos((a[0] * b[0] + a[1] * b[1]) / Math.hypot(...a) / Math.hypot(...b)) * 180 / Math.PI, m = [a[0] / Math.hypot(...a) + b[0] / Math.hypot(...b), a[1] / Math.hypot(...a) + b[1] / Math.hypot(...b)], l = Math.hypot(...m) || 1; g.text(P[i], r0(an) + '°', 'middle', m[0] / l * 26 * sg[i - 1], -m[1] / l * 26 * sg[i - 1] + 4, 'rd'); }
    if (extra) extra(g); g.raw(`<text x="${W / 2}" y="${h * g.k - 34}" text-anchor="middle" class="b">${t1}</text><text x="${W / 2}" y="${h * g.k - 16}" text-anchor="middle" class="t2">${t2}</text>`); return g.out();
  }
  return { V, NAME, SEC, COL, wOf };
})();
if (typeof module !== 'undefined') module.exports = Draw;
