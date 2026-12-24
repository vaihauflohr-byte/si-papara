/* =====================================================================
   SI Papara — les outils des cours projetés (22 décembre 2026) : formules, code, flèches, axes, personnages, décors.
   Chargé avant contenu/cours-bac.js et contenu/cours-ds*.js (Terminale), contenu/cours-bts*.js (BTS) : voir assets/charger.js.
     SIP.COURS_OUTILS   fr(n, d) la fraction · F(…) la formule encadrée · code, c · svg(largeur, hauteur, dessin, légende) · T texte · L trait · AR flèche · ARC · sol
     SIP.COURS_DESSINS  couleurs ACC W G R (jour et nuit) · TC texte de couleur · LC trait de couleur · bt boîte · axes · scene (décor arrondi) · chaine (les cinq pas) · moteur, perso, velo…
   ===================================================================== */
window.SIP = window.SIP || {};
(function (SIP) {
  const fr = (n, d) => `<span class="frac"><span class="nu">${n}</span><span class="sr"> sur </span><span class="de">${d}</span></span>`;
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  // bloc Python coloré (mots-clés, commentaires), numéroté si first est donné ; une ligne = un bloc (.cl) :
  // au téléphone, le commentaire passe sous sa ligne de code (assets/theme-app.css) au lieu de sortir de l'écran
  function code(src, first) {
    const mots = (s) => s.replace(/\b(def|return|if|elif|else|for|while|in|range|and|or|not|print|True|False|len|append)\b/g, '<span class="kw">$1</span>');
    const h = esc(src).split("\n").map((l, i) => {
      const k = l.indexOf("#"), ins = k < 0 ? l : l.slice(0, k), com = k < 0 ? "" : `<span class="cm${ins.trim() ? "" : " seul"}">${l.slice(k)}</span>`;
      return `<span class="cl" style="--i:${l.search(/\S|$/)}">${first != null ? `<span class="cm no">${String(first + i).padStart(2, " ")}</span>  ` : ""}${mots(ins)}${com}${l || first != null ? "" : "\n"}</span>`;
    }).join("");
    return `<pre class="code">${h}</pre>`;
  }
  const c = (s) => `<code>${esc(s)}</code>`;
  // plusieurs formules dans le même cadre : chacune reste entière, l'une sous l'autre quand l'écran est étroit
  const F = (s) => { const m = String(s).split(/(?:&nbsp;)+·(?:&nbsp;)+/); return `<div class="formule">${m.length > 1 ? m.map((x) => `<span class="fx2">${x.trim()}</span>`).join(" ") : s}</div>`; };
  const svg = (w, h, body, label) => `<figure><svg viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}" font-family="system-ui,sans-serif" font-size="13" fill="currentColor">${body}</svg></figure>`;
  const T = (x, y, t, o) => `<text x="${x}" y="${y}"${o || ""}>${t}</text>`;
  const L = (x1, y1, x2, y2, o) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="currentColor"${o || ' stroke-width="1.4"'}/>`;
  const AR = (x1, y1, x2, y2, col, w) => { // flèche
    const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy), ux = dx / l, uy = dy / l, s = 10;
    const bx = x2 - ux * s, by = y2 - uy * s;
    return `<g stroke="${col || "var(--accent)"}" fill="${col || "var(--accent)"}"><line x1="${x1}" y1="${y1}" x2="${bx.toFixed(1)}" y2="${by.toFixed(1)}" stroke-width="${w || 2.6}"/><polygon points="${x2},${y2} ${(bx - uy * 5).toFixed(1)},${(by + ux * 5).toFixed(1)} ${(bx + uy * 5).toFixed(1)},${(by - ux * 5).toFixed(1)}" stroke-width="1"/></g>`;
  };
  const ARC = (cx, cy, r, a0, a1, col) => { // arc fléché de a0 à a1 (degrés, 0 = droite, sens trigonométrique si a1 > a0)
    const p = (a) => [cx + r * Math.cos(a * Math.PI / 180), cy - r * Math.sin(a * Math.PI / 180)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1), gr = Math.abs(a1 - a0) > 180 ? 1 : 0, sw = a1 > a0 ? 0 : 1;
    const tg = a1 > a0 ? a1 + 90 : a1 - 90, tx = Math.cos(tg * Math.PI / 180), ty = -Math.sin(tg * Math.PI / 180);   /* tangente au bout */
    const bx = x1 - tx * 11, by = y1 - ty * 11;
    return `<g stroke="${col || "var(--accent)"}" fill="none" stroke-width="2.2"><path d="M${x0.toFixed(1)} ${y0.toFixed(1)} A${r} ${r} 0 ${gr} ${sw} ${x1.toFixed(1)} ${y1.toFixed(1)}"/>
      <polygon points="${x1.toFixed(1)},${y1.toFixed(1)} ${(bx - ty * 5.5).toFixed(1)},${(by + tx * 5.5).toFixed(1)} ${(bx + ty * 5.5).toFixed(1)},${(by - tx * 5.5).toFixed(1)}" fill="${col || "var(--accent)"}" stroke="none"/></g>`;
  };
  const sol = (x1, x2, y) => { let s = L(x1, y, x2, y, ' stroke-width="2"'); for (let x = x1 + 10; x < x2; x += 12) s += L(x, y, x - 8, y + 8, ' stroke-width="1"'); return s; };
  // LIS : un liseré de la couleur de la page autour d'une étiquette posée sur un trait fin (à ajouter à la fin de ses attributs)
  const LIS = ' stroke="var(--paper,#fff)" stroke-width="4" stroke-linejoin="round" style="paint-order:stroke"';
  SIP.COURS_OUTILS = { fr, esc, code, c, F, svg, T, L, AR, ARC, sol, LIS };

  const M = ' text-anchor="middle"', E = ' text-anchor="end"', G3 = ' font-size="11" fill="var(--ink-3)"', B = ' font-weight="600"', DASH = ' stroke-width="1" stroke-dasharray="4 3"';
  const ACC = "var(--accent)", W = "var(--warn)", G = "var(--good)", R = "var(--bad)";
  const TC = (x, y, t, col, z, o) => T(x, y, t, (o === undefined ? M : o) + ` font-size="${z || 13}" font-weight="700" fill="${col}"`);
  const LC = (x1, y1, x2, y2, col, w, d) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${col}" stroke-width="${w || 2}" stroke-linecap="round"${d ? ' stroke-dasharray="6 4"' : ""}/>`;
  const bt = (x, y, w, h, t, t2, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="${(o && o.f) || "var(--paper,#fff)"}" stroke="${(o && o.s) || "currentColor"}" stroke-width="1.5"/>${T(x + w / 2, y + h / 2 + (t2 ? -3 : 5), t, M + B + ' font-size="13"')}${t2 ? T(x + w / 2, y + h / 2 + 13, t2, M + ' font-size="11"') : ""}`;
  const forme = (d, col, op, w) => `<path d="${d}" fill="${col}" opacity="${op}"/><path d="${d}" fill="none" stroke="currentColor" stroke-width="${w || 1.7}" stroke-linejoin="round"/>`;
  const axes = (ox, oy, lx, ly, a, b) => `${AR(ox, oy, ox + lx, oy, "currentColor", 1.4)}${AR(ox, oy, ox, oy - ly, "currentColor", 1.4)}${T(ox + lx - 2, oy + 35, a, E + ' font-size="12"')}${T(ox + 8, oy - ly + 6, b, ' font-size="12"')}`;
  const cellule = (x, y, w, h, t) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${ACC}" opacity=".18"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="none" stroke="currentColor" stroke-width="1.5"/><rect x="${x + w}" y="${y + h / 2 - 5}" width="4" height="10" rx="1" fill="currentColor"/>${T(x + w / 2, y + h / 2 + 5, t || "3,6 V", M + ' font-size="12"')}`;
  const moteur = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s || 1})"><rect x="0" y="0" width="84" height="52" rx="8" fill="currentColor" opacity=".12"/><rect x="0" y="0" width="84" height="52" rx="8" fill="none" stroke="currentColor" stroke-width="1.7"/>${[14, 27, 40, 53, 66].map((a) => L(a, 6, a, 46)).join("")}${L(84, 26, 108, 26, ' stroke-width="5"')}</g>`;
  const roue = (x, y, q) => `<circle cx="${x}" cy="${y}" r="${q}" fill="currentColor"/><circle cx="${x}" cy="${y}" r="${(q * 0.56).toFixed(1)}" fill="var(--paper,#fff)"/><circle cx="${x}" cy="${y}" r="${(q * 0.17).toFixed(1)}" fill="currentColor"/>`;
  const perso = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s || 1})"><circle cx="0" cy="-52" r="8" fill="#b97f52"/><path d="M-9 -54a9 9 0 0 1 18 0Z" fill="#21160f"/><path d="M-9 -42h18l2 24h-22Z" fill="${ACC}"/><path d="M-6 -18L-8 0M6 -18L8 0" stroke="currentColor" stroke-width="6" stroke-linecap="round"/><path d="M-9 -40L-18 -24M9 -40L18 -26" stroke="#b97f52" stroke-width="5" stroke-linecap="round"/></g>`;

  // ---- décors et personnages : couleurs du décor du site (assets/decor.css), donc lisibles de jour comme de nuit
  const scene = (id, w, h, dedans) => `<clipPath id="c6${id}"><rect width="${w}" height="${h}" rx="12"/></clipPath><g clip-path="url(#c6${id})"><rect width="${w}" height="${h}" class="dc-ciel"/>${dedans}</g>`;
  const P = (d, cl, st) => `<path d="${d}"${cl ? ` class="${cl}"` : ""}${st ? ` ${st}` : ""}/>`;
  const monts = (w, b) => P(`M0 ${b}V${b - 34}L60 ${b - 66}L112 ${b - 40}L168 ${b - 78}L236 ${b - 34}L300 ${b - 58}L352 ${b - 30}L${w} ${b - 52}V${b + 60}H0Z`, "dc-mont1");
  const TR = 'stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" fill="none"';
  const velo = (x, y, s, a) => `<g transform="translate(${x} ${y}) rotate(${a || 0}) scale(${s || 1})"><circle cx="-28" cy="-14" r="14" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="32" cy="-14" r="14" fill="none" stroke="currentColor" stroke-width="3"/>
    <path d="M-28 -14L0 -12L22 -42L-10 -40ZM0 -12L-12 -46M22 -42L32 -14M22 -42L20 -52L28 -54M-18 -47H-6" ${TR} stroke-width="3"/><path d="M4 -20L18 -39" stroke="${G}" stroke-width="7" stroke-linecap="round"/>
    <path d="M-11 -48L7 -38L1 -14" ${TR} stroke-width="6"/><path d="M-11 -50L6 -72" stroke="${ACC}" stroke-width="11" stroke-linecap="round"/><path d="M6 -70L14 -58L27 -55" stroke="#b97f52" stroke-width="4.500" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="12" cy="-84" r="8" fill="#b97f52"/><path d="M3 -85a9 9 0 0 1 18 -1Z" fill="${W}"/></g>`;
  const trott = (x, y, s, a, o) => `<g transform="translate(${x} ${y}) rotate(${a || 0}) scale(${s || 1})"${o ? ` opacity="${o}"` : ""}>${roue(-26, -11, 11)}${roue(34, -11, 11)}<path d="M-26 -11L34 -11L26 -64M16 -64h20" ${TR} stroke-width="4"/>${o ? "" : perso(0, -13, 0.95)}</g>`;
  const chaine = (L5) => { const n = L5.length, w = (460 - (n - 1) * 20) / n; return svg(460, 74, L5.map(([a, b, col], i) => { const x = i * (w + 20); return `<rect x="${(x + 1).toFixed(1)}" y="12" width="${(w - 2).toFixed(1)}" height="50" rx="8" fill="${col || ACC}" opacity=".16"/><rect x="${(x + 1).toFixed(1)}" y="12" width="${(w - 2).toFixed(1)}" height="50" rx="8" fill="none" stroke="${col || ACC}" stroke-width="1.6"/>${T((x + w / 2).toFixed(1), 34, a, M + B + ' font-size="13.500"')}${T((x + w / 2).toFixed(1), 52, b, M + ` font-size="${b.length > 11 ? 11 : 12}"`)}${i < n - 1 ? AR((x + w + 1).toFixed(1) * 1, 37, (x + w + 19).toFixed(1) * 1, 37, "currentColor", 1.8) : ""}`; }).join(""), L5.map((z) => z[0] + " : " + z[1]).join(", puis ")); };

  // pour les cours suivants (DS 07, DS 08…) : mêmes dessins, mêmes personnages
  const rob = (x, y, e, c, m) => (SIP.decor && SIP.decor.outils ? SIP.decor.outils.robot(x, y, e, c || "dc-lagonf", m) : "");
  const tapis = (x, y, r) => (SIP.decor && SIP.decor.outils ? SIP.decor.outils.tatami(x, y, r) : "");
  SIP.COURS_DESSINS = { M, E, B, DASH, ACC, W, G, R, TC, LC, bt, axes, moteur, roue, perso, scene, P, monts, TR, velo, trott, chaine, rob, tapis, G3, forme, cellule, LIS };
})(window.SIP);
