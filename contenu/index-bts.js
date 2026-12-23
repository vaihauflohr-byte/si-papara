/* SI Papara — sommaire des cours de BTS : FAIT PAR outils/index-bac.js, ne pas modifier à la main.
   Les vrais contenus : contenu/cours-bts1.js et contenu/cours-bts2.js, un cours par module de questions (même identifiant). */
window.SIP = window.SIP || {};
SIP.INDEX_BTS = {
    "bts1-mono": {"titre":"P, Q, S : ce qui travaille, ce qui encombre","sous":"Deux ateliers font le même travail, mais l'un tire beaucoup plus de courant. Pourquoi, et comment l'éviter.","n":15},
    "bts1-slt": {"titre":"Schémas de liaison à la terre : par où revient le courant ?","sous":"Un fil touche la carcasse d'une machine. TT, TN ou IT : le chemin du retour décide de tout.","n":13},
    "bts1-transfo": {"titre":"Le transformateur : la tension baisse, le courant monte","sous":"Il alimente la commande de toutes les machines en 24 V. Le choisir, le mesurer, le protéger.","n":14},
    "bts1-protection": {"titre":"Protéger un départ : le câble d'abord","sous":"Un câble qui chauffe met le feu. On choisit la section et le disjoncteur ensemble, puis on vérifie le court-circuit.","n":14},
    "bts1-grafcet": {"titre":"Grafcet et automate : une étape à la fois","sous":"On raconte le cycle de la machine en étapes, puis l'automate le joue. Et l'arrêt d'urgence, lui, est câblé.","n":14},
    "bts1-capteurs": {"titre":"Capteurs : du monde réel au nombre","sous":"Un niveau, une température, une vitesse. Comment l'automate les lit, et de combien il peut se tromper.","n":15},
    "bts1-habil": {"titre":"Habilitation et consignation : couper pour de bon","sous":"Le danger ne se voit pas. Les domaines, les distances, qui a le droit de faire quoi, et les cinq étapes avant de toucher.","n":16},
    "bts1-eclairage": {"titre":"Éclairage et énergie : bien voir, sans gaspiller","sous":"Combien de lumière il faut, combien de luminaires poser, ce que ça consomme, et quand la LED est remboursée.","n":15},
    "bts1-sti-dimens": {"titre":"Dimensionner une installation : du besoin au câble","sous":"Combien de puissance prévoir, quel courant, quel disjoncteur, quel câble, et combien de volts perdus en route.","n":14},
    "bts1-adm-fmd": {"titre":"Maintenance : compter les pannes pour en avoir moins","sous":"Réparer après, ou agir avant ? MTBF, MTTR, disponibilité, fiabilité : quatre nombres pour décider.","n":17},
    "bts2-tri": {"titre":"Le triphasé : trois phases, une machine","sous":"Étoile ou triangle, U ou V, le √3 au bon endroit : tout ce qu'il faut pour lire une plaque et calculer un courant.","n":14},
    "bts2-mas": {"titre":"Le moteur asynchrone : il court après le champ","sous":"Champ tournant, glissement, couple, pertes : tout se retrouve à partir de cinq nombres écrits sur la plaque.","n":13},
    "bts2-demarrage": {"titre":"Démarrer un moteur, puis régler sa vitesse","sous":"Direct, étoile-triangle, démarreur ou variateur : le bon choix évite les coups, les chutes de tension et le gaspillage.","n":16},
    "bts2-harmoniques": {"titre":"Harmoniques : le courant déformé","sous":"LED, ordinateurs et variateurs prennent le courant par à-coups. Le neutre chauffe, le facteur de puissance chute. Mesurer, reconnaître, filtrer.","n":15},
    "bts2-pompes": {"titre":"Pompes : monter l'eau là où il faut","sous":"Débit, pression, hauteur, puissance, point de fonctionnement : du réservoir vide jusqu'à la facture.","n":15},
    "bts2-reseaux": {"titre":"Réseaux et télégestion : faire parler les machines","sous":"Adresses, bus, trames, registres : lire une mesure à 40 km, sans ouvrir la porte à tout Internet.","n":15},
    "bts2-solaire": {"titre":"Solaire, batteries, recharge : produire et garder","sous":"Combien de panneaux, en combien de chaînes, quelle batterie pour la nuit, quelle borne pour la voiture.","n":15},
    "bts2-chantier": {"titre":"Conduire un chantier : la date, le prix, la sécurité","sous":"Un bateau en retard, un devis qui dérape, un risque oublié : prévoir, suivre, corriger, et garder la trace de tout.","n":15},
    "bts2-sti-levage": {"titre":"Motoriser un monte-charge : de la cabine au moteur","sous":"On part de la charge, on remonte : force, puissance, tambour, réducteur, moteur, protection. Et on pense à la descente.","n":15},
    "bts2-adm-diagnostic": {"titre":"Diagnostiquer un départ moteur : chercher dans l'ordre","sous":"Un symptôme, des hypothèses, la mesure qui tranche. Courants, résistances, isolement : que disent-ils ?","n":16}
};
