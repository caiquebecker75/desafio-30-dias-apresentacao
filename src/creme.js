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
