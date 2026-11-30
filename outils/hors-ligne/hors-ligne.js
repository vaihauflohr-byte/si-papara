/* SI Papara — version hors ligne (dossier sur l'ordinateur). Ajouté aux deux ateliers par outils/hors-ligne/construire.py.
   En haut de page, le lien vers le tableau de bord du site devient le retour à l'accueil du dossier (où l'on enregistre son travail).
   Les liens que les ateliers fabriquent eux-mêmes vers le site (« Me connecter », « Aller à la série ») arrivent sur index.html,
   une copie de l'accueil du dossier, qui explique alors que cette partie a besoin d'internet. */
window.SIP_HORS_LIGNE = true;
document.addEventListener("DOMContentLoaded", function () {
  document.querySelectorAll('a[href*="index.html"]').forEach(function (a) {
    a.setAttribute("href", "../OUVRIR-ICI.html");
    if (a.closest(".qui")) { a.textContent = "Hors ligne · accueil"; a.title = "Version sans internet : ton travail reste sur cet ordinateur. L'accueil permet de l'enregistrer dans un fichier."; }
    else if (!a.classList.contains("logo")) a.textContent = "Les séries se font sur le site, avec internet : si.ka-ilei.com";
  });
  // la page des notes du professeur n'est pas dans le dossier (elle lit les comptes des élèves, sur le site)
  document.querySelectorAll('a[href^="2si-planeur-notes.html"]').forEach(function (a) { var p = a.parentNode; a.remove(); if (p && !p.textContent.trim()) p.remove(); });
});
