/* Mapa em perspectiva do Parque Ibirapuera, desenhado aqui com dados do OpenStreetMap. Não depende de internet. */
const trilha = (() => {
  const t = $("#mapa"), c = t.getContext("2d"), M = window.MAPA, P = [], S = [0]; for (let i = 0; i < M.trilha.length; i += 2) { P.push([M.trilha[i], M.trilha[i + 1]]); if (i) { const a = P[P.length - 2], b = P[P.length - 1]; S.push(S[S.length - 1] + Math.hypot(b[0] - a[0], b[1] - a[1])); } }
  const total = S[S.length - 1];
  const em = (s) => { s = ((s % total) + total) % total; let a = 0, b = S.length - 1; while (b - a > 1) { const m = (a + b) >> 1; S[m] <= s ? (a = m) : (b = m); } const q = (s - S[a]) / (S[b] - S[a] || 1); return [P[a][0] + (P[b][0] - P[a][0]) * q, P[a][1] + (P[b][1] - P[a][1]) * q]; };
  const est = { s: 0, alfa: 0, quer: 0, alto: 0, queralto: 0, rumo: 0, px: 0, py: 0, desvio: 0 }; let W = 0, H = 0, ult = 0, primeiro = true;
  const tela = () => { const k = Math.min(1.25, devicePixelRatio || 1); W = t.width = innerWidth * k; H = t.height = innerHeight * k; }; addEventListener("resize", tela); tela();
  function passo(agora) {
    est.alfa += (est.quer - est.alfa) * .05; t.style.opacity = est.alfa.toFixed(3); if (est.alfa < .01) { t.style.visibility = "hidden"; return; } t.style.visibility = "";
    if (agora - ult < 24) return; const dt = Math.min(.1, (agora - ult) / 1000); ult = agora; est.alto += (est.queralto - est.alto) * (1 - Math.exp(-dt * 1.5));
    const [x, y] = em(est.s), [x2, y2] = em(est.s + 90), alvo = Math.atan2(x2 - x, -(y2 - y)); let d = alvo - est.rumo; d = Math.atan2(Math.sin(d), Math.cos(d)); est.rumo += primeiro ? d : d * dt * .9; const q = est.alto, cx = x * (1 - q) + -60 * q, cy = y * (1 - q) + 70 * q; if (primeiro) { est.px = cx; est.py = cy; primeiro = false; } est.px += (cx - est.px) * Math.min(1, dt * 4); est.py += (cy - est.py) * Math.min(1, dt * 4);
    const rumo = est.rumo + agora / 60000, co = Math.cos(rumo), se = Math.sin(rumo), alt = 170 + 1250 * q, dist = 300 + 1350 * q, F = H * 1.05, hy = H * (.2 - .34 * q), ox = W * (innerWidth / innerHeight < .8 ? .5 : .54);
    const pr = (X, Y) => { const a = X - est.px, b = Y - est.py, f = a * se - b * co, r = a * co + b * se, z = f + dist; return z < 60 ? null : [ox + r * F / z, hy + alt * F / z, z]; };
    const linha = (l, fecha) => { let antes = false; for (let i = 0; i < l.length; i += 2) { const p = pr(l[i], l[i + 1]); if (!p) { if (!fecha) antes = false; continue; } antes ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); antes = true; } };
    c.clearRect(0, 0, W, H); c.lineJoin = c.lineCap = "round"; const u = H / 900;
    c.fillStyle = "#06356a"; c.beginPath(); for (const l of M.parque) { linha(l, 1); } c.fill(); c.fillStyle = "#0f7fdc"; for (const l of M.agua) { c.beginPath(); linha(l, 1); c.fill(); }
    for (const [k, cor, w] of [["c", "rgba(120,190,255,.34)", 1.2], ["m", "rgba(120,180,255,.36)", 1.6], ["g", "rgba(150,205,255,.66)", 3]]) { c.strokeStyle = cor; c.lineWidth = w * u; c.beginPath(); for (const l of M[k]) linha(l); c.stroke(); }
    c.strokeStyle = "rgba(255,255,255,.28)"; c.lineWidth = 2.5 * u; c.setLineDash([5 * u, 9 * u]); c.beginPath(); linha(M.trilha); c.stroke(); c.setLineDash([]);
    const feito = []; for (let i = 0; i < P.length && S[i] < est.s; i++) feito.push(P[i][0], P[i][1]); feito.push(x, y);
    for (const [w, cor] of [[26, "rgba(38,212,255,.1)"], [15, "rgba(38,212,255,.22)"], [7, "#26d4ff"]]) { c.strokeStyle = cor; c.lineWidth = w * u; c.beginPath(); linha(feito); c.stroke(); }
    const p = pr(x, y); if (p) { const b = (agora / 900) % 1; c.fillStyle = `rgba(244,139,180,${(.5 * (1 - b)).toFixed(2)})`; c.beginPath(); c.ellipse(p[0], p[1], (18 + 60 * b) * u, (9 + 30 * b) * u, 0, 0, 7); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(p[0], p[1] - 4 * u, 14 * u, 0, 7); c.fill(); c.fillStyle = "#f48bb4"; c.beginPath(); c.arc(p[0], p[1] - 4 * u, 9 * u, 0, 7); c.fill(); }
    const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(Math.max(.01, lim(hy / H + .02)), "rgba(0,0,0,0)"); g.addColorStop(lim(hy / H + .3, .02, .9), "#000"); g.addColorStop(1, "#000"); c.globalCompositeOperation = "destination-in"; c.fillStyle = g; c.fillRect(0, 0, W, H); c.globalCompositeOperation = "source-over";
  }
  lacos.add(passo);
  return { est, total, em, latlng: (s) => { const [x, y] = em(s); return [-23.5874 - y / 110574, -46.6576 + x / (111320 * Math.cos(23.5874 * Math.PI / 180))]; }, recomeca() { est.s = 0; est.alto = 0; est.queralto = 0; primeiro = true; } };
})();
