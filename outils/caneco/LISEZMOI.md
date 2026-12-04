# Banc de comparaison avec Caneco BT

Le « Calcul de l'installation » de Schéma simu (`entrainements/schemas/dimensionnement.js`) et l'outil « Courts-circuits
et sélectivité » (`entrainements/schemas/protections.js`) suivent les règles de calcul de **Caneco BT** : la NF C 15-100
et le guide **FD C 15-500** (2020), tiré du rapport CENELEC TR 50480. Ce banc vérifie qu'ils trouvent **les mêmes
nombres que Caneco**, sur de vraies notes de calcul.

```
node outils/caneco/banc.js            le compte rendu, valeur par valeur
node outils/caneco/banc.js --court    le bilan seulement ; code 1 si une valeur s'écarte
```

Il faut le relancer à chaque changement du calcul (il est dans la batterie de non-régression de l'atelier).

## Les cas (`cas.js`)

Deux notes de calcul **Caneco BT 2023.4.1** (NF C 15-100 2020-2021, FD C 15-500 2020), recopiées en chiffres seulement
(les noms des affaires sont retirés) :

- une petite centrale photovoltaïque : transformateur 50 kVA (ucc 4 %, pertes 620 W, réseau HTA 500 MVA), schéma TN,
  trois câbles 5G25 ;
- une centrale photovoltaïque : transformateur 630 kVA (ucc 4 %, pertes 7 812 W), schéma TT, des câbles en parallèle
  (4 × 185 mm² aluminium, 4 × 240 et 2 × 240 mm² cuivre) et un 5G10 au bout.

Pour chaque point : Ik3 max, Ik2 max, Ik1 max, Ik2 min, Ik1 min, If, la chute de tension du câble et la longueur
maximale protégée, tels que Caneco les imprime (en texte : « 1,52 » veut dire 1,52 au centième près). Le banc compare
au chiffre affiché : **53 valeurs sur 53 identiques**. Il compare aussi trois courants admissibles (Caneco les calcule
par une formule, le site les lit dans le tableau de la norme : moins de 0,4 % d'écart).

## Ce qu'on a retrouvé dans les notes de Caneco

- Ik max : c max = 1,1 ; câbles à 20 °C (ρ0 = 18,51 mΩ·mm²/m en cuivre, 29,41 en aluminium) ; Ik3 = 1,1 × 400 / (√3 Z),
  Ik2 = 1,1 × 400 / (2 Z), Ik1 = 1,1 × 230,9 / Z(phase + neutre).
- Ik min : c min = 0,9 ; câbles chauds (ρ1 = 1,28 ρ0 en PR, 1,20 ρ0 en PVC) ; Ik2 min = 0,9 × 400 / (2 Z),
  Ik1 min = 0,9 × 230,9 / Z(phase + neutre), If = 0,9 × 230,9 / Z(phase + PE).
- Réseau HTA ramené en basse tension : ZQ = c × 420² / S"kQ, avec c = 1,1 pour les Ik max et 1 pour les Ik min ;
  XQ = 0,995 ZQ, RQ = 0,1 XQ.
- Transformateur : ZT = ucc × 420² / Sn, RT = Pcu × 420² / Sn², XT = √(ZT² − RT²) (420 V : 1,05 × 400 V) ; sans les
  pertes du constructeur, Caneco prend Pcu = 0,31 × ucc × Sn (RT = 0,31 ZT) ; couplage Dyn : la boucle phase-neutre voit
  le transformateur et les 2/3 du réseau HTA.
- Câbles : X = 0,08 mΩ/m par conducteur (divisé par le nombre de conducteurs en parallèle).
- Chute de tension : ΔU % = 100 × √3 × Ib × (R cos φ + X sin φ) / 400, avec ρ1.
- Longueur maximale protégée : la longueur où Ik min (Ik1 min avec le neutre, Ik2 min sans ; If en TN) vaut le seuil
  magnétique haut du disjoncteur (10 In en courbe C ; Isd × (1 + tolérance) pour un disjoncteur réglable).

## Les écarts connus (laissés hors du banc)

- Caneco ajoute l'**impédance du disjoncteur** quand son catalogue la donne (par exemple un NSX250 TM-D : environ
  0,25 mΩ par pôle) : ses Ik min au bout du câble sont alors de 0,7 à 1,1 % plus faibles que ceux du site.
- Une liaison protégée seulement en haute tension (temps de coupure 0,2 s) prend ρ2 = 1,6 ρ0 pour son Ik min « aval » :
  le site ne dessine pas ce cas (Q0 est toujours en basse tension, au départ du câble d'arrivée).
- Les notes de **Caneco 5** (référentiel de 2003, encore utilisé par des bureaux d'études) n'appliquent pas les mêmes
  coefficients : leurs Ik min sont différents. Ce banc ne compare qu'aux versions qui suivent le FD C 15-500 de 2020.

## Ajouter un cas

Recopier une note Caneco BT récente dans `cas.js` (la source, puis une étape par câble : longueur, section, nombre de
conducteurs en parallèle, âme, PE ; le courant d'emploi et le cos φ pour la chute de tension ; le seuil magnétique haut
pour la longueur maximale ; les valeurs imprimées, en texte), puis lancer `node outils/caneco/banc.js`.
