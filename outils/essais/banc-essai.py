#!/usr/bin/env python3
"""Contrôle du banc d'essai (entrainements/banc-essai.html) : des centaines de sujets rejoués dans un vrai navigateur.

    python3 -m http.server 8766 --bind 127.0.0.1      (dans le dossier du site, une autre fenêtre)
    python3 outils/essais/banc-essai.py [nombre de sujets] [adresse]

Pour chaque sujet : un élève imaginaire mesure (bruit et temps de réaction compris), puis répond juste, puis faux.
On vérifie que le barème fait 20, que les bonnes réponses donnent 20, qu'une réponse fausse de 30 % est refusée,
que les textes n'ont pas de trou (NaN, undefined), et que chaque cause se lit bien dans les mesures.
"""
import asyncio, sys
from playwright.async_api import async_playwright

N = int(sys.argv[1]) if len(sys.argv) > 1 else 400
URL = sys.argv[2] if len(sys.argv) > 2 else "http://127.0.0.1:8766/entrainements/banc-essai.html"
CONF = "window.SIP_CONFIG = { supabaseUrl: '', supabaseAnonKey: '', etablissement: 'LPO Papara' };"
JS = r"""(N) => {
  const B = SIP.BANCS.treuil, T = B.test, M = SIP.BE.moteur, R = SIP.BE.alea(7), r2 = (v) => Math.round(v * 100) / 100;
  const ko = {}, note = (k, x) => { (ko[k] = ko[k] || []).push(x); }, S = { cas: {}, depasse: {}, okT: 0, okE: 0, sauve: 0, I: [9, 0], T: [99, 0], eta: [99, 0], ecT: { batterie: [99, 0], poulie: [99, 0] }, ecE: { batterie: [99, 0], poulie: [99, 0] } };
  const mm = (a, v) => { a[0] = Math.min(a[0], v); a[1] = Math.max(a[1], v); };
  for (let g = 1; g <= N; g++) {
    const E = { n: 1, mode: "libre", graine: g * 7919, rep: {}, fx: {}, fr: {}, val: {}, mes: [], loin: 8 }, c = M.contexte(B, E), P = c.P;
    // un élève qui déclenche avec un peu de retard, pas toujours le même
    const essai = (m) => { const x = T.reel(P, m); return { m, t: r2(T.AB / (x.v * (1 + (R.r() - .5) * .014)) + (R.r() - .5) * .22), U: r2(x.U * (1 + (R.r() - .5) * .0016)), I: r2(x.I * (1 + (R.r() - .5) * .014)), k: 1, s: 1 }; };
    [P.M, P.M, P.M, 4, 12, 24].forEach((m) => E.mes.push(essai(m)));
    const m = T.mesures(c), x = T.simule(P, { m: P.M, H: P.H, U: 12, ep: 1 }), v = T.reel(P, P.M);
    S.cas[P.cas] = (S.cas[P.cas] || 0) + 1; mm(S.I, v.I); mm(S.T, P.H / v.v); mm(S.eta, v.eta); mm(S.ecT[P.cas], T.ecart(m.T, x.T)); mm(S.ecE[P.cas], T.ecart(m.eta, x.eta));
    const d = T.depasse(c); S.depasse[P.cas + d] = (S.depasse[P.cas + d] || 0) + 1; if (d !== (P.cas === "batterie" ? 0 : 1)) note("écart réel mal désigné", g + " " + P.cas + " " + d); if (m.T <= P.Tmax) S.okT++; if (m.eta >= P.etaMin) S.okE++;
    if ((x.T <= P.Tmax) !== (m.T <= P.Tmax) || (x.eta >= P.etaMin) !== (m.eta >= P.etaMin)) S.sauve++;       // la simulation et la mesure ne disent pas la même chose
    if ((m.T <= P.Tmax) !== (P.H / v.v <= P.Tmax) || (m.eta >= P.etaMin) !== (v.eta >= P.etaMin)) note("décision changée par le bruit", g);
    if (P.cas === "batterie" ? !(Math.abs(m.U - 12) / 12 > .03 && Math.abs(m.I - x.I) / x.I < .03) : !(Math.abs(m.U - 12) / 12 < .01 && m.I > x.I * 1.08)) note("cause illisible", g);
    const ax = T.axeDuree(P), nT = (ax.max - ax.min) / ax.pas; for (const [q, U, ep] of [[2, 12.6, 1], [2, 12, 1], [26, 12, 1], [26, 10, .6]]) { const t = T.simule(P, { m: q, H: P.H, U, ep }).T; if (t < ax.min || t > ax.max) note("durée hors du cadre", g + " " + t); } if (P.Tmax < ax.min || P.Tmax > ax.max || m.charges.some((k) => k.T < ax.min || k.T > ax.max) || nT < 3 || nT > 9) note("cadre de la durée", g + " " + JSON.stringify(ax));
    let total = 0; const L = c.etapes.flatMap((e) => e.liste);
    L.forEach((ch) => { total += ch.pts; });
    if (Math.abs(total - 20) > 1e-9) note("barème", total);
    for (const ch of L) {
      if (ch.k === "num") {
        const w = ch.val(c); if (!(isFinite(w) && w > 0)) { note("valeur " + ch.id, w); continue; }
        for (const s of [3, 2]) { E.rep[ch.id] = SIP.BE.nb(w, s); if (s === 3 && !ch.juger(c)) note("arrondi à 3 chiffres refusé " + ch.id, E.rep[ch.id] + " / " + w); }
        E.rep[ch.id] = SIP.BE.nb(w * 1.3, 4); if (ch.juger(c) && !(ch.id === "ec" && w < 2)) note("faux accepté " + ch.id, E.rep[ch.id] + " / " + w);
        E.rep[ch.id] = SIP.BE.nb(w, 3);
      } else if (ch.k === "choix") { let bons = 0, b = -1; for (let i = 0; i < 6; i++) { E.rep[ch.id] = i; if (ch.juger(c)) { bons++; b = i; } } if (bons !== 1) note("bonne réponse unique " + ch.id, bons); E.rep[ch.id] = b; }
      else if (ch.k === "ordre") E.rep[ch.id] = [0, 1, 2, 3, 4, 5, 6];
      else if (ch.id === "cable") E.rep.cable = { s: "A", p: "V" };
      else if (ch.id === "recaler") {
        E.rec = { U: 12, ep: 1, touche: 1 }; if (ch.juger(c) === 1) note("recalage inutile accepté", g);
        E.rec = P.cas === "batterie" ? { U: Math.round(m.U * 20) / 20, ep: 1, touche: 1 } : { U: 12, ep: P.ep, touche: 1 }; if (ch.juger(c) !== 1) note("bon recalage refusé", g + " " + JSON.stringify(T.recale(c)).slice(-90));
        let autre = 0; for (let k = 0; k <= 40; k++) { E.rec = P.cas === "batterie" ? { U: 12, ep: .6 + k * .01, touche: 1 } : { U: 10 + k * .065, ep: 1, touche: 1 }; if (ch.juger(c) === 1) autre++; } if (autre) note("mauvais réglage accepté", g);
        E.rec = P.cas === "batterie" ? { U: Math.round(m.U * 20) / 20, ep: 1, touche: 1 } : { U: 12, ep: P.ep, touche: 1 };
      }
    }
    for (const e of c.etapes) { let t = e.intro(c); for (const ch of e.liste) { t += ch.q(c); if (ch.k === "texte") { t += ch.modele(c) + ch.elements(c).map((y) => y.t).join(" "); if (Math.abs(ch.elements(c).reduce((a, y) => a + y.p, 0) - ch.pts) > 1e-9) note("barème conclusion", g); } else { t += ch.html(c, 0) + ch.html(c, 1) + ch.html(c, 2) + (ch.sol ? ch.sol(c, false) : "") + (ch.texte ? ch.texte(c) : ""); if (ch.pts && ch.juger(c) !== 1) note("bonne réponse refusée " + ch.id, g); } } const u = t.match(/.{0,40}(NaN|undefined|null|Infinity|\[object).{0,30}/); if (u) note("trou dans le texte " + e.id, u[0]); }
  }
  return { ko: Object.fromEntries(Object.entries(ko).map(([k, v]) => [k, v.length + " · ex. " + v.slice(0, 3).join(" ; ")])), S };
}"""

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
        c = await b.new_context(service_workers="block"); await c.route("**/config.js", lambda r: r.fulfill(status=200, content_type="application/javascript", body=CONF))
        g = await c.new_page(); await g.goto(URL); await g.wait_for_timeout(600); r = await g.evaluate(JS, N)
        for k, v in r["S"].items(): print(f"  {k} : {v}")
        print("ERREURS" if r["ko"] else f"{N} sujets : rien à signaler")
        for k, v in r["ko"].items(): print("  -", k, ":", v)
        await b.close(); sys.exit(1 if r["ko"] else 0)
asyncio.run(main())
