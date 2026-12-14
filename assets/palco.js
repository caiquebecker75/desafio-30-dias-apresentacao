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

/* Fundo vivo: uma superfície cremosa de iogurte, iluminada, que muda de cor a cada cena. */
const creme = (() => {
  const t = document.getElementById("creme"), gl = t.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance" });
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const at = { a: hex("#00020f"), b: hex("#000738"), c: hex("#0041a8"), rel: .5, foco: .6 }, al = { ...at };
  let u = null, ult = 0, tempo = 20, quadro = 0;
  if (gl) {
    const V = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
    const F = `precision highp float;uniform vec2 r;uniform float t,rel,foco;uniform vec3 a,b,c;
    float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    float m(vec2 p){return n(p)*.62+n(p*2.03+7.1)*.27+n(p*4.1+3.7)*.11;}
    float k(vec2 p){vec2 q=vec2(m(p+t*.05),m(p+vec2(5.2,1.3)-t*.04));return m(p*.9+2.3*q+vec2(t*.03,-t*.02));}
    void main(){vec2 p=(gl_FragCoord.xy-.5*r)/r.y*1.55;float e=.012,f=k(p),x=k(p+vec2(e,0)),y=k(p+vec2(0,e));
    vec3 N=normalize(vec3((f-x)/e,(f-y)/e,1.15)),L=normalize(vec3(-.45,.75,.62));float d=max(dot(N,L),0.),s=pow(max(dot(reflect(-L,N),vec3(0,0,1)),0.),26.);
    vec3 q=mix(a,b,smoothstep(.28,.58,f));q=mix(q,c,smoothstep(.5,.78,f));float w=d-.62;vec3 z=min(q,c);q=w<0.?mix(q,z*z,clamp(-w*rel*2.1,0.,1.)):q+q*w*rel*1.1;q+=vec3(.75,.9,1.)*s*rel*.22;
    float v=length((gl_FragCoord.xy/r-.5)*vec2(1.1,1.2));q=mix(q,a,smoothstep(.25,.95,v)*foco);gl_FragColor=vec4(q+(h(gl_FragCoord.xy+t)-.5)*.012,1.);}`;
    const mk = (k, s) => { const o = gl.createShader(k); gl.shaderSource(o, s); gl.compileShader(o); return o; }, P = gl.createProgram();
    gl.attachShader(P, mk(gl.VERTEX_SHADER, V)); gl.attachShader(P, mk(gl.FRAGMENT_SHADER, F)); gl.linkProgram(P);
    if (gl.getProgramParameter(P, gl.LINK_STATUS)) {
      gl.useProgram(P); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(P, 0, "p"); gl.vertexAttribPointer(gl.getAttribLocation(P, "p"), 2, gl.FLOAT, false, 0, 0);
      u = Object.fromEntries(["r", "t", "rel", "foco", "a", "b", "c"].map((k) => [k, gl.getUniformLocation(P, k)]));
    }
  }
  const tam = () => { const k = Math.min(.5, 620 / Math.max(innerWidth, innerHeight)); t.width = Math.max(2, innerWidth * k); t.height = Math.max(2, innerHeight * k); gl?.viewport(0, 0, t.width, t.height); };
  addEventListener("resize", tam); tam();
  return {
    vel: 1,
    cor(a, b, c, rel = .5, foco = .4) { al.a = hex(a); al.b = hex(b); al.c = hex(c); al.rel = rel; al.foco = foco; document.body.style.backgroundColor = a; },
    passo(agora) {
      const dt = Math.min(.1, (agora - ult) / 1000); if (dt < .03) return; ult = agora; tempo += dt * this.vel; const k = 1 - Math.exp(-dt * 3.2);
      for (const q of ["a", "b", "c"]) at[q] = at[q].map((v, i) => v + (al[q][i] - v) * k); at.rel += (al.rel - at.rel) * k; at.foco += (al.foco - at.foco) * k;
      if (!u) return; gl.uniform2f(u.r, t.width, t.height); gl.uniform1f(u.t, tempo); gl.uniform1f(u.rel, at.rel); gl.uniform1f(u.foco, at.foco); for (const q of ["a", "b", "c"]) gl.uniform3fv(u[q], at[q]); gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
})();

/* Motor: um palco, um iPhone com o app de verdade dentro e cenas que se seguem sem corte. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], html = document.documentElement;
const PARADO = matchMedia("(prefers-reduced-motion: reduce)").matches;
const suave = (x) => x < .5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2, sai = (x) => 1 - (1 - x) ** 4, lim = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const zzz = (ms) => new Promise((r) => setTimeout(r, ms));
const PAROU = Symbol("parou");

/* ---------- tamanho do palco ---------- */
const palco = $("#palco"), tam = { w: 1600, h: 900, k: 1, pe: false };
function medir() {
  tam.pe = innerWidth / innerHeight < .8; html.classList.toggle("pe", tam.pe); [tam.w, tam.h] = tam.pe ? [900, 1600] : [1600, 900];
  tam.k = Math.min(innerWidth / tam.w, innerHeight / tam.h); palco.style.cssText = `width:${tam.w}px;height:${tam.h}px;margin:${-tam.h / 2}px 0 0 ${-tam.w / 2}px;transform:scale(${tam.k})`;
}
addEventListener("resize", () => { const a = tam.pe; medir(); if (a !== tam.pe && atual >= 0) pose(cenas[atual].fone, 0); });

/* ---------- camadas das cenas e palavras que entram uma a uma ---------- */
const partes = {};
for (const t of $$("template[data-cena]")) {
  const c = t.content.cloneNode(true), id = t.dataset.cena; partes[id] = [];
  for (const lado of ["tras", "frente"]) { const d = $("." + lado, c); d.className = "camada " + id; d.dataset.cena = id; $("#" + lado).append(d); partes[id].push(d); } t.remove();
}
for (const e of $$("[data-pal]")) { const q = e.textContent.split(" "); e.setAttribute("aria-label", e.textContent.replace("|", "")); e.innerHTML = q.map((p, i) => p === "|" ? "<br>" : `<span class="pal" aria-hidden="true" style="--i:${i}"><i>${p}</i></span>`).join(" "); }
const peca = (s, id = cenas[atual].id) => { for (const p of partes[id]) { const x = $(s, p); if (x) return x; } };

/* ---------- objetos em 3D ---------- */
const fone = $("#fone"), note = $("#note");
for (let i = 0; i < 12; i++) { const l = document.createElement("i"); l.className = "borda"; l.style.transform = `translateZ(${(i - 5.5) * 2.3}px)`; if (i === 0 || i === 11) l.classList.add("quina"); fone.prepend(l); }
const FORA = { x: 0, y: 1250, z: 0, rx: 18, ry: 0, rz: 0, s: .9, f: 0, m: 0 };
class Corpo {
  constructor(el, p) { this.el = el; this.p = { ...FORA, ...p }; this.de = this.p; this.ate = this.p; this.t0 = 0; this.dur = 0; this.e = suave; }
  ir(p, s = 1.5, e = suave) { this.de = { ...this.p }; this.ate = { ...FORA, rx: 0, f: 1, m: 1, ...p }; this.t0 = performance.now(); this.dur = s * 1000; this.e = e; if (!s) this.p = { ...this.ate }; return zzz(s * 1000); }
  passo(t) {
    const q = this.dur ? lim((t - this.t0) / this.dur) : 1, k = this.e(q); for (const c in this.p) this.p[c] = this.de[c] + (this.ate[c] - this.de[c]) * k;
    const p = this.p, f = p.f, o = t / 1000, v = p.y < 1150 && p.y > -1150 && Math.abs(p.x) < 1500; this.el.style.visibility = v ? "visible" : "hidden"; if (!v) return;
    const rx = p.rx + (Math.sin(o * .7) * .7 - mouse.y * 3 * p.m) * (f ? 1 : 0), ry = p.ry + (Math.sin(o * .53 + 1) * 1.1 + mouse.x * 4 * p.m) * (f ? 1 : 0);
    this.el.style.transform = `translate3d(${p.x.toFixed(2)}px,${(p.y + Math.sin(o * .9) * 5 * f).toFixed(2)}px,${p.z.toFixed(2)}px) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) rotateZ(${p.rz.toFixed(3)}deg) scale(${p.s.toFixed(4)})`;
    this.el.style.setProperty("--luz", (50 + ry * 1.6 - p.rz).toFixed(1) + "%");
  }
}
const mouse = { x: 0, y: 0, ax: 0, ay: 0 };
const corpoFone = new Corpo(fone), corpoNote = new Corpo(note);
const doJeito = (p) => p && (tam.pe && p.pe ? { ...p, ...p.pe } : p);
const pose = (p, s = 1.5, e) => corpoFone.ir(doJeito(p) ?? FORA, s, e), poseNote = (p, s = 1.6, e) => corpoNote.ir(doJeito(p) ?? FORA, s, e);

/* ---------- laço único ---------- */
const lacos = new Set();
(function quadro(t) { requestAnimationFrame(quadro); if (document.hidden) return; mouse.x += (mouse.ax - mouse.x) * .06; mouse.y += (mouse.ay - mouse.y) * .06; creme.passo(t); corpoFone.passo(t); corpoNote.passo(t); window.Aparelhos?.quadro(); for (const f of lacos) f(t); })(performance.now());

/* ---------- cenas ---------- */
const cenas = []; let atual = -1, ficha = { vivo: false }, filme = false;
const cena = (c) => cenas.push(c);
/** Espera que some quando a cena troca: nada de uma cena continua na seguinte. */
const ms = (n, f = ficha) => new Promise((ok, no) => setTimeout(() => (f.vivo ? ok() : no(PAROU)), n));
const confere = (f) => { if (!f.vivo) throw PAROU; };
async function ir(i, direto) {
  i = lim(i, 0, cenas.length - 1); if (i === atual) return; const antes = atual, c = cenas[i]; ficha.vivo = false; if (antes >= 0) { cenas[antes].sai?.(); for (const p of partes[cenas[antes].id]) p.classList.remove("on"); }
  atual = i; const f = (ficha = { vivo: true, filme }); dedo.some(); html.dataset.cena = c.id; html.dataset.tom = c.tom ?? "escuro"; history.replaceState(null, "", "#" + c.id);
  $("#prog").style.width = (i / (cenas.length - 1) * 100) + "%"; $("#onde").textContent = `${i + 1} de ${cenas.length}`; $$("#sumario button[data-i]").forEach((b) => b.toggleAttribute("aria-current", +b.dataset.i === i)); $("#fala").textContent = c.fala;
  creme.cor(...c.creme); if (c.musica) som.musica(c.musica); if (antes >= 0 && !c.quieta) som.toca("voo", .5);
  pose(c.fone, c.voo ?? 1.6); poseNote(c.note, 1.5);
  try { await ms(c.espera ?? (antes < 0 ? 100 : 420), f); for (const p of partes[c.id]) p.classList.add("on"); await c.entra?.(f); if (!f.vivo) return; await ms(c.fica ?? 2600, f); if (filme && i < cenas.length - 1) ir(i + 1); }
  catch (x) { if (x !== PAROU) { console.error(c.id, x); if (f.vivo && filme) { await zzz(3500); if (f.vivo) ir(i + 1); } } }
}
const avanca = () => { if (cenas[atual].avanca?.()) return; ir(atual + 1); };

/* ---------- o app de verdade ---------- */
const app = {
  q: $("#app"), mem: {}, gps: () => [-23.5874, -46.6576],
  get doc() { try { return this.win.__velho ? null : this.q.contentDocument; } catch { return null; } }, get win() { return this.q.contentWindow; },
  $(s) { return this.doc?.querySelector(s) ?? null; }, $$(s) { return [...(this.doc?.querySelectorAll(s) ?? [])]; },
  texto(t, s = "button,a") { const r = t instanceof RegExp ? t : null; return this.$$(s).filter((e) => e.offsetWidth && (r ? r.test(e.textContent) : e.textContent.includes(t))).at(-1) ?? null; },
  async espera(o, f = ficha, max = 12000) { const t = performance.now(); for (;;) { confere(f); let e = null; try { e = typeof o === "function" ? o() : this.$(o); } catch { /* ainda abrindo */ } if (e) return e; if (performance.now() - t > max) throw new Error("não achei " + o); await zzz(50); } },
  /** Zera o app: banco e sessão da cabine, nunca os da demonstração pública. */
  async abre(limpo = true) {
    if (limpo) { for (const k in this.mem) delete this.mem[k]; this.mem.voz = "0"; this.mem.visitante = "palco"; /* banco novo a cada começo: duas abas abertas nunca travam uma à outra */ try { indexedDB.deleteDatabase(window.__palco.banco + "desafio30-demo"); } catch { /* ainda não existia */ } window.__palco.banco = "palco-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7) + "-"; }
    const h = limpo ? "" : this.win.location.hash; try { this.win.__velho = 1; } catch { /* vazio */ } const vez = (this.vez = (this.vez ?? 0) + 1), vai = () => this.q.contentWindow.location.replace("app/index.html?v=" + VERSAO + "&r=" + Date.now() + h); vai(); this.sujo = false;
    /* se o navegador não trocou de página, tenta de novo */
    for (let i = 0; i < 3; i++) { await zzz(3500); if (this.vez !== vez) return; let ok = false; try { ok = !this.win.__velho && /app\/index/.test(this.win.location.pathname); } catch { /* trocando */ } if (ok) return; vai(); }
  },
  async naCapa(f) { if (this.$(".capa")) return; if (!this.$(".abrindo")) this.abre(); await this.espera(".capa", f, 25000); },
  async dentro(f) { const x = await this.espera(() => this.$(".capa .botao.vidro") ?? this.$("main.tela"), f, 25000); if (x.matches("button")) { x.click(); await this.espera("main.tela", f, 25000); } },
  /** Fecha o que estiver aberto e vai para uma aba. */
  async em(h, f) { await this.dentro(f); this.$(".festa .festa-seguir")?.click(); delete this.mem.treino; this.win.__vel?.(1); this.win.location.hash = "x"; await zzz(60); this.win.location.hash = h; const a = h.split("/")[0]; await this.espera(() => this.$("main.tela-" + a) && !this.$(".pagina,.treino"), f, 4000).catch((x) => { if (x === PAROU) throw x; }); const m = this.$("main.tela"); if (m) m.scrollTop = 0; confere(f); },
  async rola(e, ate, t = 1200, f = ficha) { if (typeof e === "string") e = this.$(e); if (!e) return; const de = e.scrollTop, fim = Math.min(ate, e.scrollHeight - e.clientHeight), t0 = performance.now(), b = e.style.scrollBehavior; e.style.scrollBehavior = "auto"; for (;;) { confere(f); const k = lim((performance.now() - t0) / t); e.scrollTop = de + (fim - de) * suave(k); if (k >= 1) break; await new Promise(requestAnimationFrame); } e.style.scrollBehavior = b; },
  async mostra(e, f = ficha, y = .5) { const r = e.getBoundingClientRect(), p = e.closest("main.tela,.pagina-rola,.folha-caixa"); if (!p) return; if (r.top > 110 && r.bottom < 740) return; await this.rola(p, p.scrollTop + r.top - 852 * y + r.height / 2, 750, f); },
  async toca(o, { segura = 0, vai = 460, f = ficha, calado = false } = {}) {
    const e = o?.nodeType ? o : await this.espera(typeof o === "string" && !/^[.#[]/.test(o) ? () => this.texto(o) : o, f); await this.mostra(e, f); const r = e.getBoundingClientRect(); dedo.vai(r.left + Math.min(r.width / 2, r.width - 30), r.top + r.height / 2, vai); await ms(vai + 40, f); dedo.aperta(); if (!calado) som.toca("toque", .9);
    const W = this.win, ev = (n) => e.dispatchEvent(new W.PointerEvent(n, { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 })); ev("pointerdown"); await ms(Math.max(90, segura), f); ev("pointerup"); if (!segura) e.click(); dedo.solta(); return e;
  },
  async escreve(e, t, f = ficha, W = this.win, passo = 38) { const por = Object.getOwnPropertyDescriptor(e.tagName === "TEXTAREA" ? W.HTMLTextAreaElement.prototype : W.HTMLInputElement.prototype, "value").set; for (let i = 1; i <= t.length; i++) { por.call(e, t.slice(0, i)); e.dispatchEvent(new W.Event("input", { bubbles: true })); await ms(passo, f); } },
};
const dedo = { e: $("#dedo"), vai(x, y, t) { this.e.style.transitionDuration = t + "ms"; this.e.style.transform = `translate(${x}px,${y}px)`; this.e.classList.add("on"); }, aperta() { this.e.classList.add("ap"); }, solta() { this.e.classList.remove("ap"); }, some() { this.e.classList.remove("on", "ap"); } };
/* a barra de cima do celular fica branca sobre fundo escuro, como no aparelho */
setInterval(() => { const a = app, s = $(".status"); let claro = true; try { claro = a.$(".pagina .pagina-topo,.pagina") ? !!a.$(".pagina:last-of-type .perfil-capa") : a.$(".treino") ? !a.$(".treino.antes") : a.$(".folha") ? true : !a.$("main.tela-comunidade,main.tela-voce,.passos"); } catch { /* abrindo */ } s.classList.toggle("tinta", !claro); }, 220);
window.__palco = { banco: "palco-", mem: app.mem, ponto: () => app.gps(), tecla, mexeu, tocou() { if (ficha.vivo && atual > 3) { ficha.vivo = false; dedo.some(); for (const p of partes[cenas[atual].id]) p.classList.add("on"); } } };

/* ---------- controles ---------- */
let some = 0; function mexeu() { html.classList.add("mexeu"); clearTimeout(some); some = setTimeout(() => html.classList.remove("mexeu"), 2200); }
const ACAO = {
  ant: () => ir(atual - 1), prox: avanca, lista: () => $("#sumario").classList.toggle("on"), fecha: () => $("#sumario").classList.remove("on"),
  som() { const l = som.troca(); $('[data-a="som"]').setAttribute("aria-pressed", l); },
  filme(v) { filme = typeof v === "boolean" ? v : !filme; $('[data-a="filme"]').setAttribute("aria-pressed", filme); if (filme && typeof v !== "boolean" && atual < cenas.length - 1) ir(atual + 1); },
  cheia() { const d = document; if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen ?? d.webkitExitFullscreen).call(d); else (html.requestFullscreen ?? html.webkitRequestFullscreen)?.call(html)?.catch?.(() => {}); },
  async comecar() { await som.liga(); ACAO.filme(false); ir(1); }, async assistir() { await som.liga(); ACAO.filme(true); ir(1); },
};
/* volume da música: arrastar na barra, ou teclas + e - */
const volume = { e: $("#vol input"), mostra() { this.e.value = som.nivel; this.e.style.setProperty("--v", som.nivel + "%"); $("#vol output").textContent = som.nivel; }, muda(v) { som.liga(); som.ajusta(v); if (som.nivel && !som.ligado) ACAO.som(); this.mostra(); } };
volume.mostra(); volume.e.addEventListener("input", () => { volume.muda(+volume.e.value); mexeu(); }); volume.e.addEventListener("pointerup", () => volume.e.blur());
function tecla(e) {
  if (e.metaKey || e.ctrlKey || e.altKey) return; const k = e.key; if (e.target === volume.e && /^(Arrow|Home|End|Page)/.test(k)) return;
  if (/^[+=]$/.test(k)) { volume.muda(som.nivel + 10); mexeu(); return; } if (/^[-_]$/.test(k)) { volume.muda(som.nivel - 10); mexeu(); return; }
  if (["ArrowRight", "PageDown", " ", "Enter", "ArrowDown"].includes(k)) { if ((k === "Enter" || k === " ") && e.target?.closest?.("button,a")) return; e.preventDefault(); som.liga(); avanca(); }
  else if (["ArrowLeft", "PageUp", "ArrowUp", "Backspace"].includes(k)) { e.preventDefault(); ir(atual - 1); }
  else if (k === "Home") ir(0); else if (k === "End") ir(cenas.length - 1); else if (k === "Escape") ACAO.fecha();
  else if (/^[sm]$/i.test(k)) (/s/i.test(k) ? ACAO.som : ACAO.lista)(); else if (/^f$/i.test(k)) ACAO.cheia(); else if (/^p$/i.test(k)) { som.liga(); ACAO.filme(); } else if (/^[nr]$/i.test(k)) $("#fala").classList.toggle("on");
}
addEventListener("keydown", tecla);
addEventListener("click", (e) => { const b = e.target.closest("[data-a]"); if (b) { som.liga(); ACAO[b.dataset.a](); } else if (!e.target.closest("#sumario")) ACAO.fecha(); });
addEventListener("pointermove", (e) => { mexeu(); if (e.pointerType === "mouse") { mouse.ax = e.clientX / innerWidth * 2 - 1; mouse.ay = e.clientY / innerHeight * 2 - 1; } }, { passive: true });
let x0 = null; addEventListener("touchstart", (e) => { x0 = e.target.closest?.("#barra,#sumario") ? null : [e.touches[0].clientX, e.touches[0].clientY]; mexeu(); }, { passive: true });
addEventListener("touchend", (e) => { if (!x0) return; const dx = e.changedTouches[0].clientX - x0[0], dy = e.changedTouches[0].clientY - x0[1]; x0 = null; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) { som.liga(); dx < 0 ? avanca() : ir(atual - 1); } }, { passive: true });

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

const { PoteVivo, desenharPote, desenhoDoIcone, INFO, PILARES } = App30;
const ZERO = { proteina: 0, zero: 0, probiotico: 0, natural: 0 }, CHEIO = { proteina: 1, zero: 1, probiotico: 1, natural: 1 };
const potes = {}; const potePor = (s) => potes[s] ??= new PoteVivo($(s), { aoTampar: () => som.toca("gota4", .9) });
const batida = (n) => { for (const p of partes[cenas[atual].id]) for (const e of $$("[data-b]", p)) { const b = +e.dataset.b; e.classList.toggle("on", b === n); e.classList.toggle("foi", b < n); } };
const foto = (n) => `assets/fotos/${n}.webp`;
const MARINHO = ["#00020f", "#00082f", "#003a9a"], KV = ["#004b99", "#0079cf", "#22c6fb"], LEITE = ["#ffffff", "#f3f9ff", "#dcecfb"];

/* 1 · capa */
cena({ id: "capa", titulo: "Abertura", tom: "escuro", creme: [...MARINHO, .9, .75], musica: "abertura", fone: FORA,
  fala: "Boa tarde. Hoje a gente não veio mostrar um projeto. Veio mostrar um aplicativo pronto para usar. Clique em Começar para ligar o som. O volume da música fica na barra de baixo, ou nas teclas mais e menos.",
  async entra() { await new Promise(() => {}); } });

/* 2 · a pergunta */
let pulo = null; const beat = (t, f) => new Promise((ok, no) => { const i = setTimeout(() => fim(), t); const fim = () => { clearTimeout(i); pulo = null; f.vivo ? ok() : no(PAROU); }; pulo = fim; });
cena({ id: "frase", titulo: "A pergunta", tom: "escuro", creme: ["#00020f", "#000312", "#000a30", .3, .9], musica: "abertura", fone: FORA, fica: 500,
  fala: "Você já começou alguma coisa numa segunda-feira. O difícil é a terça. A gente partiu daí.",
  avanca() { if (!pulo || $('.dita[data-b="3"]').classList.contains("on")) return false; pulo(); return true; },
  async entra(f) { batida(1); await beat(2700, f); batida(2); await beat(3000, f); batida(3); await beat(3300, f); }, sai() { batidaZera("frase"); } });
const batidaZera = (id) => { for (const p of partes[id]) for (const e of $$("[data-b]", p)) e.classList.remove("on", "foi"); };

/* 3 · o pote */
const HAB = [["proteina", "Movimento", "Vinte minutos do seu jeito", 285], ["zero", "Sem açúcar", "Uma troca sua por dia", 292], ["probiotico", "Água", "Copo a copo, até a sua meta", 560], ["natural", "Receita", "Algo que você faz em casa com iogurte natural", 400]];
cena({ id: "pote", titulo: "Um pote por dia", tom: "escuro", creme: [...KV, .75, .25], musica: "trilha", fone: FORA, espera: 250, fica: 2600,
  fala: "A ideia cabe em um objeto que a marca já tem: o pote. São quatro hábitos, um para cada iogurte da linha. Cada hábito que você faz enche uma camada.",
  async entra(f) {
    const g = $(".gigante"), l = $(".legenda-pote"), p = potePor(".pote-grande"), n = { ...ZERO }; p.por(n); $(".pote-fim").classList.remove("on"); g.classList.remove("recua"); await ms(700, f);
    for (const [i, [k, nome, frase, t]] of HAB.entries()) {
      g.classList.remove("entra"); l.classList.remove("on"); void g.offsetWidth; g.textContent = nome; g.style.fontSize = (tam.pe ? t * .47 : t) + "px"; g.classList.add("entra");
      $("img", l).src = `assets/marca/pilar-${k}.png`; $("b", l).textContent = INFO[k].marca; $("em", l).textContent = frase; l.classList.add("on");
      await ms(260, f); n[k] = 1; p.por(n); setTimeout(() => f.vivo && som.toca("gota" + (i + 1)), 260); await ms(2150, f);
    }
    l.classList.remove("on"); g.classList.remove("entra"); await ms(350, f); p.por(n, { texto: "30" }); await ms(700, f); som.toca("certo", .6); $(".pote-fim").classList.add("on"); await ms(1400, f);
  }, sai() { $(".legenda-pote").classList.remove("on"); $(".pote-fim").classList.remove("on"); $(".gigante").classList.remove("entra"); } });

/* 4 · a revelação do iPhone */
cena({ id: "fone", titulo: "O aplicativo", tom: "escuro", creme: ["#00020f", "#00051f", "#002a78", .7, .85], musica: "trilha", fone: { x: 0, y: 60, z: -900, rx: 8, ry: -560, rz: -14, s: 1.05, f: 0, m: 0 }, voo: 0, fica: 1800, espera: 300,
  fala: "E esse pote agora vive aqui dentro. O que vocês vão ver na tela não é vídeo. É o aplicativo funcionando, ao vivo.",
  async entra(f) {
    const ap = $(".apagada"); ap.classList.add("on"); const capa = app.naCapa(f).catch(() => {}); await ms(200, f);
    await Promise.all([pose({ x: 0, y: 8, ry: 0, s: .95, m: 1, pe: { y: 205, s: 1.1 } }, 4.2, (x) => 1 - (1 - x) ** 3), ms(3000, f).then(() => capa).then(() => { confere(f); ap.classList.remove("on"); som.toca("certo", .7); for (const p of partes.fone) p.classList.add("aceso"); })]); await ms(1600, f);
  }, sai() { $(".apagada").classList.remove("on"); for (const p of partes.fone) p.classList.remove("aceso"); } });

/* 5 · o dia */
$(".habitos").innerHTML = ["zero", "natural", "proteina", "probiotico"].map((k) => `<li data-k="${k}" style="--c:${INFO[k].cor}"><img src="assets/marca/pilar-${k}.png" alt=""><span>${{ zero: "Troca sem açúcar", natural: "Receita", proteina: "Movimento", probiotico: "Água" }[k]}</span><svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg></li>`).join("");
const HOJE = { x: 0, y: 14, s: .97, pe: { y: 245, s: 1.1 } };
cena({ id: "hoje", titulo: "Um dia no app", tom: "claro", creme: [...LEITE, .2, .1], musica: "trilha", fone: HOJE, fica: 2600,
  fala: "Imagine que hoje é o seu dia 12. Você troca a sobremesa, faz uma receita, treina e bebe água. O seu pote encheu. É simples assim, todo dia.",
  async entra(f) {
    const feito = (k) => { const l = $(`.habitos [data-k="${k}"]`); if (l.classList.contains("ok")) return; l.classList.add("ok"); som.toca("certo", .4); }; $$(".habitos li").forEach((l) => l.classList.remove("ok")); $("#pts").textContent = "0";
    const olho = setInterval(() => { if (!f.vivo && atual !== 4) return clearInterval(olho); const x = app.$(".dia-pontos strong")?.textContent; if (x) $("#pts").textContent = x; }, 120);
    if (app.sujo || !app.$(".capa")) { if (app.sujo) app.abre(); await app.espera(() => app.$(".capa .botao.vidro") ?? app.$("main.tela-hoje"), f, 25000); }
    const b = app.$(".capa .botao.vidro"); if (b) { await ms(500, f); await app.toca(b, { f }); } await app.espera("main.tela-hoje", f, 25000); app.sujo = true; await ms(1500, f);
    await app.toca("Fazer a troca do dia", { f }); await ms(650, f); await app.toca("Fiz essa troca", { f }); await app.espera(() => app.$(".pilulas li.pronta"), f); feito("zero"); await ms(1300, f);
    await app.toca("Ver a receita do dia", { f }); await ms(650, f); await app.toca("Com fruta", { f }); await ms(500, f); feito("natural"); await ms(1300, f);
    await app.toca(".mais-aba", { f }); await ms(450, f); await app.toca(() => app.texto("Já me mexi"), { f }); await ms(600, f); await app.toca(() => app.$$(".folha .botao,.folha-pe .botao").filter((x) => x.offsetWidth && !x.disabled).at(-1), { f }); await ms(600, f); feito("proteina"); await app.em("hoje", f); await ms(800, f);
    for (let i = 0; i < 14 && !app.$(".festa"); i++) { const c = app.texto("Beber um copo"); if (!c) { await ms(120, f); continue; } await app.toca(c, { f, vai: i ? 60 : 420 }); som.toca("gota" + (1 + i % 4), .7); await ms(Math.max(90, 330 - i * 34), f); }
    feito("probiotico"); await app.espera(".festa", f, 5000); dedo.some(); await ms(3200, f);
  } });

/* 6 · o treino */
cena({ id: "treino", titulo: "Treino com GPS", tom: "escuro", creme: ["#000416", "#000a30", "#012a6b", .35, .5], musica: "trilha", fone: { x: 455, y: 12, ry: -17, rx: 2, rz: 1.5, s: .97, pe: { x: 0, y: 290, ry: -8, s: 1.02 } }, fica: 2600,
  fala: "Você escolhe o treino e sai. O app mede a sua distância, o seu ritmo e o seu tempo com o GPS, mesmo com a tela travada. No fim, o movimento vai para o seu pote.",
  async entra(f) {
    const E = trilha.est; trilha.recomeca(); E.quer = 1; let t0 = 0; app.gps = () => trilha.latlng(E.s); const V = 2.95;
    const lê = (t) => { if (!f.vivo && atual !== 5) { lacos.delete(lê); return; } if (t0 && f.vivo) E.s = Math.min(trilha.total * .97, V * (app.win.Date.now() - t0) / 1000); const n = app.$(".treino-num strong, .treino-total strong"); if (n && app.$(".treino.indo,.treino.fim")) $(".km strong").textContent = n.textContent; const d = app.$$(".treino-dados p strong"); if (d.length > 1) { $('[data-k="ritmo"]').textContent = d[0].textContent; $('[data-k="tempo"]').textContent = d[1].textContent; } }; $(".km strong").textContent = "0,00"; $('[data-k="tempo"]').textContent = "00:00"; $('[data-k="ritmo"]').textContent = "0'00\""; lacos.add(lê);
    await app.em("hoje", f); await app.toca(() => app.$$(".pilulas .pilula").find((x) => x.textContent.includes("Movimento")), { f }); await app.espera(".treino", f); await ms(900, f); await app.toca("Corrida", { f }); await ms(400, f); await app.toca(".comecar", { f });
    await app.espera(".treino.indo", f, 9000); dedo.some(); t0 = app.win.Date.now(); app.win.__vel(62); await ms(13500, f); app.win.__vel(1);
    await app.toca('[aria-label="Pausar"]', { f }); await ms(500, f); await app.toca('[aria-label="Segure para terminar"]', { f, segura: 1150 }); t0 = 0; E.queralto = 1; dedo.some(); await app.espera(".treino.fim", f); som.toca("certo", .7); await ms(3600, f);
  }, sai() { trilha.est.quer = 0; try { app.win.__vel?.(1); } catch { /* recarregando */ } } });

/* 7 · a comunidade */
const GENTE = [["Ana T.", "#000738", "#fff"], ["Bruno C.", "#00a5f7", "#00143d"], ["Camila R.", "#f48bb4", "#000738"], ["Diego V.", "#0041a8", "#fff"], ["Elaine B.", "#26d4ff", "#00143d"], ["Gabriela C.", "#f48bb4", "#000738"], ["Henrique F.", "#0041a8", "#fff"]];
const POSTS = [["mural-parque", "Volta no parque antes do trabalho."], ["mural-frutas", "Minha fruta da tarde."], ["pote", "Pote cheio. Dia 12!"], ["mural-cafe", "Café da manhã sem pressa."], ["mural-agua", "Meta de água batida."], ["panqueca", "A de banana fez sucesso aqui em casa."], ["pote", "Nove dias com a Ana."], ["morango", "Cinco minutos e pronto."], ["molho", "Esse molho salvou o jantar."]];
$(".chuva").innerHTML = [0, 1, 2].map((c) => `<div class="col" style="--t:${[46, 38, 52][c]}s;--s:${c % 2 ? -1 : 1}">${[0, 1].map(() => [0, 1, 2, 0, 1, 2].map((i) => POSTS[i * 3 + c]).map(([im, tx], i) => { const [n, a, b] = GENTE[(i * 3 + c * 2) % GENTE.length]; return `<article><header><b style="background:${a};color:${b}">${n[0]}</b><strong>${n}</strong></header>${im === "pote" ? '<div class="po"><canvas width="300" height="354"></canvas></div>' : `<img src="${foto(im)}" alt="" loading="lazy">`}<p>${tx}</p><footer><svg viewBox="0 0 24 24"><path d="M12 20S4 15 4 9.300A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.300C20 15 12 20 12 20Z"/></svg>${7 + (i * 11 + c * 5) % 30}</footer></article>`; }).join("")).join("")}</div>`).join("");
for (const c of $$(".chuva canvas")) { const x = c.getContext("2d"); x.scale(1.5, 1.5); desenharPote(x, { f: [1, 1, 1, 1], vidro: "claro", tampa: { y: 0, giro: 0, texto: "" } }); }
const coracoes = (n, x, y) => { for (let i = 0; i < n; i++) { const e = document.createElement("i"); e.className = "cora"; e.style.cssText = `left:${x}px;top:${y}px;--x:${(Math.random() - .5) * 320}px;--y:${-260 - Math.random() * 380}px;--g:${(Math.random() - .5) * 80}deg;--e:${.6 + Math.random() * 1.1};--d:${i * 60}ms`; $("#frente").append(e); setTimeout(() => e.remove(), 2800); } };
cena({ id: "comunidade", titulo: "Comunidade", tom: "claro", creme: ["#ffe3ed", "#ffd0e0", "#f9a9c6", .6, .15], musica: "trilha", fone: { x: -420, y: 12, ry: 16, rx: 2, rz: -1.5, s: .97, pe: { x: 0, y: 290, ry: 8, s: 1.02 } }, fica: 2600,
  fala: "Aqui está o coração. Você publica, reage, forma dupla e entra em uma turma. E, se você sumir, quem chama é um amigo seu, não uma marca.",
  async entra(f) {
    app.sujo = true; await app.em("comunidade/mural", f); await app.espera(".post", f); await ms(900, f); await app.rola(app.$("main.tela"), 700, 2200, f); await ms(300, f);
    const r = app.$$(".post footer button[aria-label^='Amei']").find((b) => { const y = b.getBoundingClientRect().top; return y > 200 && b.getAttribute("aria-pressed") !== "true"; }); if (r) { await app.toca(r, { f }); tam.pe ? coracoes(14, 300, 1100) : coracoes(18, 320, 560); som.toca("aviso", .6); } await ms(1300, f);
    await app.toca(() => app.$$(".secoes button").at(-1) && app.$("main.tela"), { f, calado: true, vai: 1 }).catch(() => {}); await app.em("comunidade/turmas", f); await app.espera(".podio", f); await ms(1700, f); const a = app.$(".aplauso:not(.dado)"); if (a) { await app.toca(a, { f }); tam.pe ? coracoes(10, 560, 1000) : coracoes(12, 520, 600); som.toca("aviso", .6); } await ms(1400, f);
    await app.em("comunidade/desafios", f); await ms(1800, f);
  } });

/* 8 · eventos */
cena({ id: "eventos", titulo: "Eventos no mapa", tom: "escuro", creme: ["#0077d6", "#00a5f7", "#5fe2ff", .6, .15], musica: "trilha", fone: { x: -250, y: 70, rx: 54, rz: -34, ry: 0, s: 1.02, m: 0, pe: { x: -10, y: 260, s: 1.12 } }, fica: 2600,
  fala: "Degustação, treino aberto, aula. Cada evento aparece no mapa com as vagas. Você garante o seu lugar em um toque e, no dia, o QR da entrada marca a sua presença.",
  async entra(f) {
    const P = $("#pinos"), B = $(".bilhete3"); P.innerHTML = ""; B.classList.remove("on"); await app.em("comunidade/eventos", f); await app.espera(".evento", f); await app.espera(() => app.$$(".maplibregl-marker").length > 2, f, 4000).catch((x) => { if (x === PAROU) throw x; }); await ms(500, f);
    let m = app.$$(".maplibregl-marker").map((e) => { const r = e.getBoundingClientRect(); return [r.left + r.width / 2, r.bottom, e.textContent.trim()]; }).filter(([x, y]) => x > 20 && x < 373 && y > 250 && y < 600); if (m.length < 3) m = [[270, 360, "14 mai"], [110, 420, "22 mai"], [180, 450, "12 mai"], [250, 490, "16 mai"]];
    m.sort((a, b) => b[1] - a[1]).slice(0, 5).forEach(([x, y, t], i) => { const e = document.createElement("div"); e.className = "pino"; e.style.cssText = `left:${x}px;top:${y}px;--i:${i};--h:${80 + i * 84}px`; e.innerHTML = `<i></i><b>${t}</b>`; P.append(e); setTimeout(() => { if (f.vivo) { e.classList.add("on"); som.toca("gota" + (1 + i % 4), .5); } }, 250 + i * 170); });
    await ms(3600, f); $$(".pino").forEach((e) => e.classList.remove("on")); pose({ x: -330, y: 14, ry: 15, s: .97, pe: { x: 0, y: 290, ry: 6, s: 1.02 } }, 1.7); await ms(1500, f); P.innerHTML = "";
    const livre = app.$$(".evento").findIndex((e) => /vaga/i.test(e.querySelector("em")?.textContent ?? "")), alvo = app.$$(".evento")[Math.max(0, livre)]; const fita = app.$(".fita"); if (fita) { fita.scrollTo({ left: alvo.parentElement.offsetLeft - 20, behavior: "smooth" }); await ms(1300, f); }
    await app.toca(alvo, { f }); await app.espera(".pagina h1", f); await ms(1100, f); const q = app.texto("Quero ir"); if (q) await app.toca(q, { f }); await app.espera(".bilhete", f, 5000).catch((x) => { if (x === PAROU) throw x; }); dedo.some();
    $("strong", B).textContent = app.$(".pagina h1")?.textContent ?? "Evento"; const d = app.$$(".pagina .ficha dd"); $("small", B).textContent = d[0]?.textContent ?? ""; $("span", B).textContent = d[1]?.firstChild?.textContent ?? ""; B.classList.add("on"); som.toca("certo", .9); await ms(3000, f);
  }, sai() { $(".bilhete3").classList.remove("on"); $("#pinos").innerHTML = ""; } });

/* 9 · receitas */
const PRATOS = ["morango", "panqueca", "molho", "pepino", "manga", "frango", "bolo", "mamao", "torrada", "picole", "aveia", "abobora", "muffin", "frutas", "torta"];
$(".roda").innerHTML = PRATOS.map((p, i) => `<img src="${foto(p)}" alt="" style="--a:${i * 24}deg">`).join("");
cena({ id: "receitas", titulo: "Receitas", tom: "escuro", creme: ["#0a0206", "#1c0a12", "#4a1d2c", .5, .7], musica: "trilha", fone: { x: 0, y: 74, s: .8, pe: { y: 270, s: 1.06 } }, fica: 2600,
  fala: "Todo dia você recebe uma receita nova com iogurte natural, com foto, passo a passo e vídeo do YouTube que toca dentro do app.",
  async entra(f) { await app.em("hoje", f); await app.toca(() => app.texto("Ver todas as receitas"), { f }); await ms(900, f); const p = () => app.$$(".pagina-rola").at(-1); await app.rola(p(), 620, 2000, f); const c = app.$$(".pagina button").filter((b) => b.querySelector("img") && /vídeo/i.test(b.textContent) && b.getBoundingClientRect().top > 120); if (c[0]) { await app.toca(c[0], { f }); await ms(1300, f); dedo.some(); await app.rola(p(), 380, 2000, f); await ms(800, f); const v = app.$$(".video").at(-1); if (v) { await app.rola(p(), p().scrollTop + v.getBoundingClientRect().top - 250, 1900, f); const i = v.querySelector(".video-capa i"); if (i) { i.style.transition = "transform .3s"; for (let k = 0; k < 3; k++) { i.style.transform = "scale(1.2)"; await ms(300, f); i.style.transform = ""; await ms(380, f); } } } } } });

/* 10 · o ícone */
const ICO = [["animado", "Segunda. Você abriu o app.", "", "#0065b4", "#00b4f5"], ["cheio", "Terça. Pote cheio.", "", "#0041a8", "#0079d6"], ["ritmo", "Uma semana seguida.", "", "#000738", "#0041a8"], ["esperando", "São 18h e falta uma camada.", "Ainda dá tempo de encher o pote de hoje.", "#f48bb4", "#ffc2d8"], ["saudade", "Um dia inteiro sem abrir.", "Cadê você? O pote de hoje ainda está vazio.", "#5d83ab", "#8fb0cf"], ["gelado", "Três dias sem abrir.", "Está frio aqui no fundo da geladeira. Me tira daqui?", "#8fc0df", "#e2f3fc"], ["animado", "Você voltou.", "", "#0065b4", "#00b4f5"]];
$(".ic-dias").innerHTML = ICO.map((_, i) => `<li data-i="${i}"></li>`).join("");
function mostraIcone(i) {
  const [h, q, a, c1, c2] = ICO[i], caixa = $(".ic-caixa"), g = $(".ic-grande"); g.innerHTML = desenhoDoIcone(h, { fundo: true, canto: 114 }); for (const k of [g, caixa]) { k.classList.remove("troca"); void k.offsetWidth; k.classList.add("troca"); } caixa.dataset.h = i === 6 ? "volta" : h;
  $(".ic-quando").textContent = q; const av = $(".ic-aviso"); av.classList.remove("on"); if (a) { $("span", av).innerHTML = desenhoDoIcone(h, { fundo: true, canto: 114 }); $("em", av).textContent = a; void av.offsetWidth; av.classList.add("on"); som.toca("aviso", .8); } else som.toca("gota" + (1 + i % 4), .7);
  $$(".ic-dias li").forEach((l, k) => l.classList.toggle("on", k <= i)); html.dataset.tom = /esperando|gelado/.test(h) ? "claro" : "escuro"; creme.cor(c1, c2, c2, h === "gelado" ? .3 : .5, .3); creme.vel = h === "gelado" ? .15 : 1; som.volume(h === "gelado" ? .16 : h === "saudade" ? .35 : .62, .6);
}
cena({ id: "icone", titulo: "O ícone que reage", tom: "escuro", creme: ["#0065b4", "#00b4f5", "#00b4f5", .5, .3], musica: "trilha", fone: FORA, fica: 2600,
  fala: "Esse é o nosso jeito de chamar você de volta. O ícone na tela do seu celular muda de humor. Se você some por três dias, o pote congela. Quando você volta, ele comemora.",
  async entra(f) { await app.em("hoje", f).catch((x) => { if (x === PAROU) throw x; }); const T = [2300, 1900, 1900, 2900, 3000, 3800, 1800]; for (let i = 0; i < ICO.length; i++) { mostraIcone(i); if (i === 6) { som.toca("certo", .9); coracoes(22, tam.w / 2, tam.h / 2); } await ms(T[i], f); } }, sai() { creme.vel = 1; som.volume(.62); $(".ic-aviso").classList.remove("on"); } });

/* 11 · gôndola */
const GON = [["zero", "Quero sem açúcar", "Nestlé Zero", ["zero-morango-170", "zero-ameixa-1150", "zero-batido-170"], [300, 480, 300]], ["probiotico", "Cuidar da rotina", "Molico", ["molico-morango-850", "molico-ameixa-850", "molico-baunilha-850"], [480, 500, 480]], ["natural", "Vou cozinhar", "Nestlé Natural", ["natural-integral-170", "natural-desnatado-160", "natural-mel-170"], [310, 310, 310]]];
$(".vitrine").innerHTML = GON.map(([k, , , im, h]) => `<div class="grupo" data-k="${k}">${im.map((n, i) => `<img src="assets/marca/${n}.webp" alt="" style="--i:${i};height:${h[i]}px">`).join("")}</div>`).join("") + "<i></i>";
cena({ id: "gondola", titulo: "Gôndola e lojas on-line", tom: "claro", creme: ["#ffffff", "#f5faff", "#e3f0fc", .3, .05], musica: "trilha", fone: { x: 480, y: 12, ry: -15, rx: 2, rz: 1.5, s: .97, pe: { x: 0, y: 420, ry: -6, s: .98 } }, fica: 2600,
  fala: "E aqui o hábito vira venda. O app mostra qual iogurte combina com o seu momento e leva você direto para o produto na loja on-line, ou para a loja mais perto. Cada clique aparece no painel.",
  async entra(f) {
    const G = $$(".grupo"), m = $(".gon-m"), mostra = (i) => { G.forEach((g, k) => { g.classList.toggle("on", k === i); g.classList.toggle("foi", k < i); }); m.classList.remove("on"); void m.offsetWidth; m.innerHTML = `<b>${GON[i][1]}</b>${GON[i][2]}`; m.classList.add("on"); som.toca("gota" + (i + 2), .6); }; mostra(0);
    await app.em("gondola", f); await ms(700, f); for (let i = 0; i < 3; i++) { const k = GON[i][0]; if (i) mostra(i); const b = app.$$(".momento > button").find((x) => x.textContent.includes(GON[i][1])); if (b) { if (b.getAttribute("aria-expanded") !== "true") await app.toca(b, { f }); } await ms(1900, f); }
    const c = app.$$(".momento.aberto .no-escuro").at(-1); if (c) { await app.toca(c, { f }); await app.espera(".comprar-vitrine", f); await ms(900, f); dedo.some(); await app.rola(app.$$(".pagina-rola").at(-1), 420, 1400, f); await ms(1600, f); }
  }, sai() { $$(".grupo").forEach((g) => g.classList.remove("on", "foi")); $(".gon-m").classList.remove("on"); } });

/* 12 · painel */
const painel = { q: $("#painel"), get d() { return this.q.contentDocument; }, async abre(f) { const vai = () => this.q.contentWindow.location.replace("app/painel.html?r=" + Date.now()); vai(); setTimeout(() => { if (f.vivo && !/painel/.test(this.q.contentWindow.location.pathname)) vai(); }, 3500); await app.espera(() => this.d?.querySelector(".funil"), f, 20000); } };
const RECADO = "Hoje tem degustação no parque, às 10h. Quem vem?";
cena({ id: "painel", titulo: "O painel de vocês", tom: "escuro", creme: ["#000416", "#00103f", "#0041a8", .6, .55], musica: "trilha", fone: FORA, note: { x: 0, y: 5, rx: -9, s: .78, m: .6, pe: { y: 60, s: .56 } }, fica: 3000,
  fala: "Tudo o que vocês viram é comandado por aqui: resultados, eventos, receitas, lojas e moderação. Olhem o que acontece quando a marca publica um recado.",
  async entra(f) {
    note.classList.remove("aberto"); $(".pai-2").classList.remove("on"); $(".pai-t").classList.remove("vai"); const logado = app.dentro(f); logado.catch(() => {}); $(".voa").classList.remove("on"); const pronto = painel.abre(f); pronto.catch(() => {}); await ms(500, f); note.classList.add("aberto"); await pronto; await ms(900, f); const d = painel.d, W = painel.q.contentWindow, R = d.scrollingElement;
    await app.rola(R, 520, 1800, f); await ms(700, f); await app.rola(R, 1150, 1700, f); await ms(700, f); W.location.hash = "moderacao"; const t = await app.espera(() => [...d.querySelectorAll("label")].find((l) => l.textContent.includes("Mensagem"))?.querySelector("textarea,input"), f); R.scrollTop = 0; await ms(500, f); const y = t.getBoundingClientRect().top; if (y > 420 || y < 60) await app.rola(R, R.scrollTop + y - 260, 900, f);
    await app.escreve(t, RECADO, f, W, 34); await ms(350, f); const b = [...d.querySelectorAll("button")].find((x) => x.textContent.includes("Publicar no mural")); b.style.transform = "scale(.95)"; som.toca("toque"); await ms(160, f); b.style.transform = ""; b.click(); await ms(500, f);
    await logado; app.sujo = true; app.abre(false); poseNote({ x: -225, y: 15, rx: -9, ry: 13, s: .74, pe: { x: 0, y: -140, s: .6 } }, 1.5); pose({ x: 535, y: 62, ry: -14, z: 60, s: .8, pe: { x: 120, y: 460, ry: -8, s: .78 } }, 1.7); $(".voa").classList.add("on"); $(".pai-t").classList.add("vai"); $(".pai-2").classList.add("on"); som.toca("voo", .6);
    await app.em("comunidade/mural", f); const p = await app.espera(() => app.$$(".post").find((x) => x.textContent.includes("degustação no parque, às 10h")), f, 8000); const M = app.$("main.tela"), y2 = p.getBoundingClientRect().top; await app.rola(M, M.scrollTop + y2 - 260, 1100, f); p.style.transition = "box-shadow .4s"; p.style.boxShadow = "0 0 0 4px #26d4ff"; p.style.borderRadius = "22px"; som.toca("aviso", .9); await ms(2400, f); p.style.boxShadow = "";
  }, sai() { note.classList.remove("aberto"); $(".pai-2").classList.remove("on"); $(".pai-t").classList.remove("vai"); $(".voa").classList.remove("on"); } });

/* 13 · tudo */
const TELAS = ["02-hoje", "05-mural", "07-eventos", "18-treino", "14-receita", "08-turmas", "10-gondola", "12-potes", "03-hoje-gente", "09-evento", "17-perfil", "13-receitas", "16-registrar", "06-desafios", "11-voce", "04-troca", "15-avisos", "01-entrada"];
$(".parede").innerHTML = [0, 1, 2, 3, 4, 5].map((c) => `<div class="fila" style="--s:${c % 2 ? -1 : 1};--t:${[50, 42, 56, 46, 60, 44][c]}s">${[0, 1].map(() => [0, 1, 2].map((i) => `<img src="assets/telas/${TELAS[(c * 3 + i) % 18]}.webp" alt="" loading="lazy">`).join("")).join("")}</div>`).join("");
cena({ id: "tudo", titulo: "Tudo em um app só", tom: "escuro", creme: [...MARINHO, .6, .7], musica: "trilha", fone: FORA, fica: 4200, fala: "Treino, comunidade, eventos, receitas, gôndola, lojas on-line e painel. Um aplicativo só, feito para iPhone e Android." });

/* 14 · maio */
$(".trinta").innerHTML = Array.from({ length: 30 }, () => '<li><canvas width="240" height="284"></canvas></li>').join("");
const trinta = (t, luz = 1) => $$(".trinta canvas").forEach((c, i) => { const k = lim(t * 34 - i, 0, 4) / 4, x = c.getContext("2d"); if (c._k === k) return; c._k = k; x.setTransform(1.2, 0, 0, 1.2, 0, 0); x.clearRect(0, 0, 200, 240); desenharPote(x, { f: [0, 1, 2, 3].map((j) => lim(k * 4 - j)), vidro: "escuro", rascunho: k > 0 && k < 1, tampa: k >= 1 ? { y: 0, giro: 0, texto: String(i + 1), rosa: i === 16 } : null }); });
cena({ id: "maio", titulo: "Maio de 2027", tom: "claro", creme: [...LEITE, .3, .05], musica: "trilha", fone: FORA, fica: 2400,
  fala: "São os seus trinta dias, os seus trinta potes, com o Dia do Iogurte no meio. Chega em maio de 2027.",
  avanca() { if (!pulo) return false; pulo(); return true; },
  async entra(f) { const L = $$(".trinta li"); L.forEach((l) => l.classList.remove("off")); $$(".trinta canvas").forEach((c) => { c._k = -1; }); batida(1); const t0 = performance.now(), D = 4200; let u = -1; const g = (t) => { const k = (performance.now() - t0) / D; trinta(k); const i = Math.floor(k * 34 / 3); if (f.vivo && i > u && i < 11) { u = i; som.toca("gota" + (1 + i % 4), .35); } if (k > 1.2 || !f.vivo) lacos.delete(g); }; lacos.add(g); await beat(5200, f); batida(2); await beat(3600, f);
    if (f.filme) { for (const i of [...L.keys()].sort(() => Math.random() - .5)) { L[i].classList.add("off"); await ms(34, f); } } }, sai() { batidaZera("maio"); } });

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

/* Partida */
medir(); $("#sumario ol").innerHTML = cenas.map((c, i) => `<li><button data-i="${i}"><b>${i + 1}</b>${c.titulo}</button></li>`).join("");
$("#sumario ol").addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) { ACAO.fecha(); ir(+b.dataset.i); } });
/* limpa bancos de aberturas antigas (mais de um dia) */
try { indexedDB.databases?.().then((l) => l.forEach(({ name: n }) => { const t = +(/^palco-(\d+)-/.exec(n)?.[1] ?? 0); if (/^palco-/.test(n) && Date.now() - t > 864e5) indexedDB.deleteDatabase(n); })).catch(() => {}); } catch { /* sem suporte */ }
som.adianta(); app.abre(); const n0 = cenas.findIndex((c) => "#" + c.id === location.hash); document.fonts.ready.then(() => ir(Math.max(0, n0)));
fetch("versao.txt?t=" + Date.now(), { cache: "no-store" }).then((r) => r.ok ? r.text() : "").then((v) => { v = v.trim(); const q = new URLSearchParams(location.search); if (v && v !== VERSAO && q.get("v") !== v) { q.set("v", v); location.replace(location.pathname + "?" + q + location.hash); } }).catch(() => {});

