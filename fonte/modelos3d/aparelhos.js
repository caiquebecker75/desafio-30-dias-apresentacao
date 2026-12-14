/* iPhone e MacBook de verdade (modelos 3D) desenhados por trás da tela viva do app.
   A câmera daqui é a mesma da perspectiva do CSS: 2100 px de distância, no centro do palco. Um pixel do palco = uma unidade. */
import { ACESFilmicToneMapping, AmbientLight, BoxGeometry, Color, DirectionalLight, DoubleSide, Group, Mesh, MeshBasicMaterial, PerspectiveCamera, PMREMGenerator, PlaneGeometry, Scene, SRGBColorSpace, WebGLRenderer } from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MeshoptDecoder } from "three/addons/libs/meshopt_decoder.module.js";

const DIST = 2100, $ = (s) => document.querySelector(s);

/* Estúdio: fundo azul quase preto e caixas de luz compridas, que desenham os filetes no metal. */
function estudio() {
  const s = new Scene(), luz = (w, h, x, y, z, cor, f) => { const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(cor).multiplyScalar(f), side: DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  const sala = new Mesh(new BoxGeometry(40, 40, 40), new MeshBasicMaterial({ color: "#0b1530", side: DoubleSide })); s.add(sala);
  luz(5, 16, -12, 2, 7, "#ffffff", 9); luz(2.2, 16, 13, 1, 5, "#cfe6ff", 10); luz(16, 5, 0, 14, 2, "#ffffff", 6); luz(5, 14, 11, 2, -10, "#9fd0ff", 8); luz(5, 14, -11, 2, -10, "#ffffff", 7); luz(14, 3, 0, -13, 3, "#3f7fd8", 3); luz(7, 4, 3, 5, -14, "#ffffff", 4);
  return s;
}
const espelha = (m, t) => { const a = new DOMMatrix(t), e = m.elements; for (let c = 0; c < 4; c++) for (let l = 0; l < 4; l++) e[c * 4 + l] = a[`m${c + 1}${l + 1}`] * ((c === 1) !== (l === 1) ? -1 : 1); return m; };

class Aparelho {
  constructor(el, arquivo, monta) { this.el = el; this.arquivo = arquivo; this.monta = monta; this.pronto = false; }
  async liga(ler) {
    const t = (this.tela = document.createElement("canvas")); t.className = "corpo3d"; t.setAttribute("aria-hidden", "true");
    const r = (this.r = new WebGLRenderer({ canvas: t, alpha: true, antialias: true, powerPreference: "high-performance" })); r.toneMapping = ACESFilmicToneMapping; r.toneMappingExposure = 1.05; r.outputColorSpace = SRGBColorSpace;
    this.cena = new Scene(); this.cam = new PerspectiveCamera(30, 1, 100, 6000); this.cam.position.z = DIST; const p = new PMREMGenerator(r), e = estudio(); this.cena.environment = p.fromScene(e, .012).texture; p.dispose();
    const k = new DirectionalLight("#ffffff", 1.1); k.position.set(-600, 900, 1400); this.cena.add(k, new AmbientLight("#8fb4ff", .12));
    this.g = new Group(); this.g.matrixAutoUpdate = false; this.cena.add(this.g); const m = await ler.loadAsync(this.arquivo); m.scene.updateMatrixWorld(true); this.extra = this.monta(this.g, m.scene);
    this.el.before(t); this.medir(); r.compile(this.cena, this.cam); this.desenha(); this.pronto = true; this.el.classList.add("modelo");
    t.addEventListener("webglcontextlost", () => { this.pronto = false; this.el.classList.remove("modelo"); t.remove(); });
  }
  medir() {
    const pe = innerWidth / innerHeight < .8, [pw, ph] = pe ? [900, 1600] : [1600, 900], k = Math.min(innerWidth / pw, innerHeight / ph), W = innerWidth / k, H = innerHeight / k, d = Math.min(2, Math.max(devicePixelRatio || 1, 1.6), Math.sqrt(5.5e6 / (innerWidth * innerHeight)));
    this.r.setPixelRatio(d); this.r.setSize(innerWidth, innerHeight, false); this.cam.aspect = W / H; this.cam.fov = Math.atan(H / 2 / DIST) * 360 / Math.PI; this.cam.updateProjectionMatrix(); this.tela.style.cssText = `width:${W}px;height:${H}px;left:${(pw - W) / 2}px;top:${(ph - H) / 2}px`;
  }
  desenha() { const t = this.el.style.transform; if (t) espelha(this.g.matrix, t); this.extra?.(); this.r.render(this.cena, this.cam); }
  quadro() { if (!this.pronto) return; const v = this.el.style.visibility === "visible"; if (v !== this.visto) { this.visto = v; this.tela.style.visibility = v ? "visible" : "hidden"; } if (v) this.desenha(); }
}
const coisa = (raiz, n) => { let x = null; raiz.traverse((o) => { if (o.name === n || o.name === n.replace(/-/g, "_")) x ??= o; }); return x; };
const materiais = (raiz, f) => raiz.traverse((o) => { if (o.isMesh) f(o.material, o); });

/* O iPhone: 417 px de largura no palco, com a frente de vidro encostada na tela do app. */
function iphone(g, m) {
  const k = 5840; m.scale.setScalar(k); m.position.set(0, -.07503 * k, -.002005 * k); g.add(m);
  materiais(m, (a) => { if (/anodised/.test(a.name)) { a.color.set("#3a5689"); a.metalness = 1; a.roughness = .27; } if (/back/.test(a.name)) { a.color.set("#0c1c47"); a.roughness = .34; } if (/logo/.test(a.name)) { a.color.set("#5d7fb8"); a.metalness = 1; a.roughness = .16; } if (/front/.test(a.name)) { a.color.set("#010206"); } if (/antenna/.test(a.name)) a.color.set("#3a558c"); if (/lens-ring/.test(a.name)) { a.color.set("#7d93bd"); a.metalness = 1; a.roughness = .2; } a.normalScale?.setScalar(.12); });
}
/* O MacBook: a tampa segue a mesma abertura da tela em CSS. A dobradiça fica 382 px abaixo do centro da tela. */
const DOBRA = -382;
function macbook(g, m) {
  const k = 1030 / .3022, base = new Group(), caixa = new Group(), reta = new Group(), tampa = new Group(); base.add(m); m.position.set(0, -.0148, .1054); base.scale.setScalar(k); base.position.y = DOBRA; base.updateMatrixWorld(true);
  tampa.position.copy(base.position); tampa.scale.copy(base.scale); tampa.updateMatrixWorld(true); for (const n of ["apple-logo", "apple-logo-leaf", "camera", "display", "display-notch", "lid", "lid-glass"]) { const o = coisa(m, n); if (o) tampa.attach(o); }
  tampa.position.set(0, 0, 0); reta.rotation.x = Math.PI / 180; reta.position.z = -4; reta.add(tampa); caixa.matrixAutoUpdate = false; caixa.add(reta); g.add(base, caixa);
  materiais(g, (a) => { if (/space-black|hinge/.test(a.name)) { a.color.set("#59657f"); a.metalness = 1; a.roughness = .36; } if (/keyboard-well/.test(a.name)) a.color.set("#1a2036"); if (/trackpad/.test(a.name)) { a.color.set("#3f4a63"); a.metalness = .9; a.roughness = .3; } a.normalScale?.setScalar(.12); });
  const dob = $(".note-tampa"); return () => { const t = getComputedStyle(dob).transform; if (t !== "none") espelha(caixa.matrix, t); caixa.matrix.elements[13] = DOBRA; };
}

const aps = { fone: new Aparelho($("#fone"), "assets/modelos/iphone.glb?v=1", iphone), note: new Aparelho($("#note"), "assets/modelos/macbook.glb?v=1", macbook) };
window.Aparelhos = { ...aps, quadro() { aps.fone.quadro(); aps.note.quadro(); } };
const ler = new GLTFLoader(); ler.setMeshoptDecoder(MeshoptDecoder);
for (const a of Object.values(aps)) a.liga(ler).catch((x) => { console.warn("modelo 3D indisponível", x); a.tela?.remove(); });
addEventListener("resize", () => { for (const a of Object.values(aps)) if (a.pronto) a.medir(); });
