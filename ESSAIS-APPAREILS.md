# Essai sur les vrais appareils

Les tests automatiques (`node --test tests/logique.test.mjs`) vérifient les règles du tirage. Ils ne peuvent pas vérifier le toucher, l'écran ou le son. Cette fiche se fait en une quinzaine de minutes par appareil. Notez ✅ ou ❌, avec une remarque en cas de problème.

Appareils à essayer : **iPhone (Safari)**, **tableau interactif**, et si possible une tablette.

| Appareil | Navigateur | Date | Testé par |
| --- | --- | --- | --- |
| | | | |

## 1. Ouverture

| # | Action | Résultat attendu | iPhone | Tableau |
| --- | --- | --- | --- | --- |
| 1 | Ouvrir l'application (lien de la page publiée ou `index.html`) | La liste « Ma classe » s'affiche, rien ne dépasse sur les côtés | | |
| 2 | Faire défiler la préparation | Tous les panneaux sont lisibles, les boutons faciles à toucher | | |

## 2. Tirage au toucher

| # | Action | Résultat attendu | iPhone | Tableau |
| --- | --- | --- | --- | --- |
| 3 | « Lancer la sélection » | Les noms défilent, puis le chef apparaît avec la couronne | | |
| 4 | Toucher une carte | La carte se retourne en douceur (pas de clignotement, pas de carte vide) et le nom est lisible | | |
| 5 | Toucher rapidement deux fois la même carte | Un seul élève est ajouté | | |
| 6 | Toucher une carte pendant l'annonce du chef | Rien ne se passe tant que « C'est parti ! » n'est pas touché | | |
| 7 | « Annuler le dernier choix » | La carte se referme, l'élève disparaît de l'équipe | | |
| 8 | Laisser une équipe se compléter | Annonce « Équipe complète », puis chef suivant (ou bouton « Chef suivant » selon le réglage) | | |
| 9 | Tirage avec 25 élèves ou plus | Toutes les cartes tiennent sans défilement sur le tableau ; sur iPhone, le défilement reste fluide | | |

## 3. Plein écran

| # | Action | Résultat attendu | iPhone | Tableau |
| --- | --- | --- | --- | --- |
| 10 | Toucher « Plein écran » | Tableau : plein écran natif. iPhone : l'application remplit la page, les barres de Safari ou de Claude peuvent rester | | |
| 11 | Toucher « Quitter le plein écran » | Retour à l'affichage normal, sans décalage | | |
| 12 | Tourner l'iPhone en mode paysage pendant un tirage | Les cartes se réorganisent, rien n'est coupé | | |

## 4. Son

| # | Action | Résultat attendu | iPhone | Tableau |
| --- | --- | --- | --- | --- |
| 13 | Tirage avec le son activé (iPhone : interrupteur de sonnerie non muet) | Petits sons pour le défilement, le chef, chaque carte, l'équipe complète et la fin | | |
| 14 | Volume ressenti dans la classe | Audible sans être agressif | | |
| 15 | Bouton « Son » pendant le tirage | Le son se coupe aussitôt | | |

## 5. Résultat, copie, sauvegarde

| # | Action | Résultat attendu | iPhone | Tableau |
| --- | --- | --- | --- | --- |
| 16 | « Copier les équipes », puis coller dans Notes ou un courriel | Le texte des équipes apparaît, avec chefs et rôles | | |
| 17 | « Corriger les équipes » : toucher deux élèves, puis valider | Les deux élèves sont échangés | | |
| 18 | « Copier la sauvegarde » sur un appareil, puis « Importer » sur l'autre | La classe, les règles et l'historique apparaissent sur le second appareil | | |
| 19 | Fermer complètement le navigateur, puis rouvrir l'application | Listes, absents et historique sont toujours là | | |
| 20 | Version locale uniquement : « Imprimer » | L'aperçu montre les équipes avec la couronne du chef | | |

## 6. Confort

| # | Action | Résultat attendu | iPhone | Tableau |
| --- | --- | --- | --- | --- |
| 21 | Mode tableau activé : toucher « Plus » | Le menu s'ouvre sous le bouton et se ferme d'un toucher ailleurs | | |
| 22 | Thème sombre (réglage de l'appareil ou de Claude) | Tout reste lisible ; les cartes gardent leurs couleurs | | |
| 23 | Lisibilité des noms au fond de la classe | Les noms des cartes retournées se lisent depuis le dernier rang | | |

## Problèmes relevés

| # | Appareil | Ce qui s'est passé | Capture d'écran ? |
| --- | --- | --- | --- |
| | | | |
