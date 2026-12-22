/* =====================================================================
   SI Papara — un dessin par DS blanc (22 décembre 2026), dans le style de assets/decor.js : le système du sujet, reconnaissable d'un coup d'œil.
   SIP.decor.scene("ds04")
   ===================================================================== */
(function (SIP) {
  if (!SIP || !SIP.decor) return;
  const { P, g, cadre, palme, panneaux, vagues } = SIP.decor.outils, VB = "0 0 320 150";
  const R = (x, y, w, h, c, r) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"${r ? ` rx="${r}"` : ""} class="${c}"/>`, C = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" class="${c}"/>`;
  const ciel = R(0, 0, 320, 150, "dc-ciel");
  const A = (id, titre, f) => SIP.decor.ajouter(id, () => cadre(f, titre, VB));
  // DS 02 blanc · le monte-charge d'un faré sur les hauteurs : une plateforme sur rail incliné, tirée par un treuil
  A("ds02", "Un monte-charge sur rail incliné, tiré par un treuil jusqu'au faré", () => ciel + P("M0 120L54 96L112 104L176 62L232 74L320 40V150H0Z", "dc-mont1") + P("M0 134L70 126L228 58H320V150H0Z", "dc-terre") + P("M44 128L226 50M48 134L230 56", "dc-gros") + [70, 106, 142, 178, 210].map((x) => P(`M${x} ${n1(128 - (x - 44) * 0.4286)}l4 6`, "dc-fin")).join("") +
    g("translate(128 86) rotate(-23.2)", R(-26, -9, 52, 6, "dc-lagonf dc-tr", 1.5) + C(-16, 0, 4.5, "dc-encre") + C(16, 0, 4.5, "dc-encre") + R(-18, -31, 20, 22, "dc-soleil dc-tr", 1) + P("M-18 -31l20 22M2 -31l-20 22", "dc-fin") + R(5, -23, 16, 14, "dc-aile dc-tr", 1)) + P("M152 71L238 34", "dc-force") +
    C(242, 34, 8, "dc-gris dc-tr") + R(236, 40, 14, 14, "dc-encre", 1) + R(258, 18, 50, 40, "dc-blanc dc-tr", 1) + P("M250 22L283 -2L316 22Z", "dc-bois dc-tr") + R(276, 34, 14, 24, "dc-lagonf dc-tr", 1) + palme(30, 128, 44, 6, .95));
  // DS 03 blanc · la station d'alerte de crue de la Taharu'u : un mât, un capteur à ultrasons, un panneau solaire, une sirène
  A("ds03", "Une station d'alerte de crue au bord d'une rivière : capteur à ultrasons, panneau solaire, sirène", () => ciel + P("M0 86L48 46L88 66L150 22L206 70L252 50L320 84V150H0Z", "dc-mont1") + P("M0 112L70 92L128 110H186L250 94L320 106V150H0Z", "dc-mont2") + P("M112 150C120 128 108 118 130 108H176C202 118 214 132 236 150Z", "dc-lagon") + P(vagues(124, 130, 196, 26, 3) + vagues(138, 126, 214, 30, 4), "dc-vague") + P("M250 150V34M250 46H176", "dc-gros3") + R(166, 42, 20, 12, "dc-encre", 2) +
    P("M168 60q8 5 16 0M165 68q11 7 22 0M162 76q14 9 28 0", "dc-onde") + `<path d="M176 88V122M172 94l4 -6l4 6M172 116l4 6l4 -6" class="dc-cote"/><text x="184" y="108" class="dc-txt">d</text>` + g("translate(246 22) rotate(-18)", panneaux(-24, -8, 2, 22, -6, 20)) + R(258, 62, 22, 30, "dc-blanc dc-tr", 2) + C(269, 72, 4, "dc-led") + P("M262 82h14M262 87h14", "dc-fin") + P("M250 100h14l12 -7v20l-12 -7h-14Z", "dc-aile dc-tr") + palme(58, 118, 44, -5, .95) + palme(296, 118, 38, 5, .85));
  // DS 04 blanc · la voiturette à bagages d'un hôtel de Moorea : électrique, avec sa remorque de valises
  A("ds04", "Une voiturette électrique d'hôtel et ses bagages, au bord du lagon", () => ciel + P("M0 74L40 40L74 58L116 18L150 52L196 30L246 66L320 52V96H0Z", "dc-mont1") + R(0, 84, 320, 24, "dc-lagon") + P(vagues(92, 8, 300, 56, 4), "dc-vague") + P("M0 104H320V126H0Z", "dc-plage") + P("M0 120H320V150H0Z", "dc-gris") + palme(34, 120, 62, 9, 1.05) + palme(300, 116, 48, -7, .95) +
    P("M96 64H190M102 64L98 96M184 64L190 92", "dc-gros") + R(94, 58, 100, 7, "dc-blanc dc-tr", 3) + P("M84 98H214L206 122H92Z", "dc-lagonf dc-tr") + P("M190 92L214 98", "dc-gros") + R(118, 84, 8, 20, "dc-aile dc-tr", 2) + R(116, 100, 30, 7, "dc-aile dc-tr", 2) + P("M170 84l-8 18", "dc-gros") + C(210, 106, 4, "dc-soleil dc-tr") + R(82, 78, 24, 22, "dc-bois dc-tr", 2) + R(88, 62, 18, 16, "dc-soleil dc-tr", 2) + P("M90 78v-4h8v4M92 62v-3h8v3", "dc-gros") +
    [112, 188].map((x) => C(x, 124, 13, "dc-encre") + C(x, 124, 5, "dc-gris")).join("") + `<path d="M222 124H262M255 119l7 5l-7 5" class="dc-cote"/><text x="238" y="117" class="dc-txt">v</text>`);
  // DS 05 blanc · la cuve de monoï d'un atelier : agitateur, résistance chauffante, flacons et fleurs de tiaré
  const tiare = (x, y, r) => [0, 1, 2, 3, 4, 5, 6].map((k) => { const a = k * 51.43 - 90, u = (a * Math.PI) / 180, X = n1(x + r * Math.cos(u)), Y = n1(y + r * Math.sin(u)); return `<ellipse cx="${X}" cy="${Y}" rx="${n1(r * 0.78)}" ry="${n1(r * 0.36)}" transform="rotate(${n1(a)} ${X} ${Y})" class="dc-blanc dc-tr"/>`; }).join("") + C(x, y, n1(r * 0.34), "dc-soleil dc-tr");
  A("ds05", "Une cuve de monoï et son agitateur, des flacons et des fleurs de tiaré", () => ciel + P("M0 92L44 54L82 74L138 30L190 70L242 44L320 82V150H0Z", "dc-mont1") + R(0, 122, 320, 28, "dc-plage") + palme(24, 124, 62, 8, 1) + palme(304, 122, 56, -8, .95) +
    P("M118 48H202V128H118Z", "dc-bois dc-tr") + P("M126 48H194V120H126Z", "dc-blanc dc-tr") + P("M127 64H193V119H127Z", "dc-soleil") + P("M127 64q8 -4 16.500 0t16.500 0t16.500 0t16.500 0", "dc-fin") + R(112, 42, 96, 7, "dc-gris dc-tr", 2) + R(146, 10, 28, 20, "dc-lagonf dc-tr", 3) + R(151, 30, 18, 12, "dc-gris dc-tr", 1.5) + P("M160 42V100", "dc-gros") +
    `<ellipse cx="149" cy="99" rx="11" ry="4" class="dc-encre"/><ellipse cx="171" cy="99" rx="11" ry="4" class="dc-encre"/>` + P("M132 113l5 -4l6 7l6 -7l6 7l6 -7l6 7l6 -7l6 7l7 -6", "dc-force") + P("M122 128V134M198 128V134", "dc-gros") +
    [222, 240, 258].map((x) => P(`M${x} 134V112q0 -5 4 -6V99h5v7q4 1 4 6V134Z`, "dc-blanc dc-tr") + R(x + 1, 116, 11, 17, "dc-soleil")).join("") + tiare(66, 122, 9) + tiare(86, 130, 7) + tiare(48, 132, 7) + tiare(282, 130, 6) +
    `<path d="M100 84H108M100 76H108M100 92H108" class="dc-cote"/><path d="M104 104V70" class="dc-cote"/><text x="96" y="66" class="dc-txt">θ</text>`);
  function n1(v) { return Math.round(v * 10) / 10; }
})(window.SIP);
