/* Cabine: isola o app que roda dentro da apresentação. Nada do que acontece aqui toca na demonstração pública. */
(function () {
  var P; try { P = parent !== window && parent.__palco; } catch (e) { /* outra origem */ }
  if (!P) return;
  var guarda = function (m) { return { getItem: function (k) { return k in m ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; }, clear: function () { for (var k in m) delete m[k]; }, key: function (i) { return Object.keys(m)[i] || null; }, get length() { return Object.keys(m).length; } }; };
  var por = function (n, v) { Object.defineProperty(window, n, { value: v, configurable: true }); };
  por("localStorage", guarda(P.mem)); por("sessionStorage", guarda({ origem: "{}" }));
  var abre = IDBFactory.prototype.open; IDBFactory.prototype.open = function (n, v) { return abre.call(this, "palco-" + n, v); };
  try { navigator.vibrate = function () { return true; }; } catch (e) {}
  Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: { register: function () { return Promise.resolve({}); }, ready: new Promise(function () {}), addEventListener: function () {} } });
  var real = Date.now.bind(Date), soma = 0, vel = 1, ult = real();
  Date.now = function () { var n = real(); soma += (n - ult) * (vel - 1); ult = n; return Math.round(n + soma); };
  window.__vel = function (v) { Date.now(); vel = v; };
  var ponto = function () { var p = P.ponto(); return { coords: { latitude: p[0], longitude: p[1], accuracy: 5 }, timestamp: Date.now() }; };
  Object.defineProperty(navigator, "geolocation", { configurable: true, value: { getCurrentPosition: function (f) { setTimeout(function () { f(ponto()); }, 60); }, watchPosition: function (f) { return setInterval(function () { f(ponto()); }, 120); }, clearWatch: function (i) { clearInterval(i); } } });
  addEventListener("keydown", function (e) { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName) && e.key !== "PageDown" && e.key !== "PageUp") return; P.tecla(e); }, true);
  addEventListener("pointerdown", function (e) { if (e.isTrusted) P.tocou(window); }, true);
  addEventListener("pointermove", function (e) { if (e.isTrusted) P.mexeu(); }, true);
})();
