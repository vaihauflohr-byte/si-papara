# Contrôle des missions du modèle multiphysique : python3 outils/essais/multi-missions.py [nombre de tirages]
# 1. Pour chaque tirage : les réponses attendues sont des nombres, le modèle juste passe la vérification, le modèle de départ ne la passe pas, le total fait 20.
# 2. Un élève imaginaire joue chaque mission : tout juste (20), puis une erreur avant chaque bonne réponse (10), puis deux erreurs partout (0) : on arrive toujours au bout.
import asyncio, sys, json
from playwright.async_api import async_playwright
import commun
commun.servir()          # le site est servi le temps de l'essai
N = int(sys.argv[1]) if len(sys.argv) > 1 else 25
CONF = "window.SIP_CONFIG = { supabaseUrl: '', supabaseAnonKey: '', etablissement: 'LPO Papara', dureeCycleJours: 60, questionsRevisionHebdo: 10 };"
JS1 = """(N) => { const MP = SIP.MP, E = MP.E, BE = SIP.BE, R = []; for (const m of MP.MISSIONS) { const err = {}, note = (k) => (err[k] = (err[k] || 0) + 1), pts = m.etapes.reduce((a, e) => a + e.q.reduce((b, q) => b + q.pts, 0), 0); if (pts !== 20) note('total ' + pts); let ex = '';
  for (let g = 1; g <= N; g++) { let P, V; try { P = m.tirer(BE.alea(g * 104729)); V = m.calc(P); } catch (e) { note('calc ' + e.message); continue; }
    m.etapes.forEach((e, k) => { const t = typeof e.txt === 'function' ? e.txt(P, V) : e.txt; if (/NaN|undefined|—/.test(t)) note('texte ' + (k + 1) + ' : ' + t.slice(0, 90)); e.q.forEach((q) => { const T = typeof q.t === 'function' ? q.t(P, V) : q.t; if (/NaN|undefined/.test(T)) note('question ' + q.id); const S = typeof q.sol === 'function' ? q.sol(P, V) : q.sol || ''; if (/NaN|undefined|—/.test(S)) note('corrigé ' + q.id + ' ' + S.slice(0, 80));
      if (q.k === 'nombre') { const y = q.rep(P, V); if (!isFinite(y)) note('réponse ' + q.id); else if (g === 1) ex += ' ' + q.id + '=' + MP.nb(y) + q.u; } if (q.k === 'choix') { const L = typeof q.L === 'function' ? q.L(P, V) : q.L; if (new Set(L).size !== L.length || L.length < 2) note('choix ' + q.id); }
      if (q.k === 'modele') { E.M = Object.assign({ titre: '' }, JSON.parse(JSON.stringify(m.modele(P, k + 1, V)))); let L; try { L = q.verif(P, V); } catch (x) { L = ['plante ' + x.message]; } if (L.length) note('modèle juste refusé ' + q.id + ' : ' + L[0].slice(0, 90)); E.M = Object.assign({ titre: '' }, JSON.parse(JSON.stringify(m.modele(P, k, V)))); try { L = q.verif(P, V); } catch (x) { L = ['plante']; } if (!L.length) note('modèle de départ accepté ' + q.id); } }); }); }
  R.push([m.id, err, ex]); } return R; }"""
# l'élève imaginaire : tout est joué d'un trait dans la page, avec un nouveau tirage à chaque fois
JS2 = """([id, mode, N]) => { const MP = SIP.MP, out = []; for (let k = 0; k < N; k++) { MP.ouvrirMission(id, true); let n = 0; const tr = []; while (n < 60 && !document.querySelector('[data-refaire]')) { n++; const { m, S, P, V } = MP.E.mission, e = m.etapes[S.e], q = e.q.find((x) => !(S.r[x.id] && S.r[x.id].fin)); if (!q) { document.querySelector('[data-suite]').click(); continue; } const c = (S.r[q.id] || {}).n || 0, bien = mode === 'juste' || (mode === 'moitie' && c === 1); tr.push(q.id + c);
    if (q.k === 'nombre') { const I = document.querySelector('#mi-' + q.id), y = q.rep(P, V); I.value = bien ? MP.nb(y, 4) : String(y * 1.7 + 3).replace('.', ','); I.closest('form').requestSubmit(); }
    if (q.k === 'choix') { const L = [...document.querySelectorAll(`[data-id="${q.id}"][data-ch]:not(:disabled)`)]; (bien ? L.find((x) => x.dataset.ch === '0') : L.find((x) => x.dataset.ch !== '0')).click(); }
    if (q.k === 'modele') { MP.poserModele(Object.assign({ titre: 'x' }, bien ? m.modele(P, S.e + 1, V) : { comps: [], liens: [] }), { calque: 1 }); document.querySelector(`[data-verif="${q.id}"]`).click(); } }
  const { S } = MP.E.mission, x = S.note; if (x == null || (mode === 'juste' && x !== 20) || (mode === 'faux' && x !== 0) || (mode === 'moitie' && (x < 8 || x > 12))) out.push([S.g, x, tr.slice(-6).join(' '), JSON.stringify(S.r).slice(-160)]); } return out; }"""
async def main():
    ko = 0
    async with async_playwright() as pw:
        b = await pw.chromium.launch(); c = await b.new_context(viewport={"width": 1440, "height": 900}, service_workers="block"); await c.route("**/config.js", lambda r: r.fulfill(status=200, content_type="application/javascript", body=CONF)); await c.add_init_script("localStorage.setItem('sip_session', JSON.stringify({ok:true,jeton:'demo-TSI',eleve_id:'demo-TSI',nom:'demo',niveau:'TSI'}))")
        g = await c.new_page(); err = []; g.on("pageerror", lambda e: err.append(str(e)[:200])); await g.goto("http://127.0.0.1:8766/entrainements/multiphysique.html"); await g.wait_for_selector("#mp-vide")
        for i, e, x in await g.evaluate(JS1, N): print(("ok  " if not e else "NON ") + i.ljust(9), e or x); ko += len(e)
        for id in await g.evaluate("SIP.MP.MISSIONS.map((m) => m.id)"):
            for mode in ("juste", "moitie", "faux"):
                L = await g.evaluate(JS2, [id, mode, max(8, N // 2)]); print(("ok  " if not L else "NON ") + id.ljust(9), mode, L[:2] if L else ""); ko += len(L)
        if err: print("erreurs", err[:5]); ko += 1
        await b.close()
    print("tout est juste" if not ko else f"{ko} problème(s)"); raise SystemExit(1 if ko else 0)
asyncio.run(main())
