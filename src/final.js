/* 15 · o final: suspense, contagem e o pote que vira QR code. Os tempos são os mesmos da música (fonte/som.py). */
const LINK = "https://projetos.75lab.com.br/desafio-30-dias-dpa/", qrM = App30.qr(LINK), qrN = qrM.size, QZ = 4, QL = 500;
{ let d = ""; for (let y = 0; y < qrN; y++) for (let x = 0; x < qrN; x++) if (qrM.get(y, x)) { let w = 1; while (x + w < qrN && qrM.get(y, x + w)) w++; d += `M${x + QZ} ${y + QZ}h${w}v1h-${w}z`; x += w - 1; } $(".qr").innerHTML = `<svg viewBox="0 0 ${qrN + QZ * 2} ${qrN + QZ * 2}" shape-rendering="crispEdges"><path d="${d}" fill="#000738"/></svg>`; }
const gotas = (() => {
  const t = $("#gotas"), c = t.getContext("2d"); let g = [], t0 = 0, vivo = false, k = 1; const CORES = ["#26d4ff", "#00a5f7", "#0041a8", "#ffffff", "#f48bb4"];
  const tela = () => { k = Math.min(1.5, devicePixelRatio || 1); t.width = innerWidth * k; t.height = innerHeight * k; }; addEventListener("resize", tela); tela();
  /** Explode do pote, gira no ar e cada gota pousa em um quadradinho do QR. */
  function solta(cx, cy, qx, qy, lado) {
    g = []; const m = lado / (qrN + QZ * 2); for (let y = 0; y < qrN; y++) for (let x = 0; x < qrN; x++) if (qrM.get(y, x)) { const a = Math.random() * Math.PI * 2, v = 240 + Math.random() * 760; g.push({ ox: cx, oy: cy, a, v, gi: (Math.random() - .5) * 2.4, tx: qx + (x + QZ + .5) * m, ty: qy + (y + QZ + .5) * m, r: 5 + Math.random() * 12, m, cor: CORES[g.length % 5], at: .25 * Math.random() + .5 * (Math.hypot(x - qrN / 2, y - qrN / 2) / qrN) }); }
    for (let i = 0; i < 260; i++) { const a = Math.random() * Math.PI * 2; g.push({ ox: cx, oy: cy, a, v: 500 + Math.random() * 1300, gi: 0, livre: 1, r: 3 + Math.random() * 12, cor: CORES[i % 5] }); } t0 = performance.now(); vivo = true;
  }
  const MAR = [0, 7, 56];
  lacos.add((agora) => {
    if (!vivo) return; const s = (agora - t0) / 1000, K = tam.k * k, X = t.width / 2 - tam.w / 2 * K, Y = t.height / 2 - tam.h / 2 * K; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, t.width, t.height); c.setTransform(K, 0, 0, K, X, Y); if (s > 5.2) { vivo = false; return; }
    for (const p of g) {
      const e = 1 - Math.exp(-2.6 * s), raio = p.v * e * .82, an = p.a + p.gi * s * .5; let x = p.ox + Math.cos(an) * raio, y = p.oy + Math.sin(an) * raio * .72 + (p.livre ? 420 * s * s : 60 * s * s);
      if (p.livre) { const al = 1 - lim((s - 1) / 1.4); if (al <= 0 || y > tam.h + 400) continue; c.globalAlpha = al; c.fillStyle = p.cor; c.beginPath(); c.arc(x, y, p.r, 0, 7); c.fill(); c.globalAlpha = 1; continue; }
      const q = suave(lim((s - 1.15 - p.at) / 1.5)); x += (p.tx - x) * q; y += (p.ty - y) * q; const l = p.r * 2 + (p.m * 1.02 - p.r * 2) * q, rr = l / 2 * (1 - q), z = lim((q - .55) / .45); const h = p.cor, a = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), b = a.map((v, i) => Math.round(v + (MAR[i] - v) * z));
      c.fillStyle = `rgb(${b})`; c.beginPath(); if (rr > .4) c.roundRect(x - l / 2, y - l / 2, l, l, rr); else c.rect(x - l / 2, y - l / 2, l, l); c.fill();
    }
  });
  return { solta, limpa() { vivo = false; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, t.width, t.height); } };
})();
const FIM = { t: 0, vivo: false, i: 0 };
cena({ id: "final", titulo: "Só mais uma coisa", tom: "escuro", creme: ["#000000", "#000000", "#000000", 0, 1], fone: FORA, espera: 60, quieta: true,
  fala: "Espere a tela apagar. Deixe o silêncio trabalhar. Quando pedir o celular, pegue o seu também. A contagem é automática, e o QR fica na tela o tempo que você quiser.",
  avanca() { if (!FIM.vivo) return atual === cenas.length - 1; const p = FIM.passos[FIM.i]; if (!p) return true; FIM.t -= (p[0] - FIM.agora()) * 1000; som.musica("suspense", { repete: false, vol: .95, desde: p[0], fade: .12 }); return true; },
  async entra(f) {
    const P = potePor(".pote-final"), el = $(".pote-final"), n = { ...ZERO }, cor = (b) => partes.final.forEach((p) => p.classList.toggle("revela", b)), mira = $(".mira"), conta = $(".conta"), halo = $(".camada.final .halo"); P.por(n); batidaZera("final"); cor(false); mira.className = "mira"; conta.className = "conta"; conta.textContent = ""; el.className = "pote pote-final"; halo.className = "halo"; gotas.limpa(); $("#clarao").className = ""; $("#escuro").classList.add("on"); $(".apagada").classList.remove("on"); app.abre();
    const num = (t, k) => { conta.className = "conta"; void conta.offsetWidth; conta.textContent = t; conta.className = "conta on"; n[k] = 1; P.por(n); el.style.setProperty("--e", (1 + PILARES.indexOf(k) * .06).toFixed(2)); };
    FIM.passos = [[1.5, () => batida(1)], [5, () => { batida(9); el.classList.add("pulsa"); halo.classList.add("pulsa"); }], [8.5, () => batida(2)], [11.6, () => batida(3)], [15.6, () => { batida(4); mira.classList.add("on"); }], [19.6, () => { batida(9); el.classList.remove("pulsa"); el.classList.add("conta-ja"); mira.classList.add("perto"); num("3", "proteina"); }], [20.7, () => num("2", "zero")], [21.8, () => num("1", "probiotico")], [22.9, () => { conta.className = "conta"; n.natural = 1; P.por(n); el.classList.add("treme"); }],
      [24, () => { const r = tam.pe ? [200, 470, 500] : [550, 190, QL]; $("#clarao").className = "on"; $("#escuro").classList.remove("on"); creme.cor("#004b99", "#0088dd", "#26d4ff", .8, .15); el.classList.add("foi"); halo.className = "halo"; mira.classList.add("some"); gotas.solta(tam.w / 2, tam.h / 2, ...r); cor(true); }],
      [28, () => { for (const p of partes.final) p.classList.add("pronto"); pose({ x: 520, y: 14, ry: -14, s: .92, pe: { x: 0, y: 1500 } }, 1.9, sai); }]];
    FIM.t = performance.now(); FIM.agora = () => (performance.now() - FIM.t) / 1000; FIM.i = 0; FIM.vivo = true; som.musica("suspense", { repete: false, vol: .95, fade: .5 });
    while (FIM.i < FIM.passos.length) { if (!f.vivo) throw PAROU; if (FIM.agora() >= FIM.passos[FIM.i][0]) FIM.passos[FIM.i++][1](); else await zzz(16); } FIM.vivo = false;
    await zzz(20000); if (f.vivo) som.musica("trilha", { vol: .4, fade: 3 });
  }, sai() { FIM.vivo = false; $("#escuro").classList.remove("on"); gotas.limpa(); $("#clarao").className = ""; for (const p of partes.final) p.classList.remove("revela", "pronto"); $(".pote-final").className = "pote pote-final"; batidaZera("final"); } });
