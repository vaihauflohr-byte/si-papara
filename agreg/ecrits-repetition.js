/* =====================================================================
   SI Papara — agrégation : le programme jusqu’aux épreuves et la répétition générale (#ecrits-repetition)
   À Tahiti, les écrits se composent de nuit : début à 20 h, fin à 2 h du matin pour une épreuve de 6 h, la veille au
   soir de la date du calendrier national. La page donne le programme semaine par semaine (une composition de nuit, une
   partie seule, la notion de la semaine, les fiches réflexes), les dates et heures de tes épreuves (à corriger dès la
   convocation), une répétition complète aux mêmes jours et mêmes heures (trois semaines avant l’interne, deux avant
   l’externe), la semaine d’allègement, le compte à rebours et l’export vers l’agenda (.ics).
   État : st.ec.rep { v : 2, d : dates, h : heures (heure de Tahiti), f : répétitions faites, b : bilans,
   s : soir de la composition de la semaine (0 dimanche … 6 samedi) }.
   Globales de agreg/index.html : st, save, app.
   ===================================================================== */
(function () {
  'use strict';
  const $ = (s) => document.querySelector(s);
  const E = (t) => String(t == null ? '' : t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const H = 36e5, J = 864e5;
  const SOURCE = 'https://www.devenirenseignant.gouv.fr/le-calendrier-des-concours-de-recrutement-d-enseignants-du-second-degre-de-la-session-2027-1562';
  const FEN = { interne: { de: '2027-01-25', a: '2027-01-29', txt: 'du lundi 25 au vendredi 29 janvier 2027' }, externe: { de: '2027-02-17', a: '2027-03-05', txt: 'du mercredi 17 février au vendredi 5 mars 2027' } };
  // hypothèse par défaut pour l’interne : jeudi 28 et vendredi 29 janvier à Paris, comme en 2016, soit les mercredi 27
  // et jeudi 28 au soir à Tahiti ; l’externe est à saisir
  const EPRS = [
    { t: 'i1', lg: 'l’épreuve 1 de l’interne', c: 'interne', nom: 'Interne · épreuve 1', dur: 300, def: '2027-01-27' },
    { t: 'i2', lg: 'l’épreuve 2 de l’interne', c: 'interne', nom: 'Interne · épreuve 2', dur: 240, def: '2027-01-28' },
    { t: 'e1', lg: 'l’épreuve 1 de l’externe', c: 'externe', nom: 'Externe · épreuve 1', dur: 360, def: '' },
    { t: 'e2', lg: 'l’épreuve 2 de l’externe', c: 'externe', nom: 'Externe · épreuve 2', dur: 360, def: '' },
    { t: 'e3', lg: 'l’épreuve 3 de l’externe', c: 'externe', nom: 'Externe · épreuve 3', dur: 360, def: '' }
  ];
  const HDEF = '20:00';   // à Tahiti, les écrits commencent à 20 h
  const ZONE = { paris: 1, tahiti: -10 };   // décalages UTC de janvier à mars 2027 (heure d’hiver à Paris jusqu’au 28 mars)
  const JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const SOIRS = [[0, 'le dimanche'], [1, 'le lundi'], [2, 'le mardi'], [3, 'le mercredi'], [4, 'le jeudi'], [6, 'le samedi, après le sabbat']];
  const ECART = 4;   // jours au moins entre deux compositions complètes

  // instant UTC d’une date et d’une heure données dans une zone
  function utc(d, h, z) {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''), n = /^(\d{1,2}):(\d{2})$/.exec(h || '');
    if (!m || !n) return null;
    return Date.UTC(+m[1], +m[2] - 1, +m[3], +n[1], +n[2]) - ZONE[z] * H;
  }
  const deux = (n) => String(n).padStart(2, '0');
  const decale = (d, n) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d || ''); return m ? new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]) + n * J).toISOString().slice(0, 10) : ''; };
  const tahiti = (u) => new Date(u + ZONE.tahiti * H);   // à lire avec getUTC…
  const paris = (u) => new Date(u + ZONE.paris * H);

  const S = () => {
    if (!st.ec || typeof st.ec !== 'object') st.ec = {};
    const r = st.ec.rep && typeof st.ec.rep === 'object' && !Array.isArray(st.ec.rep) ? st.ec.rep : (st.ec.rep = {});
    ['d', 'h', 'f', 'b'].forEach((k) => { if (!r[k] || typeof r[k] !== 'object') r[k] = {}; });
    if (r.v !== 2) {
      // avant le 29 novembre 2026, dates et heures se saisissaient par défaut à l’heure de Paris : on les ramène à Tahiti
      const ANC = { i1: '2027-01-28', i2: '2027-01-29' };
      if (r.m !== 'loc') [...new Set([...Object.keys(r.d), ...Object.keys(r.h)])].forEach((t) => {
        const e = EPRS.find((x) => x.t === t); if (!e) return;
        const u = utc(r.d[t] !== undefined ? r.d[t] : ANC[t] || '', r.h[t] || '09:00', 'paris'); if (u == null) return;
        const x = tahiti(u), d1 = x.toISOString().slice(0, 10);
        if (r.d[t] !== undefined || d1 !== e.def) r.d[t] = d1;
        if (r.h[t]) r.h[t] = `${deux(x.getUTCHours())}:${deux(x.getUTCMinutes())}`;
      });
      r.m = 'loc'; r.v = 2;
    }
    if (!SOIRS.some(([v]) => v === r.s)) r.s = 0;
    return r;
  };
  const garder = () => { S().t = Date.now(); save(); };
  const dateDe = (e) => (S().d[e.t] !== undefined ? S().d[e.t] : e.def);
  const heureDe = (e) => S().h[e.t] || HDEF;
  const debut = (e) => utc(dateDe(e), heureDe(e), 'tahiti');
  const hh = (d) => `${d.getUTCHours()} h ${deux(d.getUTCMinutes())}`;
  const nomJour = (d) => `${JOURS[d.getUTCDay()]} ${d.getUTCDate()}${d.getUTCDate() === 1 ? 'er' : ''} ${MOIS[d.getUTCMonth()]}`;
  const jour = (u) => nomJour(tahiti(u));
  const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const plage = (u, dur) => { const a = tahiti(u), b = tahiti(u + dur * 6e4), meme = a.getUTCDate() === b.getUTCDate(); return `${jour(u)}, ${hh(a)} → ${meme ? '' : jour(u + dur * 6e4) + ', '}${hh(b)}`; };
  const duree = (m) => `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) : ''}`;
  const mn = (m) => (m >= 60 ? duree(m) : `${m} min`);
  // lundi 0 h, heure de Tahiti, de la semaine d’un instant (Tahiti n’a pas d’heure d’été)
  const lundi = (u) => { const d = tahiti(u); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() - (d.getUTCDay() + 6) % 7) - ZONE.tahiti * H; };
  // sabbat : du vendredi 17 h 30 au samedi 19 h, heure de Tahiti
  function sabbat(u, dur) {
    for (let x = u; x <= u + dur * 6e4; x += 15 * 6e4) {
      const d = tahiti(x), j = d.getUTCDay(), m = d.getUTCHours() * 60 + d.getUTCMinutes();
      if ((j === 5 && m >= 17 * 60 + 30) || (j === 6 && m < 19 * 60)) return true;
    }
    return false;
  }
  const annales = () => window.ECRITS_ANNALES || [];
  const fiches = () => window.ECRITS_FICHES || {};
  const sujet = (id) => annales().find((x) => x.id === id) || null;
  const completes = () => ((st.ec && Array.isArray(st.ec.comp) && st.ec.comp) || []).filter((c) => c && !c.seule && sujet(c.id));
  // sujet proposé pour une répétition : le plus récent non composé, avec corrigé détaillé de préférence
  function sujetPour(t, sauf) {
    const A = annales().filter((x) => x.t === t && !sauf.includes(x.id)).sort((a, b) => b.y - a.y);
    const faits = new Set(completes().map((c) => c.id)), F = fiches();
    return A.find((x) => F[x.id] && !faits.has(x.id)) || A.find((x) => !faits.has(x.id)) || A[0] || null;
  }

  function plan() {
    const P = [], pris = [];
    ['interne', 'externe'].forEach((c) => {
      const L = EPRS.filter((e) => e.c === c).map((e) => ({ e, u: debut(e) })).filter((x) => x.u != null).sort((a, b) => a.u - b.u);
      if (!L.length) return;
      let ecart = c === 'interne' ? 21 : 14;
      const finInterne = P.filter((p) => p.k === 'vrai' && p.c === 'interne').reduce((m, p) => Math.max(m, p.u + p.dur * 6e4), 0);
      if (c === 'externe' && finInterne && L[0].u - ecart * J < finInterne + 4 * J) ecart = 7;
      L.forEach(({ e, u }) => {
        // une fois la répétition composée, son sujet reste celui de la composition
        const ur = u - ecart * J, cr = completes().filter((x) => x.t > ur - 12 * H && x.t < ur + 2 * J && sujet(x.id).t === e.t).pop() || null;
        const s = cr ? sujet(cr.id) : sujetPour(e.t, pris); if (s) pris.push(s.id);
        P.push({ k: 'rep', c, e, u: ur, dur: e.dur, s, cle: `${c}-${e.t}`, ecart, comp: cr });
        P.push({ k: 'vrai', c, e, u, dur: e.dur });
      });
      P.push({ k: 'leger', c, u: L[0].u - 7 * J, fin: L[0].u - J });
    });
    return P.sort((a, b) => a.u - b.u);
  }

  /* ---------- le programme, semaine par semaine ----------
     Chaque semaine, du lundi au dimanche (heure de Tahiti) : une composition complète de nuit, à 20 h, le soir choisi,
     sur le prochain sujet non composé (corrigés complets d’abord, du plus récent au plus ancien, en alternant les
     épreuves), hors sujets réservés aux répétitions ; au moins quatre jours entre deux compositions complètes (les
     répétitions et les épreuves comptent) ; pas de composition pendant l’allègement. Une composition faite dans la
     semaine, quel que soit le sujet, compte pour la semaine. */
  function programme(now) {
    now = now || Date.now();
    const P = plan(), V = P.filter((p) => p.k === 'vrai');
    if (!V.length) return { W: [], ext: false };
    const fin = Math.max(...V.map((p) => p.u + p.dur * 6e4));
    const finI = V.filter((p) => p.c === 'interne').reduce((m, p) => Math.max(m, p.u + p.dur * 6e4), 0);
    const lourds = P.filter((p) => p.k !== 'leger').map((p) => p.u);
    const C = completes().sort((a, b) => a.t - b.t), F = fiches();
    const pris = new Set(P.filter((p) => p.k === 'rep' && p.s).map((p) => p.s.id)), faits = new Set(C.map((c) => c.id));
    const nb = (t) => C.filter((c) => sujet(c.id).t === t).length;
    const choix = (t) => annales().filter((x) => x.t === t && !pris.has(x.id) && !faits.has(x.id)).sort((a, b) => (!!F[b.id] - !!F[a.id]) || b.y - a.y)[0] || null;
    const L0 = lundi(now), avant = C.filter((c) => c.t < L0);
    let der = avant.length ? sujet(avant[avant.length - 1].id).t : null;
    const W = [];
    for (let L = L0; L < fin; L += 7 * J) {
      const c = finI && L < finI ? 'interne' : 'externe', dans = (u) => u >= L && u < L + 7 * J;
      const u0 = L + ((S().s + 6) % 7) * J + 20 * H;
      const w = { L, c, u0, reps: P.filter((p) => p.k === 'rep' && dans(p.u)), vrais: V.filter((p) => dans(p.u)), leger: P.find((p) => p.k === 'leger' && p.u < L + 7 * J && p.fin + J > L) || null };
      const fait = C.filter((x) => dans(x.t)).pop();
      const proche = lourds.filter((u) => Math.abs(u - u0) < ECART * J).sort((a, b) => Math.abs(a - u0) - Math.abs(b - u0))[0];
      if (w.vrais.length) w.k = 'vrai';
      else if (w.reps.length) w.k = 'rep';
      else if (fait) { w.k = 'compo'; w.fait = fait; w.s = sujet(fait.id); w.e = EPRS.find((e) => e.t === w.s.t) || null; der = w.s.t; }
      else if (w.leger && u0 >= w.leger.u) w.k = 'leger';
      else if (proche != null) { w.k = 'libre'; w.pres = proche; }
      else if (L === L0 && u0 + 5 * H < now) { w.k = 'libre'; w.passe = true; }
      else {
        const T = c === 'interne' ? ['i1', 'i2'] : ['e1', 'e2', 'e3'];
        let t = der && T.includes(der) ? T[(T.indexOf(der) + 1) % T.length] : T.slice().sort((a, b) => nb(a) - nb(b))[0];
        let s = choix(t);
        if (!s) for (const t2 of T) { s = choix(t2); if (s) { t = t2; break; } }
        w.k = 'compo'; w.s = s; w.e = EPRS.find((e) => e.t === t); der = t;
        if (s) pris.add(s.id);
      }
      W.push(w);
    }
    return { W, ext: V.some((p) => p.c === 'externe') };
  }
  // la partie à refaire seule : la plus faible (moins de 75 %) de la dernière composition corrigée, pas encore refaite
  function partieFaible() {
    const EC = window.ECRITS; if (!EC || !EC.fiche) return null;
    const tout = (st.ec && Array.isArray(st.ec.comp) && st.ec.comp) || [];
    const L = completes().filter((c) => EC.fiche(c.id)).sort((a, b) => b.t - a.t);
    if (!L.length) return null;
    for (const c of L) {
      const F = EC.fiche(c.id), refaites = new Set(tout.filter((y) => y.seule && y.id === c.id && y.t > c.t).map((y) => y.seule));
      const R = F.parties.map((p) => {
        const r = c.parts && c.parts[p.id]; if (!r || !r.q) return null;
        const pts = p.qs.reduce((a, q) => { const v = r.q[q.n]; return a + (v && isFinite(v.pts) ? Math.min(q.pts, Math.max(0, +v.pts)) : 0); }, 0);
        return { p, x: p.sur ? pts / p.sur : 0 };
      }).filter(Boolean);
      if (!R.length) { if (c === L[0]) return { c, corriger: true }; continue; }
      const z = R.filter((y) => !refaites.has(y.p.id) && y.x < 0.75).sort((a, b) => a.x - b.x)[0];
      if (z) return { c, s: sujet(c.id), p: z.p, x: z.x };
    }
    return { rien: true };
  }
  function notions(c) {
    const K = window.ECRITS_CARTE;
    return K && K.priorites ? K.priorites(c).slice(0, 5) : [];
  }

  function css() {
    if ($('#rp-css')) return;
    const s = document.createElement('style'); s.id = 'rp-css';
    s.textContent = `.rp-cd{background:#183047;color:#fff;border-radius:14px;padding:16px 18px;margin:8px 0 16px}.rp-cd b{font-size:30px;display:block;line-height:1.15;font-variant-numeric:tabular-nums}.rp-cd span{opacity:.85}
.rp-b{background:#fff;border-radius:12px;padding:14px 16px;margin:0 0 16px;box-shadow:0 1px 3px rgba(24,48,71,.1)}.rp-b h2{margin:0 0 6px;font-size:18px}
.rp-e{display:grid;grid-template-columns:minmax(150px,1fr) 150px 100px;gap:8px 10px;align-items:center;padding:8px 0;border-top:1px solid #e3eaf0}.rp-e input{font:inherit;font-size:15px;padding:5px 6px;border:1px solid #b9c7d3;border-radius:6px;width:100%;box-sizing:border-box}.rp-e .q{grid-column:1/-1;font-size:14px;color:#3d5366}
.rp-p,.rp-w{list-style:none;margin:0;padding:0}.rp-p>li,.rp-w>li{padding:10px 0;border-top:1px solid #e3eaf0}.rp-p .k,.rp-w .k{display:inline-block;font-size:12px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;border-radius:4px;padding:1px 6px;margin-right:6px}.k.rep{background:#fff1d6;color:#7a4b00}.k.vrai{background:#183047;color:#fff}.k.leger{background:#e4f1e9;color:#1f5a3a}.k.compo{background:#e3ecf6;color:#183047}.k.libre{background:#eef0f3;color:#3d5366}.rp-p .w,.rp-w .w{color:#a8362b;font-weight:600}.rp-p textarea{font:inherit;font-size:14px;width:100%;box-sizing:border-box;min-height:54px;margin-top:6px;border:1px solid #b9c7d3;border-radius:6px;padding:6px}
.rp-w>li.now{background:#f3f7fb;border:1px solid #c9d8e6;border-radius:10px;padding:10px 12px;margin:6px 0}.rp-w>li.now+li{border-top:0}.rp-w ul{margin:6px 0 0;padding-left:18px}.rp-w ul li{margin:4px 0}.rp-w .ok{color:#1f5a3a;font-weight:700}
.rp-s{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin:8px 0 6px}.rp-s select{font:inherit;font-size:15px;padding:5px 6px;border:1px solid #b9c7d3;border-radius:6px;max-width:100%}
.rp-l{margin:6px 0 0;padding-left:20px}.rp-l li{margin:4px 0}
@media(max-width:560px){.rp-e{grid-template-columns:1fr 1fr}.rp-e>b{grid-column:1/-1}}`;
    document.head.appendChild(s);
  }
  function compte() {
    const now = Date.now(), L = EPRS.map((e) => ({ e, u: debut(e) })).filter((x) => x.u != null && x.u + x.e.dur * 6e4 > now).sort((a, b) => a.u - b.u)[0];
    if (!L) return '<b>Session 2027</b><span>Saisis les dates de tes épreuves ci-dessous.</span>';
    const r = L.u - now;
    if (r <= 0) return `<b>En cours</b><span>${E(L.e.nom)} : courage, tu as répété ce moment.</span>`;
    const j = Math.floor(r / J), h = Math.floor((r % J) / H);
    return `<b>J−${j}${j < 3 ? ` et ${h} h` : ''}</b><span>avant ${E(L.e.lg)} : ${E(plage(L.u, L.e.dur))}, heure de Tahiti</span>`;
  }
  const lienSujet = (s) => `<a href="#ecrits-sujet-${E(s.id)}">${E(s.y)} · ${E(s.th)}</a>`;
  function ligne(p) {
    const now = Date.now();
    if (p.k === 'leger') return `<li><span class="k leger">Allègement</span><b>Du ${E(jour(p.u))} au ${E(jour(p.fin))}</b> · ${p.c}<br>Plus de composition complète : chaque jour un quart d’heure de <a href="#ecrits-reflexes-revue">fiches réflexes</a>, une lecture stratégique de quinze minutes, la relecture de tes bilans de répétition et de ton <a href="#ecrits-reflexes-revue-err">carnet d’erreurs</a>.</li>`;
    if (p.k === 'vrai') return `<li><span class="k vrai">Le jour J</span><b>${E(p.e.nom)}</b> · ${duree(p.dur)}<br>${E(plage(p.u, p.dur))}${sabbat(p.u, p.dur) ? ' · <span class="w">empiète sur le sabbat : vérifie l’horaire de ta convocation</span>' : ''}</li>`;
    const fait = S().f[p.cle], passe = p.u + p.dur * 6e4 < now;
    return `<li><span class="k rep">Répétition</span><b>${E(p.e.nom)}</b> · ${duree(p.dur)}, ${p.ecart === 7 ? 'une' : p.ecart === 14 ? 'deux' : 'trois'} semaines avant, même jour, même heure<br>${E(plage(p.u, p.dur))}${sabbat(p.u, p.dur) ? ' · <span class="w">tombe pendant le sabbat : décale-la au jeudi</span>' : ''}
      ${p.s ? `<br>Sujet proposé : ${lienSujet(p.s)} · <a href="#ecrits-compo-${E(p.s.id)}">composer au chronomètre</a>` : ''}
      <br><label style="display:inline-flex;gap:6px;align-items:center;margin-top:6px"><input type="checkbox" data-f="${E(p.cle)}"${fait ? ' checked' : ''}> Répétition faite${fait ? ` le ${new Date(fait).toLocaleDateString('fr-FR')}` : ''}</label>
      ${fait || passe ? `<textarea data-b="${E(p.cle)}" placeholder="Bilan : note estimée, temps par partie, fatigue, ce que je change pour le jour J">${E(S().b[p.cle] || '')}</textarea>` : ''}</li>`;
  }
  // une semaine du programme
  function semaine(w, i, ctx) {
    const now = Date.now(), cur = i === 0, EC = window.ECRITS, F = fiches();
    const tag = { compo: 'Composition', rep: 'Répétition', leger: 'Allègement', vrai: 'Épreuves', libre: 'Partie seule' }[w.k];
    let h = `<li${cur ? ' class="now"' : ''} data-k="${w.k}"><span class="k ${w.k}">${tag}</span><b>${cur ? `Cette semaine, jusqu’au ${E(jour(w.L + 6 * J))}` : `Du ${E(jour(w.L))} au ${E(jour(w.L + 6 * J))}`}</b><ul>`;
    const nuit = (u, dur) => `<b>${E(cap(jour(u)))}, ${hh(tahiti(u))} → ${hh(tahiti(u + dur * 6e4))}</b>`;
    if (w.k === 'compo' && w.fait) {
      const N = EC && EC.noteComp ? EC.noteComp(w.fait) : null, d = w.e ? w.e.dur : 0;
      h += `<li><span class="ok">Faite</span> le ${E(jour(w.fait.t))} : ${E(w.e ? w.e.nom : '')}${d ? ` (${duree(d)})` : ''} · ${lienSujet(w.s)} · ${N ? `<a href="#ecrits-corr-${E(w.fait.id)}-${w.fait.t}">${N.note.toLocaleString('fr-FR', { maximumFractionDigits: 1 })} / 20${N.complet ? '' : ' (correction en cours)'}</a>` : `<a href="#ecrits-corr-${E(w.fait.id)}-${w.fait.t}">à corriger</a>`}</li>`;
    } else if (w.k === 'compo') {
      h += `<li>${nuit(w.u0, w.e.dur)} : composition de nuit, ${E(w.e.nom)} (${duree(w.e.dur)})${w.s ? ` · ${lienSujet(w.s)} (${F[w.s.id] ? 'corrigé complet' : 'avec le rapport du jury'}) · ${F[w.s.id] ? `<a href="#ecrits-lecture-${E(w.s.id)}">lecture stratégique</a> (les 15 premières minutes, elle fixe ton budget par partie), puis ` : ''}<a href="#ecrits-compo-${E(w.s.id)}">composer au chronomètre</a>` : ''}${sabbat(w.u0, w.e.dur) ? ' · <span class="w">empiète sur le sabbat</span>' : ''}</li>`;
    } else if (w.k === 'rep') {
      w.reps.forEach((p) => { h += `<li>${nuit(p.u, p.dur)} : répétition générale, ${E(p.e.nom)}${p.s ? ` · ${lienSujet(p.s)}` : ''}${S().f[p.cle] || p.comp ? ' · <span class="ok">faite</span>' : ''}</li>`; });
      h += '<li>Pas d’autre composition cette semaine. Le lendemain de chaque répétition : la correction avec le rapport, puis le bilan.</li>';
    } else if (w.k === 'leger') {
      h += `<li>Allègement à partir du ${E(jour(w.leger.u))} : plus de composition complète.${w.L < w.leger.u - J ? ' D’ici là, une partie seule au plus.' : ''}</li><li>Chaque jour : un quart d’heure de <a href="#ecrits-reflexes-revue">fiches réflexes</a>, une lecture stratégique de quinze minutes, la relecture de tes bilans de répétition et de ton <a href="#ecrits-reflexes-revue-err">carnet d’erreurs</a>.</li>`;
    } else if (w.k === 'vrai') {
      if (w.leger && w.leger.fin >= w.L) h += `<li>Allègement jusqu’au ${E(jour(w.leger.fin))}.</li>`;
      w.vrais.forEach((p) => { h += `<li>${nuit(p.u, p.dur)} : ${E(p.e.nom)} (${duree(p.dur)})${sabbat(p.u, p.dur) ? ' · <span class="w">empiète sur le sabbat : vérifie ta convocation</span>' : ''}</li>`; });
      h += '<li>La veille : convocation, pièce d’identité et matériel prêts. Le jour même : la sieste de l’après-midi et le repas de 18 h.</li>';
    } else if (w.passe) {
      h += '<li>Le soir de composition est passé : le sujet prévu passe à la semaine prochaine.</li>';
    } else {
      const avant = w.pres > w.u0, R = ctx.P.find((p) => p.u === w.pres);
      h += `<li>Pas de composition complète : ${R && R.k === 'rep' ? 'la répétition générale' : 'tes épreuves'} ${avant ? 'arrive' : 'a eu lieu'} le ${E(jour(w.pres))}. Au moins quatre jours entre deux nuits de composition.</li>`;
    }
    // la partie seule, un autre soir
    if (w.k === 'compo' || w.k === 'libre') {
      if (cur) {
        const z = ctx.faible;
        h += `<li>Un autre soir, une partie seule : ${!z ? 'après ta première composition corrigée, sa partie la plus faible s’affichera ici.'
          : z.corriger ? `corrige d’abord ta dernière composition (<a href="#ecrits-corr-${E(z.c.id)}-${z.c.t}">correction</a>) : sa partie la plus faible s’affichera ici.`
          : z.rien ? 'toutes les parties de tes compositions corrigées dépassent 75 % ou ont été refaites : garde ce soir-là pour ton carnet d’erreurs.'
          : `la partie ${E(z.p.id)} du sujet ${E(z.s.y)} (${E(z.p.titre)}), ${Math.round(100 * z.x)} % à ta composition, refaite sans le corrigé${z.p.lecture && z.p.lecture.min ? `, environ ${mn(z.p.lecture.min)}` : ''} · <a href="#ecrits-partie-${E(z.p.id)}-${E(z.c.id)}">composer la partie</a>`}</li>`;
      } else if (w.k === 'libre') h += '<li>Un soir de la semaine, une partie seule : la plus faible de ta dernière composition corrigée, refaite sans le corrigé.</li>';
    }
    // la notion de la semaine et les fiches réflexes
    if (w.k === 'compo' || w.k === 'libre' || w.k === 'rep') {
      const N = ctx.pr[w.c] || [];
      if (N.length) {
        const n = N[i % N.length], K = window.ECRITS_CARTE, l = K && K.lien ? K.lien(n.k) : null;
        h += `<li>Notion de la semaine : <b>${E(K.NOM[n.k] || n.k)}</b> (${n.n ? `tu en es à ${Math.round(100 * n.m)} %` : 'pas encore travaillée'})${l ? ` · <a href="${l.h}">${E(l.t)}</a>` : ''}${n.k !== 'ped' ? ` · <a href="#ecrits-reflexes-revue-${E(n.k)}">réflexes</a>` : ''}</li>`;
      }
      const R = ctx.rf;
      if (cur) h += `<li>Chaque jour : un quart d’heure de <a href="#ecrits-reflexes-revue">fiches réflexes</a>${R && R.dues ? ` (${R.dues} à revoir aujourd’hui)` : ''}${R && R.err ? `, avec ton <a href="#ecrits-reflexes-revue-err">carnet d’erreurs</a> (${R.err} question${R.err > 1 ? 's' : ''})` : ''}.</li>`;
    }
    return h + '</ul></li>';
  }
  function sectionProgramme() {
    const { W, ext } = programme();
    if (!W.length) return '<section class="rp-b" id="rp-pg"><h2>Le programme, semaine par semaine</h2><p class="muted">Saisis la date de ta première épreuve pour voir le programme.</p></section>';
    const K = window.ECRITS_REFLEXES;
    const ctx = { P: plan(), faible: partieFaible(), pr: { interne: notions('interne'), externe: notions('externe') }, rf: K && K.stats ? K.stats(Date.now()) : null };
    const nc = W.filter((w) => w.k === 'compo' && !w.fait).length;
    return `<section class="rp-b" id="rp-pg"><h2>Le programme, semaine par semaine</h2>
      <p class="muted">Jusqu’à ${ext ? 'tes dernières épreuves' : 'l’interne'} : une composition complète par semaine, de nuit à 20 h comme le jour J, sur le prochain sujet non composé (les corrigés complets d’abord, en alternant les épreuves) ; un autre soir, la partie la plus faible refaite seule ; la notion de la semaine, prise dans tes priorités ; chaque jour, les fiches réflexes. Au moins quatre jours entre deux nuits de composition, aucune pendant l’allègement.${nc ? ` Encore ${nc} composition${nc > 1 ? 's' : ''} au programme.` : ''}</p>
      <div class="rp-s"><label for="rp-soir">Je compose</label><select id="rp-soir">${SOIRS.map(([v, t]) => `<option value="${v}"${v === S().s ? ' selected' : ''}>${t}</option>`).join('')}</select><span class="muted">à 20 h</span></div>
      <ol class="rp-w">${W.map((w, i) => semaine(w, i, ctx)).join('')}</ol>
      ${ext ? '' : '<p class="muted">L’externe : saisis ses dates plus bas, le programme se prolongera jusqu’à ses épreuves.</p>'}
      <div class="btns" style="margin-top:12px"><button class="b" id="rp-ics" type="button">Ajouter à mon agenda (.ics)</button></div></section>`;
  }
  function rendre() {
    const P = plan(), ext = EPRS.filter((e) => e.c === 'externe').every((e) => !dateDe(e));
    let h = `<a class="back" href="#ecrits">← Les écrits</a><div class="eyebrow">Les écrits · programme et répétition générale</div><h1>Jusqu’au jour J</h1>
      <p class="muted">Le jour J se prépare comme un match : chaque semaine une composition de nuit, puis une répétition complète aux mêmes jours, aux mêmes heures et pour la même durée que les vraies épreuves, avec le même matériel. Puis une semaine d’allègement.</p>
      <div class="rp-cd" id="rp-cd" role="timer" aria-live="off">${compte()}</div>`;
    h += sectionProgramme();
    h += `<section class="rp-b"><h2>Tes épreuves</h2>
      <p class="muted">À Tahiti, les écrits se composent de nuit : début à 20 h, fin à 2 h du matin pour une épreuve de 6 h. Une épreuve datée d’un matin au calendrier national se compose ici la veille au soir. Saisis la date et l’heure de début de ta convocation, en heure de Tahiti.</p>`;
    EPRS.forEach((e) => {
      const u = debut(e), d = dateDe(e), f = FEN[e.c];
      const sup = [e.def && d === e.def && S().d[e.t] === undefined ? 'date supposée (la veille au soir des jeudi et vendredi de Paris, comme en 2016)' : '', S().h[e.t] ? '' : 'heure supposée (20 h)'].filter(Boolean);
      const pa = u != null ? paris(u) : null;
      h += `<div class="rp-e"><b>${E(e.nom)} <small class="muted">(${duree(e.dur)})</small></b><input type="date" data-d="${e.t}" value="${E(d)}" min="${decale(f.de, -1)}" max="${f.a}" aria-label="Date, ${E(e.nom)}"><input type="time" data-h="${e.t}" value="${E(heureDe(e))}" aria-label="Heure de début, ${E(e.nom)}"><span class="q">${u != null ? `À Tahiti : ${E(plage(u, e.dur))} (à Paris : ${E(nomJour(pa))}, ${hh(pa)})${sup.length ? ` · ${sup.join(', ')} : à corriger` : ''}` : 'Date à saisir dès la convocation.'}</span></div>`;
    });
    h += '</section>';
    h += `<section class="rp-b"><h2>Les répétitions et le jour J</h2>${ext ? '<p class="muted">L’externe n’a pas encore de dates : sa répétition (les trois épreuves de 6 h, deux semaines avant) s’ajoutera dès que tu les saisis. Elle doit tomber au moins quatre jours après la fin de l’interne.</p>' : ''}<ul class="rp-p">${P.map(ligne).join('')}</ul></section>`;
    h += `<section class="rp-b"><h2>Les dates officielles</h2><p>Session 2027 : concours interne ${FEN.interne.txt} ; concours externe ${FEN.externe.txt}, dates de Paris. Le calendrier détaillé, section par section, n’est pas encore publié : <a href="${SOURCE}" target="_blank" rel="noopener">calendrier de la session 2027</a> (vérifié le 27 novembre 2026). Les dates et l’heure exactes figureront sur ta convocation, dans ton espace Cyclades.</p></section>`;
    h += `<section class="rp-b"><h2>Pendant une composition</h2><ul class="rp-l">
      <li>Le matériel du jour J : stylos, règle, crayon, gomme, montre, et ta calculatrice (autorisée selon les modalités de la circulaire du 17 juin 2021, rappelées en tête des sujets) ; le téléphone éteint, dans une autre pièce.</li>
      <li>Le quart d’heure de lecture stratégique, puis le budget de temps par partie de la page de composition ; toutes les parties abordées.</li>
      <li>La collation et l’eau prévues pour le jour J, pas d’autre pause que celles du concours.</li>
      <li>À la fin : la note estimée avec le rapport du jury, le temps passé par partie, et une seule chose à changer pour le jour J.</li></ul>
      <h2 style="margin-top:12px">Composer de nuit</h2><ul class="rp-l">
      <li>De 20 h à 1 h ou 2 h du matin : seule la composition à l’heure exacte t’apprend comment tu tiens ces heures-là. C’est pour cela que chaque composition du programme commence à 20 h.</li>
      <li>La fatigue monte après minuit : attaque la partie la plus lourde en calculs dans les trois premières heures, garde pour la fin la mise au propre, les documents réponses et la relecture des unités.</li>
      <li>Le jour d’une épreuve : une sieste en début d’après-midi, un vrai repas vers 18 h puis rien de lourd ; une collation et de l’eau pour la nuit.</li>
      <li>Deux épreuves de suite : couche-toi dès le retour, dors le matin, garde l’après-midi calme, sans révision lourde.</li>
      <li>À la maison, compose sur une table dégagée, avec une lumière franche, comme en salle.</li></ul></section>`;
    app().innerHTML = h;
  }
  function ics() {
    const now = Date.now(), P = plan().filter((p) => p.k !== 'leger'), { W } = programme(now);
    const z = (u) => new Date(u).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const esc = (t) => String(t).replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');
    const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//SI Papara//Agregation 2027//FR', 'CALSCALE:GREGORIAN'];
    const ev = (uid, u, dur, titre, desc) => L.push('BEGIN:VEVENT', `UID:${uid}@si.ka-ilei.com`, `DTSTAMP:${z(now)}`, `DTSTART:${z(u)}`, `DTEND:${z(u + dur * 6e4)}`, `SUMMARY:${esc(titre)}`, `DESCRIPTION:${esc(desc)}`, 'BEGIN:VALARM', 'TRIGGER:-PT2H', 'ACTION:DISPLAY', `DESCRIPTION:${esc(titre)}`, 'END:VALARM', 'END:VEVENT');
    P.forEach((p) => {
      const titre = p.k === 'rep' ? `Répétition générale · ${p.e.nom} (${duree(p.dur)})` : `Agrégation · ${p.e.nom} (${duree(p.dur)})`;
      const desc = p.k === 'rep' ? `Composition complète, même jour et même heure que l'épreuve.${p.s ? ` Sujet proposé : ${p.s.y}, ${p.s.th}.` : ''}` : 'Vérifier l’horaire et le lieu sur la convocation.';
      ev(`${p.k}-${p.e.t}-${z(p.u)}`, p.u, p.dur, titre, desc);
    });
    W.filter((w) => w.k === 'compo' && !w.fait && w.e && w.u0 > now).forEach((w) => {
      ev(`pg-${new Date(w.L).toISOString().slice(0, 10)}`, w.u0, w.e.dur, `Composition de nuit · ${w.e.nom} (${duree(w.e.dur)})`, `${w.s ? `Sujet : ${w.s.y}, ${w.s.th}. ` : ''}Au chronomètre, avec le matériel du jour J ; la correction le lendemain.`);
    });
    L.push('END:VCALENDAR');
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([L.join('\r\n') + '\r\n'], { type: 'text/calendar;charset=utf-8' }));
    a.download = 'agregation-2027-programme.ics';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function page() {
    css(); rendre();
    const a = app();
    a.onchange = (e) => {
      const x = e.target;
      if (x.id === 'rp-soir') { S().s = +x.value; garder(); return rendre(); }
      if (x.dataset.d) { S().d[x.dataset.d] = x.value; garder(); return rendre(); }
      if (x.dataset.h) { S().h[x.dataset.h] = x.value; garder(); return rendre(); }
      if (x.dataset.f) { if (x.checked) S().f[x.dataset.f] = Date.now(); else delete S().f[x.dataset.f]; garder(); return rendre(); }
      if (x.dataset.b) { S().b[x.dataset.b] = x.value.slice(0, 1000); garder(); }
    };
    a.onclick = (e) => { if (e.target.closest('#rp-ics')) ics(); };
    clearInterval(window.__an);
    window.__an = setInterval(() => { const c = $('#rp-cd'); if (c) c.innerHTML = compte(); else clearInterval(window.__an); }, 30000);
  }
  function carte() {
    const u = EPRS.map(debut).filter((x) => x != null && x > Date.now()).sort((a, b) => a - b)[0];
    const j = u ? Math.floor((u - Date.now()) / J) : null;
    const { W } = programme(), w = W[0];
    const cette = w && w.k === 'compo' && !w.fait && w.s ? ` Cette semaine : ${E(w.e.nom.toLowerCase())}, sujet ${E(w.s.y)}, ${E(jour(w.u0))} à 20 h.` : w && w.k === 'compo' && w.fait ? ' Cette semaine : composition faite.' : '';
    return `<div class="ec-ep" style="--c:#183047"><div class="eyebrow">Session 2027 · de nuit à Tahiti, à partir de 20 h</div><h3>Le programme et la répétition générale</h3><p class="muted">Une composition de nuit par semaine jusqu’aux épreuves, une partie seule, la notion de la semaine ; une répétition complète aux vraies dates et heures trois semaines avant, puis l’allègement, avec l’export vers ton agenda.${j != null ? ` J−${j} avant la première épreuve.` : ''}${cette}</p><div class="btns"><a class="b" href="#ecrits-repetition">Préparer le jour J</a></div></div>`;
  }
  window.ECRITS_REPETITION = { route: page, carte, plan, programme, debut, plage, EPRS };
})();
