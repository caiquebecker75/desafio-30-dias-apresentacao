/* Partida */
medir(); $("#sumario ol").innerHTML = cenas.map((c, i) => `<li><button data-i="${i}"><b>${i + 1}</b>${c.titulo}</button></li>`).join("");
$("#sumario ol").addEventListener("click", (e) => { const b = e.target.closest("[data-i]"); if (b) { ACAO.fecha(); ir(+b.dataset.i); } });
som.adianta(); app.abre(); const n0 = cenas.findIndex((c) => "#" + c.id === location.hash); document.fonts.ready.then(() => ir(Math.max(0, n0)));
fetch("versao.txt?t=" + Date.now(), { cache: "no-store" }).then((r) => r.ok ? r.text() : "").then((v) => { v = v.trim(); const q = new URLSearchParams(location.search); if (v && v !== VERSAO && q.get("v") !== v) { q.set("v", v); location.replace(location.pathname + "?" + q + location.hash); } }).catch(() => {});
