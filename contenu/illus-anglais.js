/* =====================================================================
   Une image par mot anglais du projet BTS 2 (contenu/oral-bts2.js, onglet « Anglais » de bts-projets.html).
   Nom : « en: » + le mot anglais. Mêmes blocs que le reste du site (assets/vignettes.js, à charger avant).
   Ajouter un mot : une ligne A("en:le mot", couleur, () => carte(dessin)). Sans image, la carte s'affiche sans dessin.
   ===================================================================== */
(function (SIP) {
  if (!SIP || !SIP.vignette || !SIP.vignette.outils) return;
  const { R, C, E, L, P, PL, PG, T, G, F, AR, fonction, sol, nuage, soleil, fare, voiture, moteur, reducteur, eclair, batterie, panneau, pylone, transfo, disj, contacteur, api, variateur, armoire, multimetre, terre, groupe, ampoule, pompe, portable, ecran, telephone, axes, carre, ondes, coche, cuve, tuyau, goutte, thermometre, feuille, loupe, chrono, cle, perso, casque, bobine, contactNO, carte } = SIP.vignette.outils;
  const A = (id, c, f) => SIP.vignette.ajouter("en:" + id, c, () => carte(f()));
  const vis = (x, y, r = 5) => C("tk", x, y, r) + L("k fin", x - r * 0.55, y - r * 0.55, x + r * 0.55, y + r * 0.55);
  const cadenas = (x, y, s = 1, k = "jf") => G(P("k tres", "M-11 0 V-12 a11 11 0 0 1 22 0 V0") + R(k, -17, 0, 34, 27, 4) + C("kf", 0, 11, 3.4) + L("k gros", 0, 12, 0, 19), x, y, s);
  const triangle = (x, y, s = 1) => G(PG("jf", [[0, -40], [44, 34], [-44, 34]]) + PG("j", [[0, -31], [36, 29], [-36, 29]]), x, y, s);
  const lunettes = (x, y, s = 1) => G(P("ef", "M-34 -8 H-4 V4 a11 11 0 0 1 -11 11 H-24 a11 11 0 0 1 -11 -11 Z") + P("ef", "M4 -8 H34 V4 a11 11 0 0 1 -11 11 H15 a11 11 0 0 1 -11 -11 Z") + L("k gros", -4, -4, 4, -4) + P("k gros", "M-34 -7 L-46 -14 M34 -7 L46 -14"), x, y, s);
  const gant = (x, y, s = 1) => G(P("tg", "M-16 34 V10 L-27 -4 Q-30 -10 -24 -12 Q-20 -13 -14 -5 V-30 Q-14 -35 -9.5 -35 Q-5 -35 -5 -30 V-10 V-36 Q-5 -41 -0.5 -41 Q4 -41 4 -36 V-10 V-33 Q4 -38 8.5 -38 Q13 -38 13 -33 V-8 V-26 Q13 -30 17 -30 Q21 -30 21 -26 V10 L18 34 Z") + R("tf", -19, 30, 40, 9, 2), x, y, s);
  const compt = (x, y, t, s = 1) => G(C("tk", 0, 0, 38) + C("tf", 0, 0, 32) + C("tk", 0, 0, 28) + t, x, y, s);
  const tri = (k) => { const a = [40, 88], b = [176, 88], c = [176, 24], M = { P: [a, b], Q: [b, c], S: [a, c] }; return Object.entries(M).map(([q, [m, n]]) => L(q === k ? (q === "Q" ? "rt tres" : "t tres") : "k", ...m, ...n)).join("") + P("k fin", "M78 88 A38 38 0 0 0 74.4 71.8"); };
  const doigt = (x, y, s = 1) => G(P("pp", "M-5 0 V-22 Q-5 -27 0 -27 Q5 -27 5 -22 V-8 H16 Q21 -8 21 -2 V14 H-9 L-15 4 Q-17 -1 -12 -2 Q-9 -2 -5 3 Z"), x, y, s);

  /* ---------------- dans l'armoire */
  A("electrical cabinet", "elec", () => sol() + armoire(106, 96, 1.2));
  A("main switchboard", "elec", () => sol() + [34, 92, 150].map((x, i) => R("tk", x, 14, 56, 82, 2) + R("ha", x + 5, 20, 46, 70) + (i ? disj(x + 8, 28, 4, 0.92) + disj(x + 8, 58, 4, 0.92) : C("tk", x + 17, 36, 9) + L("rt", x + 17, 36, x + 22, 30) + C("tk", x + 39, 36, 9) + L("rt", x + 39, 36, x + 36, 28) + disj(x + 14, 56, 3, 1.15, "tg"))).join(""));
  A("circuit breaker", "elec", () => disj(103, 14, 1, 3.4, "tg") + T("tx", 172, 60, "C16", 20) + L("k fin", 137, 54, 152, 54));
  A("residual current device", "elec", () => R("tk", 76, 12, 88, 86, 5) + R("tg", 86, 38, 26, 32, 3) + R("kf", 92, 43, 14, 12, 2) + T("tx", 138, 46, "30 mA", 14) + C("jf", 138, 62, 8) + T("nk", 138, 66, "T", 11) + [90, 107, 133, 150].map((x) => vis(x, 23, 4.4) + vis(x, 86, 4.4)).join(""));
  A("fuse", "elec", () => R("tk", 74, 38, 92, 34, 3) + P("k fin", "M80 55 H102 Q108 46 114 55 T126 55 T138 55 H160") + R("gr", 48, 35, 30, 40, 4) + R("gr", 162, 35, 30, 40, 4));
  A("isolator", "elec", () => [78, 120, 162].map((x) => L("k gros", x, 8, x, 28) + C("kf", x, 30, 3.6) + L("k tres", x, 78, x - 20, 36) + C("kf", x, 78, 3.6) + L("k gros", x, 80, x, 102)).join("") + L("t po", 66, 55, 200, 55) + R("tg", 196, 40, 16, 30, 4));
  A("contactor", "elec", () => contacteur(88, 14, 3.1) + T("tx", 178, 58, "KM1", 18));
  A("thermal overload relay", "elec", () => R("tk", 72, 16, 96, 70, 4) + C("tf", 104, 50, 17) + L("k gros", 104, 50, 114, 40) + T("tx", 104, 80, "A", 10) + C("b", 146, 40, 8) + T("tx", 146, 66, "RESET", 9) + [92, 120, 148].map((x) => R("gr", x - 5, 4, 10, 13, 1) + R("gr", x - 5, 86, 10, 12, 1)).join(""));
  A("terminal block", "elec", () => R("gr", 24, 80, 192, 7, 1) + [0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const x = 32 + i * 22; return L(i === 7 ? "vt gros" : i % 3 === 0 ? "bt gros" : "rt gros", x + 10, 4, x + 10, 32) + R(i === 7 ? "vf" : "tf", x, 28, 20, 52, 2) + vis(x + 10, 42, 5.4) + T("tx", x + 10, 70, String(i + 1), 11); }).join(""));
  A("busbar", "elec", () => [0, 1, 2].map((i) => R("jf", 28, 20 + i * 26, 184, 12, 2) + [52, 96, 144, 188].map((x) => C("kf", x, 26 + i * 26, 2.6)).join("")).join("") + [66, 164].map((x) => R("gr", x, 10, 10, 88, 2)).join(""));
  A("power supply", "elec", () => R("tk", 78, 10, 84, 88, 4) + T("tx", 120, 48, "24 V", 24) + C("v", 94, 24, 4) + T("tx", 112, 28, "OK", 10) + [90, 105, 120, 135, 150].map((x) => vis(x, 84, 5)).join("") + eclair(148, 24, 0.9));
  A("transformer", "elec", () => sol() + transfo(74, 96, 1.95));
  A("indicator light", "elec", () => R("gr", 44, 18, 152, 74, 6) + [["r", 76], ["jf", 120], ["v", 164]].map(([k, x], i) => C("tk", x, 55, 18) + C(k, x, 55, 13) + (i === 2 ? [-90, -45, 0, 45, 90, 135, 180, 225].map((a) => { const q = a * Math.PI / 180; return L("jt", x + 21 * Math.cos(q), 55 + 21 * Math.sin(q), x + 27 * Math.cos(q), 55 + 27 * Math.sin(q)); }).join("") : "")).join(""));
  A("push button", "elec", () => R("gr", 60, 20, 104, 76, 6) + C("tk", 108, 58, 27) + C("v", 108, 58, 20) + T("bl", 108, 65, "I", 20) + doigt(140, 82, 1.5));
  A("emergency stop", "elec", () => R("jf", 66, 10, 108, 90, 8) + C("tk", 120, 55, 33) + C("r", 120, 55, 28) + P("co gros", "M104 47 A18 18 0 0 1 134 44") + PG("w", [[140, 50], [130, 48], [138, 39]]) + P("co gros", "M136 63 A18 18 0 0 1 106 66") + PG("w", [[100, 60], [110, 62], [102, 71]]));
  A("cable tray", "elec", () => P("gr", "M20 78 L56 44 H226 L190 78 Z") + [0, 1, 2, 3, 4].map((i) => P("k fin", `M${48 + i * 32} 72 l10 -10 h12 l-10 10 Z`)).join("") + P("rt tres", "M34 66 H206") + P("bt tres", "M42 58 H214") + P("vt tres", "M50 50 H222") + P("k gros", "M20 78 V66 M190 78 V66 M20 66 L30 57"));
  A("wiring diagram", "elec", () => R("tk", 46, 6, 148, 98, 3) + L("rt", 62, 18, 178, 18) + L("bt", 62, 92, 178, 92) + L("k", 92, 18, 92, 26) + contactNO(92, 26) + L("k", 92, 52, 92, 66) + bobine(92, 66, "KM1") + L("k", 92, 79, 92, 92) + L("k", 152, 18, 152, 30) + contactNO(152, 30) + L("k", 152, 56, 152, 64) + C("tk", 152, 72, 8) + P("k fin", "M146.4 66.4 L157.6 77.6 M157.6 66.4 L146.4 77.6") + L("k", 152, 80, 152, 92));
  A("label", "elec", () => P("jf", "M44 34 H166 L200 57 L166 80 H44 Z") + C("tk", 178, 57, 5) + T("nk", 102, 67, "Q1", 30) + P("k", "M178 57 Q206 40 220 14"));

  /* ---------------- moteurs et pompes */
  A("induction motor", "meca", () => sol() + moteur(66, 96, 2.2));
  A("variable speed drive", "meca", () => variateur(88, 12, 2.55, "Hz") + PL("t gros", [[166, 84], [178, 84], [200, 40], [222, 40]]) + F("k", 160, 92, 228, 92, 4).replace("gros", "fin"));
  A("soft starter", "meca", () => R("tk", 40, 16, 60, 78, 4) + R("nf", 48, 24, 44, 16, 2) + T("m ja", 70, 36, "SOFT", 10) + [54, 70, 86].map((x) => vis(x, 82, 5)).join("") + C("tf", 70, 58, 9) + L("k", 70, 58, 75, 52) + axes(124, 88, 96, 70) + P("t gros", "M126 88 C146 86 158 34 178 32 H214") + P("rt fin po", "M126 88 V18 H146"));
  A("nameplate", "meca", () => R("gr", 34, 16, 172, 78, 5) + R("tk", 42, 24, 156, 62, 2) + T("m", 120, 43, "3 kW   380 V", 14) + T("m", 120, 60, "60 Hz   6,6 A", 14) + T("m", 120, 77, "1 720 tr/min", 14) + [[39, 21], [201, 21], [39, 89], [201, 89]].map(([x, y]) => C("kf", x, y, 1.8)).join(""));
  A("rotational speed", "meca", () => sol() + moteur(30, 96, 1.9) + AR("rt gros", 122, 65, 26, -150, 110, 7) + T("tx", 184, 60, "1 720", 24) + T("tx", 184, 80, "tr/min", 15));
  A("acceleration ramp", "meca", () => axes(34, 90, 180, 76) + L("t tres", 40, 88, 98, 32) + PL("k", [[98, 32], [160, 32], [196, 88]]) + T("tx", 44, 24, "v", 15) + T("tx", 208, 104, "t", 14) + F("rt", 60, 40, 78, 24, 6));
  A("brake", "meca", () => C("tk", 104, 55, 42) + C("tf", 104, 55, 36) + C("tk", 104, 55, 13) + [0, 60, 120, 180, 240, 300].map((a) => C("kf", 104 + 25 * Math.cos(a * Math.PI / 180), 55 + 25 * Math.sin(a * Math.PI / 180), 2.2)).join("") + P("rf r", "M136 24 H164 Q172 24 172 32 V78 Q172 86 164 86 H136 V72 H150 V38 H136 Z") + F("rt", 200, 55, 178, 55, 7));
  A("gearbox", "meca", () => sol() + reducteur(66, 96, 2.5) + R("gr", 46, 50, 22, 10, 1));
  A("torque", "meca", () => C("tk", 86, 62, 20) + C("tf", 86, 62, 10) + cle(150, 40, 2, 160) + AR("rt gros", 86, 62, 38, 60, 200, 8) + T("tx", 196, 92, "N·m", 20));
  A("efficiency", "meca", () => P("tf", "M12 26 H88 C112 26 116 34 146 34 H178 V22 L228 48 L178 74 V62 H150 C130 62 124 66 122 78 V84 H132 L114 102 L96 84 H106 V78 C104 72 100 70 88 70 H12 L28 48 Z") + T("tx", 66, 55, "100 %", 17) + T("tx", 174, 54, "87 %", 17) + T("ro", 152, 98, "13 %", 13));
  A("pump", "meca", () => sol() + pompe(56, 96, 2.05));
  A("tank", "eau", () => sol(100) + cuve(72, 100, 96, 88, 0.62) + R("gr", 104, 6, 32, 6, 1) + R("gr", 168, 86, 18, 6, 1));
  A("float switch", "eau", () => sol(100) + cuve(48, 100, 120, 86, 0.5) + P("k", "M186 20 H140 C122 20 132 40 118 50") + G(R("jf", -20, -9, 40, 18, 9), 110, 57, 1, -24) + contactNO(204, 26) + L("k", 204, 52, 204, 78));
  A("pressure", "eau", () => compt(120, 52, [-210, -165, -120, -75, -30, 15].map((a) => { const q = a * Math.PI / 180; return L("k fin", 23 * Math.cos(q), 23 * Math.sin(q), 27.5 * Math.cos(q), 27.5 * Math.sin(q)); }).join("") + L("rt gros", 0, 0, 15, -15) + C("kf", 0, 0, 3) + T("tx", 0, 19, "bar", 11), 1.1) + R("gr", 112, 93, 16, 14, 1));
  A("flow rate", "eau", () => R("ef", 20, 38, 200, 34, 3) + R("gr", 12, 32, 12, 46, 2) + R("gr", 216, 32, 12, 46, 2) + F("bt", 48, 55, 128, 55, 9) + F("bt", 140, 55, 200, 55, 9) + T("tx", 120, 98, "m³/h", 18));
  A("level", "eau", () => sol(100) + cuve(40, 100, 100, 86, 0.55) + [0, 1, 2, 3, 4, 5].map((i) => L("k", 160, 96 - i * 15, i % 5 ? 170 : 176, 96 - i * 15)).join("") + L("k", 160, 20, 160, 98) + F("rt", 206, 53, 174, 53, 7));
  A("limit switch", "meca", () => R("tg", 86, 48, 46, 50, 4) + R("gr", 94, 40, 30, 9, 2) + L("k tres", 109, 42, 136, 18) + C("tk", 138, 16, 9) + C("kf", 138, 16, 2) + P("tf", "M156 2 H232 V40 H176 Z") + F("rt", 218, 60, 176, 60, 7) + P("k gros", "M109 98 V108"));
  A("proximity sensor", "meca", () => R("gr", 20, 40, 70, 30, 3) + [0, 1, 2, 3, 4, 5, 6].map((i) => L("k fin", 30 + i * 8, 40, 30 + i * 8, 70)).join("") + R("tg", 90, 42, 14, 26, 2) + ondes("t", 104, 55, 12, 11, 4, 38) + R("tk", 180, 18, 16, 74, 1) + P("k gros", "M20 55 H4") + C("jf", 26, 34, 3.4));

  /* ---------------- mesures et essais */
  A("multimeter", "bleu", () => multimetre(90, 6, 2.1, "230"));
  A("clamp meter", "bleu", () => C("tk", 82, 36, 27) + C("fd", 82, 36, 16) + L("k gros", 82, 9, 82, 20) + R("tg", 60, 58, 44, 44, 6) + R("nf", 66, 64, 32, 14, 2) + T("m ja", 82, 75, "20,9", 11) + P("cable", "M20 36 H66 M66 36 H98 M98 36 H222") + F("rt", 150, 18, 200, 18, 7) + T("tx", 176, 62, "A", 24));
  A("insulation resistance", "bleu", () => P("cab", "M18 66 H150") + P("jt tres", "M150 66 H196") + F("rt", 84, 22, 84, 56, 6) + P("rt fin", "M76 46 L92 56 M92 46 L76 56") + T("tx", 168, 36, "≥ 1 MΩ", 20) + terre(84, 82, 1.3));
  A("continuity", "bleu", () => multimetre(26, 14, 1.75, "0,1") + P("rt gros", "M42 88 C70 116 100 96 122 84") + P("k gros", "M63 88 C90 104 150 112 208 84") + C("vt", 122, 84, 3) + P("vt tres", "M122 82 C122 40 208 40 208 82") + ondes("t", 88, 34, 8, 7, 3, 38));
  A("earth electrode", "vert", () => R("bo", 0, 46, 240, 64) + R("jf", 114, 22, 12, 80, 2) + PG("jf", [[114, 102], [126, 102], [120, 109]]) + P("vt gros", "M126 32 C160 32 160 10 214 10") + R("gr", 108, 28, 24, 9, 1) + terre(206, 64, 1.7));
  A("protective conductor", "vert", () => P("vt tres", "M16 40 C70 10 100 86 150 58 S214 40 226 44") + P("jt tres po", "M16 40 C70 10 100 86 150 58 S214 40 226 44") + terre(120, 82, 1.4) + L("vt", 120, 64, 120, 82));
  A("voltage drop", "bleu", () => P("cable", "M40 70 H200") + compt(34, 40, T("tx", 0, 6, "380", 17), 0.8) + compt(206, 40, T("ro", 0, 6, "372", 17), 0.8) + F("rt", 86, 26, 154, 44, 7) + T("ro", 120, 96, "−8 V", 17));
  A("short circuit", "rouge", () => P("cable", "M14 36 H98 L118 56 M14 76 H98 L118 56") + eclair(140, 50, 3.4, "jf") + [[104, 26], [168, 22], [172, 84], [108, 88]].map(([x, y]) => L("rt", x, y, x + (x > 130 ? 10 : -8), y + (y > 50 ? 8 : -8))).join(""));
  A("insulation fault", "rouge", () => sol() + moteur(40, 96, 2) + eclair(74, 44, 2.6, "jf") + P("vt gros", "M52 96 V104") + P("rt gros po", "M112 82 H196") + terre(196, 82, 1.2));
  A("leakage current", "rouge", () => sol() + moteur(30, 90, 1.9) + F("rt po", 92, 90, 92, 106, 6) + P("rt po", "M100 72 H168") + T("ro", 188, 46, "30 mA", 22) + terre(178, 74, 1.4));
  A("rated current", "bleu", () => disj(48, 14, 1, 3.3, "tg") + R("tk", 104, 32, 116, 44, 4) + T("tx", 162, 63, "In = 16 A", 23));
  A("power factor", "bleu", () => tri("S") + T("tx", 104, 78, "φ", 16) + T("tx", 90, 38, "cos φ = 0,84", 17));
  A("active power", "bleu", () => tri("P") + T("tx", 108, 106, "P en kW", 16));
  A("reactive power", "bleu", () => tri("Q") + T("ro", 208, 56, "Q", 18) + T("ro", 208, 74, "kvar", 14));
  A("reading", "bleu", () => multimetre(44, 8, 2, "4,82") + loupe(150, 40, 30, 40) + T("tx", 150, 49, "4,82", 24));
  A("test report", "vert", () => feuille(70, 6, 100, 98, 0) + [26, 46, 66, 86].map((y, i) => coche(86, y, 7, i !== 2) + L("t", 100, y, i % 2 ? 144 : 158, y)).join(""));
  A("within tolerance", "vert", () => R("vf", 24, 34, 192, 42, 2) + L("vt po", 24, 55, 216, 55) + PL("k", [[34, 60], [64, 48], [94, 62], [124, 52], [154, 58]]) + C("kf", 154, 58, 4) + coche(188, 55, 12) + T("tx", 40, 26, "+5 %", 13) + T("tx", 40, 94, "−5 %", 13));
  A("to commission", "vert", () => sol() + armoire(54, 96, 1.14) + perso(150, 96, 1.4, { casque: 1, g: "jf", b1: [-26, -40] }) + coche(202, 34, 16));

  /* ---------------- sécurité */
  A("live", "rouge", () => P("cab", "M10 66 H146") + P("rt tres", "M146 66 H200") + eclair(172, 34, 2.6, "jf") + C("r", 40, 28, 9) + [-90, -30, 30, 90, 150, 210].map((a) => { const q = a * Math.PI / 180; return L("rt", 40 + 13 * Math.cos(q), 28 + 13 * Math.sin(q), 40 + 18 * Math.cos(q), 28 + 18 * Math.sin(q)); }).join(""));
  A("dead", "vert", () => multimetre(28, 8, 1.95, "0 V") + P("cab", "M112 70 H190") + P("jt tres", "M190 70 H226") + coche(170, 32, 13));
  A("lockout", "rouge", () => disj(52, 14, 1, 3.4, "tg") + cadenas(118, 50, 1.25) + R("jf", 166, 26, 54, 60, 4) + C("tk", 193, 34, 3.4) + T("nk", 193, 57, "NE PAS", 13) + T("nk", 193, 73, "TOUCHER", 13));
  A("padlock", "rouge", () => cadenas(120, 46, 1.9));
  A("warning sign", "rouge", () => triangle(120, 60, 1.18) + PG("kf", [[124, 30], [106, 62], [117, 62], [112, 88], [134, 54], [122, 54]]));
  A("electric shock", "rouge", () => sol() + perso(88, 96, 1.6, { b2: [26, -44] }) + R("tk", 160, 30, 26, 40, 3) + C("kf", 168, 50, 2.4) + C("kf", 178, 50, 2.4) + eclair(142, 26, 1.9, "jf") + P("rt gros", "M176 12 L214 50 M214 12 L176 50"));
  A("insulating gloves", "elec", () => gant(92, 54, 1.12) + G(gant(0, 0, 1.12), 152, 54, [-1, 1]) + T("tx", 208, 98, "1 000 V", 14));
  A("safety glasses", "eau", () => lunettes(120, 54, 1.9));
  A("safety shoes", "vert", () => P("bo", "M62 18 H112 V52 Q128 58 156 62 Q182 66 184 84 V90 H62 Z") + R("kf", 58, 88, 128, 9, 2) + P("gr", "M152 62 Q182 66 184 84 V88 H148 Q142 70 152 62 Z") + [30, 40, 50].map((y) => L("k gros", 94, y, 112, y + 2)).join(""));
  A("hard hat", "or", () => casque(120, 78, 3.4));
  A("personal protective equipment", "or", () => casque(62, 52, 1.9) + lunettes(168, 36, 1.05) + gant(178, 82, 0.6) + P("bo", "M40 74 H62 V88 Q74 90 84 94 V102 H40 Z"));
  A("authorised person", "vert", () => sol() + perso(84, 96, 1.7, { casque: 1, g: "jf" }) + R("tk", 134, 22, 78, 52, 5) + R("vf", 142, 30, 20, 24, 2) + T("tx", 187, 48, "BR", 20) + L("t", 142, 64, 204, 64));
  A("hazard", "or", () => triangle(120, 60, 1.18) + T("nk", 120, 90, "!", 58));
  A("risk assessment", "or", () => R("tk", 66, 6, 108, 98, 3) + [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => R(i + j < 2 ? "vf" : i + j < 3 ? "jf" : "r", 78 + i * 30, 68 - j * 26, 26, 22, 2))).join(""));
  A("first aid", "vert", () => R("vf", 64, 22, 112, 76, 8) + P("k gros", "M100 22 V12 H140 V22") + R("w", 110, 38, 20, 46, 1) + R("w", 97, 51, 46, 20, 1));
  A("fire extinguisher", "rouge", () => R("r", 94, 34, 44, 66, 9) + R("gr", 106, 22, 20, 13, 2) + P("k gros", "M108 20 L142 12 M108 24 H140") + P("k tres", "M106 28 C76 26 74 50 74 76") + PG("gr", [[68, 76], [80, 76], [84, 94], [64, 94]]) + R("w", 100, 54, 32, 24, 2) + PG("r", [[116, 57], [124, 74], [108, 74]]));
  A("evacuation", "vert", () => R("vf", 18, 14, 204, 82, 5) + G(perso(0, 0, 1.25, { g: "tk", b1: [-18, -36], b2: [18, -40] }), 78, 86, 1, 8) + F("vt", 124, 55, 200, 55, 11));
  A("fire alarm", "rouge", () => R("r", 76, 18, 74, 74, 5) + R("w", 86, 28, 54, 54, 2) + C("kf", 113, 55, 5) + F("rt", 92, 55, 105, 55, 5) + F("rt", 134, 55, 121, 55, 5) + ondes("rt", 154, 55, 10, 12, 4, 40));

  /* ---------------- automate et réseau */
  A("programmable logic controller", "auto", () => api(52, 14, 3.3));
  A("input", "auto", () => api(92, 22, 2.5) + F("rt", 12, 55, 86, 55, 10) + T("ro", 44, 42, "I0.0", 17));
  A("output", "auto", () => api(36, 22, 2.5) + F("t", 142, 55, 216, 55, 10) + T("c", 180, 42, "Q0.0", 17));
  A("touch screen", "auto", () => ecran(50, 6, 140, 82, R("v", 14, 14, 44, 24, 4) + R("r", 14, 46, 44, 24, 4) + PL("t gros", [[74, 62], [90, 38], [104, 48], [126, 20]])) + doigt(92, 74, 1.3));
  A("set point", "auto", () => axes(30, 90, 186, 76) + L("rt gros", 34, 34, 212, 34) + PL("t gros", fonction((x) => 1 - Math.exp(-1.1 * x), 0, 5, (x) => 32 + x * 35, (v) => 90 - v * 54)) + T("ro", 186, 26, "4,5 bar", 15));
  A("threshold", "auto", () => axes(30, 90, 186, 76) + L("rt po", 34, 44, 212, 44) + PL("t gros", [[34, 82], [70, 70], [104, 60], [136, 44], [166, 28], [206, 22]]) + C("r", 136, 44, 5) + T("ro", 58, 38, "seuil", 14));
  A("time delay", "auto", () => chrono(120, 62, 34, 0.33));
  A("sensor", "auto", () => R("gr", 46, 40, 60, 28, 3) + R("tg", 106, 44, 16, 20, 2) + ondes("t", 122, 54, 14, 13, 4, 40) + P("k gros", "M46 54 H14") + C("v", 58, 47, 3));
  A("actuator", "auto", () => R("tk", 34, 36, 110, 38, 4) + R("tf", 40, 41, 44, 28, 1) + R("gr", 84, 39, 9, 32, 1) + R("gr", 93, 50, 96, 10, 1) + R("tg", 188, 40, 14, 30, 2) + F("rt", 156, 24, 206, 24, 8) + [48, 128].map((x) => R("gr", x, 74, 8, 10, 1)).join(""));
  A("network", "info", () => L("k gros", 120, 40, 44, 76) + L("k gros", 120, 40, 120, 76) + L("k gros", 120, 40, 196, 76) + R("tg", 84, 20, 72, 24, 4) + [96, 108, 120, 132, 144].map((x) => R("nf", x - 4, 30, 8, 7, 1)).join("") + portable(22, 104, 44, 1) + api(100, 74, 1) + telephone(184, 62, 0.96));
  A("wire", "elec", () => P("rt tres", "M12 74 C60 20 96 96 150 56").replace("tres", "cab").replace("rt", "") + P("jt tres", "M150 56 L176 42") + [0, 1, 2].map((i) => L("jt", 174, 43, 210 - i * 4, 18 + i * 12)).join(""));
  A("register map", "info", () => R("tk", 48, 8, 144, 94, 3) + R("tf", 48, 8, 144, 20, 3) + T("tx", 84, 23, "Adresse", 12) + T("tx", 156, 23, "Valeur", 12) + L("k", 120, 8, 120, 102) + [["40001", "231"], ["40002", "12,4"], ["40003", "60"]].map(([a, v], i) => T("m", 84, 45 + i * 24, a, 14) + T("m", 156, 45 + i * 24, v, 14) + L("k fin", 48, 52 + i * 24, 192, 52 + i * 24)).join(""));
  A("to download", "info", () => sol(100) + portable(22, 100, 72, 1, T("m c", 33, 26, "PRG", 14)) + F("t", 112, 66, 146, 66, 9) + api(154, 44, 1.8));
  A("to pair", "info", () => R("tk", 40, 20, 34, 74, 10) + C("r", 57, 38, 7) + C("v", 57, 60, 7) + ondes("t", 74, 55, 10, 10, 3, 38) + G(ondes("t", 0, 0, 10, 10, 3, 38), 162, 55, [-1, 1]) + R("tg", 162, 34, 44, 42, 4) + L("k gros", 196, 34, 196, 14) + C("v", 184, 55, 4));
  A("backup", "info", () => feuille(30, 24, 52, 66, 5) + F("t", 92, 56, 132, 56, 9) + nuage(182, 48, 2.5) + P("k", "M144 60 a16 16 0 0 1 3 -31 a22 22 0 0 1 39 -8 a17 17 0 0 1 27 17 a11.6 11.6 0 0 1 -2 22 Z") + coche(182, 78, 12));
  A("update", "info", () => AR("t tres", 120, 55, 36, -160, -10, 10) + AR("t tres", 120, 55, 36, 20, 170, 10) + T("tx", 120, 63, "v2", 26));
  A("settings", "info", () => [28, 55, 82].map((y, i) => L("k gros", 46, y, 194, y) + C("tg", [88, 152, 112][i], y, 11)).join(""));
  A("remote monitoring", "info", () => sol() + armoire(20, 96, 0.98, false) + ondes("t", 74, 34, 10, 11, 4, 40) + telephone(156, 6, 2.05, PL("t gros", [[5, 28], [10, 20], [15, 24], [21, 12]]) + C("v", 7, 11, 1.8)));

  /* ---------------- énergie et solaire */
  A("solar panel", "or", () => sol() + soleil(200, 24, 11) + G(panneau(110, 48, 26), 34, 82) + P("k gros", "M58 82 V96 M132 82 V96"));
  A("inverter", "or", () => R("tk", 74, 12, 92, 86, 5) + L("k", 84, 90, 156, 20) + P("k gros", "M86 34 H108 M86 41 H108") + PL("t gros", fonction((x) => Math.sin(x), 0, 6.28, (x) => 128 + x * 4.4, (v) => 76 - v * 9)) + F("k", 14, 55, 66, 55, 8) + F("t", 174, 55, 226, 55, 8));
  A("battery", "or", () => batterie(60, 26, 112, 60, 0.72) + T("tx", 82, 18, "+", 18) + T("tx", 150, 18, "−", 18));
  A("state of charge", "or", () => batterie(52, 30, 130, 52, 0.65) + T("nk", 114, 65, "65 %", 26));
  A("charge controller", "or", () => G(panneau(42, 24, 12), 12, 66) + F("k", 70, 56, 88, 56, 5) + R("tk", 90, 28, 58, 56, 4) + R("nf", 98, 35, 42, 16, 2) + T("m ja", 119, 47, "14,1 V", 10) + C("v", 104, 66, 3.6) + C("jf", 119, 66, 3.6) + C("tk", 134, 66, 3.6) + F("t", 150, 56, 168, 56, 5) + batterie(172, 40, 50, 32, 0.7));
  A("generator", "or", () => sol() + groupe(58, 96, 2.15));
  A("mains", "bleu", () => sol() + pylone(54, 96, 80, 1) + pylone(186, 96, 80, 1) + [[-13, 0.72], [13, 0.72], [-10, 0.9], [10, 0.9]].map(([a, h]) => P("k fin", `M${54 + a} ${96 - 80 * h + 4} Q120 ${96 - 80 * h + 22} ${186 + a} ${96 - 80 * h + 4}`)).join(""));
  A("load shedding", "or", () => [["éclairage", 1], ["climatisation", 0], ["chauffe-eau", 0]].map(([t, on], i) => { const y = 14 + i * 30; return R(on ? "v" : "gr", 34, y, 44, 22, 11) + C("tk", on ? 67 : 45, y + 11, 8.6) + T("tx", 92, y + 17, t, 17, "start"); }).join(""));
  A("power cut", "or", () => ampoule(72, 46, 2.3, false) + P("k gros", "M118 62 H152 M178 62 H222") + P("rt gros", "M158 48 L172 76 M172 48 L158 76"));
  A("emergency lighting", "vert", () => R("tk", 46, 22, 148, 54, 6) + R("vf", 54, 30, 132, 38, 3) + G(perso(0, 0, 0.66, { g: "tk", b1: [-18, -36] }), 88, 66, 1, 8) + F("vt", 112, 49, 172, 49, 8) + P("ja", "M56 78 H184 L214 106 H26 Z"));
  A("consumption", "or", () => axes(28, 92, 190, 80) + [22, 30, 26, 44, 60, 52, 34].map((h, i) => R(i === 4 ? "tg" : "tf", 40 + i * 24, 92 - h, 16, h, 1)).join("") + T("tx", 58, 22, "kWh", 15));
  A("bill", "or", () => feuille(74, 6, 92, 98, 0) + T("tx", 104, 30, "FACTURE", 13) + [42, 52, 62].map((y) => L("t", 84, y, 128, y) + L("t", 140, y, 156, y)).join("") + R("tf", 84, 74, 72, 20, 2) + T("tx", 120, 89, "12 450 F", 14));
  A("surge arrester", "rouge", () => eclair(48, 34, 3.2, "jf") + F("rt", 74, 50, 100, 50, 7) + R("tk", 106, 16, 34, 62, 3) + R("v", 114, 26, 18, 12, 1.5) + T("tx", 123, 60, "SPD", 11) + L("vt gros", 123, 78, 123, 86) + terre(123, 86, 1.2) + P("k gros", "M140 30 H172") + fare(178, 92, 0.72));
  A("energy saving", "vert", () => P("vf", "M54 92 C36 46 70 16 124 12 C128 66 102 104 54 92 Z") + P("vt gros", "M46 102 C62 70 84 48 106 32") + F("vt", 176, 24, 176, 74, 11) + T("ve", 176, 98, "kWh", 18));
  A("charging station", "eau", () => sol() + R("tk", 36, 24, 36, 72, 5) + R("nf", 43, 32, 22, 14, 2) + eclair(54, 64, 1.5, "jf") + P("cable", "M72 58 C92 58 88 88 106 78") + voiture(100, 96, 1.7));
  A("roof", "or", () => sol() + PG("r", [[28, 58], [84, 14], [196, 14], [216, 58]]) + G(panneau(70, 26, 24), 82, 50) + R("tk", 44, 58, 156, 38) + R("tf", 66, 68, 22, 28) + R("ef", 118, 68, 26, 16, 1) + R("ef", 158, 68, 26, 16, 1));
  A("peak demand", "rouge", () => axes(28, 92, 190, 80) + PL("t gros", fonction((x) => 0.24 + 0.1 * Math.sin(x * 1.2) + 0.7 * Math.exp(-(((x - 6.2) / 0.8) ** 2)), 0, 9, (x) => 32 + x * 20, (v) => 92 - v * 74)) + C("r", 156, 25, 5) + L("rt po", 32, 25, 210, 25) + T("ro", 196, 18, "max", 13));
  A("meter", "bleu", () => R("tk", 62, 8, 116, 94, 8) + R("nf", 76, 24, 88, 26, 3) + T("m ja", 120, 43, "04827", 20) + T("tx", 120, 66, "kWh", 14) + C("r", 84, 82, 4) + [104, 124, 144].map((x) => vis(x, 84, 5)).join(""));
})(window.SIP);
