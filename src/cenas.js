const { PoteVivo, desenharPote, desenhoDoIcone, INFO, PILARES } = App30;
const ZERO = { proteina: 0, zero: 0, probiotico: 0, natural: 0 }, CHEIO = { proteina: 1, zero: 1, probiotico: 1, natural: 1 };
const potes = {}; const potePor = (s) => potes[s] ??= new PoteVivo($(s), { aoTampar: () => som.toca("gota4", .9) });
const batida = (n) => { for (const p of partes[cenas[atual].id]) for (const e of $$("[data-b]", p)) { const b = +e.dataset.b; e.classList.toggle("on", b === n); e.classList.toggle("foi", b < n); } };
const foto = (n) => `assets/fotos/${n}.webp`;
const MARINHO = ["#00020f", "#00082f", "#003a9a"], KV = ["#004b99", "#0079cf", "#22c6fb"], LEITE = ["#ffffff", "#f3f9ff", "#dcecfb"];

/* 1 · capa */
cena({ id: "capa", titulo: "Abertura", tom: "escuro", creme: [...MARINHO, .9, .75], musica: "abertura", fone: FORA,
  fala: "Boa tarde. Hoje a gente não veio mostrar um projeto. Veio mostrar um aplicativo pronto para usar. Clique em Começar para ligar o som.",
  async entra(f) { potePor(".pote-capa").por(ZERO); $(".pote-capa").classList.remove("acende"); await ms(60, f); $(".pote-capa").classList.add("acende"); await new Promise(() => {}); } });

/* 2 · a pergunta */
let pulo = null; const beat = (t, f) => new Promise((ok, no) => { const i = setTimeout(() => fim(), t); const fim = () => { clearTimeout(i); pulo = null; f.vivo ? ok() : no(PAROU); }; pulo = fim; });
cena({ id: "frase", titulo: "A pergunta", tom: "escuro", creme: ["#00020f", "#000312", "#000a30", .3, .9], musica: "abertura", fone: FORA, fica: 500,
  fala: "Todo mundo já começou alguma coisa numa segunda-feira. O difícil é a terça. A gente partiu daí.",
  avanca() { if (!pulo || $('.dita[data-b="3"]').classList.contains("on")) return false; pulo(); return true; },
  async entra(f) { batida(1); await beat(2700, f); batida(2); await beat(3000, f); batida(3); await beat(3300, f); }, sai() { batidaZera("frase"); } });
const batidaZera = (id) => { for (const p of partes[id]) for (const e of $$("[data-b]", p)) e.classList.remove("on", "foi"); };

/* 3 · o pote */
const HAB = [["proteina", "Movimento", "Vinte minutos do seu jeito", 285], ["zero", "Sem açúcar", "Uma troca por dia", 292], ["probiotico", "Água", "Copo a copo, até a sua meta", 560], ["natural", "Receita", "Algo feito em casa com iogurte natural", 400]];
cena({ id: "pote", titulo: "Um pote por dia", tom: "escuro", creme: [...KV, .75, .25], musica: "trilha", fone: FORA, espera: 250, fica: 2600,
  fala: "A ideia cabe em um objeto que a marca já tem: o pote. São quatro hábitos, um para cada iogurte da linha. Cada hábito feito enche uma camada.",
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
    await Promise.all([pose({ x: 0, y: 8, ry: 0, s: .95, m: 1, pe: { y: 150, s: 1.12 } }, 4.2, (x) => 1 - (1 - x) ** 3), ms(3000, f).then(() => capa).then(() => { confere(f); ap.classList.remove("on"); som.toca("certo", .7); for (const p of partes.fone) p.classList.add("aceso"); })]); await ms(1600, f);
  }, sai() { $(".apagada").classList.remove("on"); for (const p of partes.fone) p.classList.remove("aceso"); } });

/* 5 · o dia */
$(".habitos").innerHTML = ["zero", "natural", "proteina", "probiotico"].map((k) => `<li data-k="${k}" style="--c:${INFO[k].cor}"><img src="assets/marca/pilar-${k}.png" alt=""><span>${{ zero: "Troca sem açúcar", natural: "Receita", proteina: "Movimento", probiotico: "Água" }[k]}</span><svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg></li>`).join("");
const HOJE = { x: 0, y: 14, s: .97, pe: { y: 245, s: 1.1 } };
cena({ id: "hoje", titulo: "Um dia no app", tom: "claro", creme: [...LEITE, .2, .1], musica: "trilha", fone: HOJE, fica: 2600,
  fala: "Essa é a Marina, no dia 12. Ela trocou a sobremesa, fez uma receita, treinou e bebeu água. O pote encheu. É simples assim, todo dia.",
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
  fala: "O treino funciona como nos aplicativos de corrida: mede distância, ritmo e tempo com o GPS, e continua medindo com a tela travada. No fim, o movimento vai para o pote.",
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
  fala: "Aqui está o coração. As pessoas publicam, reagem, formam dupla, entram em turma e cobram umas às outras. Quem some recebe um alô de um amigo, não de uma marca.",
  async entra(f) {
    app.sujo = true; await app.em("comunidade/mural", f); await app.espera(".post", f); await ms(900, f); await app.rola(app.$("main.tela"), 700, 2200, f); await ms(300, f);
    const r = app.$$(".post footer button[aria-label^='Amei']").find((b) => { const y = b.getBoundingClientRect().top; return y > 200 && b.getAttribute("aria-pressed") !== "true"; }); if (r) { await app.toca(r, { f }); tam.pe ? coracoes(14, 300, 1100) : coracoes(18, 320, 560); som.toca("aviso", .6); } await ms(1300, f);
    await app.toca(() => app.$$(".secoes button").at(-1) && app.$("main.tela"), { f, calado: true, vai: 1 }).catch(() => {}); await app.em("comunidade/turmas", f); await app.espera(".podio", f); await ms(1700, f); const a = app.$(".aplauso:not(.dado)"); if (a) { await app.toca(a, { f }); tam.pe ? coracoes(10, 560, 1000) : coracoes(12, 520, 600); som.toca("aviso", .6); } await ms(1400, f);
    await app.em("comunidade/desafios", f); await ms(1800, f);
  } });

/* 8 · eventos */
cena({ id: "eventos", titulo: "Eventos no mapa", tom: "escuro", creme: ["#0077d6", "#00a5f7", "#5fe2ff", .6, .15], musica: "trilha", fone: { x: -250, y: 70, rx: 54, rz: -34, ry: 0, s: 1.02, m: 0, pe: { x: -10, y: 260, s: 1.12 } }, fica: 2600,
  fala: "Degustação, treino aberto, aula. Cada evento aparece no mapa com as vagas. A pessoa garante o lugar em um toque e, no dia, o QR da entrada marca a presença.",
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
  fala: "Todo dia uma receita nova com iogurte natural, com foto, passo a passo e vídeo do YouTube que toca dentro do app.",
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
  fala: "Esse é o nosso jeito de chamar a pessoa de volta. O ícone na tela do celular muda de humor. Se ela some por três dias, o pote congela. Quando ela volta, ele comemora.",
  async entra(f) { await app.em("hoje", f).catch((x) => { if (x === PAROU) throw x; }); const T = [2300, 1900, 1900, 2900, 3000, 3800, 1800]; for (let i = 0; i < ICO.length; i++) { mostraIcone(i); if (i === 6) { som.toca("certo", .9); coracoes(22, tam.w / 2, tam.h / 2); } await ms(T[i], f); } }, sai() { creme.vel = 1; som.volume(.62); $(".ic-aviso").classList.remove("on"); } });

/* 11 · gôndola */
const GON = [["zero", "Quero sem açúcar", "Nestlé Zero", ["zero-morango-170", "zero-ameixa-1150", "zero-batido-170"], [300, 480, 300]], ["probiotico", "Cuidar da rotina", "Molico", ["molico-morango-850", "molico-ameixa-850", "molico-baunilha-850"], [480, 500, 480]], ["natural", "Vou cozinhar", "Nestlé Natural", ["natural-integral-170", "natural-desnatado-160", "natural-mel-170"], [310, 310, 310]]];
$(".vitrine").innerHTML = GON.map(([k, , , im, h]) => `<div class="grupo" data-k="${k}">${im.map((n, i) => `<img src="assets/marca/${n}.webp" alt="" style="--i:${i};height:${h[i]}px">`).join("")}</div>`).join("") + "<i></i>";
cena({ id: "gondola", titulo: "Gôndola e lojas on-line", tom: "claro", creme: ["#ffffff", "#f5faff", "#e3f0fc", .3, .05], musica: "trilha", fone: { x: 480, y: 12, ry: -15, rx: 2, rz: 1.5, s: .97, pe: { x: 0, y: 420, ry: -6, s: .98 } }, fica: 2600,
  fala: "E aqui o hábito vira venda. O app mostra qual iogurte combina com cada momento e leva direto para o produto na loja on-line, ou para a loja mais perto. Cada clique aparece no painel.",
  async entra(f) {
    const G = $$(".grupo"), m = $(".gon-m"), mostra = (i) => { G.forEach((g, k) => { g.classList.toggle("on", k === i); g.classList.toggle("foi", k < i); }); m.classList.remove("on"); void m.offsetWidth; m.innerHTML = `<b>${GON[i][1]}</b>${GON[i][2]}`; m.classList.add("on"); som.toca("gota" + (i + 2), .6); }; mostra(0);
    await app.em("gondola", f); await ms(700, f); for (let i = 0; i < 3; i++) { const k = GON[i][0]; if (i) mostra(i); const b = app.$$(".momento > button").find((x) => x.textContent.includes(GON[i][1])); if (b) { if (b.getAttribute("aria-expanded") !== "true") await app.toca(b, { f }); } await ms(1900, f); }
    const c = app.$$(".momento.aberto .no-escuro").at(-1); if (c) { await app.toca(c, { f }); await app.espera(".comprar-vitrine", f); await ms(900, f); dedo.some(); await app.rola(app.$$(".pagina-rola").at(-1), 420, 1400, f); await ms(1600, f); }
  }, sai() { $$(".grupo").forEach((g) => g.classList.remove("on", "foi")); $(".gon-m").classList.remove("on"); } });

/* 12 · painel */
const painel = { q: $("#painel"), get d() { return this.q.contentDocument; }, async abre(f) { const vai = () => this.q.contentWindow.location.replace("app/painel.html?r=" + Date.now()); vai(); setTimeout(() => { if (f.vivo && !/painel/.test(this.q.contentWindow.location.pathname)) vai(); }, 3500); await app.espera(() => this.d?.querySelector(".funil"), f, 20000); } };
const RECADO = "Hoje tem degustação no parque, às 10h. Quem vem?";
cena({ id: "painel", titulo: "O painel de vocês", tom: "escuro", creme: ["#000416", "#00103f", "#0041a8", .6, .55], musica: "trilha", fone: FORA, note: { x: 0, y: 70, rx: 0, s: .98, m: .6, pe: { y: 120, s: .72 } }, fica: 3000,
  fala: "Tudo o que vocês viram é comandado por aqui: resultados, eventos, receitas, lojas e moderação. Olhem o que acontece quando a marca publica um recado.",
  async entra(f) {
    note.classList.remove("aberto"); $(".pai-2").classList.remove("on"); $(".pai-t").classList.remove("vai"); const logado = app.dentro(f); logado.catch(() => {}); $(".voa").classList.remove("on"); const pronto = painel.abre(f); pronto.catch(() => {}); await ms(500, f); note.classList.add("aberto"); await pronto; await ms(900, f); const d = painel.d, W = painel.q.contentWindow, R = d.scrollingElement;
    await app.rola(R, 520, 1800, f); await ms(700, f); await app.rola(R, 1150, 1700, f); await ms(700, f); W.location.hash = "moderacao"; const t = await app.espera(() => [...d.querySelectorAll("label")].find((l) => l.textContent.includes("Mensagem"))?.querySelector("textarea,input"), f); R.scrollTop = 0; await ms(500, f); const y = t.getBoundingClientRect().top; if (y > 420 || y < 60) await app.rola(R, R.scrollTop + y - 260, 900, f);
    await app.escreve(t, RECADO, f, W, 34); await ms(350, f); const b = [...d.querySelectorAll("button")].find((x) => x.textContent.includes("Publicar no mural")); b.style.transform = "scale(.95)"; som.toca("toque"); await ms(160, f); b.style.transform = ""; b.click(); await ms(500, f);
    await logado; app.sujo = true; app.abre(false); poseNote({ x: -190, y: 70, ry: 12, s: .88, pe: { x: 0, y: -60, s: .62 } }, 1.5); pose({ x: 510, y: 24, ry: -14, z: 120, s: .84, pe: { x: 120, y: 460, ry: -8, s: .78 } }, 1.7); $(".voa").classList.add("on"); $(".pai-t").classList.add("vai"); $(".pai-2").classList.add("on"); som.toca("voo", .6);
    await app.em("comunidade/mural", f); const p = await app.espera(() => app.$$(".post").find((x) => x.textContent.includes("degustação no parque, às 10h")), f, 8000); const M = app.$("main.tela"), y2 = p.getBoundingClientRect().top; await app.rola(M, M.scrollTop + y2 - 260, 1100, f); p.style.transition = "box-shadow .4s"; p.style.boxShadow = "0 0 0 4px #26d4ff"; p.style.borderRadius = "22px"; som.toca("aviso", .9); await ms(2400, f); p.style.boxShadow = "";
  }, sai() { note.classList.remove("aberto"); $(".pai-2").classList.remove("on"); $(".pai-t").classList.remove("vai"); $(".voa").classList.remove("on"); } });

/* 13 · tudo */
const TELAS = ["02-hoje", "05-mural", "07-eventos", "18-treino", "14-receita", "08-turmas", "10-gondola", "12-potes", "03-hoje-gente", "09-evento", "17-perfil", "13-receitas", "16-registrar", "06-desafios", "11-voce", "04-troca", "15-avisos", "01-entrada"];
$(".parede").innerHTML = [0, 1, 2, 3, 4, 5].map((c) => `<div class="fila" style="--s:${c % 2 ? -1 : 1};--t:${[50, 42, 56, 46, 60, 44][c]}s">${[0, 1].map(() => [0, 1, 2].map((i) => `<img src="assets/telas/${TELAS[(c * 3 + i) % 18]}.webp" alt="" loading="lazy">`).join("")).join("")}</div>`).join("");
cena({ id: "tudo", titulo: "Tudo em um app só", tom: "escuro", creme: [...MARINHO, .6, .7], musica: "trilha", fone: FORA, fica: 4200, fala: "Treino, comunidade, eventos, receitas, gôndola, lojas on-line e painel. Um aplicativo só, feito para iPhone e Android." });

/* 14 · maio */
$(".trinta").innerHTML = Array.from({ length: 30 }, () => '<li><canvas width="240" height="284"></canvas></li>').join("");
const trinta = (t, luz = 1) => $$(".trinta canvas").forEach((c, i) => { const k = lim(t * 34 - i, 0, 4) / 4, x = c.getContext("2d"); if (c._k === k) return; c._k = k; x.setTransform(1.2, 0, 0, 1.2, 0, 0); x.clearRect(0, 0, 200, 240); desenharPote(x, { f: [0, 1, 2, 3].map((j) => lim(k * 4 - j)), vidro: "escuro", tampa: k >= 1 ? { y: 0, giro: 0, texto: String(i + 1), rosa: i === 16 } : null }); });
cena({ id: "maio", titulo: "Maio de 2027", tom: "claro", creme: [...LEITE, .3, .05], musica: "trilha", fone: FORA, fica: 2400,
  fala: "São trinta dias, trinta potes, com o Dia do Iogurte no meio. Chega em maio de 2027.",
  avanca() { if (!pulo) return false; pulo(); return true; },
  async entra(f) { const L = $$(".trinta li"); L.forEach((l) => l.classList.remove("off")); $$(".trinta canvas").forEach((c) => { c._k = -1; }); batida(1); const t0 = performance.now(), D = 4200; let u = -1; const g = (t) => { const k = (performance.now() - t0) / D; trinta(k); const i = Math.floor(k * 34 / 3); if (f.vivo && i > u && i < 11) { u = i; som.toca("gota" + (1 + i % 4), .35); } if (k > 1.2 || !f.vivo) lacos.delete(g); }; lacos.add(g); await beat(5200, f); batida(2); await beat(3600, f);
    if (f.filme) { for (const i of [...L.keys()].sort(() => Math.random() - .5)) { L[i].classList.add("off"); await ms(34, f); } } }, sai() { batidaZera("maio"); } });
