/* =====================================================================
   PRÉPARER L'ORAL — revues de projet finales U61 et U62 (BTS 2), à modifier ICI directement sur GitHub
   (contenu/oral-bts2.js). Lu par assets/projets-oral.js (page Projets BTS 2, onglets « Carnet de bord »,
   « Soutenance blanche » et « Anglais »). Les durées viennent des grilles : 20 min d'exposé puis 20 min
   d'entretien (U61), 20 min de réception client puis 20 min de questions (U62). Le découpage de l'exposé est
   une proposition : l'étudiant l'ajuste.

   plans     : { u61 | u62 : { titre, chapo, duree (min), entretien (min), parties: [{ t, m (minutes), dire: [...] }] } }
   questions : { id, u: "u61"|"u62", c: critère de la grille, q: la question, r: [ce que le jury veut entendre], s: domaines (facultatif) }
               domaines : "bt" distribution, "mot" moteurs et pompes, "pv" solaire et batteries, "ssi" sécurité incendie,
               "auto" automatismes et réseaux, "harm" harmoniques. Sans « s », la question vaut pour tous les projets.
   debuts    : débuts de phrase proposés dans le carnet de bord, par phase
   vocab     : { t: thème, k: clé, img: image du thème (assets/vignettes.js ; celles des mots : contenu/illus-anglais.js), mots: [[anglais, français, autres réponses acceptées…]] } ; phrases: true pour des phrases entières
   ===================================================================== */
window.SIP_ORAL = {
  plans: {
    u61: {
      titre: "Exposé de conception", chapo: "Tu présentes le dossier de conception que tu as produit : 20 minutes au plus, puis 20 minutes de questions.", duree: 20, entretien: 20,
      parties: [
        { t: "Le client et son besoin", m: 2, dire: ["Qui est le client et ce qu'il fait", "Ce qui ne va pas aujourd'hui, avec une photo", "Ce qu'il te demande, en une phrase"] },
        { t: "Le cahier des charges", m: 2, dire: ["Les quatre ou cinq exigences qui ont guidé tes choix, avec leur valeur", "Les contraintes : normes, lieu, budget, délai"] },
        { t: "La solution retenue", m: 3, dire: ["Le schéma d'ensemble, du réseau jusqu'aux récepteurs", "Une solution que tu as écartée, et pourquoi"] },
        { t: "La simulation", m: 4, dire: ["Les données que tu as entrées et d'où elles viennent", "Un résultat important, à l'écran", "Ce que tu en conclus : conforme ou non au cahier des charges"] },
        { t: "Le choix du matériel", m: 4, dire: ["Deux choix détaillés : le calcul, la règle ou la norme, la référence", "La nomenclature et le prix total"] },
        { t: "Les documents du dossier", m: 3, dire: ["Un schéma, expliqué en suivant le courant", "La notice d'utilisation", "Comment les dossiers 1, 2 et 3 sont classés et tenus à jour"] },
        { t: "Le bilan", m: 2, dire: ["Ce qui respecte le cahier des charges", "Ce qui reste à faire ou à vérifier à la réalisation", "Une phrase pour finir, puis « Je suis prêt à répondre à vos questions »"] }
      ]
    },
    u62: {
      titre: "Réception avec le client", chapo: "Tu remets l'installation au client, joué par la commission : 20 minutes au plus, puis 20 minutes de questions. Il ne connaît pas les mots du métier.", duree: 20, entretien: 20,
      parties: [
        { t: "Accueil et rappel de la demande", m: 2, dire: ["Te présenter, dire le déroulement de la visite", "Rappeler ce que le client avait demandé"] },
        { t: "La sécurité avant tout", m: 2, dire: ["Où le client peut aller, ce qu'il ne doit pas ouvrir", "L'arrêt d'urgence : où il est, à quoi il sert"] },
        { t: "L'installation en marche", m: 4, dire: ["Faire fonctionner devant lui, une fonction à la fois", "Dire à quoi sert chaque bouton et chaque voyant, avec des mots simples"] },
        { t: "Les performances mesurées", m: 4, dire: ["Pour chaque exigence importante : la valeur demandée, la valeur mesurée, l'appareil", "Montrer la ligne du rapport de mise en service"] },
        { t: "Que faire en cas de défaut", m: 3, dire: ["Provoquer une alarme sans danger, montrer le message", "Ce que le client peut faire seul, et quand il doit appeler"] },
        { t: "Le client essaie lui-même", m: 3, dire: ["Le client fait la manœuvre, tu ne touches à rien", "Lui faire redire la consigne avec ses mots", "Un passage en anglais si ton projet le demande"] },
        { t: "Satisfaction et signature", m: 2, dire: ["Demander ce qui lui convient et ce qui le gêne", "Noter les réserves et leur date, faire signer le procès-verbal", "Remettre la notice et le dossier des ouvrages exécutés"] }
      ]
    }
  },

  debuts: {
    prelim: ["J'ai relevé…", "J'ai demandé au client…", "J'ai mesuré…", "J'ai reformulé…"],
    u61: ["J'ai calculé…", "J'ai simulé…", "J'ai choisi…", "J'ai dessiné…", "J'ai demandé un prix…"],
    u62: ["J'ai posé…", "J'ai raccordé…", "J'ai programmé…", "J'ai réglé…", "J'ai mesuré…", "J'ai montré au client…"]
  },
  exemple: {
    fait: "J'ai calculé la section du câble de la pompe P1 (courant 20,9 A, longueur 45 m) : 6 mm², chute de tension 1,4 %. Le schéma du départ est à jour.",
    diff: "Le logiciel donnait 0,9 % : j'avais saisi 30 m au lieu de 45 m. J'ai refait le calcul à la main, les deux résultats sont maintenant d'accord.",
    suite: "Choisir le disjoncteur de P1 et vérifier son pouvoir de coupure."
  },

  questions: [
    /* ---------------- U61 : C7 simuler ---------------- */
    { id: "a1", u: "u61", c: "C7.1", q: "Quelles données as-tu entrées dans ta simulation, et d'où viennent-elles ?", r: ["Chaque donnée avec son unité : puissance, tension, facteur de puissance, longueurs, mode de pose…", "Sa source : relevé sur place, plaque du moteur, cahier des charges, documentation du constructeur", "Celles que tu as dû supposer, et pourquoi la valeur est raisonnable"] },
    { id: "a2", u: "u61", c: "C7.1", q: "Quelle information te manquait au départ ? Comment l'as-tu obtenue ?", r: ["Une information précise (longueur, courant de court-circuit, horaires du client…)", "À qui tu l'as demandée, et la trace : message, compte rendu, photo", "Ce que cette information a changé dans ton étude"] },
    { id: "a3", u: "u61", c: "C7.2", q: "Comment sais-tu que ton logiciel est bien réglé ?", r: ["Un calcul à la main sur un cas simple donne un résultat voisin", "La tension, la fréquence (60 Hz), le schéma de liaison à la terre et la température sont ceux du projet", "Tu as vérifié les unités"] },
    { id: "a4", u: "u61", c: "C7.2", q: "Que se passe-t-il dans ta simulation si la longueur du câble double ?", r: ["La chute de tension double : elle est proportionnelle à la longueur", "Le courant de court-circuit au bout du câble baisse : il faut vérifier que la protection déclenche encore", "Il faut peut-être une section plus grande"] },
    { id: "a5", u: "u61", c: "C7.3", q: "Montre-moi un résultat de ta simulation. Que prouve-t-il ?", r: ["Le nom de la grandeur, sa valeur et son unité", "La valeur demandée par le cahier des charges ou la norme", "La comparaison, puis la conclusion : conforme ou non"] },
    { id: "a6", u: "u61", c: "C7.3", q: "La réalité sera-t-elle identique à ta simulation ?", r: ["Non : le modèle simplifie (température, rendements, appareils en marche en même temps)", "On mesurera à la mise en service et on calculera l'écart relatif", "Dire l'écart que tu accepterais, et ce que tu ferais au-delà"] },
    { id: "a7", u: "u61", c: "C7.4", q: "À quoi sert ta nomenclature ? Lis-moi une ligne.", r: ["Repère du schéma, désignation, référence du fabricant, quantité, prix", "Elle sert à commander, à câbler et à dépanner", "Chaque repère du schéma s'y trouve, et inversement"] },
    /* ---------------- U61 : C9 choisir ---------------- */
    { id: "b1", u: "u61", c: "C9.1", q: "Pourquoi ce disjoncteur et pas un autre ?", r: ["Son calibre : plus grand que le courant d'emploi, plus petit que le courant admissible du câble (Ib ≤ In ≤ Iz)", "Son pouvoir de coupure : au moins le courant de court-circuit à cet endroit", "Sa courbe (B, C ou D) selon l'appareil alimenté, et son nombre de pôles"] },
    { id: "b2", u: "u61", c: "C9.1", q: "Comment as-tu choisi la section de ce câble ?", r: ["Le courant admissible, corrigé selon la pose, la température et les câbles voisins", "La chute de tension : au plus 3 % pour l'éclairage et 5 % pour le reste, depuis un branchement basse tension", "La section finale est la plus grande des deux"] },
    { id: "b3", u: "u61", c: "C9.1", q: "Comment les personnes sont-elles protégées ?", r: ["Contre les contacts directs : isolation, armoire fermée, indice de protection", "Contre les contacts indirects : masses reliées à la terre et coupure automatique", "Différentiel 30 mA pour les prises de courant"] },
    { id: "b4", u: "u61", c: "C9.1", q: "Quel indice de protection as-tu choisi pour l'armoire, et pourquoi ?", r: ["Premier chiffre : les corps solides et la poussière. Deuxième chiffre : l'eau", "Ce qu'il y a autour de l'armoire : pluie, jet d'eau, embruns, poussière", "Un exemple : IP65, protégé contre la poussière et les jets d'eau"] },
    { id: "b5", u: "u61", c: "C9.1", q: "Qu'est-ce qui change parce que l'installation est en Polynésie ?", r: ["Un réseau en 60 Hz : moteurs, transformateurs et relais doivent l'accepter", "Chaleur, humidité et air salé : appareils déclassés, matériel qui résiste à la corrosion", "Le fret : délais longs, pièces de rechange à prévoir"] },
    { id: "b6", u: "u61", c: "C9.1", q: "Quelle norme as-tu suivie ? Donne-moi une règle qu'elle impose.", r: ["NF C 15-100 pour l'installation basse tension, NF C 18-510 pour la sécurité des travaux", "Une règle précise, avec sa valeur", "Où on la voit dans ton dossier"] },
    { id: "b7", u: "u61", c: "C9.1", q: "Quelle solution as-tu écartée, et pourquoi ?", r: ["Une vraie solution possible, avec sa référence ou son principe", "La raison : prix, délai, place, entretien, exigence non tenue", "Ce qu'elle avait de mieux, honnêtement"] },
    { id: "b8", u: "u61", c: "C9.2", q: "Ce matériel n'est plus disponible chez le fournisseur. Que fais-tu ?", r: ["Repartir des caractéristiques exigées, pas de la référence", "Proposer un équivalent et vérifier : calibre, tension de commande, place, communication", "Le faire valider, puis corriger la nomenclature et le schéma"] },
    { id: "b9", u: "u61", c: "C9.2", q: "Combien coûte ton installation ?", r: ["Le total en francs Pacifique : matériel, main-d'œuvre, hors taxes puis toutes taxes comprises", "La comparaison avec le budget du client", "Le poste le plus cher, et une façon de le réduire"] },
    /* ---------------- U61 : C11 documents ---------------- */
    { id: "c1", u: "u61", c: "C11.1", q: "Que trouve-t-on dans tes dossiers 1, 2 et 3 ?", r: ["Dossier 1 : tout ce qui définit l'ouvrage (calculs, schémas, planning, modes opératoires)", "Dossier 2 : tout ce qui trace et prouve (autocontrôles, mise en service, réunions, notice)", "Dossier 3 : la santé, la sécurité et l'environnement (risques, consignation, déchets)"] },
    { id: "c2", u: "u61", c: "C11.1", q: "Montre-moi un document que tu as corrigé pendant le projet. Qu'est-ce qui a changé ?", r: ["L'indice et la date de la nouvelle version, dans le cartouche", "La raison : remarque du client, erreur, matériel remplacé", "L'ancienne version est gardée"] },
    { id: "c3", u: "u61", c: "C11.2", q: "Quelle différence fais-tu entre un CDC et un CCTP ?", r: ["Le cahier des charges (CDC) dit le besoin du client : les exigences et leur niveau", "Le cahier des clauses techniques particulières (CCTP) fixe la technique : matériels, normes, pose, contrôles", "Les deux engagent : ils font partie du contrat"] },
    { id: "c4", u: "u61", c: "C11.3", q: "Explique-moi ce schéma en partant de l'arrivée.", r: ["Suivre le courant : arrivée, sectionnement, protection, commande, récepteur", "Nommer chaque appareil par son repère et dire à quoi il sert", "Dire ce qui déclenche la commande"] },
    { id: "c5", u: "u61", c: "C11.3", q: "Qu'est-ce qu'un DOE ? Qui s'en sert ?", r: ["Dossier des ouvrages exécutés : l'installation telle qu'elle est vraiment, pas telle qu'elle était prévue", "Plans et schémas à jour, notices, essais, programmes sauvegardés", "Il est remis au client ; la maintenance s'en sert pendant des années"] },
    { id: "c6", u: "u61", c: "C11.4", q: "Lis-moi un passage de ta notice. Le client va-t-il comprendre ?", r: ["Des phrases courtes, une action par ligne, des photos de la vraie armoire", "Marche, arrêt, alarme, qui appeler", "Aucun mot du métier sans explication"] },
    { id: "c7", u: "u61", c: "C11.3", q: "Si c'était à refaire, que changerais-tu ?", r: ["Un vrai point : « rien » n'est pas une bonne réponse", "Ce que cela changerait : coût, délai, sécurité", "Ce que tu as appris"] },
    /* ---------------- U62 : C4 communiquer ---------------- */
    { id: "d1", u: "u62", c: "C4.1", q: "Comment prouves-tu que l'installation fait ce que j'avais demandé ?", r: ["Reprendre la demande, exigence par exigence", "La valeur mesurée, l'appareil et la date, dans le rapport de mise en service", "Dire franchement ce qui n'est pas encore conforme"] },
    { id: "d2", u: "u62", c: "C4.2", q: "Je suis le client. Le voyant rouge s'allume : que dois-je faire ?", r: ["Ne pas ouvrir l'armoire, éloigner les personnes si besoin", "Lire le message, suivre la page « En cas d'alarme » de la notice", "Ce que tu as le droit de réarmer, et qui appeler si le défaut revient"] },
    { id: "d3", u: "u62", c: "C4.2", q: "Qu'est-ce que je n'ai pas le droit de faire ?", r: ["Ouvrir l'armoire : réservé à une personne habilitée", "Réarmer plusieurs fois un disjoncteur sans chercher la cause", "Bloquer ou court-circuiter une sécurité"] },
    { id: "d4", u: "u62", c: "C4.3", q: "Comment sais-tu que le client saura se servir de l'installation sans toi ?", r: ["Il a fait lui-même la manœuvre pendant la réception", "Il a redit la consigne avec ses mots", "Il a la notice et un numéro à appeler"] },
    { id: "d5", u: "u62", c: "C4.5", q: "Le client veut ajouter un appareil la semaine prochaine. Que réponds-tu ?", r: ["Écouter et reformuler sa demande", "Vérifier la réserve : puissance disponible, place dans l'armoire, entrées libres de l'automate", "Lui faire un devis : pas de promesse à l'oral"] },
    { id: "d6", u: "u62", c: "C4.6", q: "J'ai vu moins cher ailleurs. Pourquoi cette solution ?", r: ["Le coût sur toute la durée : énergie, entretien, pannes", "Ce que la solution moins chère ne fait pas (une exigence précise)", "Les pièces de rechange et le dépannage au fenua"] },
    { id: "d7", u: "u62", c: "C4.7", q: "Explique ton installation à quelqu'un qui n'y connaît rien, en une minute.", r: ["Commencer par ce que ça change pour lui, pas par l'automate", "Une comparaison de la vie de tous les jours", "Vérifier qu'il a compris"] },
    { id: "d8", u: "u62", c: "C4.8", q: "Que veut dire « consigner une installation » ? Donne les étapes.", r: ["Séparer de toutes les sources, condamner en position ouverte", "Identifier, puis vérifier l'absence de tension sur tous les conducteurs", "Mettre à la terre et en court-circuit quand c'est prévu"] },
    { id: "d9", u: "u62", c: "C4.9", q: "Comment sais-tu que le client est satisfait ?", r: ["Des questions ouvertes : « Qu'est-ce qui vous gêne encore ? »", "Le procès-verbal de réception, daté et signé, avec ou sans réserves", "Chaque réserve a une date pour être levée"] },
    { id: "d10", u: "u62", c: "C4.10", q: "Que contient ton offre commerciale ?", r: ["La description des travaux et du matériel", "Le prix hors taxes et toutes taxes comprises, en francs Pacifique", "Le délai, la garantie et la durée de validité de l'offre"] },
    { id: "d11", u: "u62", c: "C4.11", q: "Raconte-moi la réunion d'avancement que tu as animée.", r: ["L'ordre du jour envoyé avant, et à qui", "L'avancement, les écarts au planning, les décisions", "Qui fait quoi, et pour quand"] },
    { id: "d12", u: "u62", c: "C4.14", q: "À quoi reconnaît-on un bon compte rendu ?", r: ["Une page : présents, décisions, actions avec un nom et une date", "Envoyé vite à tous les participants, même absents", "On le relit au début de la réunion suivante"] },
    /* ---------------- U62 : C14 réaliser ---------------- */
    { id: "e1", u: "u62", c: "C14.2", q: "Quels risques avais-tu repérés avant de commencer ?", r: ["Le risque électrique, puis ceux du lieu : hauteur, manutention, eau, machines en marche", "Leur gravité et leur probabilité, dans ton analyse des risques", "La mesure de prévention pour le plus grave"] },
    { id: "e2", u: "u62", c: "C14.3", q: "Comment as-tu travaillé en sécurité sur l'armoire ?", r: ["Hors tension et consignée, par une personne désignée", "Vérification d'absence de tension avec un appareil adapté, testé avant et après", "Équipements de protection, outils isolants, zone balisée"] },
    { id: "e3", u: "u62", c: "C14.6", q: "Qu'as-tu dû changer par rapport au plan ?", r: ["Ce que tu as trouvé sur place, et pourquoi le plan ne convenait plus", "Qui a validé le changement", "Le schéma a été corrigé"] },
    { id: "e4", u: "u62", c: "C14.7", q: "Montre-moi une règle de l'art que tu as respectée dans l'armoire.", r: ["Câbles de puissance et de commande séparés", "Repères à chaque extrémité, vert-jaune réservé au conducteur de protection, bleu clair pour le neutre", "Serrage au couple indiqué, place gardée pour la suite"] },
    { id: "e5", u: "u62", c: "C14.9", q: "Quels contrôles as-tu faits avant de mettre sous tension ?", r: ["À l'œil : serrage, repères, sections, réglage des protections", "Continuité des conducteurs de protection", "Résistance d'isolement sous 500 V continu : au moins 1 MΩ en 220/380 V"] },
    { id: "e6", u: "u62", c: "C14.10", q: "Montre-moi une fiche d'autocontrôle. À quoi sert-elle ?", r: ["Elle prouve que chaque point a été vérifié, par qui et quand", "Un point non conforme y est noté, puis corrigé", "Elle évite de découvrir l'erreur sous tension"] },
    /* ---------------- U62 : C15 configurer et programmer ---------------- */
    { id: "f1", u: "u62", c: "C15.2", q: "Quelle partie du programme as-tu modifiée, et pourquoi ?", r: ["Le besoin du client qui demandait ce changement", "Avant et après, sur l'écran ou sur papier", "La sauvegarde de l'ancienne version, datée"] },
    { id: "f2", u: "u62", c: "C15.3", q: "Comment tes appareils communiquent-ils entre eux ?", r: ["Le nom du réseau ou du bus, et le câble utilisé", "L'adresse de chaque appareil et les réglages : débit et parité, ou adresse IP et masque", "Qui pose les questions et qui répond"] },
    { id: "f3", u: "u62", c: "C15.7", q: "Comment as-tu essayé ton programme sans danger ?", r: ["En simulation, puis la commande seule, sans la puissance", "Une fonction à la fois, les sécurités en premier", "Le résultat noté dans la fiche d'essais"] },
    { id: "f4", u: "u62", c: "C15.8", q: "Quel réglage as-tu fait le jour de la mise en service ? Comment as-tu choisi la valeur ?", r: ["La valeur de départ et la valeur finale, avec l'unité", "Ce que tu as mesuré ou observé pour la choisir", "La valeur est notée dans le dossier"] },
    { id: "f5", u: "u62", c: "C15.5", q: "Que fait l'installation quand le courant revient après une coupure ?", r: ["Repart-elle seule ou attend-elle un ordre ? Dire pourquoi", "Aucun redémarrage dangereux pour une personne qui travaille dessus", "L'essai que tu as fait pour le vérifier"] },
    /* ---------------- U62 : C16 mettre en service ---------------- */
    { id: "g1", u: "u62", c: "C16.1", q: "Qu'as-tu vérifié avant d'autoriser la mise en service ?", r: ["Personnes habilitées et prévenues, zone balisée", "Autocontrôles terminés, points non conformes corrigés", "Appareils de mesure en bon état et adaptés"] },
    { id: "g2", u: "u62", c: "C16.2", q: "Comment as-tu vérifié le différentiel ?", r: ["Le bouton test ne suffit pas : il vérifie seulement le mécanisme", "Avec un contrôleur : courant et temps de déclenchement mesurés", "Les valeurs comparées à celles attendues, puis notées"] },
    { id: "g3", u: "u62", c: "C16.6", q: "Quelle mesure montre que l'installation tient sa promesse ? Fais-la devant moi.", r: ["Choisir l'appareil, le calibre et le point de mesure", "Annoncer la valeur attendue avant de mesurer", "Lire, comparer, conclure"] },
    { id: "g4", u: "u62", c: "C16.7", q: "Une valeur est en dehors de la tolérance. Que fais-tu ?", r: ["Vérifier d'abord la mesure : branchement, calibre, appareil", "Chercher la cause, corriger, refaire l'essai", "Si l'écart reste : l'écrire et le dire au client, avec une date"] },
    { id: "g5", u: "u62", c: "C16.5", q: "Où sont notés les réglages ? Que se passe-t-il si l'appareil est remplacé dans cinq ans ?", r: ["Dans le dossier des ouvrages exécutés : liste des paramètres avec leur valeur", "Le programme est sauvegardé, avec sa date et sa version", "Un collègue peut tout régler sans toi"] },
    /* ---------------- questions propres à un domaine ---------------- */
    { id: "h1", u: "u61", c: "C9.1", s: ["bt"], q: "En schéma TT, qu'est-ce qui protège les personnes ? Avec quelle condition ?", r: ["Le différentiel : il compare le courant qui part et celui qui revient", "La résistance de la prise de terre multipliée par la sensibilité ne dépasse pas 50 V", "Exemple : 500 mA demande une prise de terre de 100 Ω au plus"] },
    { id: "h2", u: "u61", c: "C9.1", s: ["bt"], q: "Qu'est-ce que la sélectivité ? Montre-la sur ton schéma.", r: ["Seul le disjoncteur le plus proche du défaut s'ouvre : le reste du bâtiment garde le courant", "On la vérifie avec les calibres, les courbes et les tableaux du constructeur", "Un exemple concret : un défaut sur une prise de l'atelier"] },
    { id: "h3", u: "u61", c: "C9.1", s: ["mot"], q: "Comment démarre ton moteur, et pourquoi ce choix ?", r: ["Démarrage direct : simple, mais un courant de 5 à 8 fois le courant normal", "Démarreur progressif : courant limité, pas d'à-coup dans les tuyaux ou la mécanique", "Variateur : en plus, il règle la vitesse et économise l'énergie quand le besoin change"] },
    { id: "h4", u: "u61", c: "C9.1", s: ["mot"], q: "Contre quoi le relais thermique protège-t-il ? Contre quoi ne protège-t-il pas ?", r: ["Il protège le moteur contre les surcharges : un courant un peu trop fort pendant longtemps", "Il ne coupe pas les courts-circuits : c'est le rôle du disjoncteur ou des fusibles", "On le règle au courant écrit sur la plaque du moteur"] },
    { id: "h5", u: "u62", c: "C15.5", s: ["mot", "auto"], q: "Un capteur tombe en panne. Que fait l'installation ?", r: ["L'état de repli : arrêt, ou marche en secours, et pourquoi", "L'alarme envoyée, et à qui", "Comment travailler à la main en attendant la réparation"] },
    { id: "h6", u: "u61", c: "C7.3", s: ["pv"], q: "Combien de temps la batterie tient-elle sans soleil ? Refais le calcul.", r: ["Énergie utile : capacité de la batterie multipliée par la part qu'on s'autorise à vider", "Autonomie : énergie utile divisée par la puissance consommée", "La comparer à la demande du client, en heures"] },
    { id: "h7", u: "u62", c: "C4.2", s: ["pv"], q: "Pourquoi reste-t-il un danger sur le toit même quand l'installation est arrêtée ?", r: ["Un panneau solaire produit une tension dès qu'il est éclairé", "Le câble entre les panneaux et l'interrupteur reste sous tension toute la journée", "Un interrupteur prévu pour le courant continu et une pancarte"] },
    { id: "h8", u: "u62", c: "C4.2", s: ["ssi"], q: "Quelqu'un appuie sur un déclencheur manuel. Raconte ce qui se passe, dans l'ordre.", r: ["Du déclencheur à la centrale, puis aux sirènes, en suivant ton schéma", "Ce que le système coupe, ouvre ou ferme", "Qui est prévenu, et comment on réarme"] },
    { id: "h9", u: "u62", c: "C16.2", s: ["ssi"], q: "Comment vérifie-t-on une alarme incendie sans faire évacuer tout le bâtiment ?", r: ["Prévenir les occupants et le poste de surveillance avant l'essai", "Essayer zone par zone, avec le matériel prévu pour les détecteurs", "Tout noter sur le registre de sécurité, puis remettre en service"] },
    { id: "h10", u: "u62", c: "C15.4", s: ["auto"], q: "Le câble réseau est débranché. Que se passe-t-il ?", r: ["Chaque appareil garde un fonctionnement local ou se met en sécurité", "Un défaut de communication apparaît à l'écran", "L'essai a été fait : câble débranché, puis rebranché"] },
    { id: "h11", u: "u61", c: "C7.3", s: ["harm"], q: "Qu'est-ce qu'un courant harmonique, et d'où vient-il ?", r: ["Un courant dont la fréquence est un multiple de 60 Hz", "Il vient des variateurs, onduleurs, lampes LED et ordinateurs", "Il chauffe le neutre et les transformateurs, et fait déclencher des protections"] }
  ],

  vocab: [
    { t: "Dans l'armoire", k: "armoire", img: "en:electrical cabinet", mots: [
      ["electrical cabinet", "armoire électrique", "cabinet", "electrical panel"], ["main switchboard", "tableau général basse tension (TGBT)", "main low-voltage switchboard", "switchboard"], ["circuit breaker", "disjoncteur", "breaker"],
      ["residual current device", "différentiel (DDR)", "rcd", "residual current device rcd"], ["fuse", "fusible"], ["isolator", "sectionneur", "disconnector", "isolating switch"], ["contactor", "contacteur"], ["thermal overload relay", "relais thermique", "overload relay"],
      ["terminal block", "bornier"], ["busbar", "jeu de barres", "bus bar"], ["power supply", "alimentation"], ["transformer", "transformateur"], ["indicator light", "voyant", "pilot light"], ["push button", "bouton-poussoir", "pushbutton"],
      ["emergency stop", "arrêt d'urgence", "emergency stop button"], ["cable tray", "chemin de câbles"], ["wiring diagram", "schéma de câblage"], ["label", "étiquette, repère"] ] },
    { t: "Moteurs et pompes", k: "moteurs", img: "en:pump", mots: [
      ["induction motor", "moteur asynchrone", "asynchronous motor"], ["variable speed drive", "variateur de vitesse", "vsd", "variable frequency drive", "vfd", "drive"], ["soft starter", "démarreur progressif"], ["nameplate", "plaque signalétique", "rating plate"],
      ["rotational speed", "vitesse de rotation", "speed"], ["acceleration ramp", "rampe d'accélération", "acceleration"], ["brake", "frein"], ["gearbox", "réducteur", "reduction gear"], ["torque", "couple"], ["efficiency", "rendement"],
      ["pump", "pompe"], ["tank", "réservoir"], ["float switch", "interrupteur à flotteur"], ["pressure", "pression"], ["flow rate", "débit", "flow"], ["level", "niveau"], ["limit switch", "fin de course"], ["proximity sensor", "capteur de proximité"] ] },
    { t: "Mesures et essais", k: "mesures", img: "en:multimeter", mots: [
      ["multimeter", "multimètre"], ["clamp meter", "pince ampèremétrique"], ["insulation resistance", "résistance d'isolement"], ["continuity", "continuité"], ["earth electrode", "prise de terre", "ground electrode"], ["protective conductor", "conducteur de protection", "earth wire", "ground wire"],
      ["voltage drop", "chute de tension"], ["short circuit", "court-circuit"], ["insulation fault", "défaut d'isolement"], ["leakage current", "courant de fuite"], ["rated current", "courant assigné"], ["power factor", "facteur de puissance"],
      ["active power", "puissance active"], ["reactive power", "puissance réactive"], ["reading", "valeur relevée"], ["test report", "rapport d'essais"], ["within tolerance", "dans la tolérance"], ["to commission", "mettre en service", "commission"] ] },
    { t: "Sécurité", k: "securite", img: "en:personal protective equipment", mots: [
      ["live", "sous tension", "energised", "energized"], ["dead", "hors tension", "de-energised", "de-energized"], ["lockout", "consignation", "lockout tagout", "lock out"], ["padlock", "cadenas"], ["warning sign", "pancarte de danger", "warning tag"], ["electric shock", "choc électrique"],
      ["insulating gloves", "gants isolants"], ["safety glasses", "lunettes de protection"], ["safety shoes", "chaussures de sécurité"], ["hard hat", "casque de chantier", "helmet"], ["personal protective equipment", "équipement de protection individuelle (EPI)", "ppe"], ["authorised person", "personne habilitée", "authorized person", "qualified person"],
      ["hazard", "danger"], ["risk assessment", "analyse des risques"], ["first aid", "premiers secours"], ["fire extinguisher", "extincteur"], ["evacuation", "évacuation"], ["fire alarm", "alarme incendie"] ] },
    { t: "Automate et réseau", k: "automate", img: "en:programmable logic controller", mots: [
      ["programmable logic controller", "automate programmable", "plc"], ["input", "entrée"], ["output", "sortie"], ["touch screen", "écran tactile", "touchscreen", "hmi"], ["set point", "consigne", "setpoint"], ["threshold", "seuil"],
      ["time delay", "temporisation", "timer", "delay"], ["sensor", "capteur"], ["actuator", "actionneur"], ["network", "réseau"], ["wire", "fil, conducteur"], ["register map", "table des registres", "register table"],
      ["to download", "transférer vers l'automate", "download"], ["to pair", "appairer", "pair"], ["backup", "sauvegarde", "back up"], ["update", "mise à jour"], ["settings", "réglages"], ["remote monitoring", "télésurveillance"] ] },
    { t: "Énergie et solaire", k: "energie", img: "en:solar panel", mots: [
      ["solar panel", "panneau solaire"], ["inverter", "onduleur"], ["battery", "batterie"], ["state of charge", "état de charge"], ["charge controller", "régulateur de charge"], ["generator", "groupe électrogène", "genset"],
      ["mains", "réseau électrique public", "grid", "the grid", "the mains"], ["load shedding", "délestage"], ["power cut", "coupure de courant", "power outage", "outage"], ["emergency lighting", "éclairage de sécurité"], ["consumption", "consommation"], ["bill", "facture", "invoice"],
      ["surge arrester", "parafoudre", "surge protective device", "surge protector"], ["energy saving", "économie d'énergie", "energy savings"], ["charging station", "borne de recharge", "charging point"], ["roof", "toit, toiture"], ["peak demand", "pointe de consommation", "peak load"], ["meter", "compteur"] ] },
    { t: "Avec le client", k: "client", img: "soutenance", phrases: true, mots: [
      ["Welcome. I'm going to show you your new installation.", "Bienvenue. Je vais vous montrer votre nouvelle installation."], ["Here is how to switch it on.", "Voici comment la mettre en marche."], ["Press this button to stop it.", "Appuyez sur ce bouton pour l'arrêter."],
      ["If there is an alarm, do not open the cabinet.", "S'il y a une alarme, n'ouvrez pas l'armoire."], ["Call a qualified electrician.", "Appelez un électricien habilité."], ["You asked for 4.5 bar; we measured 4.6.", "Vous demandiez 4,5 bar ; nous avons mesuré 4,6."],
      ["Would you like to try it yourself?", "Voulez-vous essayer vous-même ?"], ["Do you have any questions?", "Avez-vous des questions ?"], ["Could you say that again, please?", "Pouvez-vous répéter, s'il vous plaît ?"],
      ["I don't know, but I will check and write to you tomorrow.", "Je ne sais pas, mais je vérifie et je vous écris demain."], ["One item still needs to be fixed. It will be done by Friday.", "Il reste un point à corriger. Ce sera fait pour vendredi."], ["Could you sign the acceptance report, please?", "Pouvez-vous signer le procès-verbal de réception ?"] ] },
    { t: "Écrire au fabricant", k: "fabricant", img: "anglais", phrases: true, mots: [
      ["I am writing about your level transmitter.", "Je vous écris au sujet de votre transmetteur de niveau."], ["We are using this device in a pumping station.", "Nous utilisons cet appareil dans une station de pompage."], ["Could you please send me the user manual?", "Pourriez-vous m'envoyer la notice ?"],
      ["What is the supply voltage?", "Quelle est la tension d'alimentation ?"], ["Is this device compatible with a 60 Hz supply?", "Cet appareil accepte-t-il un réseau en 60 Hz ?"], ["The message does not appear on the screen.", "Le message n'apparaît pas à l'écran."],
      ["Which setting should I change?", "Quel réglage faut-il changer ?"], ["Please find the wiring diagram attached.", "Vous trouverez le schéma de câblage en pièce jointe."], ["What is the delivery time to Tahiti?", "Quel est le délai de livraison à Tahiti ?"],
      ["How much does it cost, including shipping?", "Combien coûte-t-il, frais d'envoi compris ?"], ["Thank you in advance for your help.", "Merci d'avance pour votre aide."], ["Kind regards,", "Cordialement,"] ] }
  ]
};
