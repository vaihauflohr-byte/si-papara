/* Projet planeur, Seconde SI : à qui est le travail gardé sur cet appareil ?
   À l'élève connecté, à l'aperçu du professeur, ou à personne (pas connecté). Sur un ordinateur ou une tablette de la
   salle, les élèves se suivent : quand ce n'est plus la même personne, le travail du précédent est rangé à part et celui
   du nouveau ressort. Ainsi :
   - rien ne passe d'un compte à l'autre (sans cela, l'élève suivant aurait envoyé sur son compte le planeur du précédent) ;
   - l'aperçu du professeur ne se mélange pas au travail d'un élève, et il le retrouve en revenant en aperçu ;
   - un travail pas encore envoyé sur le compte n'est jamais perdu : il revient quand son élève se reconnecte ici, et
     part alors sur son compte. Un travail déjà sur le compte n'est pas gardé en double : le compte le redonne.
   Voulu : le travail fait sans être connecté est repris par l'élève qui se connecte (« Me connecter pour le retrouver
   partout »), sauf si cet élève a ici un travail rangé, pas encore envoyé : c'est alors le sien qui revient.
   À charger avant tous les autres scripts de la page (dans <head>). */
(function () {
  "use strict";
  // le travail de l'élève sur cet appareil (les préférences d'affichage de l'atelier, sip_cao_*, restent communes)
  const CLES = ["sip_2si_planeur", "sip_2si_planeur_atelier", "sip_2si_planeur_t", "sip_2si_planeur_envoye",
    "sip_2si_planeur_gagnes", "sip_2si_planeur_jeu", "sip_2si_planeur_points", "sip_2si_planeur_vu"];          // _vu : la dernière visite (immersion.js, « Bon retour »)
  const KQ = "sip_2si_planeur_qui", RANG = "sip_2si_planeur_range:", MAX = 8;
  let L; try { L = window.localStorage; L.getItem(KQ); } catch (e) { return; }          // stockage indisponible : rien à faire
  let s = null; try { s = JSON.parse(L.getItem("sip_session")); } catch (e) { s = null; }
  const qui = !s ? "" : s.apercu ? "apercu" : "e:" + String(s.eleve_id || s.nom || "?");
  window.PLANEUR_QUI = qui;
  const avant = L.getItem(KQ);
  if (avant === qui) return;
  const poser = () => { try { L.setItem(KQ, qui); } catch (e) { /* rien */ } };
  if (avant === null) return poser();          // première fois : le travail déjà là reste à la personne d'aujourd'hui
  const lireTout = () => { const d = {}; CLES.forEach((k) => { const v = L.getItem(k); if (v !== null) d[k] = v; }); return d; };
  const plein = (d) => ["sip_2si_planeur", "sip_2si_planeur_atelier"].some((k) => d[k] != null && !/^\s*(null|\{\}|)\s*$/.test(d[k]));
  const rangs = () => { const r = []; for (let i = 0; i < L.length; i++) { const k = L.key(i); if (k && k.indexOf(RANG) === 0) { let q = 0; try { q = JSON.parse(L.getItem(k)).quand || 0; } catch (e) { q = 0; } r.push([k, q]); } } return r.sort((a, b) => a[1] - b[1]); };
  function ranger(proprio, d) {          // garde à part (les plus anciens rangements partent si la place manque)
    const v = JSON.stringify({ quand: Date.now(), d });
    for (let essai = 0; essai <= MAX; essai++) {
      try { L.setItem(RANG + proprio, v); break; } catch (e) { const r = rangs().filter((x) => x[0] !== RANG + proprio); if (!r.length) break; L.removeItem(r[0][0]); }
    }
    const r = rangs(); while (r.length > MAX) L.removeItem(r.shift()[0]);
  }
  function sortir(proprio) { let r = null; try { r = JSON.parse(L.getItem(RANG + proprio)); } catch (e) { r = null; } L.removeItem(RANG + proprio); return r && r.d && typeof r.d === "object" ? r.d : null; }
  const ici = lireTout(), sien = L.getItem(RANG + qui) !== null;
  if (avant === "" && qui.indexOf("e:") === 0 && !sien) return poser();          // l'élève qui se connecte reprend le travail fait sans être connecté
  if (plein(ici)) {
    // un élève : seulement si son travail n'est pas encore sur son compte ; l'aperçu et « pas connecté » n'ont pas de compte
    const envoye = avant.indexOf("e:") === 0 && +ici.sip_2si_planeur_envoye > 0 && +ici.sip_2si_planeur_envoye >= (+ici.sip_2si_planeur_t || Infinity);
    if (!envoye) ranger(avant, ici);
  }
  CLES.forEach((k) => L.removeItem(k));
  const d = sien ? sortir(qui) : null;
  if (d) Object.keys(d).forEach((k) => { if (CLES.indexOf(k) >= 0) try { L.setItem(k, d[k]); } catch (e) { /* rien */ } });
  poser();
})();
