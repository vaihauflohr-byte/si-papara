/* SI Papara — Seconde : la page des défis sans ordinateur (22 décembre 2026).
   #            les trois défis          #tour, #pont, #colis   la fiche (deux pages A4, réduites à la largeur de l'écran)
   #prof        le mémo du professeur    #tout                  les trois fiches et le mémo (sert à fabriquer les PDF : outils/defis-papier/pdf.py) */
(function () {
"use strict";
const app = document.getElementById("app"), PDF = "../telechargements/defis/", F = DP.fiches;
const retour = `<p class="pp-tete"><a href="#">← Les trois défis</a></p>`;
function taille() {          // à l'écran, la feuille tient dans la largeur ; deux pages côte à côte s'il y a la place
  const z = document.querySelector(".pp-feuilles"); if (!z) return;
  const mm = 96 / 25.4, l = z.clientWidth, w = 210 * mm, n = z.children.length > 1 && l > 1000 ? 2 : 1; z.style.setProperty("--k", Math.min(1, (l - (n - 1) * 23) / n / w).toFixed(4));
}
function accueil() {
  app.innerHTML = `<h1>Trois défis sans ordinateur</h1><p class="chapeau">Du papier, des spaghettis, du fil et un chronomètre. Une séance chacun, à deux. Imprimez la fiche recto verso, elle vous guide du début à la fin.</p>
    <div class="pp-choix">${Object.values(F).map((f) => `<div class="image"><a class="image-d dp dp-d" href="#${f.id}" aria-label="${f.titre}">${DP.dessins[f.id + "-mission"]()}</a><span class="image-t"><b>${f.titre}</b><span class="discret">${f.sujet}</span><span class="pp-o">${f.outils}</span><span class="pp-bas"><a class="suite" href="${PDF}${f.pdf}" target="_blank" rel="noopener">Imprimer la fiche (PDF)</a><a class="suite" href="#${f.id}">La lire ici</a></span></span></div>`).join("")}</div>
    <h2>Comment ça se passe</h2>
    <ol class="pp-temps">${[["La mission", "Vous lisez le cahier des charges : quatre exigences, avec des chiffres."], ["Comprendre", "Une expérience d'abord : elle montre ce qui rend solide, ou ce qui freine. 6 points."], ["Concevoir", "Vous dessinez, vous construisez, vous essayez trois fois. 10 points."], ["Raconter", "Quatre phrases avec vos chiffres, puis une minute devant la classe. 4 points."]].map(([t, x]) => `<li><b>${t}</b><span>${x}</span></li>`).join("")}</ol>
    <p class="pp-actions" style="margin-top:26px"><a href="2si-defis.html">Deux autres défis se font sur un écran : la pirogue solaire et la rivière qui prévient.</a></p>`;
}
function fiche(f) {
  app.innerHTML = `${retour}<div class="pp-actions"><a class="btn" href="${PDF}${f.pdf}" target="_blank" rel="noopener">Imprimer la fiche (PDF)</a><span class="discret">Deux pages, à imprimer recto verso.</span></div><div class="pp-feuilles">${f.pages().join("")}</div>`;
}
function prof() {
  app.innerHTML = `${retour}<div class="pp-actions"><button type="button" class="btn" id="pp-i">Imprimer ce mémo</button>${Object.values(F).map((f) => `<a class="btn sec" href="${PDF}${f.pdf}" target="_blank" rel="noopener">${f.titre} (PDF)</a>`).join("")}</div><div class="pp-feuilles">${DP.memo()}</div>`;
  document.getElementById("pp-i").onclick = () => window.print();
}
function route() {
  const h = location.hash.replace(/^#\/?/, "");
  if (F[h]) fiche(F[h]); else if (h === "prof") prof(); else if (h === "tout") app.innerHTML = `<div class="pp-feuilles">${Object.values(F).flatMap((f) => f.pages()).join("")}${DP.memo()}</div>`; else accueil();
  document.title = `${F[h] ? F[h].titre : h === "prof" ? "Mémo du professeur" : "Trois défis sans ordinateur"} · Seconde SI · SI Papara`; taille(); window.scrollTo(0, 0);
}
addEventListener("hashchange", route); addEventListener("resize", taille); route();
})();
