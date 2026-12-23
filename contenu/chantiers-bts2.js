/* =====================================================================
   SI Papara — BTS, U52 : conduire un chantier (22 décembre 2026)
   Lu par entrainements/bts-chantier.html : trois chantiers à diriger (une journée simulée, notée sur 20) et neuf documents à remplir.
   Tout est inventé : clients, équipes, valeurs. Rien ne vient d'un sujet de CCF.
   Repères : BO du BTS Électrotechnique (2020), fiche explicative U52 d'Éduscol (avril 2020) : compétences C1, C3, C12 ;
   organisation et planification 6 à 10 h, pilotage 2 à 4 h, revue individuelle 20 min environ. Habilitations : NF C 18-510.

   Un chantier :
     h0 : l'heure de début, en minutes ; n : le nombre de demi-heures ; pause : [première case, nombre] ; coupure : [première case, nombre]
     equipe : { id, nom, hab (affiché), peut (ce que ses titres permettent), chef : c'est l'étudiant }
     taches : { id, nom, court, d (demi-heures), hab, n (personnes ; "tous"), apres : [ids], coupure, tot (pas avant cette case), moi, type, ic }
       hab : null (sans habilitation électrique), "B1", "B1V", "BR", "BC" ; moi : réservée au chargé de travaux
     modele : un planning possible, { tâche : [case, personnes] } ; montré après trois vérifications ratées
     aleas : { s (case), ic, titre, texte, choix : [{ t, p (0 à 2 points), r }] } — la première réponse n'est pas toujours la bonne : l'ordre est tiré au sort
     fin : deux questions de réception
   ===================================================================== */
window.CHANTIERS = {
  TITRES: [
    ["B0", "travaux non électriques : terrassement, peinture, manutention, nettoyage", "exécutant"],
    ["B1, B1V", "travaux électriques hors tension ; V : au voisinage de pièces nues sous tension", "exécutant électricien"],
    ["B2, B2V", "dirige les travaux et surveille l'équipe ; c'est ton rôle", "chargé de travaux"],
    ["BC", "consigne et déconsigne l'installation", "chargé de consignation"],
    ["BR", "mesures, essais, dépannage, sur une partie de l'installation", "chargé d'intervention"]
  ],

  CAS: [
  /* ------------------------------------------------------------------ 1 */
  { id: "classe", niveau: 1, titre: "L'éclairage d'une salle de classe", scene: "classe", client: "une école primaire", h0: 450, n: 10, pause: null, coupure: null,
    mission: "Remplacer huit luminaires à tubes par des LED, en une matinée. Les élèves reviennent à 13 h.",
    regles: ["La salle est libre de 7 h 30 à 12 h 30.", "Le circuit est consigné pendant tous les travaux.", "Les vieux tubes partent au recyclage, pas à la poubelle."],
    equipe: [
      { id: "toi", nom: "Toi", hab: "B2, BC, BR", peut: ["BC", "BR"], chef: true },
      { id: "manu", nom: "Manu", hab: "B1", peut: ["B1"] },
      { id: "hina", nom: "Hina", hab: "B1", peut: ["B1"] },
      { id: "teva", nom: "Teva", hab: "B0", peut: [] }],
    taches: [
      { id: "balise", nom: "Baliser, protéger les tables", court: "Baliser", d: 1, hab: null, apres: [], type: "prepa", ic: "cone" },
      { id: "consigne", nom: "Consigner le circuit d'éclairage", court: "Consigner", d: 1, hab: "BC", apres: [], type: "secu", ic: "cadenas" },
      { id: "depose", nom: "Déposer les huit vieux luminaires", court: "Déposer", d: 2, hab: "B1", apres: ["balise", "consigne"], type: "elec", ic: "tube" },
      { id: "cable", nom: "Passer les nouveaux câbles", court: "Câbles", d: 2, hab: "B1", apres: ["balise", "consigne"], type: "elec", ic: "touret" },
      { id: "pose", nom: "Poser les huit luminaires LED", court: "Poser les LED", d: 2, hab: "B1", n: 2, apres: ["depose", "cable"], type: "elec", ic: "led" },
      { id: "tri", nom: "Mettre les vieux tubes au recyclage", court: "Recyclage", d: 1, hab: null, apres: ["depose"], type: "propre", ic: "bac" },
      { id: "raccorde", nom: "Raccorder et repérer", court: "Raccorder", d: 1, hab: "B1", apres: ["pose"], type: "elec", ic: "tournevis" },
      { id: "controle", nom: "Contrôler hors tension : continuité, isolement", court: "Contrôler", d: 1, hab: "BR", apres: ["raccorde"], type: "controle", ic: "mesure" },
      { id: "deconsigne", nom: "Déconsigner, remettre sous tension", court: "Remettre", d: 1, hab: "BC", apres: ["controle"], type: "secu", ic: "eclair" },
      { id: "essai", nom: "Essayer les commandes, mesurer l'éclairement", court: "Essais", d: 1, hab: "BR", apres: ["deconsigne"], type: "controle", ic: "coche" }],
    modele: { balise: [0, ["teva"]], consigne: [0, ["toi"]], depose: [1, ["manu"]], cable: [1, ["hina"]], pose: [3, ["manu", "hina"]], tri: [3, ["teva"]], raccorde: [5, ["manu"]], controle: [6, ["toi"]], deconsigne: [7, ["toi"]], essai: [8, ["toi"]] },
    aleas: [
      { s: 1, ic: "vat", titre: "Manu veut commencer", texte: "Le disjoncteur est ouvert et cadenassé. Manu monte sur l'escabeau pour déposer le premier luminaire. Que fais-tu ?",
        choix: [{ t: "Je vérifie l'absence de tension au plafond, puis je donne le feu vert", p: 2, r: "Un cadenas sur le mauvais disjoncteur, un deuxième circuit dans la même boîte : seule la vérification sur place le montre." },
          { t: "Le disjoncteur est cadenassé : il peut commencer tout de suite", p: 0, r: "On peut s'être trompé de disjoncteur. L'absence de tension se vérifie là où on travaille, avant de toucher." },
          { t: "Il met des gants isolants, et il commence sans rien vérifier", p: 0, r: "Les gants ne remplacent pas la consignation. Hors tension veut dire : absence de tension vérifiée sur place." }] },
      { s: 2, ic: "tubecasse", titre: "Un tube se casse", texte: "Un vieux tube fluorescent tombe et se brise sur le sol. Que fais-tu ?",
        choix: [{ t: "J'aère, on ramasse avec des gants, dans un sac fermé, au recyclage", p: 2, r: "Un tube contient un peu de mercure. On ouvre les fenêtres, on ne met pas les mains nues, on ne balaie pas à sec." },
          { t: "On balaie vite, et on met tout dans la poubelle de la salle", p: 0, r: "Le mercure resterait dans une salle d'enfants, et un tube est un déchet électrique : il va au recyclage." },
          { t: "On continue le travail : on nettoiera à la fin de la matinée", p: 0, r: "Des éclats au pied de l'escabeau, et du mercure dans l'air : on s'arrête et on ramasse tout de suite." }] },
      { s: 4, ic: "carton", titre: "Il manque un luminaire", texte: "En ouvrant les cartons, Hina compte sept luminaires au lieu de huit. Que fais-tu ?",
        choix: [{ t: "On pose les sept ; je préviens le client et je l'écris en réserve", p: 2, r: "Le chantier avance, le client est prévenu, et la réserve dit qui apporte le huitième, et quand." },
          { t: "J'arrête le chantier jusqu'à la livraison du huitième", p: 1, r: "Tu es honnête avec le client, mais la classe n'aura pas de lumière pendant des semaines. Sept luminaires suffisent pour rouvrir." },
          { t: "On remet un vieux luminaire à la place, sans en parler", p: 0, r: "Le client a payé huit LED : il le verra, et ta réception sera fausse." }] },
      { s: 6, ic: "megohm", titre: "L'isolement est mauvais", texte: "Tu mesures 0,3 MΩ entre une phase et la terre. Le dossier demande 1 MΩ au moins. Que fais-tu ?",
        choix: [{ t: "Je cherche le défaut avant de remettre sous tension", p: 2, r: "On sépare les luminaires un par un, on trouve celui dont un fil est pincé. Une demi-heure perdue, mais pas de défaut caché au plafond." },
          { t: "Je remets sous tension : le différentiel coupera s'il le faut", p: 0, r: "Le différentiel protège les gens, il ne remplace pas un contrôle. Il déclencherait en pleine classe." },
          { t: "J'écris 1 MΩ sur la fiche : on en est presque là", p: 0, r: "C'est un faux. Si quelqu'un se blesse, ta signature est sur la fiche." }] }],
    fin: [
      { q: "Sept luminaires sur huit marchent. Que signe le client ?", choix: ["Un procès-verbal avec une réserve et une date limite", "Un procès-verbal sans réserve, pour finir plus vite", "Rien, tant que le huitième luminaire n'est pas posé"], bonne: 0, r: "La réserve dit ce qui manque, qui le fait et avant quelle date. Le reste du travail est accepté." },
      { q: "Que laisses-tu à l'école ?", choix: ["Le schéma à jour, les fiches d'essais et la notice", "La facture et le ticket des vieux tubes seulement", "Ton planning et la liste de ton équipe seulement"], bonne: 0, r: "Celui qui dépannera dans cinq ans doit savoir ce qui a été posé, comment, et avec quels résultats." }]
  },
  /* ------------------------------------------------------------------ 2 */
  { id: "dispensaire", niveau: 2, titre: "Le groupe de secours d'un dispensaire", scene: "dispensaire", client: "un dispensaire", h0: 420, n: 16, pause: [9, 2], coupure: [11, 3],
    mission: "Installer un groupe électrogène et son inverseur, pour que le dispensaire garde la lumière et les frigos pendant une panne.",
    regles: ["Journée de 7 h à 15 h, pause de 11 h 30 à 12 h 30.", "Le dispensaire accepte une coupure de 1 h 30 au plus, entre 12 h 30 et 14 h.", "Le sous-traitant livre le groupe à 9 h."],
    equipe: [
      { id: "toi", nom: "Toi", hab: "B2V, BC, BR", peut: ["BC", "BR"], chef: true },
      { id: "manu", nom: "Manu", hab: "B1V", peut: ["B1", "B1V"] },
      { id: "hina", nom: "Hina", hab: "B1V", peut: ["B1", "B1V"] },
      { id: "teva", nom: "Teva", hab: "B0", peut: [] },
      { id: "moana", nom: "Moana", hab: "B0", peut: [] }],
    taches: [
      { id: "accueil", nom: "Réunir l'équipe : risques, consignes, rôles", court: "Accueil sécurité", d: 1, hab: null, n: "tous", apres: [], type: "secu", ic: "equipe" },
      { id: "terre", nom: "Planter la prise de terre", court: "Prise de terre", d: 3, hab: null, apres: ["accueil"], type: "prepa", ic: "terre" },
      { id: "chemin", nom: "Poser le chemin de câbles", court: "Chemin de câbles", d: 3, hab: null, apres: ["accueil"], type: "prepa", ic: "chemin" },
      { id: "coffret", nom: "Poser et câbler le coffret inverseur", court: "Coffret inverseur", d: 4, hab: "B1V", apres: ["accueil"], type: "elec", ic: "coffret" },
      { id: "socle", nom: "Réceptionner le groupe et son socle", court: "Groupe livré", d: 1, hab: null, moi: true, tot: 4, apres: ["accueil"], type: "controle", ic: "groupe" },
      { id: "mesterre", nom: "Mesurer la prise de terre", court: "Mesure terre", d: 1, hab: "BR", apres: ["terre"], type: "controle", ic: "mesure" },
      { id: "cables", nom: "Tirer les câbles, du groupe à l'inverseur", court: "Tirer les câbles", d: 2, hab: "B1V", n: 2, apres: ["chemin", "socle"], type: "elec", ic: "touret" },
      { id: "consigne", nom: "Consigner le tableau général", court: "Consigner", d: 1, hab: "BC", coupure: true, apres: ["cables", "coffret"], type: "secu", ic: "cadenas" },
      { id: "raccorde", nom: "Raccorder l'inverseur au tableau général", court: "Raccorder", d: 1, hab: "B1V", coupure: true, apres: ["consigne"], type: "elec", ic: "tournevis" },
      { id: "deconsigne", nom: "Déconsigner, remettre sous tension", court: "Remettre", d: 1, hab: "BC", coupure: true, apres: ["raccorde"], type: "secu", ic: "eclair" },
      { id: "essai", nom: "Essayer le passage réseau, puis groupe", court: "Essais", d: 1, hab: "BR", apres: ["deconsigne", "mesterre"], type: "controle", ic: "coche" },
      { id: "tri", nom: "Ranger, trier les déchets", court: "Ranger, trier", d: 1, hab: null, apres: ["raccorde"], type: "propre", ic: "bac" },
      { id: "reception", nom: "Réceptionner avec le client", court: "Réception", d: 1, hab: null, moi: true, apres: ["essai"], type: "controle", ic: "signature" }],
    modele: { accueil: [0, ["toi", "manu", "hina", "teva", "moana"]], terre: [1, ["teva"]], chemin: [1, ["moana"]], coffret: [1, ["manu"]], socle: [4, ["toi"]], mesterre: [5, ["toi"]], cables: [5, ["manu", "hina"]], consigne: [11, ["toi"]], raccorde: [12, ["manu"]], deconsigne: [13, ["toi"]], essai: [14, ["toi"]], tri: [14, ["moana"]], reception: [15, ["toi"]] },
    aleas: [
      { s: 3, ic: "stop", titre: "Moana propose son aide", texte: "Le tableau général est encore sous tension, sa porte est ouverte. Moana (B0) voudrait aider Manu à y passer un câble. Que réponds-tu ?",
        choix: [{ t: "Non : elle reste hors de la zone, avec un autre travail", p: 2, r: "Près de pièces nues sous tension, il faut un titre avec V. Avec un titre B0, on reste dans la zone protégée. Et on ferme cette porte." },
          { t: "Oui, si elle porte un casque, des gants et une visière", p: 0, r: "Les équipements ne remplacent pas l'habilitation : ses titres ne lui permettent pas d'entrer dans cette zone." },
          { t: "Oui, si Manu la surveille tout en faisant son travail", p: 0, r: "Manu est exécutant : il travaille, il ne surveille pas. Et surveiller ne donne pas à Moana l'habilitation qui manque." }] },
      { s: 5, ic: "terre", titre: "La prise de terre est trop faible", texte: "Tu mesures 62 Ω. Le dossier demande 30 Ω au plus. Que fais-tu ?",
        choix: [{ t: "On plante un deuxième piquet, relié au premier, et je remesure", p: 2, r: "Deux piquets assez éloignés font baisser la résistance. On note les deux mesures : la première explique pourquoi on a ajouté un piquet." },
          { t: "On arrose le sol autour du piquet, et je note la nouvelle mesure", p: 0, r: "La mesure baisserait aujourd'hui et remonterait au premier jour sec : tu aurais une fiche juste et une installation dangereuse." },
          { t: "Je note 30 Ω : une prise de terre varie toujours un peu", p: 0, r: "Une fiche fausse, et des masses qui montent en tension au premier défaut." }] },
      { s: 11, ic: "horloge", titre: "Le dispensaire demande une heure de plus", texte: "Il est 12 h 30. Une urgence arrive, le médecin te demande de couper à 13 h 30 au lieu de maintenant. Que fais-tu ?",
        choix: [{ t: "J'accepte, je décale la suite et je préviens toute l'équipe", p: 2, r: "Un aléa se gère : on avance ce qui peut se faire sans coupure (repérage, rangement), on prévient, on écrit le nouveau planning." },
          { t: "Je refuse : la coupure est prévue et signée depuis une semaine", p: 0, r: "Une vie passe avant un planning. C'est aussi pour cela qu'on garde le contact avec le client toute la journée." },
          { t: "Je coupe la moitié du tableau, sans le dire au médecin", p: 0, r: "Couper sans prévenir dans un dispensaire est le pire choix : personne ne sait ce qui va s'arrêter." }] },
      { s: 14, ic: "inverseur", titre: "L'inverseur ne bascule pas", texte: "Le groupe démarre, mais l'inverseur reste sur le réseau. Il reste une demi-heure avant la réception. Que fais-tu ?",
        choix: [{ t: "Je reprends la fiche d'essai ; si rien n'y fait, je l'écris en réserve", p: 2, r: "On vérifie dans l'ordre : tension du groupe, ordre des phases, commande, verrouillage. Le réseau reste en service, le client sait où on en est." },
          { t: "Je pousse l'inverseur avec un tournevis pour finir l'essai", p: 0, r: "Forcer un inverseur peut mettre le groupe et le réseau en parallèle : c'est l'accident." },
          { t: "Je fais signer la réception : on verra demain matin", p: 0, r: "Le client croirait avoir un secours qu'il n'a pas. La panne de cette nuit serait pour toi." }] }],
    fin: [
      { q: "Le client demande le dossier. Que lui remets-tu ?", choix: ["Schémas à jour, mesures, fiches d'essais, notices et procès-verbal", "Les schémas du bureau d'études, sans les changements du jour", "Le planning et le bon de livraison du groupe"], bonne: 0, r: "C'est le dossier des ouvrages exécutés : ce qui a été réellement posé et mesuré." },
      { q: "À la revue, le jury demande pourquoi tu as fini une heure plus tard. Que réponds-tu ?", choix: ["La cause, ce que j'ai décidé, et ce que je ferais autrement", "Que l'équipe n'a pas travaillé assez vite ce jour-là", "Que le planning était faux dès le départ"], bonne: 0, r: "On évalue ta conduite du chantier : un retard expliqué et maîtrisé vaut mieux qu'un planning parfait qu'on ne sait pas défendre." }]
  },
  /* ------------------------------------------------------------------ 3 */
  { id: "bornes", niveau: 3, titre: "Deux bornes de recharge sur un parking", scene: "bornes", client: "un magasin", h0: 420, n: 16, pause: [8, 2], coupure: [10, 3],
    mission: "Alimenter deux bornes de recharge au fond d'un parking : une tranchée, des câbles, un départ dans le tableau général.",
    regles: ["Journée de 7 h à 15 h, pause de 11 h à 12 h.", "Le magasin ferme de 12 h à 13 h 30 : c'est le seul moment pour couper le tableau général.", "Un sous-traitant creuse la tranchée. Personne ne rebouche avant ton contrôle."],
    equipe: [
      { id: "toi", nom: "Toi", hab: "B2V, BC, BR", peut: ["BC", "BR"], chef: true },
      { id: "manu", nom: "Manu", hab: "B1V", peut: ["B1", "B1V"] },
      { id: "hina", nom: "Hina", hab: "B1V", peut: ["B1", "B1V"] },
      { id: "teva", nom: "Teva", hab: "B0", peut: [] },
      { id: "moana", nom: "Moana", hab: "B0", peut: [] }],
    taches: [
      { id: "accueil", nom: "Réunir l'équipe : risques, consignes, rôles", court: "Accueil sécurité", d: 1, hab: null, n: "tous", apres: [], type: "secu", ic: "equipe" },
      { id: "balise", nom: "Baliser le parking, dévier les voitures", court: "Baliser", d: 1, hab: null, apres: ["accueil"], type: "secu", ic: "cone" },
      { id: "tableau", nom: "Équiper le coffret des bornes", court: "Coffret bornes", d: 3, hab: "B1V", apres: ["accueil"], type: "elec", ic: "coffret" },
      { id: "tranchee", nom: "Suivre le sous-traitant : la tranchée", court: "Tranchée", d: 3, hab: null, moi: true, apres: ["balise"], type: "prepa", ic: "pelle" },
      { id: "fourreau", nom: "Poser les fourreaux et le grillage rouge", court: "Fourreaux", d: 1, hab: null, n: 2, apres: ["tranchee"], type: "prepa", ic: "chemin" },
      { id: "photo", nom: "Contrôler la profondeur, prendre les photos", court: "Contrôle", d: 1, hab: null, moi: true, apres: ["fourreau"], type: "controle", ic: "photo" },
      { id: "rebouche", nom: "Reboucher la tranchée", court: "Reboucher", d: 1, hab: null, apres: ["photo"], type: "prepa", ic: "pelle" },
      { id: "cables", nom: "Tirer les câbles", court: "Tirer les câbles", d: 2, hab: "B1V", n: 2, apres: ["fourreau"], type: "elec", ic: "touret" },
      { id: "bornes", nom: "Fixer les deux bornes", court: "Fixer les bornes", d: 2, hab: null, apres: ["rebouche"], type: "prepa", ic: "borne" },
      { id: "raccorde", nom: "Raccorder les bornes", court: "Raccorder", d: 1, hab: "B1V", apres: ["cables", "bornes"], type: "elec", ic: "tournevis" },
      { id: "consigne", nom: "Consigner le tableau général", court: "Consigner", d: 1, hab: "BC", coupure: true, apres: ["tableau", "cables"], type: "secu", ic: "cadenas" },
      { id: "tgbt", nom: "Raccorder le départ au tableau général", court: "Départ TGBT", d: 1, hab: "B1V", coupure: true, apres: ["consigne"], type: "elec", ic: "tournevis" },
      { id: "deconsigne", nom: "Déconsigner, remettre sous tension", court: "Remettre", d: 1, hab: "BC", coupure: true, apres: ["tgbt"], type: "secu", ic: "eclair" },
      { id: "essai", nom: "Essayer : différentiels, terre, une charge", court: "Essais", d: 1, hab: "BR", apres: ["deconsigne", "raccorde"], type: "controle", ic: "coche" },
      { id: "tri", nom: "Ranger, trier, rouvrir le parking", court: "Ranger, trier", d: 1, hab: null, apres: ["raccorde"], type: "propre", ic: "bac" },
      { id: "reception", nom: "Réceptionner avec le client", court: "Réception", d: 1, hab: null, moi: true, apres: ["essai"], type: "controle", ic: "signature" }],
    modele: { accueil: [0, ["toi", "manu", "hina", "teva", "moana"]], balise: [1, ["moana"]], tableau: [1, ["hina"]], tranchee: [2, ["toi"]], fourreau: [5, ["teva", "moana"]], photo: [6, ["toi"]], cables: [6, ["manu", "hina"]], rebouche: [7, ["moana"]], bornes: [10, ["moana"]], consigne: [10, ["toi"]], tgbt: [11, ["manu"]], deconsigne: [12, ["toi"]], raccorde: [12, ["hina"]], essai: [13, ["toi"]], tri: [13, ["teva"]], reception: [14, ["toi"]] },
    aleas: [
      { s: 3, ic: "cable", titre: "Un câble inconnu dans la tranchée", texte: "La pelle découvre un câble gris qui n'est sur aucun plan. Que fais-tu ?",
        choix: [{ t: "J'arrête la pelle, je balise, et je cherche à qui est ce câble", p: 2, r: "Avant de creuser, on demande où passent les réseaux ; quand on en trouve un de plus, on s'arrête. Il est considéré sous tension jusqu'à preuve du contraire." },
          { t: "On creuse à côté : un vieux câble est sûrement hors service", p: 0, r: "« Sûrement » ne suffit pas : c'est ainsi qu'on arrache un câble sous tension, ou le téléphone du quartier." },
          { t: "Je demande à Manu de le couper pour dégager la place", p: 0, r: "Couper un câble non identifié peut tuer. Il faut d'abord l'identifier et le consigner." }] },
      { s: 5, ic: "pluie", titre: "Une grosse averse", texte: "La pluie tombe d'un coup. La tranchée se remplit, les bornes sont encore dans leurs cartons, dehors. Que fais-tu ?",
        choix: [{ t: "On met le matériel à l'abri, on pompe, et on avance le coffret", p: 2, r: "On protège, puis on fait passer devant ce qui se fait à l'abri. Le planning bouge, pas la sécurité." },
          { t: "Tout le monde rentre : on reprendra demain matin", p: 1, r: "C'est sûr, mais une averse ici dure souvent vingt minutes : il restait du travail à l'abri." },
          { t: "On continue sans rien changer : la pluie ne dure jamais", p: 0, r: "Des bornes mouillées avant d'être posées et une tranchée qui s'effondre : tu perds plus que vingt minutes." }] },
      { s: 6, ic: "profondeur", titre: "Le fourreau n'est pas assez profond", texte: "Ton mètre donne 60 cm. Le dossier demande 85 cm sous le passage des voitures. La pelle est encore là. Que fais-tu ?",
        choix: [{ t: "Je fais reprendre la tranchée, puis je prends les photos", p: 2, r: "Une fois rebouché, personne ne verra plus rien, sauf la prochaine pelle. La photo avec le mètre est ta preuve." },
          { t: "On rebouche : le grillage rouge préviendra les suivants", p: 0, r: "Le grillage avertit celui qui creuse, il ne porte pas le poids des camions." },
          { t: "On rebouche, et j'écris 85 cm sur la fiche de contrôle", p: 0, r: "Une fiche fausse te rend responsable de tout ce qui arrivera à ce câble." }] },
      { s: 13, ic: "ddr", titre: "Un différentiel trop lent", texte: "Le différentiel 30 mA de la borne 2 déclenche en 380 ms à 30 mA. La limite est de 300 ms. Que fais-tu ?",
        choix: [{ t: "Je le fais remplacer et je refais l'essai avant la réception", p: 2, r: "Un différentiel trop lent ne protège pas. On note les deux essais : le mauvais, puis le bon." },
          { t: "Je le laisse : il déclenche, c'est ce qui compte", p: 0, r: "80 ms de trop, c'est la durée pendant laquelle le courant traverse la personne." },
          { t: "Je règle l'appareil de mesure pour lire moins de 300 ms", p: 0, r: "C'est la protection qu'il faut changer, pas la mesure." }] }],
    fin: [
      { q: "La borne 1 est prête, la 2 attend son différentiel. Que proposes-tu au client ?", choix: ["Ouvrir la borne 1, garder la 2 fermée, avec une réserve datée", "Ouvrir les deux bornes, en prévenant les clients du magasin", "Ne rien ouvrir, et refaire toute la réception plus tard"], bonne: 0, r: "La borne 1 est contrôlée, elle peut servir. La 2 reste consignée, et la réserve dit quand elle sera prête." },
      { q: "Quelle preuve garde-t-on de la tranchée, une fois rebouchée ?", choix: ["Des photos avec un mètre et le plan de son passage", "La facture du sous-traitant qui a creusé", "Le souvenir de l'équipe présente ce jour-là"], bonne: 0, r: "Le plan et les photos vont dans le dossier remis au client : on saura où passe le câble avant de creuser à nouveau." }]
  }],

  /* ===================================================================== les documents
     quand : avant, pendant, apres ; champs : [clé, étiquette, largeur en colonnes sur 6, aide] ; tables : { k, titre, cols, n (lignes vides), fixes }
     une colonne : { k, t, w (largeur relative), type : "num" | "oui" | "note4" | "calc", calc : "crit" | "ecart" } */
  DOCS: [
    { id: "travail", quand: "avant", titre: "Fiche de travail", court: "Une par équipier : quoi, avec quoi, quels contrôles", ic: "tournevis", sert: "Une par équipier : ce qu'il fait, avec quoi, et ce qu'il contrôle avant d'appeler.",
      regarde: ["La tâche va à quelqu'un qui a le bon titre d'habilitation.", "Les étapes se suivent : on peut travailler sans te demander.", "Les points à contrôler sont écrits avant de commencer."],
      champs: [["chantier", "Chantier", 4], ["date", "Date", 2], ["qui", "Équipier", 2], ["hab", "Habilitation", 2], ["heures", "De … à …", 2], ["tache", "Tâche confiée", 6]],
      tables: [{ k: "etapes", titre: "Les étapes", n: 6, cols: [{ k: "quoi", t: "Ce que je fais", w: 4 }, { k: "avec", t: "Outils et matériel", w: 3 }, { k: "ctrl", t: "Ce que je contrôle", w: 3 }] }, { k: "risques", titre: "Mes risques", n: 3, cols: [{ k: "danger", t: "Danger", w: 3 }, { k: "protege", t: "Ce qui me protège", w: 5 }] }],
      exemple: { champs: { chantier: "Groupe de secours du dispensaire", date: "mardi 12 mai", qui: "Manu", hab: "B1V", heures: "7 h 30 à 9 h 30", tache: "Poser et câbler le coffret inverseur (hors tension, pas encore raccordé)" },
        etapes: [{ quoi: "Tracer et percer les quatre trous du coffret", avec: "niveau, perceuse, mèche de 8", ctrl: "axe à 1,50 m du sol, de niveau" }, { quoi: "Fixer le coffret", avec: "chevilles, vis, clé de 13", ctrl: "ne bouge pas à la main" }, { quoi: "Câbler l'inverseur selon le folio 3", avec: "câble de 16 mm², embouts, pince", ctrl: "repères des deux côtés de chaque fil" }, { quoi: "Serrer les bornes au couple", avec: "tournevis dynamométrique, 2,5 N·m", ctrl: "trait de feutre sur chaque borne serrée" }, { quoi: "Appeler le chargé de travaux", avec: "", ctrl: "contrôle visuel à deux, avant de fermer" }],
        risques: [{ danger: "Tableau général voisin sous tension", protege: "écran posé, porte fermée, titre B1V" }, { danger: "Perçage, poussière", protege: "lunettes, masque, aspiration" }] } },
    { id: "risques", quand: "avant", titre: "Analyse des risques", court: "Danger, criticité, mesure, responsable", ic: "stop", sert: "Pour chaque tâche : le danger, sa criticité, et ce que tu mets en place avant de commencer.",
      regarde: ["Les risques sont ceux de CE chantier, pas une liste toute faite.", "La mesure vient dans l'ordre : supprimer, protéger tout le monde, puis chacun.", "Quelqu'un est nommé pour chaque mesure."],
      champs: [["chantier", "Chantier", 4], ["date", "Date", 2], ["secours", "Secouriste présent", 3], ["point", "Point de rassemblement", 3], ["numeros", "Numéros d'urgence affichés", 6]],
      tables: [{ k: "l", titre: "Les risques", n: 6, cols: [{ k: "tache", t: "Tâche", w: 3 }, { k: "danger", t: "Danger", w: 3 }, { k: "g", t: "G", w: 0.7, type: "note4" }, { k: "p", t: "P", w: 0.7, type: "note4" }, { k: "c", t: "G × P", w: 0.8, type: "calc", calc: "crit" }, { k: "mesure", t: "Mesure de prévention", w: 4 }, { k: "qui", t: "Qui", w: 1.4 }] }],
      exemple: { champs: { chantier: "Groupe de secours du dispensaire", date: "mardi 12 mai", secours: "Hina", point: "le portail du dispensaire", numeros: "SAMU 15 · pompiers 18 · police 17" },
        l: [{ tache: "Raccorder au tableau général", danger: "Choc électrique", g: "4", p: "2", mesure: "Consignation, absence de tension vérifiée sur place", qui: "moi" }, { tache: "Décharger le groupe", danger: "Écrasement (450 kg)", g: "4", p: "2", mesure: "Zone balisée, personne sous la charge, un seul chef de manœuvre", qui: "moi" }, { tache: "Poser le chemin de câbles", danger: "Chute d'un escabeau", g: "3", p: "3", mesure: "Plate-forme à garde-corps à la place de l'escabeau", qui: "Moana" }, { tache: "Essayer le groupe", danger: "Gaz d'échappement", g: "3", p: "2", mesure: "Groupe dehors, échappement loin des fenêtres", qui: "moi" }, { tache: "Couper l'alimentation", danger: "Frigos des vaccins arrêtés", g: "3", p: "2", mesure: "Coupure de 1 h 30 au plus, infirmière prévenue, frigos fermés", qui: "moi" }] } },
    { id: "materiel", quand: "avant", titre: "Matériel et outillage", court: "Rien ne doit manquer le matin", ic: "carton", sert: "Tout ce qu'il faut avoir sur place le matin. Un oubli, et l'équipe attend.",
      regarde: ["Les quantités viennent du dossier, avec une petite réserve.", "Les appareils de mesure et les protections sont dans la liste.", "Les délais sont notés : ce qui vient par bateau est commandé d'abord."],
      champs: [["chantier", "Chantier", 4], ["date", "Date du chantier", 2]],
      tables: [{ k: "l", titre: "La liste", n: 9, cols: [{ k: "quoi", t: "Désignation", w: 4 }, { k: "ref", t: "Référence", w: 2.4 }, { k: "q", t: "Quantité", w: 1.2 }, { k: "ou", t: "Où ? (labo, à commander)", w: 2.2 }, { k: "delai", t: "Délai", w: 1.4 }, { k: "ok", t: "Prêt", w: 0.9, type: "oui" }] }],
      exemple: { champs: { chantier: "Groupe de secours du dispensaire", date: "mardi 12 mai" },
        l: [{ quoi: "Inverseur de sources 63 A, 4 pôles", ref: "folio 3, repère Q2", q: "1", ou: "à commander", delai: "6 semaines", ok: "oui" }, { quoi: "Câble cuivre 16 mm², 5 conducteurs", ref: "folio 4", q: "25 m", ou: "labo", delai: "", ok: "oui" }, { quoi: "Piquet de terre 1,5 m et sa barrette", ref: "", q: "2 (dont 1 de réserve)", ou: "labo", delai: "", ok: "oui" }, { quoi: "Cadenas et étiquettes de consignation", ref: "", q: "2", ou: "armoire sécurité", delai: "", ok: "oui" }, { quoi: "Vérificateur d'absence de tension", ref: "", q: "1", ou: "armoire sécurité", delai: "", ok: "oui" }, { quoi: "Mesureur de terre, contrôleur d'installation", ref: "", q: "1 + 1", ou: "labo de mesures", delai: "réservés", ok: "oui" }] } },
    { id: "equipe", quand: "avant", titre: "Planning de l'équipe", court: "Qui fait quoi, à quelle heure", ic: "equipe", sert: "Qui fait quoi, de quelle heure à quelle heure. Les barres se dessinent toutes seules.",
      regarde: ["Personne n'attend, et personne n'est à deux endroits à la fois.", "Les tâches qui en attendent une autre commencent après elle.", "La coupure chez le client est la plus courte possible."],
      champs: [["chantier", "Chantier", 4], ["date", "Date", 2]], barres: true,
      tables: [{ k: "l", titre: "Les tâches", n: 8, cols: [{ k: "quoi", t: "Tâche", w: 4 }, { k: "qui", t: "Qui", w: 2 }, { k: "de", t: "Début (8:30)", w: 1.3, type: "heure" }, { k: "a", t: "Fin (9:30)", w: 1.3, type: "heure" }, { k: "apres", t: "Après quoi ?", w: 2.4 }] }],
      exemple: { champs: { chantier: "Groupe de secours du dispensaire", date: "mardi 12 mai" },
        l: [{ quoi: "Accueil, consignes de sécurité", qui: "tous", de: "7:00", a: "7:30", apres: "" }, { quoi: "Prise de terre", qui: "Teva", de: "7:30", a: "9:00", apres: "accueil" }, { quoi: "Chemin de câbles", qui: "Moana", de: "7:30", a: "9:00", apres: "accueil" }, { quoi: "Coffret inverseur", qui: "Manu", de: "7:30", a: "9:30", apres: "accueil" }, { quoi: "Tirage des câbles", qui: "Manu, Hina", de: "9:30", a: "10:30", apres: "chemin de câbles" }, { quoi: "Coupure : consigner, raccorder, remettre", qui: "moi, Manu", de: "12:30", a: "14:00", apres: "coffret, câbles" }, { quoi: "Essais", qui: "moi", de: "14:00", a: "14:30", apres: "remise sous tension" }, { quoi: "Réception", qui: "moi, client", de: "14:30", a: "15:00", apres: "essais" }] } },
    { id: "consignation", quand: "pendant", titre: "Fiche de consignation", court: "La preuve que c'est hors tension", ic: "cadenas", sert: "La preuve, heure par heure, que l'installation est hors tension, puis qu'elle a été rendue.",
      regarde: ["Les étapes sont dans l'ordre, chacune avec son heure.", "L'absence de tension est vérifiée là où on travaille.", "On remet sous tension seulement quand chacun a rendu son accord."],
      champs: [["ouvrage", "Ouvrage ou départ consigné", 4], ["date", "Date", 2], ["bc", "Chargé de consignation", 3], ["b2", "Chargé de travaux", 3], ["motif", "Travaux prévus", 6]],
      tables: [{ k: "etapes", titre: "La consignation", fixe: "etape", cols: [{ k: "etape", t: "Étape", w: 2.6, fixe: true }, { k: "comment", t: "Avec quoi, où ?", w: 4.4 }, { k: "h", t: "Heure", w: 1.2 }, { k: "visa", t: "Visa", w: 1.2 }], lignes: ["1. Séparer", "2. Condamner", "3. Identifier", "4. Vérifier l'absence de tension", "5. Terre et court-circuit"] },
        { k: "rendu", titre: "La fin des travaux", fixe: "etape", cols: [{ k: "etape", t: "Étape", w: 2.6, fixe: true }, { k: "comment", t: "Qui, comment ?", w: 4.4 }, { k: "h", t: "Heure", w: 1.2 }, { k: "visa", t: "Visa", w: 1.2 }], lignes: ["Attestation remise au chargé de travaux", "Avis de fin de travail", "Déconsignation", "Remise sous tension"] }],
      exemple: { champs: { ouvrage: "Tableau général, disjoncteur Q1", date: "mardi 12 mai", bc: "moi (BC)", b2: "moi (B2V)", motif: "Raccorder l'inverseur de sources au tableau général" },
        etapes: [{ comment: "Q1 ouvert, position vérifiée", h: "13 h 31", visa: "OK" }, { comment: "Cadenas n° 4 et étiquette sur Q1", h: "13 h 33", visa: "OK" }, { comment: "Câble suivi jusqu'au bornier X1, repère lu", h: "13 h 38", visa: "OK" }, { comment: "Sur X1 : phases, neutre et terre ; appareil essayé avant et après", h: "13 h 42", visa: "OK" }, { comment: "Cosses de court-circuit sur X1 : le groupe pourrait réalimenter", h: "13 h 45", visa: "OK" }],
        rendu: [{ comment: "Remise en main propre", h: "13 h 47", visa: "OK" }, { comment: "Manu a fini, outils retirés, équipe hors de la zone", h: "14 h 28", visa: "OK" }, { comment: "Cosses, puis cadenas et étiquette retirés", h: "14 h 34", visa: "OK" }, { comment: "Q1 fermé, tensions mesurées : 401 V, 400 V, 402 V", h: "14 h 45", visa: "OK" }] } },
    { id: "suivi", quand: "pendant", titre: "Suivi du chantier", court: "Le prévu, le réel, les imprévus", ic: "horloge", sert: "Le prévu et le réel, côte à côte. C'est lui qui prépare ta revue de 20 minutes.",
      regarde: ["Les écarts sont calculés et expliqués.", "Chaque aléa a une décision, prise par quelqu'un, à une heure.", "Le client est prévenu quand la fin bouge."],
      champs: [["chantier", "Chantier", 4], ["date", "Date", 2]],
      tables: [{ k: "l", titre: "Les temps", n: 7, total: true, cols: [{ k: "quoi", t: "Tâche", w: 4 }, { k: "prevu", t: "Prévu (h)", w: 1.4, type: "num" }, { k: "reel", t: "Réel (h)", w: 1.4, type: "num" }, { k: "ec", t: "Écart (h)", w: 1.4, type: "calc", calc: "ecart" }, { k: "cause", t: "Pourquoi ?", w: 4 }] }, { k: "aleas", titre: "Les aléas", n: 3, cols: [{ k: "h", t: "Heure", w: 1.2 }, { k: "quoi", t: "Ce qui s'est passé", w: 4 }, { k: "dec", t: "Ce que j'ai décidé", w: 4 }, { k: "eff", t: "Effet sur la fin", w: 1.8 }] }],
      exemple: { champs: { chantier: "Groupe de secours du dispensaire", date: "mardi 12 mai" },
        l: [{ quoi: "Prise de terre", prevu: "1,5", reel: "2,5", cause: "62 Ω au premier essai : un deuxième piquet" }, { quoi: "Chemin de câbles", prevu: "1,5", reel: "1,5", cause: "" }, { quoi: "Coffret inverseur", prevu: "2", reel: "2", cause: "" }, { quoi: "Tirage des câbles", prevu: "1", reel: "0,5", cause: "chemin bien dégagé" }, { quoi: "Coupure du tableau général", prevu: "1,5", reel: "1,25", cause: "raccordement préparé avant de couper" }, { quoi: "Essais et réception", prevu: "1", reel: "1", cause: "" }],
        aleas: [{ h: "9 h 20", quoi: "Prise de terre à 62 Ω, 30 Ω demandés", dec: "Deuxième piquet, à 3 m du premier : 27 Ω", eff: "aucun" }, { h: "12 h 30", quoi: "Le médecin demande une heure de plus", dec: "Coupure à 13 h 30 ; repérage et rangement en attendant", eff: "+ 1 h" }] } },
    { id: "autocontrole", quand: "pendant", titre: "Autocontrôle et essais", court: "Attendu, mesuré, conforme", ic: "mesure", sert: "Ce qu'on vérifie, la valeur attendue, la valeur trouvée. D'abord hors tension, puis sous tension.",
      regarde: ["La valeur attendue est écrite avant de mesurer.", "La valeur mesurée est un nombre avec son unité, pas « bon ».", "Un contrôle raté est noté, corrigé, puis refait."],
      champs: [["ouvrage", "Ouvrage contrôlé", 4], ["date", "Date", 2], ["qui", "Contrôleur", 3], ["app", "Appareil de mesure et numéro", 3]],
      tables: [{ k: "l", titre: "Les contrôles", n: 9, cols: [{ k: "quoi", t: "Point contrôlé", w: 4 }, { k: "att", t: "Attendu", w: 2 }, { k: "mes", t: "Mesuré", w: 2 }, { k: "ok", t: "Conforme", w: 1.5, type: "oui" }, { k: "rq", t: "Remarque", w: 2.4 }] }],
      exemple: { champs: { ouvrage: "Coffret inverseur et départ du groupe", date: "mardi 12 mai", qui: "moi (BR)", app: "contrôleur d'installation n° 2" },
        l: [{ quoi: "Aspect, serrages, repères", att: "conforme au folio 3", mes: "conforme", ok: "oui", rq: "" }, { quoi: "Continuité du conducteur de protection", att: "≤ 2 Ω", mes: "0,18 Ω", ok: "oui", rq: "" }, { quoi: "Isolement sous 500 V", att: "≥ 1 MΩ", mes: "210 MΩ", ok: "oui", rq: "électronique débranchée" }, { quoi: "Prise de terre", att: "≤ 30 Ω", mes: "62 Ω", ok: "non", rq: "deuxième piquet" }, { quoi: "Prise de terre, 2e mesure", att: "≤ 30 Ω", mes: "27 Ω", ok: "oui", rq: "" }, { quoi: "Tension du groupe, entre phases", att: "400 V ± 10 %", mes: "398 V", ok: "oui", rq: "" }, { quoi: "Ordre des phases, réseau et groupe", att: "1-2-3", mes: "1-2-3", ok: "oui", rq: "" }, { quoi: "Passage du réseau au groupe", att: "≤ 15 s", mes: "9 s", ok: "oui", rq: "trois essais" }] } },
    { id: "reception", quand: "apres", titre: "Procès-verbal de réception", court: "Le client accepte, avec ou sans réserve", ic: "signature", sert: "Le client accepte les travaux. Ce qui reste à faire est écrit, avec une date.",
      regarde: ["Chaque réserve a un responsable et une date limite.", "Le client a vu l'installation marcher avant de signer.", "Les documents remis sont listés."],
      champs: [["travaux", "Travaux réalisés", 6], ["client", "Client", 3], ["entreprise", "Entreprise (ton équipe)", 3], ["date", "Date de réception", 2], ["decision", "Décision : sans réserve, ou avec réserves", 4]],
      tables: [{ k: "l", titre: "Les réserves", n: 4, cols: [{ k: "quoi", t: "Réserve", w: 5 }, { k: "qui", t: "Qui la lève", w: 2 }, { k: "limite", t: "Avant le", w: 1.6 }] }, { k: "docs", titre: "Documents remis", n: 4, cols: [{ k: "quoi", t: "Document", w: 6 }, { k: "ok", t: "Remis", w: 1, type: "oui" }] }], signatures: ["Le client", "Le chargé de travaux"],
      exemple: { champs: { travaux: "Groupe électrogène de secours 30 kVA, inverseur de sources, prise de terre", client: "le dispensaire", entreprise: "BTS Électrotechnique, équipe 2", date: "mardi 12 mai", decision: "réception avec une réserve" },
        l: [{ quoi: "Capot de l'inverseur rayé pendant la pose : à remplacer", qui: "fournisseur", limite: "26 mai" }], docs: [{ quoi: "Schémas à jour (folios 1 à 5)", ok: "oui" }, { quoi: "Fiche d'autocontrôle et d'essais", ok: "oui" }, { quoi: "Notice du groupe et consignes d'entretien", ok: "oui" }] } },
    { id: "reunion", quand: "apres", titre: "Compte rendu de réunion", court: "Décidé, par qui, pour quand", ic: "equipe", sert: "Une page, envoyée le jour même : ce qu'on a décidé, qui le fait, pour quand.",
      regarde: ["On lit les décisions en dix secondes.", "Une action a toujours un nom et une date.", "Les absents sont notés, et reçoivent le compte rendu."],
      champs: [["objet", "Objet de la réunion", 4], ["date", "Date", 2], ["presents", "Présents", 3], ["absents", "Absents", 3], ["prochaine", "Prochaine réunion", 6]],
      tables: [{ k: "dec", titre: "Ce qu'on a décidé", n: 4, cols: [{ k: "sujet", t: "Sujet", w: 2 }, { k: "dec", t: "Décision", w: 6 }] }, { k: "act", titre: "Ce qu'il reste à faire", n: 4, cols: [{ k: "quoi", t: "Action", w: 5 }, { k: "qui", t: "Qui", w: 1.6 }, { k: "quand", t: "Pour quand", w: 1.6 }] }],
      exemple: { champs: { objet: "Préparer le chantier du dispensaire", date: "mardi 5 mai", presents: "toute l'équipe, l'infirmière du dispensaire", absents: "le sous-traitant (compte rendu envoyé)", prochaine: "lundi 11 mai à 13 h, sur place" },
        dec: [{ sujet: "Coupure", dec: "Mardi 12 mai, entre 12 h 30 et 14 h, 1 h 30 au plus" }, { sujet: "Groupe", dec: "Livré à 9 h devant le local, le portail sera ouvert" }, { sujet: "Déchets", dec: "Tout ce qui est démonté repart avec nous" }],
        act: [{ quoi: "Prévenir les patients de la coupure", qui: "infirmière", quand: "7 mai" }, { quoi: "Vérifier la date de validité du vérificateur de tension", qui: "Hina", quand: "8 mai" }, { quoi: "Afficher le plan d'accès au portail", qui: "Teva", quand: "11 mai" }] } }
  ],

  /* la revue individuelle : ce que la commission demande, et comment y répondre */
  REVUE: [
    ["Présente ton chantier en deux minutes.", "Le client, son besoin, l'équipe, la durée. Pas de détail technique."],
    ["Comment as-tu réparti les tâches ?", "Par les habilitations d'abord, puis par ce que chacun sait faire. Donne un exemple."],
    ["Qu'est-ce qui a changé par rapport à ton planning ?", "Montre le suivi : prévu, réel, écart. Un écart expliqué vaut mieux qu'un planning parfait."],
    ["Quel était le risque le plus grave ?", "Le danger, sa criticité, ta mesure, et comment tu as vérifié qu'elle était appliquée."],
    ["Raconte un imprévu.", "Ce qui s'est passé, ce que tu as décidé, avec qui, et l'effet sur la fin du chantier."],
    ["Comment sais-tu que l'installation est conforme ?", "Ta fiche d'essais : attendu, mesuré, conforme. Cite une norme que tu as vraiment appliquée."],
    ["Si tu refaisais ce chantier ?", "Une chose que tu garderais, une que tu changerais, et pourquoi."]
  ]
};
