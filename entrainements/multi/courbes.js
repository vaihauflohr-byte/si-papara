/* =====================================================================
   SI Papara — modèle multiphysique : les courbes (22 décembre 2026)
   Un graphe par unité (jamais deux échelles sur le même) ; le même instant est montré partout : sur les graphes, sur les liens, dans les mesures.
   « Garder » laisse la simulation d'avant en gris, pour comparer. Une mission peut poser des points mesurés (MP.essais).
   ===================================================================== */
(function (SIP) {
"use strict";
const MP = SIP.MP, E = MP.E, BE = SIP.BE, esc = BE.esc, $ = (q) => document.querySelector(q), n1 = (v) => Math.round(v * 10) / 10;
MP.essais = {};                                                                    // { clé de courbe : [[t, valeur]…] }
const M = { g: 58, d: 20, h: 10, b: 30 };

/* ---------- des graduations rondes ---------- */
function echelle(a, b, n) { if (!(b > a)) { const m = Math.abs(a) || 1; a -= m * 0.5; b += m * 0.5; } const p0 = (b - a) / n, e = Math.pow(10, Math.floor(Math.log10(p0))), k = p0 / e, pas = (k <= 1 ? 1 : k <= 2 ? 2 : k <= 2.5 ? 2.5 : k <= 5 ? 5 : 10) * e; const lo = Math.floor(a / pas + 1e-9) * pas, hi = Math.ceil(b / pas - 1e-9) * pas, T = []; for (let v = lo; v <= hi + pas * 1e-6; v += pas) T.push(Math.abs(v) < pas * 1e-6 ? 0 : v); return { lo, hi, T, pas }; }
const grad = (v, pas) => { const d = Math.max(0, -Math.floor(Math.log10(pas) + 1e-9) + (Math.abs(pas / Math.pow(10, Math.floor(Math.log10(pas) + 1e-9)) - 2.5) < 0.01 ? 1 : 0)); return Math.abs(v) >= 1e6 || (d > 4 && v !== 0) ? MP.court(Number(v.toPrecision(6))) : BE.dec(v, Math.min(d, 6)); };
// le temps se lit en secondes, en minutes ou en heures
const uniteT = (D) => (D >= 7200 * 1.5 ? ["h", 3600] : D >= 600 ? ["min", 60] : ["s", 1]);
MP.temps = (t, D) => { const [u, k] = uniteT(D == null ? t : D); return `${MP.nb(t / k, 3)} ${u}`; };

/* ---------- les graphes ---------- */
let G = [];
function groupes() { const g = []; E.traces.forEach((t) => { const c = MP.courbe(t.k); if (!c) return; let x = g.find((q) => q.u === c.u && q.S.length < 4); if (!x) g.push((x = { u: c.u, S: [] })); x.S.push(Object.assign({ k: t.k }, c)); }); return g; }
MP.courbes = function () {
  const z = $("#mp-courbes"), av = document.body.classList.contains("a-courbes"), on = !!E.R; document.body.classList.toggle("a-courbes", on); z.hidden = !on; if (av !== on && MP.cadrer) requestAnimationFrame(() => MP.cadrer()); if (!on) { arreterLecture(); return; }
  G = groupes(); const zg = $("#co-g"), L0 = zg.clientWidth || 600, nG = Math.max(1, G.length), parL = Math.min(nG, L0 > 1180 ? 4 : L0 > 840 ? 3 : L0 > 560 ? 2 : 1), larg = Math.max(276, Math.floor((L0 - 16 - (parL - 1) * 12) / parL)), haut = Math.max(140, zg.clientHeight - 34);
  zg.innerHTML = G.length ? G.map((g, i) => `<figure class="co" style="width:${larg}px"><figcaption>${g.S.map((s, k) => `<span class="co-l"><i class="s${k}"></i><span>${esc(g.S.length > 1 || nG < 3 ? s.nom : s.court)}</span><button type="button" data-ote="${esc(s.k)}" aria-label="Enlever cette courbe">×</button></span>`).join("")}</figcaption><svg class="co-s" data-i="${i}" width="${larg}" height="${haut}" viewBox="0 0 ${larg} ${haut}" role="img" aria-label="${esc(g.S.map((s) => s.nom).join(", "))}"></svg></figure>`).join("") : `<p class="co-vide">Touche un lien ou un composant, puis une ligne de mesure, pour tracer sa courbe.</p>`;
  zg.querySelectorAll("[data-ote]").forEach((b) => (b.onclick = () => { E.traces = E.traces.filter((t) => t.k !== b.dataset.ote); MP.garder(); MP.courbes(); MP.panneau(); }));
  zg.querySelectorAll(".co-s").forEach((s) => { tracer(s, G[+s.dataset.i], larg, haut); s.addEventListener("pointerdown", (e) => { s.setPointerCapture(e.pointerId); pointer(e, s, larg); }); s.addEventListener("pointermove", (e) => { if (e.pointerType === "mouse" || e.buttons) pointer(e, s, larg); }); });
  $("#co-av").hidden = !E.avant; $("#co-ga").hidden = !!E.avant; curseur();
};
function pointer(e, s, larg) { const r = s.getBoundingClientRect(), x = ((e.clientX - r.left) * larg) / r.width, k = (x - M.g) / (larg - M.g - M.d); if (k < -0.03 || k > 1.03) return; aller(Math.round(Math.max(0, Math.min(1, k)) * (E.R.n - 1))); }
let prevu = 0;
function aller(j) { arreterLecture(1); poserInstant(j); }
function poserInstant(j) { if (!E.R) return; E.j = j >= E.R.n - 1 ? null : Math.max(0, j); if (prevu) return; prevu = requestAnimationFrame(() => { prevu = 0; if (!E.R) return; curseur(); MP.dessiner(); if (!document.activeElement || document.activeElement.tagName !== "INPUT" || document.activeElement.type === "range") MP.panneau(); }); }
function domaineY(g) {
  let a = Infinity, b = -Infinity; const voir = (y) => { for (let i = 0; i < y.length; i++) { const v = y[i]; if (v < a) a = v; if (v > b) b = v; } }; g.S.forEach((s) => { voir(s.y); const av = E.avant && E.avant.C[s.k]; if (av) voir(av.y); (MP.essais[s.k] || []).forEach((p) => voir([p[1]])); });
  if (a > 0 && a < 0.6 * b) a = 0; if (b < 0 && b > 0.6 * a) b = 0; if (b - a < 1e-9 * Math.max(Math.abs(a), Math.abs(b), 1e-9)) { if (Math.abs(b) < 1e-12) { a = 0; b = 1; } else if (b > 0) { a = 0; b *= 1.2; } else { b = 0; a *= 1.2; } } return [a, b];
}
function chemin(t, y, X, Y, larg) {                                                 // au plus deux points par pixel : le minimum et le maximum
  const n = y.length, pas = Math.max(1, Math.floor(n / (larg * 1.2))); let d = "";
  for (let i = 0; i < n; i += pas) { let a = i, b = i; for (let j = i; j < Math.min(n, i + pas); j++) { if (y[j] < y[a]) a = j; if (y[j] > y[b]) b = j; } const [u, v] = a < b ? [a, b] : [b, a]; d += `${d ? "L" : "M"}${n1(X(t[u]))} ${n1(Y(y[u]))}`; if (v !== u) d += `L${n1(X(t[v]))} ${n1(Y(y[v]))}`; } return d + `L${n1(X(t[n - 1]))} ${n1(Y(y[n - 1]))}`;
}
// une courbe gardée peut durer plus longtemps que la nouvelle : on la coupe au bord du graphe
function coupe(v, D) { const N = v.t.length, n = v.t[N - 1] > D * 1.000001 ? v.t.findIndex((u) => u > D) : 0; if (!n) return v; const k = (D - v.t[n - 1]) / (v.t[n] - v.t[n - 1]); return { t: v.t.slice(0, n).concat(D), y: v.y.slice(0, n).concat(v.y[n - 1] + k * (v.y[n] - v.y[n - 1])) }; }
function tracer(s, g, L, H) {
  const R = E.R, D = R.t[R.n - 1] || 1, [ut, kt] = uniteT(D), [a, b] = domaineY(g), ey = echelle(a, b, H > 190 ? 5 : 4), et = echelle(0, D / kt, L > 420 ? 6 : 4), W = L - M.g - M.d, h = H - M.h - M.b, X = (t) => M.g + (t / D) * W, Y = (v) => M.h + h - ((v - ey.lo) / (ey.hi - ey.lo)) * h;
  let t = ey.T.map((v) => `<path d="M${M.g} ${n1(Y(v))}H${L - M.d}" class="${Math.abs(v) < ey.pas * 1e-6 ? "co-0" : "co-gr"}"/><text x="${M.g - 7}" y="${n1(Y(v) + 4)}" text-anchor="end" class="co-t">${grad(v, ey.pas)}</text>`).join("") + et.T.filter((v) => v * kt <= D * 1.0001).map((v) => `<path d="M${n1(X(v * kt))} ${M.h + h}v4" class="co-0"/><text x="${n1(X(v * kt))}" y="${H - 14}" text-anchor="middle" class="co-t">${grad(v, et.pas)}</text>`).join("");
  t += `<text x="${L - M.d}" y="${H - 2}" text-anchor="end" class="co-u">temps (${ut})</text><text transform="translate(12 ${M.h + h / 2}) rotate(-90)" text-anchor="middle" class="co-u">${esc(g.u ? g.u : "sans unité")}</text>`;
  // une seule courbe : la valeur finale et le temps de réponse à 5 %
  if (g.S.length === 1) { const q = MP.lire(R.t, g.S[0].y); if (q.stable && q.t5 != null && q.t5 < D * 0.97 && q.t5 > D * 0.008) {   // presque tout de suite à sa valeur : pas de temps de réponse à lire
    const yf = Y(q.fin), d = Math.abs(q.fin - q.deb) * 0.05, yt = yf > M.h + h - 34 ? M.h + h * 0.5 : M.h + h - 7;   // la courbe finit en bas : le texte monte, pour ne pas la toucher
     t += `<rect x="${M.g}" y="${n1(Math.min(Y(q.fin + d), Y(q.fin - d)))}" width="${W}" height="${n1(Math.abs(Y(q.fin + d) - Y(q.fin - d)))}" class="co-5"/><path d="M${n1(X(q.t5))} ${M.h + h}V${n1(Math.max(M.h, Math.min(yf - 4, yt - 9)))}" class="co-r"/><text x="${n1(Math.min(X(q.t5) + 5, L - M.d - 78))}" y="${n1(yt)}" class="co-n">t5 % = ${MP.temps(q.t5, D)}</text>`; } }
  if (E.avant) g.S.forEach((x) => { const v = E.avant.C[x.k]; if (!v) return; const q = coupe(v, D); t += `<path d="${chemin(q.t, q.y, X, Y, W)}" class="co-c av"/>`; });
  t += g.S.map((x, k) => `<path d="${chemin(R.t, x.y, X, Y, W)}" class="co-c s${k}"/>`).join("");
  g.S.forEach((x) => (MP.essais[x.k] || []).forEach((p) => { if (p[0] <= D) t += `<circle cx="${n1(X(p[0]))}" cy="${n1(Y(p[1]))}" r="4.500" class="co-e"/>`; }));
  s.innerHTML = t + `<g class="co-cur"></g>`; s.__X = X; s.__Y = Y; s.__h = h;
}
// le trait qui suit le doigt, sur tous les graphes, avec les valeurs
function curseur() {
  const R = E.R; if (!R) return; const j = E.j == null ? R.n - 1 : Math.min(E.j, R.n - 1), D = R.t[R.n - 1], r = $("#co-t"); r.max = R.n - 1; r.value = j; $("#co-ti").textContent = `t = ${MP.temps(R.t[j], D)}`;
  document.querySelectorAll("#co-g .co-s").forEach((s) => { const g = G[+s.dataset.i], x = s.__X(R.t[j]), L = +s.getAttribute("width"); let t = E.j == null ? "" : `<path d="M${n1(x)} ${M.h}V${M.h + s.__h}" class="co-tr"/>`; const Q = g.S.map((c, k) => ({ y: s.__Y(c.y[j]), v: c.y[j], k })).sort((a, b) => a.y - b.y); let bas = -1e9; Q.forEach((q) => { let y = Math.max(M.h + 9, q.y - 9); if (y < bas + 17) y = bas + 17; bas = y; const m = `${MP.nb(Math.abs(q.v) < 1e-9 ? 0 : q.v, 3)} ${g.u}`, w = m.length * 6.9 + 10, d = x + w + 12 > L - 2; t += `<circle cx="${n1(x)}" cy="${n1(q.y)}" r="4" class="co-p s${q.k}"/><g transform="translate(${n1(d ? x - w - 9 : x + 9)} ${n1(y)})"><rect x="0" y="-9" width="${n1(w)}" height="17" rx="4" class="co-vf"/><text x="${n1(w / 2)}" y="4" text-anchor="middle" class="co-v">${m}</text></g>`; }); s.querySelector(".co-cur").innerHTML = t; });
}
MP.instant = (t) => { if (E.R) poserInstant(Math.round((t / E.R.t[E.R.n - 1]) * (E.R.n - 1))); };

/* ---------- lire le film, garder, exporter ---------- */
let film = 0;
function arreterLecture() { if (film) cancelAnimationFrame(film); film = 0; const b = $("#co-j"); if (b) b.classList.remove("on"); }
function jouer() { if (film) return arreterLecture(); if (!E.R) return; const n = E.R.n - 1, t0 = performance.now(), j0 = E.j == null ? 0 : E.j; $("#co-j").classList.add("on"); const pas = (t) => { const j = j0 + ((t - t0) / 4500) * n; if (j >= n || !E.R) { arreterLecture(); poserInstant(n); return; } poserInstant(Math.round(j)); film = requestAnimationFrame(pas); }; film = requestAnimationFrame(pas); }
MP.garderCourbes = function () { if (!E.R) return; const C = {}; E.traces.forEach((t) => { const c = MP.courbe(t.k); if (c) C[t.k] = { y: Array.from(c.y), t: Array.from(E.R.t) }; }); E.avant = { C, D: E.R.t[E.R.n - 1] }; MP.courbes(); MP.dire("Courbes gardées en gris. Change une valeur : tu verras la différence.", "ok"); };
function csv() {
  const S = E.traces.map((t) => MP.courbe(t.k)).filter(Boolean); if (!S.length) return; const R = E.R, k = Math.max(1, Math.floor(R.n / 600)), f = (v) => String(Number(v.toPrecision(6))).replace(".", ","); let t = "\ufeff" + ["Temps (s)", ...S.map((s) => `${s.nom}${s.u ? ` (${s.u})` : ""}`)].map((x) => `"${x.replace(/"/g, "'")}"`).join(";") + "\r\n"; for (let j = 0; j < R.n; j += k) t += [f(R.t[j]), ...S.map((s) => f(s.y[j]))].join(";") + "\r\n";
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([t], { type: "text/csv" })); a.download = "courbes.csv"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
MP.agrandir = function () { const o = document.body.classList.toggle("grand-co"), b = $("#co-gr"); if (b) b.textContent = o ? "Réduire" : "Agrandir"; setTimeout(() => { MP.courbes(); MP.toutVoir(); }, 60); };
MP.brancherCourbes = function () {
  $("#co-t").oninput = (e) => aller(+e.target.value); $("#co-j").onclick = jouer; $("#co-ga").onclick = MP.garderCourbes; $("#co-av").onclick = () => { E.avant = null; MP.courbes(); }; $("#co-csv").onclick = csv; $("#co-gr").onclick = MP.agrandir;
  let l = 0; new ResizeObserver(() => { const w = $("#co-g").clientWidth; if (E.R && Math.abs(w - l) > 24) { l = w; MP.courbes(); } }).observe($("#co-g"));
  // à l'impression : le modèle, ses valeurs, ses courbes
  window.addEventListener("beforeprint", () => { const s = SIP.session && SIP.session.get ? SIP.session.get() : null, z = $("#mp-print"); z.innerHTML = `<div class="pr-t"><img src="../assets/logo-papara.svg" alt="" width="60" height="48"><div><small>Lycée Tuianu Le Gayic · Papara · modèle multiphysique</small><b>${esc(E.M.titre)}</b></div><div>Nom : ${s && s.nom ? esc(s.nom) : "……………………"}<br>Date : ${new Date().toLocaleDateString("fr-FR", { timeZone: "Pacific/Tahiti" })}</div></div>${dessinImprime()}<table><thead><tr><th>Composant</th><th>Valeurs</th></tr></thead><tbody>${E.M.comps.map((c) => { const d = MP.lib[c.type], p = MP.valeurs(c); return `<tr><td>${esc(MP.nomDe(c))}</td><td>${(d.par || []).map((q) => `${esc(q.nom)} : <b>${q.choix ? esc((q.choix.find((x) => x[0] === p[q.id]) || ["", ""])[1]) : (q.frac ? MP.rapport(p[q.id]) : MP.court(p[q.id])) + (q.u ? " " + q.u : "")}</b>`).join(" ; ") || "—"}</td></tr>`; }).join("")}</tbody></table>${E.R ? `<div class="pr-c">${$("#co-g").innerHTML}</div>` : ""}`; });
};
function dessinImprime() { const C = E.M.comps; if (!C.length) return ""; const x0 = Math.min(...C.map((c) => c.x)) - 90, x1 = Math.max(...C.map((c) => c.x)) + 90, y0 = Math.min(...C.map((c) => c.y)) - 80, y1 = Math.max(...C.map((c) => c.y)) + 70; return `<svg viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" class="pr-s">${$("#mp-feuille").innerHTML}</svg>`; }
})(window.SIP);
