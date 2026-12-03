/* SI Papara — Télécommande des robots : ce qui passe entre les pages et les robots (commun à assets/relais.js,
   assets/telecommande.js et aux essais outils/robots/tester-relais.js).

   téléphone (page Télécommande) ──Internet (Supabase Realtime)──► page Relais (ordinateur de la salle)
       ──câble USB──► micro:bit « relais » ──radio (groupe 87)──► robots (pilote-telecommande.ts)

   Canaux Supabase Realtime (broadcast) :
     « sip-relais »                 présence : les relais ouverts ({ code, nom })
     « sip-relais-<code> »          la salle : « liste » (relais → téléphones), « demande », « prendre », « lacher »
     « sip-relais-<code>-<robot> »  un robot pris : « c » (téléphone → relais : ordres), « r » (relais → téléphone)
   Ordres : { q: téléphone, t: "J" (a = x, b = y) | "P" (a = bouton) | "R" | "C" (a = curseur, b = valeur) | "K" (je suis là) }
   Réponses : { t: "V", n: nom, v: valeur } | { t: "T", x: texte } | { t: "F", x: raison } (le robot n'est plus à toi)

   Paquets radio (19 octets au plus), en hexadécimal sur le câble USB (« B » + hex) :
     relais → robot : [0x53, type, série (Int32LE), a (Int16LE), b (Int16LE), numéro d'ordre]
                      type 1 joystick, 2 bouton enfoncé, 3 relâché, 4 curseur, 5 « le téléphone est là », 6 « parti »
     robot → relais : [0x52, type, série (Int32LE), …] type 0 « je suis là » + nom (5 lettres) ; 1 valeur (Float32LE)
                      + nom ; 2 / 3 message : numéro, morceau, texte (3 : la suite arrive) */
(function (racine) {
  "use strict";
  const TYPES = { J: 1, P: 2, R: 3, C: 4, LIEN: 5, FIN: 6 };
  const GROUPE_RADIO = 87;

  const borne16 = (v) => Math.max(-32768, Math.min(32767, Math.round(Number(v) || 0)));
  // le numéro de série (entier signé sur 32 bits) en 8 chiffres hexadécimaux : le nom du robot dans les canaux
  const serieHex = (n) => ((n >>> 0).toString(16)).padStart(8, "0");
  const serieDeHex = (h) => parseInt(h, 16) | 0;

  function ordre(serie, type, a, b, numero) {
    const o = new Uint8Array(11), d = new DataView(o.buffer);
    o[0] = 0x53;
    o[1] = type;
    d.setInt32(2, serie | 0, true);
    d.setInt16(6, borne16(a), true);
    d.setInt16(8, borne16(b), true);
    o[10] = (numero || 0) & 0xff;
    return o;
  }
  const hex = (o) => Array.from(o, (x) => x.toString(16).padStart(2, "0")).join("");
  function deHex(t) {
    t = String(t || "").trim().toLowerCase();
    if (!/^([0-9a-f]{2}){1,19}$/.test(t)) return null;
    const o = new Uint8Array(t.length / 2);
    for (let i = 0; i < o.length; i++) o[i] = parseInt(t.substr(2 * i, 2), 16);
    return o;
  }
  const texte = (o) => {
    try { return new TextDecoder("utf-8", { fatal: false }).decode(o).replace(/�+$/, ""); }
    catch (e) { return String.fromCharCode.apply(null, Array.from(o)); }
  };
  // un paquet d'un robot ; null s'il n'en est pas un
  function lirePaquetRobot(o) {
    if (!o || o.length < 6 || o[0] !== 0x52) return null;
    const d = new DataView(o.buffer, o.byteOffset, o.byteLength), serie = d.getInt32(2, true);
    if (o[1] === 0 && o.length >= 11) return { type: "ici", serie, nom: texte(o.subarray(6, 11)).replace(/[^a-z]/g, "") };
    if (o[1] === 1 && o.length >= 11) {
      const v = d.getFloat32(6, true);
      return { type: "valeur", serie, nom: texte(o.subarray(10)), valeur: Math.round(v * 1000) / 1000 };
    }
    if ((o[1] === 2 || o[1] === 3) && o.length >= 8) return { type: "texte", serie, numero: o[6], morceau: o[7], fin: o[1] === 2, octets: o.subarray(8) };
    return null;
  }
  // l'inverse (pour les essais et la fausse salle) : ce que dit un robot
  function paquetRobot(p) {
    const n = new TextEncoder().encode(p.nom || "");
    if (p.type === "ici") {
      const o = new Uint8Array(11), d = new DataView(o.buffer);
      o[0] = 0x52; o[1] = 0; d.setInt32(2, p.serie | 0, true); o.set(n.subarray(0, 5), 6);
      return o;
    }
    if (p.type === "valeur") {
      const L = Math.min(9, n.length), o = new Uint8Array(10 + L), d = new DataView(o.buffer);
      o[0] = 0x52; o[1] = 1; d.setInt32(2, p.serie | 0, true); d.setFloat32(6, p.valeur, true); o.set(n.subarray(0, L), 10);
      return o;
    }
    return null;
  }
  // un ordre reçu du relais (pour les essais) : { type, serie, a, b, numero }
  function lireOrdre(o) {
    if (!o || o.length < 11 || o[0] !== 0x53) return null;
    const d = new DataView(o.buffer, o.byteOffset, o.byteLength);
    return { type: o[1], serie: d.getInt32(2, true), a: d.getInt16(6, true), b: d.getInt16(8, true), numero: o[10] };
  }

  const P = { TYPES, GROUPE_RADIO, serieHex, serieDeHex, ordre, hex, deHex, texte, lirePaquetRobot, paquetRobot, lireOrdre };
  if (typeof module === "object" && module.exports) module.exports = P;
  else racine.SIP_TC_PROTO = P;
})(typeof window !== "undefined" ? window : globalThis);
