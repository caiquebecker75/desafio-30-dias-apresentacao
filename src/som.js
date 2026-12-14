/* Som: nada toca antes do primeiro clique. Tecla S liga e desliga; + e - mudam só o volume da música. */
const som = (() => {
  let cx = null, geral = null, trilho = null, musica = null, ligado = true, nivel = 70; try { nivel = Math.min(100, Math.max(0, +(localStorage.getItem("palco-musica") ?? 70))) || 0; } catch { /* sem armazenamento */ }
  const forca = () => (nivel / 70) ** 1.7; const b = {}, N = ["abertura", "trilha", "suspense", "gota1", "gota2", "gota3", "gota4", "voo", "toque", "certo", "aviso"];
  const baixa = {};
  const pega = (n) => baixa[n] ??= fetch("assets/som/" + n + ".m4a?v=" + VERSAO).then((r) => r.arrayBuffer()).catch(() => null);
  const pronto = async (n) => { if (b[n]) return b[n]; const a = await pega(n); if (!a || !cx) return null; return b[n] ??= await cx.decodeAudioData(a.slice(0)).catch(() => null); };
  const comeco = (x) => { const d = x.getChannelData(0); let i = 0; while (i < 6000 && Math.abs(d[i]) < 4e-4) i++; return i >= 6000 ? 0 : i / x.sampleRate; };
  let vez = 0;
  return {
    adianta() { ["abertura", "trilha"].forEach(pega); setTimeout(() => N.forEach(pega), 2500); },
    async liga() {
      if (cx) { cx.resume(); return; }
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      cx = new A(); geral = cx.createGain(); geral.gain.value = ligado ? 1 : 0; trilho = cx.createGain(); trilho.gain.value = forca(); trilho.connect(geral); const c = cx.createDynamicsCompressor(); c.threshold.value = -10; c.ratio.value = 4; geral.connect(c); c.connect(cx.destination); cx.resume();
      for (const n of N) if (!/abertura|trilha|suspense/.test(n)) pronto(n);
    },
    get ligado() { return ligado; }, get nivel() { return nivel; },
    /** Volume da música, de 0 a 100. Os efeitos não mudam. 70 é o volume de origem. */
    ajusta(v) { nivel = Math.min(100, Math.max(0, Math.round(v))); try { localStorage.setItem("palco-musica", nivel); } catch { /* sem armazenamento */ } if (trilho) trilho.gain.setTargetAtTime(forca(), cx.currentTime, .05); },
    troca() { ligado = !ligado; if (geral) geral.gain.setTargetAtTime(ligado ? 1 : 0, cx.currentTime, .08); return ligado; },
    toca(n, v = 1) { if (!cx || !b[n]) return; const s = cx.createBufferSource(), g = cx.createGain(); s.buffer = b[n]; g.gain.value = v; s.connect(g); g.connect(geral); s.start(); },
    /** Troca a música com passagem suave. desde: segundo em que ela entra. */
    async musica(n, { fade = 1.6, vol = .62, desde = 0, repete = true } = {}) {
      if (!cx) return; if (musica && musica.n === n && repete) { musica.g.gain.setTargetAtTime(vol, cx.currentTime, .5); return; }
      const eu = ++vez, t0 = cx.currentTime, x = n ? await pronto(n) : null; if (eu !== vez) return;
      if (musica) { const m = musica; m.g.gain.cancelScheduledValues(0); m.g.gain.setTargetAtTime(0, cx.currentTime, fade / 3); setTimeout(() => { try { m.s.stop(); } catch { /* já parou */ } }, fade * 1500); musica = null; }
      if (!x) return; const s = cx.createBufferSource(), g = cx.createGain(), i = comeco(x); s.buffer = x; s.loop = repete; s.loopStart = i; s.loopEnd = x.duration;
      g.gain.value = 0; g.gain.setTargetAtTime(vol, cx.currentTime, repete ? fade / 3 : .02); s.connect(g); g.connect(trilho); s.start(0, i + desde + (repete ? 0 : cx.currentTime - t0)); musica = { n, s, g };
    },
    volume(v, t = .5) { if (musica) musica.g.gain.setTargetAtTime(v, cx.currentTime, t); },
  };
})();
