/* =====================================================================
   SI Papara — Usine 3D : le moteur d'image (27 décembre 2026)
   WebGL 1, sans bibliothèque : PC, tablette, téléphone, et hors ligne.
     G3.Forme         construit une forme : boîtes aux arêtes arrondies, cylindres, prismes, boules, tuyaux, bandes de tapis
     new G3.Vue(cv)   dessine des nœuds { g: forme, m: matrice, t: teinte, e: lumière, a: opacité, d: défilement du tapis… }
                      avec un soleil et ses ombres ; baisse la finesse toute seule si l'appareil est lent
     new G3.Camera()  tourner, glisser, zoomer (souris, doigts, clavier) ; donne le rayon sous le pointeur
   Repère : x vers la droite, y vers le haut, z vers celui qui regarde. Unité : le mètre.
   Un quart de tour r envoie x sur z (vers celui qui regarde) : (x, z) → (x·cos − z·sin, x·sin + z·cos).
   ===================================================================== */
window.SIP = window.SIP || {};
(function (SIP) {
"use strict";
const G3 = (SIP.G3 = SIP.G3 || {}), PI = Math.PI;

/* ---------- matrices 4 × 4, rangées par colonnes ---------- */
const M4 = (G3.M4 = {
  id() { const m = new Float32Array(16); m[0] = m[5] = m[10] = m[15] = 1; return m; },
  mul(a, b, o) {                                                               // o : une autre matrice que a et b
    o = o || new Float32Array(16);
    for (let c = 0; c < 16; c += 4) { const x = b[c], y = b[c + 1], z = b[c + 2], w = b[c + 3]; for (let r = 0; r < 4; r++) o[c + r] = a[r] * x + a[4 + r] * y + a[8 + r] * z + a[12 + r] * w; }
    return o;
  },
  // poser : tourner de ry autour de la verticale, pencher de rz, puis placer en (x, y, z)
  pose(x, y, z, ry, rz, e, o) {
    o = o || new Float32Array(16); e = e == null ? 1 : e;
    const c = Math.cos(ry || 0), s = Math.sin(ry || 0), k = Math.cos(rz || 0), p = Math.sin(rz || 0);
    o[0] = k * c * e; o[1] = p * e; o[2] = k * s * e; o[3] = 0; o[4] = -p * c * e; o[5] = k * e; o[6] = -p * s * e; o[7] = 0;
    o[8] = -s * e; o[9] = 0; o[10] = c * e; o[11] = 0; o[12] = x; o[13] = y; o[14] = z; o[15] = 1; return o;
  },
  persp(angle, asp, n, f) { const t = 1 / Math.tan(angle / 2), m = new Float32Array(16); m[0] = t / asp; m[5] = t; m[10] = (f + n) / (n - f); m[11] = -1; m[14] = (2 * f * n) / (n - f); return m; },
  ortho(R, n, f) { const m = new Float32Array(16); m[0] = m[5] = 1 / R; m[10] = -2 / (f - n); m[14] = -(f + n) / (f - n); m[15] = 1; return m; },
  vers(o, c) {                                                                 // regarder de o vers c
    let zx = o[0] - c[0], zy = o[1] - c[1], zz = o[2] - c[2], l = Math.hypot(zx, zy, zz) || 1; zx /= l; zy /= l; zz /= l;
    let xx = zz, xz = -zx; l = Math.hypot(xx, xz) || 1; xx /= l; xz /= l;
    const yx = zy * xz, yy = zz * xx - zx * xz, yz = -zy * xx, m = new Float32Array(16);
    m[0] = xx; m[1] = yx; m[2] = zx; m[4] = 0; m[5] = yy; m[6] = zy; m[8] = xz; m[9] = yz; m[10] = zz;
    m[12] = -(xx * o[0] + xz * o[2]); m[13] = -(yx * o[0] + yy * o[1] + yz * o[2]); m[14] = -(zx * o[0] + zy * o[1] + zz * o[2]); m[15] = 1; return m;
  }
});
const TEINTES = {};
const lin = (G3.couleur = (h) => TEINTES[h] || (TEINTES[h] = [1, 3, 5].map((i) => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2))));

/* ---------- les formes : 11 nombres par sommet (position, normale, couleur, brillant, abscisse sur la bande) ---------- */
const PAS = 11;
class Forme {
  constructor() { this.v = []; }
  s(p, n, c, m, u) { this.v.push(p[0], p[1], p[2], n[0], n[1], n[2], c[0], c[1], c[2], m || 0, u || 0); }
  // un triangle, toujours tourné du côté de ses normales
  tri(a, b, c, na, nb, nc, col, m, ua, ub, uc) {
    const x1 = b[0] - a[0], y1 = b[1] - a[1], z1 = b[2] - a[2], x2 = c[0] - a[0], y2 = c[1] - a[1], z2 = c[2] - a[2];
    const d = (y1 * z2 - z1 * y2) * (na[0] + nb[0] + nc[0]) + (z1 * x2 - x1 * z2) * (na[1] + nb[1] + nc[1]) + (x1 * y2 - y1 * x2) * (na[2] + nb[2] + nc[2]);
    this.s(a, na, col, m, ua); if (d >= 0) { this.s(b, nb, col, m, ub); this.s(c, nc, col, m, uc); } else { this.s(c, nc, col, m, uc); this.s(b, nb, col, m, ub); }
    return this;
  }
  quad(a, b, c, d, n, col, m) { this.tri(a, b, c, n, n, n, col, m); return this.tri(a, c, d, n, n, n, col, m); }
  // une boîte ; o.c : le rayon des arêtes (elles accrochent la lumière) ; o.m : brillant de 0 à 1
  boite(x0, x1, y0, y1, z0, z1, couleur, o) {
    o = o || {}; const col = lin(couleur), m = o.m || 0, A = [[x0, x1], [y0, y1], [z0, z1]], c = Math.min(o.c == null ? 0.006 : o.c, (x1 - x0) / 2.01, (y1 - y0) / 2.01, (z1 - z0) / 2.01), S = [0, 1];
    const P = (f, i, j, k) => { const e = [i, j, k]; return [0, 1, 2].map((q) => (q === f ? A[q][e[q]] : A[q][e[q]] + (e[q] ? -c : c))); };
    const N = [0, 1, 2].map((q) => S.map((s) => [0, 1, 2].map((r) => (r === q ? (s ? 1 : -1) : 0))));
    const e3 = (f, s, g, t, h, u) => { const e = [0, 0, 0]; e[f] = s; e[g] = t; e[h] = u; return e; };
    for (let f = 0; f < 3; f++) { const g = (f + 1) % 3, h = (f + 2) % 3; for (const s of S) { const q = (t, u) => P(f, ...e3(f, s, g, t, h, u)); this.quad(q(0, 0), q(1, 0), q(1, 1), q(0, 1), N[f][s], col, m); } }
    if (c > 0) {
      for (let h = 0; h < 3; h++) { const f = (h + 1) % 3, g = (h + 2) % 3; for (const s of S) for (const t of S) {
        const a = P(f, ...e3(f, s, g, t, h, 0)), b = P(f, ...e3(f, s, g, t, h, 1)), d = P(g, ...e3(f, s, g, t, h, 0)), e = P(g, ...e3(f, s, g, t, h, 1)), n1 = N[f][s], n2 = N[g][t];
        this.tri(a, b, e, n1, n1, n2, col, m); this.tri(a, e, d, n1, n2, n2, col, m); } }
      for (const i of S) for (const j of S) for (const k of S) this.tri(P(0, i, j, k), P(1, i, j, k), P(2, i, j, k), N[0][i], N[1][j], N[2][k], col, m);
    }
    return this;
  }
  // un cylindre (ou un cône : o.r2) ; ax : 0 le long de x, 1 de y, 2 de z ; il part de (x, y, z) sur la longueur h
  cyl(ax, x, y, z, r, h, couleur, o) {
    o = o || {}; const col = lin(couleur), m = o.m || 0, n = o.n || 18, r2 = o.r2 == null ? r : o.r2, u = (ax + 1) % 3, w = (ax + 2) % 3, C = [x, y, z];
    const pt = (k, ray, dh) => { const a = (2 * PI * k) / n, p = C.slice(); p[u] += ray * Math.cos(a); p[w] += ray * Math.sin(a); p[ax] += dh; return p; };
    const no = (k) => { const a = (2 * PI * k) / n, q = [0, 0, 0], l = Math.hypot(h, r - r2) || 1; q[u] = (Math.cos(a) * Math.abs(h)) / l; q[w] = (Math.sin(a) * Math.abs(h)) / l; q[ax] = ((r - r2) / l) * Math.sign(h); return q; };
    const b0 = [0, 0, 0], b1 = [0, 0, 0]; b0[ax] = -Math.sign(h); b1[ax] = Math.sign(h); const c0 = C.slice(), c1 = C.slice(); c1[ax] += h;
    for (let k = 0; k < n; k++) {
      const a = pt(k, r, 0), b = pt(k + 1, r, 0), c = pt(k + 1, r2, h), d = pt(k, r2, h), na = no(k), nb = no(k + 1);
      this.tri(a, b, c, na, nb, nb, col, m); this.tri(a, c, d, na, nb, na, col, m);
      if (!o.tube) { if (r > 0) this.tri(c0, a, b, b0, b0, b0, col, m); if (r2 > 0) this.tri(c1, d, c, b1, b1, b1, col, m); }
    }
    return this;
  }
  // un contour convexe (dans l'ordre), étiré le long de l'axe ax de a à b ; ax 0 : [z, y], ax 1 : [x, z], ax 2 : [x, y]
  prisme(pts, ax, a, b, couleur, o) {
    o = o || {}; const col = lin(couleur), m = o.m || 0, P = (q, t) => (ax === 0 ? [t, q[1], q[0]] : ax === 1 ? [q[0], t, q[1]] : [q[0], q[1], t]), n0 = P([0, 0], -1), n1 = P([0, 0], 1);
    const g = pts.reduce((s, q) => [s[0] + q[0] / pts.length, s[1] + q[1] / pts.length], [0, 0]);
    pts.forEach((q, i) => {
      const r = pts[(i + 1) % pts.length]; let nx = r[1] - q[1], ny = q[0] - r[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; if (nx * (q[0] - g[0]) + ny * (q[1] - g[1]) < 0) { nx = -nx; ny = -ny; }
      this.quad(P(q, a), P(r, a), P(r, b), P(q, b), P([nx, ny], 0), col, m);
      if (i > 1) { this.tri(P(pts[0], a), P(pts[i - 1], a), P(q, a), n0, n0, n0, col, m); this.tri(P(pts[0], b), P(pts[i - 1], b), P(q, b), n1, n1, n1, col, m); }
    });
    return this;
  }
  // la bande d'un tapis, le long de x, de 0 à L : le dessus en y, le dessous, et les deux tambours (rayon r)
  bande(L, l, y, r, couleur) {
    const col = lin(couleur), P = [], n = 7; let u = 0;
    P.push([r, y, 0, 1, 0]); u = L - 2 * r; P.push([L - r, y, 0, 1, u]);
    for (let k = 1; k <= n; k++) { const a = PI / 2 - (PI * k) / n; P.push([L - r + r * Math.cos(a), y - r + r * Math.sin(a), Math.cos(a), Math.sin(a), u + (PI * r * k) / n]); }
    u += PI * r + L - 2 * r; P.push([r, y - 2 * r, 0, -1, u]);
    for (let k = 1; k <= n; k++) { const a = -PI / 2 - (PI * k) / n; P.push([r + r * Math.cos(a), y - r + r * Math.sin(a), Math.cos(a), Math.sin(a), u + (PI * r * k) / n]); }
    for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], na = [a[2], a[3], 0], nb = [b[2], b[3], 0], q = (e, z) => [e[0], e[1], z];
      this.tri(q(a, -l), q(b, -l), q(b, l), na, nb, nb, col, 0.12, a[4], b[4], b[4]); this.tri(q(a, -l), q(b, l), q(a, l), na, nb, na, col, 0.12, a[4], b[4], a[4]); }
    return this;
  }
  // une boule
  boule(x, y, z, r, couleur, o) {
    o = o || {}; const col = lin(couleur), m = o.m || 0, n = o.n || 14, k = Math.round(n / 2), N = (i, j) => { const a = (2 * PI * i) / n, b = (PI * j) / k; return [Math.cos(a) * Math.sin(b), Math.cos(b), Math.sin(a) * Math.sin(b)]; }, P = (q) => [x + r * q[0], y + r * q[1], z + r * q[2]];
    for (let j = 0; j < k; j++) for (let i = 0; i < n; i++) { const a = N(i, j), b = N(i + 1, j), c = N(i + 1, j + 1), d = N(i, j + 1); if (j) this.tri(P(a), P(b), P(c), a, b, c, col, m); if (j < k - 1) this.tri(P(a), P(c), P(d), a, c, d, col, m); }
    return this;
  }
  // un tuyau rond qui passe par des points, coudes compris ; l'abscisse le long du tuyau sert au genre "flux" (l'eau qui avance)
  tuyau(pts, r, couleur, o) {
    o = o || {}; const col = lin(couleur), m = o.m || 0, n = o.n || 12; let u = o.u || 0;
    for (let i = 0; i + 1 < pts.length; i++) {
      const a = pts[i], b = pts[i + 1], d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = Math.hypot(...d); if (L < 1e-6) continue; d.forEach((v, k) => (d[k] = v / L));
      const t = Math.abs(d[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], e = [d[1] * t[2] - d[2] * t[1], d[2] * t[0] - d[0] * t[2], d[0] * t[1] - d[1] * t[0]], le = Math.hypot(...e); e.forEach((v, k) => (e[k] = v / le)); const f = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]];
      const N = (k) => { const w = (2 * PI * k) / n, c = Math.cos(w), s = Math.sin(w); return [0, 1, 2].map((q) => e[q] * c + f[q] * s); }, P = (q, g) => [0, 1, 2].map((k) => q[k] + g[k] * r);
      for (let k = 0; k < n; k++) { const g = N(k), h = N(k + 1); this.tri(P(a, g), P(a, h), P(b, h), g, h, h, col, m, u, u, u + L); this.tri(P(a, g), P(b, h), P(b, g), g, h, g, col, m, u, u + L, u + L); }
      if (i + 2 < pts.length || o.bout) this.boule(b[0], b[1], b[2], r * 1.004, couleur, { m, n }); if (!i && o.bout) this.boule(a[0], a[1], a[2], r * 1.004, couleur, { m, n }); u += L;
    }
    return this;
  }
  // un segment, pour les tracés (dessinés avec genre: "lignes")
  trait(a, b, couleur) { const c = lin(couleur), n = [0, 1, 0]; this.s(a, n, c, 0, 0); this.s(b, n, c, 0, 0); return this; }
  // ajouter une autre forme, déplacée et tournée d'un nombre quelconque de radians
  coller(f, x, y, z, ry) {
    const c = Math.cos(ry || 0), s = Math.sin(ry || 0), v = f.v;
    for (let i = 0; i < v.length; i += PAS) this.v.push(v[i] * c - v[i + 2] * s + x, v[i + 1] + y, v[i] * s + v[i + 2] * c + z, v[i + 3] * c - v[i + 5] * s, v[i + 4], v[i + 3] * s + v[i + 5] * c, v[i + 6], v[i + 7], v[i + 8], v[i + 9], v[i + 10]);
    return this;
  }
}
G3.Forme = Forme;

/* ---------- les programmes de la carte graphique ---------- */
const VS = `attribute vec3 a_p;attribute vec3 a_n;attribute vec3 a_c;attribute vec2 a_u;uniform mat4 u_m,u_vp,u_l;varying vec3 v_w,v_n,v_c;varying vec2 v_u;varying vec3 v_s;
void main(){vec4 w=u_m*vec4(a_p,1.);v_w=w.xyz;v_n=(u_m*vec4(a_n,0.)).xyz;v_c=a_c;v_u=a_u;vec4 s=u_l*(w+vec4(normalize(v_n)*.012,0.));v_s=s.xyz*.5+.5;gl_Position=u_vp*w;}`;
const FS = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec3 u_o,u_so,u_f;uniform vec4 u_t;uniform float u_e,u_a,u_d,u_g,u_pas,u_om,u_x,u_j;uniform sampler2D u_k;varying vec3 v_w,v_n,v_c;varying vec2 v_u;varying vec3 v_s;
float lu(vec2 p){return dot(texture2D(u_k,p),vec4(1.,1./255.,1./65025.,1./16581375.));}
float ombre(float nl){if(u_om<.5||v_s.x<.002||v_s.x>.998||v_s.y<.002||v_s.y>.998||v_s.z>1.)return 1.;float b=.0003+.0012*(1.-nl),z=v_s.z-b,r=0.;vec2 q=v_s.xy/u_pas-.5,f=fract(q),o=(floor(q)+.5)*u_pas;
for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){vec2 k=o+vec2(float(i),float(j))*u_pas;float a=step(z,lu(k)),c=step(z,lu(k+vec2(u_pas,0.))),d=step(z,lu(k+vec2(0.,u_pas))),e=step(z,lu(k+vec2(u_pas)));r+=mix(mix(a,c,f.x),mix(d,e,f.x),f.y);}return r/9.;}
float ha(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float br(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ha(i),ha(i+vec2(1.,0.)),f.x),mix(ha(i+vec2(0.,1.)),ha(i+vec2(1.,1.)),f.x),f.y);}
void main(){vec3 c=mix(v_c,u_t.rgb,u_t.a),n=normalize(v_n),v=u_o-v_w;float L=length(v),m=v_u.x;v/=L;
if(u_g>2.5&&u_g<3.5){gl_FragColor=vec4(pow(c,vec3(.4545)),u_a);return;}
if(u_g>4.5){m=.95;if(n.y>.5)n=normalize(n+vec3(br(v_w.xz*24.+u_d)-.5,0.,br(v_w.zx*21.-u_d)-.5)*.16);}
else if(u_g>3.5){float s=abs(fract((v_u.y-u_d)/.2)-.5);c=mix(c,vec3(.07,.36,.92),smoothstep(.20,.27,s));}
else if(u_g>1.5){float w=br(v_w.xz*1.3)*.5+br(v_w.xz*7.)*.3+br(v_w.xz*31.)*.2;c*=.93+.14*w;vec2 g=abs(fract(v_w.xz/3.+.5)-.5)*3.;float t=min(g.x,g.y);c*=1.-.22*step(u_d,.5)*(1.-smoothstep(.004+L*.0006,.012+L*.0016,t))*(1.-smoothstep(9.,24.,L));m=.16*step(u_d,.5);}
else if(u_g>.5){float s=abs(fract((v_u.y-u_d)/.5)-.5);c=mix(c*(.92+.16*ha(floor(vec2(v_u.y-u_d,v_w.y+v_w.z*.3)*90.))),c*3.2+.03,smoothstep(.462,.476,s));}
float nl=max(dot(n,u_so),0.),o=ombre(nl);vec3 h=normalize(v+u_so);float nv=max(dot(n,v),0.),fr=pow(1.-nv,4.);
vec3 ci=vec3(.60,.66,.76),so=vec3(.40,.37,.34);float y=n.y*.5+.5,co=.80+.20*smoothstep(0.,.5,v_w.y);if(u_g>1.5&&u_g<2.5)co=1.;
vec3 am=mix(so,ci,y)*co*u_j,ec=vec3(1.,.955,.87)*1.95*nl*o*u_j;vec3 r=reflect(-v,n);vec3 en=mix(so*.9,ci*1.25,smoothstep(-.25,.45,r.y))*u_j;
float bl=mix(10.,120.,m);float sp=pow(max(dot(n,h),0.),bl)*mix(.05,1.6,m)*step(.001,nl)*o;
vec3 k=c*(am*.50+ec*.60)*(1.-m*.35)+en*mix(.03,.55,m)*(mix(vec3(1.),c*2.,m)*.6+fr*.6)*(m*.8+.2*fr)+sp*u_j;
k=mix(k,c*1.08+.02,u_e);k+=u_x*vec3(.06,.20,.46)*(.45+.9*fr);
k=k*(2.51*k+.03)/(k*(2.43*k+.59)+.14);k=mix(k,u_f,smoothstep(16.,40.,L)*(1.-u_e));gl_FragColor=vec4(pow(clamp(k,0.,1.),vec3(.4545)),u_a);}`;
const VO = `attribute vec3 a_p;uniform mat4 u_m,u_l;varying float v_z;void main(){vec4 p=u_l*(u_m*vec4(a_p,1.));v_z=p.z*.5+.5;gl_Position=p;}`;
const FO = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying float v_z;void main(){vec4 e=fract(v_z*vec4(1.,255.,65025.,16581375.));gl_FragColor=e-e.yzww*vec4(1./255.,1./255.,1./255.,0.);}`;

/* ---------- la vue ---------- */
// sol : un carrelage d'atelier (d : 1 = sans joints, pour l'herbe ou le bitume) ; flux : un tuyau où l'eau avance de d ; eau : un dessus qui frémit
const GENRES = { tapis: 1, sol: 2, uni: 3, lignes: 3, flux: 4, eau: 5 }, SANS = { sol: 1, uni: 1, lignes: 1 }, BLANC = [1, 1, 1, 0];
class Vue {
  constructor(cv, o) {
    this.cv = cv; this.o = o || {}; this.N = []; this.G = []; this.ratio = Math.min(window.devicePixelRatio || 1, this.o.ratio || 2); this.ombres = true; this.grain = this.o.grain || 2048; this.perdu = false; this.dt = []; this.niveau = 0;
    this.soleil = [0.42, 0.80, 0.46]; const l = Math.hypot(...this.soleil); this.soleil = this.soleil.map((x) => x / l); this.fond = lin("#c9d3df"); this.jour = 1; this.centre = [0, 0, 0]; this.rayon = 6;
    this.monter(); if (!this.gl) return;
    cv.addEventListener("webglcontextlost", (e) => { e.preventDefault(); this.perdu = true; });
    cv.addEventListener("webglcontextrestored", () => { this.perdu = false; this.monter(); });
  }
  monter() {
    const op = { antialias: true, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: false }; let gl = null;
    try { gl = this.cv.getContext("webgl", op) || this.cv.getContext("experimental-webgl", op); } catch (e) { gl = null; } this.gl = gl; if (!gl) return;
    const prog = (a, b, noms) => {
      const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, a], [gl.FRAGMENT_SHADER, b]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error("Usine 3D, carte graphique : " + gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
      gl.bindAttribLocation(p, 0, "a_p"); gl.linkProgram(p); const u = { p, at: {} }; noms.forEach((n) => (u[n] = gl.getUniformLocation(p, "u_" + n))); ["p", "n", "c", "u"].forEach((n) => (u.at[n] = gl.getAttribLocation(p, "a_" + n))); return u;
    };
    this.P = prog(VS, FS, ["m", "vp", "l", "o", "so", "f", "t", "e", "a", "d", "g", "pas", "om", "x", "j", "k"]); this.PO = prog(VO, FO, ["m", "l"]);
    this.G.forEach((g) => (g.b = null)); this.carte(); gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.depthFunc(gl.LEQUAL);
  }
  carte() {                                                                    // la carte des ombres : la scène vue du soleil
    const gl = this.gl, n = (this.grain = Math.min(this.grain, gl.getParameter(gl.MAX_TEXTURE_SIZE))); if (this.K) { gl.deleteTexture(this.K.t); gl.deleteRenderbuffer(this.K.r); gl.deleteFramebuffer(this.K.f); }
    const t = gl.createTexture(), r = gl.createRenderbuffer(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, n, n, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindRenderbuffer(gl.RENDERBUFFER, r); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, n, n); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, r); gl.bindFramebuffer(gl.FRAMEBUFFER, null); this.K = { t, r, f };
  }
  geo(forme) {
    const v = new Float32Array(forme.v), g = { v, n: v.length / PAS, b: null, min: [1e9, 1e9, 1e9], max: [-1e9, -1e9, -1e9] };
    for (let i = 0; i < v.length; i += PAS) for (let k = 0; k < 3; k++) { if (v[i + k] < g.min[k]) g.min[k] = v[i + k]; if (v[i + k] > g.max[k]) g.max[k] = v[i + k]; }
    this.G.push(g); return g;
  }
  jeter(g) { const i = this.G.indexOf(g); if (i >= 0) this.G.splice(i, 1); if (g.b && this.gl) this.gl.deleteBuffer(g.b); g.b = null; }
  // o : { t: [r, v, b, dose] teinte, e: lumière propre, a: opacité, genre: "tapis" | "sol" | "uni" | "lignes" | "flux" | "eau", ombre: false, x: surbrillance }
  noeud(g, o) { const n = Object.assign({ g, m: M4.id(), t: BLANC, e: 0, a: 1, d: 0, genre: "", ombre: true, vis: true, x: 0 }, o || {}); this.N.push(n); return n; }
  retirer(n) { const i = this.N.indexOf(n); if (i >= 0) this.N.splice(i, 1); }
  vider() { this.N = []; this.G.slice().forEach((g) => this.jeter(g)); }
  eclairer(centre, rayon) { this.centre = centre; this.rayon = rayon; }
  mesurer() {                                                                  // la taille du dessin suit celle de la page
    const w = Math.max(2, Math.round(this.cv.clientWidth * this.ratio)), h = Math.max(2, Math.round(this.cv.clientHeight * this.ratio)); if (this.cv.width !== w || this.cv.height !== h) { this.cv.width = w; this.cv.height = h; } return w / h;
  }
  lier(g, a, tout) {
    const gl = this.gl; if (!g.b) { g.b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, g.b); gl.bufferData(gl.ARRAY_BUFFER, g.v, gl.STATIC_DRAW); } else gl.bindBuffer(gl.ARRAY_BUFFER, g.b);
    gl.vertexAttribPointer(a.p, 3, gl.FLOAT, false, PAS * 4, 0); if (tout) { gl.vertexAttribPointer(a.n, 3, gl.FLOAT, false, PAS * 4, 12); gl.vertexAttribPointer(a.c, 3, gl.FLOAT, false, PAS * 4, 24); gl.vertexAttribPointer(a.u, 2, gl.FLOAT, false, PAS * 4, 36); }
  }
  dessiner(cam) {
    const gl = this.gl; if (!gl || this.perdu || gl.isContextLost()) return false; const asp = this.mesurer(), vp = cam.matrice(asp), L = this.N.filter((n) => n.vis && n.g && n.g.n), R = this.rayon, s = this.soleil, c = this.centre;
    const lu = M4.mul(M4.ortho(R, 0.9 * R, 3.1 * R), M4.vers([c[0] + s[0] * 2 * R, c[1] + s[1] * 2 * R, c[2] + s[2] * 2 * R], c)); let der = null;
    if (this.ombres) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, this.K.f); gl.viewport(0, 0, this.grain, this.grain); gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(this.PO.p); gl.uniformMatrix4fv(this.PO.l, false, lu);
      gl.enableVertexAttribArray(this.PO.at.p); gl.disable(gl.BLEND); gl.cullFace(gl.FRONT); for (const n of L) { if (!n.ombre || n.a < 1 || SANS[n.genre]) continue; if (n.g !== der) this.lier(n.g, this.PO.at, false); der = n.g; gl.uniformMatrix4fv(this.PO.m, false, n.m); gl.drawArrays(gl.TRIANGLES, 0, n.g.n); }
      gl.cullFace(gl.BACK); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    const P = this.P, f = this.fond; gl.viewport(0, 0, this.cv.width, this.cv.height); gl.clearColor(...f.map((x) => Math.pow(x, 0.4545)), 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(P.p);
    for (const k of ["p", "n", "c", "u"]) if (P.at[k] >= 0) gl.enableVertexAttribArray(P.at[k]);
    gl.uniformMatrix4fv(P.vp, false, vp); gl.uniformMatrix4fv(P.l, false, lu); gl.uniform3fv(P.o, cam.oeil); gl.uniform3fv(P.so, s); gl.uniform3fv(P.f, f); gl.uniform1f(P.pas, 1 / this.grain); gl.uniform1f(P.om, this.ombres ? 1 : 0); gl.uniform1f(P.j, this.jour);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.K.t); gl.uniform1i(P.k, 0); der = null;
    const trace = (n) => { if (n.g !== der) this.lier(n.g, P.at, true); der = n.g; gl.uniformMatrix4fv(P.m, false, n.m); gl.uniform4fv(P.t, n.t); gl.uniform1f(P.e, n.e); gl.uniform1f(P.a, n.a); gl.uniform1f(P.d, n.d); gl.uniform1f(P.x, n.x); gl.uniform1f(P.g, GENRES[n.genre] || 0); gl.drawArrays(n.genre === "lignes" ? gl.LINES : gl.TRIANGLES, 0, n.g.n); };
    for (const n of L) if (n.a >= 1) trace(n);
    const T = L.filter((n) => n.a < 1); if (T.length) { gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); for (const n of T) trace(n); gl.depthMask(true); gl.disable(gl.BLEND); }
    return true;
  }
  // appareil lent : moins de points, puis des ombres moins fines, puis plus d'ombres (jamais l'inverse : l'image ne saute pas)
  rythme(ms) {
    if (!(ms > 0) || ms > 400 || this.o.fixe) return; this.dt.push(ms); if (this.dt.length < 45) return; const m = this.dt.slice().sort((a, b) => a - b)[22]; this.dt = []; if (m < 40 || !this.gl) { this.lent = 0; return; }
    if (!this.ombres && this.ratio < 0.61) { this.lent = m > 90 ? (this.lent || 0) + 1 : 0; if (this.lent > 2) this.tropLent = true; return; }   // plus rien à enlever, et toujours moins de onze images par seconde
    this.niveau++; if (this.ratio > 1.01) this.ratio = Math.max(1, this.ratio * 0.7); else if (this.grain > 1024) { this.grain = 1024; this.carte(); } else if (this.ombres) this.ombres = false; else if (this.ratio > 0.61) this.ratio = 0.6;
  }
}
G3.Vue = Vue;

/* ---------- l'œil : il tourne autour d'un point ---------- */
class Camera {
  constructor(o) { Object.assign(this, { c: [0, 0.6, 0], d: 9, az: 0.5, el: 0.55, angle: 0.72, min: 1.6, max: 30, oeil: [0, 0, 0], bord: 8 }, o || {}); this.but = null; }
  borner() { this.el = Math.max(0.06, Math.min(1.55, this.el)); this.d = Math.max(this.min, Math.min(this.max, this.d)); for (const k of [0, 2]) this.c[k] = Math.max(-this.bord, Math.min(this.bord, this.c[k])); this.c[1] = Math.max(0, Math.min(3, this.c[1])); }
  matrice(asp) {
    this.borner(); const ce = Math.cos(this.el), D = [Math.sin(this.az) * ce, Math.sin(this.el), Math.cos(this.az) * ce]; this.asp = asp; this.oeil = [0, 1, 2].map((k) => this.c[k] + D[k] * this.d);
    this.V = M4.vers(this.oeil, this.c); return (this.VP = M4.mul(M4.persp(this.angleV(asp), asp, 0.08, 90), this.V));
  }
  angleV(asp) { return asp < 1 ? 2 * Math.atan(Math.tan(this.angle / 2) / Math.max(0.55, asp)) : this.angle; }          // téléphone tenu droit : l'angle s'ouvre pour garder la largeur
  tourner(dx, dy) { this.but = null; this.az -= dx; this.el += dy; }
  zoomer(k) { this.but = null; this.d *= k; }
  glisser(dx, dy) { this.but = null; const e = 2 * Math.tan(this.angleV(this.asp || 1.5) / 2) * this.d, s = Math.sin(this.az), c = Math.cos(this.az), v = Math.max(0.35, Math.sin(this.el)); this.c[0] += (-dx * c - (dy * s) / v) * e; this.c[2] += (dx * s - (dy * c) / v) * e; }
  // aller en douceur vers une autre vue
  aller(v, vite) { const L = { c: (v.c || this.c).slice(), d: v.d || this.d, az: v.az == null ? this.az : v.az, el: v.el == null ? this.el : v.el }; while (L.az - this.az > PI) this.az += 2 * PI; while (this.az - L.az > PI) this.az -= 2 * PI; if (vite) { Object.assign(this, L); this.but = null; } else this.but = L; }
  avancer(dt) { const b = this.but; if (!b) return false; const k = 1 - Math.exp(-dt * 7); let e = 0; for (const q of ["d", "az", "el"]) { const x = (b[q] - this[q]) * k; this[q] += x; e += Math.abs(x); } for (let i = 0; i < 3; i++) { const x = (b.c[i] - this.c[i]) * k; this.c[i] += x; e += Math.abs(x); } if (e < 0.0008) { Object.assign(this, { d: b.d, az: b.az, el: b.el, c: b.c.slice() }); this.but = null; } return true; }
  // d'où voir en entier une boîte [x0, x1, y0, y1, z0, z1], ou plusieurs, sous l'angle (az, el), en laissant libre une part de l'image
  // sur les côtés (mx), en haut (my) et en bas (mbas) : { c, d, az, el }. Le calcul se reprend plusieurs fois : recentrer change un peu les tailles.
  voirTout(b, az, el, asp, mx, my, mbas) {
    asp = Math.max(0.3, asp || 1.5); if (mbas == null) mbas = my; const B = typeof b[0] === "number" ? [b] : b, u = (k) => (Math.min(...B.map((x) => x[k])) + Math.max(...B.map((x) => x[k + 1]))) / 2, q = new Camera({ min: 0.2, max: 80, bord: 60 }), C = [];
    for (const x of B) for (let k = 0; k < 8; k++) C.push([x[k & 1], x[2 + ((k >> 1) & 1)], x[4 + ((k >> 2) & 1)]]);
    let c = [u(0), u(2), u(4)], z = 60, E = null; Object.assign(q, { az, el, angle: this.angle });
    const voir = (d) => { q.d = d; q.c = c.slice(); q.matrice(asp); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const s of C) { const p = q.ecran(s); if (!p) return (E = null); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } return (E = [x0, x1, y0, y1]); };
    const tient = (d) => { const e = voir(d); return !!e && e[1] - e[0] < 1 - 2 * mx && e[3] - e[2] < 1 - my - mbas; }, dedans = (e) => !!e && e[0] >= mx - 1e-4 && e[1] <= 1 - mx + 1e-4 && e[2] >= my - 1e-4 && e[3] <= 1 - mbas + 1e-4;
    for (let tour = 0; tour < 5; tour++) {
      let a = 0.4; z = 60; for (let k = 0; k < 22; k++) { const d = (a + z) / 2; if (tient(d)) z = d; else a = d; } if (!voir(z)) break;
      const dx = (E[0] + E[1]) / 2 - 0.5, dy = (E[2] + E[3]) / 2 - (my + 1 - mbas) / 2, H = 2 * Math.tan(q.angleV(asp) / 2) * z;
      if (el < 0.9) { q.glisser(-dx * asp, 0); c = [q.c[0], Math.max(0, Math.min(3, c[1] - (dy * H) / Math.cos(el))), q.c[2]]; } else { q.glisser(-dx * asp, -dy); c = [q.c[0], c[1], q.c[2]]; }
    }
    for (let k = 0; k < 40 && !dedans(voir(z)); k++) z *= 1.03;   // le calcul est approché : on recule jusqu'à ce que tout soit vraiment dans l'image
    return { c, d: z, az, el };
  }
  // où un point tombe sur l'image (0 à 1), null s'il est derrière
  ecran(p) { const m = this.VP; if (!m) return null; const w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; if (w <= 0.05) return null; return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w / 2 + 0.5, 0.5 - (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w / 2, w]; }
  // le rayon qui part de l'œil sous le point (x, y) de l'image, de 0 à 1
  rayon(x, y) { const V = this.V, t = Math.tan(this.angleV(this.asp) / 2), a = (2 * x - 1) * t * this.asp, b = (1 - 2 * y) * t; return { o: this.oeil.slice(), v: [0, 1, 2].map((k) => V[k * 4] * a + V[k * 4 + 1] * b - V[k * 4 + 2]) }; }
}
G3.Camera = Camera;
// à quelle distance un rayon touche une boîte ; null : il passe à côté
G3.toucher = (R, b) => { let a = 0, z = 1e9; for (let k = 0; k < 3; k++) { const v = R.v[k]; if (Math.abs(v) < 1e-9) { if (R.o[k] < b[k * 2] || R.o[k] > b[k * 2 + 1]) return null; continue; } let p = (b[k * 2] - R.o[k]) / v, q = (b[k * 2 + 1] - R.o[k]) / v; if (p > q) [p, q] = [q, p]; if (p > a) a = p; if (q < z) z = q; if (a > z) return null; } return a; };
// le même rayon, vu par un objet posé en (x, y, z) et tourné de ry
G3.rayonLocal = (R, x, y, z, ry) => { const c = Math.cos(ry), s = Math.sin(ry), f = (p, q, w) => [p * c + w * s, q, -p * s + w * c]; return { o: f(R.o[0] - x, R.o[1] - y, R.o[2] - z), v: f(R.v[0], R.v[1], R.v[2]) }; };
})(window.SIP);
