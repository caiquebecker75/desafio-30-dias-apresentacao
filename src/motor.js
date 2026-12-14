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
