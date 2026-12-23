# Contrôle de « À toi de tracer » (entrainements/tracer.html) : 300 tirages de chaque dessin.
#   python3 -m http.server 8766 --bind 127.0.0.1      (à la racine du site, dans un autre terminal)
#   python3 outils/essais/tracer.py
# Pour chaque tirage : le corrigé est jugé juste ; le mauvais point, la direction à 20° près, le sens contraire et la mauvaise longueur sont refusés ;
# les flèches du corrigé restent dans le dessin ; les forces du corrigé ont une somme nulle.
import asyncio
from playwright.async_api import async_playwright
CONF = "window.SIP_CONFIG = { supabaseUrl: '', supabaseAnonKey: '', etablissement: 'LPO Papara', dureeCycleJours: 60, questionsRevisionHebdo: 10 };"
JS = """() => { const T = SIP.TR, R = [], rad = (a) => a * Math.PI / 180; let n = 0;
  for (const F of T.figures) { const err = {}, note = (k) => (err[k] = (err[k] || 0) + 1);
    for (let g = 1; g <= 300; g++) { n++; const D = T.monter(F, g * 7919), sol = {}; D.vec.forEach((q) => { const z = D.sol[q.id]; sol[q.id] = z.nul ? { pt: z.pt, nul: true } : { pt: z.pt, a: z.a, l: z.l }; });
      D.vec.forEach((q) => { const z = sol[q.id], P = D.pts[z.pt]; if (!P) return note('point inconnu ' + q.id);
        if (!T.juger(D, q, sol).ok) note('corrigé refusé ' + q.id + ' ' + T.juger(D, q, sol).quoi);
        for (const k of ['quoi', 'mPt', 'mDir', 'mSens']) if (!q.nul && !q[k]) note('texte absent ' + k + ' ' + q.id); if (q.l && !q.l.min && !q.mLong) note('texte absent mLong ' + q.id);
        if (z.nul) { if (T.juger(D, q, { ...sol, [q.id]: { pt: z.pt, a: 10, l: 80 } }).ok) note('nul refusé'); return; }
        const X = P.x + z.l * Math.cos(rad(z.a)), Y = P.y - z.l * Math.sin(rad(z.a)); if (X < 6 || X > 634 || Y < 6 || Y > 394) note('hors du dessin ' + q.id); if (z.l < 26) note('flèche courte ' + q.id + ' ' + Math.round(z.l));
        const essai = (t, k) => { const r = T.juger(D, q, { ...sol, [q.id]: { ...z, ...t } }); if (r.ok || !r.dit) note(k + ' ' + q.id); };
        essai({ a: z.a + 20 }, 'direction +20 acceptée'); essai({ a: z.a - 20 }, 'direction -20 acceptée'); essai({ a: z.a + 180 }, 'sens contraire accepté'); Object.keys(D.pts).filter((k) => k !== z.pt).forEach((k) => essai({ pt: k }, 'mauvais point accepté'));
        if (q.l && q.l.eg != null) { essai({ l: z.l * 1.5 }, 'trop long accepté'); essai({ l: z.l * 0.6 }, 'trop court accepté'); }
        (q.pieges || []).forEach((p) => { const e = Math.abs(((p.a - z.a + 540) % 360) - 180); if (e <= 11) note('piège trop près ' + q.id + ' ' + Math.round(e)); }); });
      if (D.normes) { let x = 0, y = 0; D.vec.forEach((q) => { x += D.normes[q.id] * Math.cos(rad(D.sol[q.id].a)); y += D.normes[q.id] * Math.sin(rad(D.sol[q.id].a)); }); if (Math.hypot(x, y) > 0.004) note('somme non nulle ' + Math.hypot(x, y).toFixed(3)); }
    } R.push([F.id, err]); } return { n, R }; }"""
async def main():
    async with async_playwright() as pw:
        b = await pw.chromium.launch(); c = await b.new_context(service_workers="block"); g = await c.new_page()
        await c.route("**/config.js", lambda r: r.fulfill(status=200, content_type="application/javascript", body=CONF))
        await g.goto("http://127.0.0.1:8766/entrainements/tracer.html"); await g.wait_for_selector(".tr-cartes"); d = await g.evaluate(JS)
        for i, e in d["R"]: print(("ok  " if not e else "NON ") + i, e or "")
        print(d["n"], "tirages"); await b.close()
        if any(e for _, e in d["R"]): raise SystemExit(1)
asyncio.run(main())
