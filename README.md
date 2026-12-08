# CreaTeams

**Des équipes au hasard, choisies carte par carte.**

CreaTeams forme des équipes devant la classe, sur un tableau interactif, un ordinateur ou une tablette. L'outil désigne un chef d'équipe, qui choisit des cartes face cachée pour découvrir ses coéquipiers. Le hasard reste visible et accepté, et le tirage devient un petit moment de suspense partagé.

👉 **Essayer l'application : https://pivertice.github.io/CreaTeams/**

Gratuit, sans compte, sans publicité. Aucune donnée ne quitte l'appareil : les listes d'élèves restent dans le navigateur.

| Le chef est désigné | Il découvre ses coéquipiers | Les équipes sont prêtes |
| --- | --- | --- |
| ![Désignation du chef d'équipe](captures/chef.jpg) | ![Cartes retournées une à une](captures/cartes.jpg) | ![Équipes terminées](captures/equipes.jpg) |

## Fonctions principales

- **Plusieurs classes**, avec les absents décochés en un geste.
- **Deux façons de répartir** : par taille d'équipe ou par nombre d'équipes, toujours équilibrées (jamais plus d'un élève d'écart).
- **Des chefs qui tournent** : l'outil privilégie les élèves qui ont été chefs le moins souvent. On peut aussi choisir le chef à la main.
- **Des équipes qui se renouvellent** : des repères discrets signalent les cartes qui évitent de reformer les mêmes binômes, et un tableau « qui a travaillé avec qui » aide à varier les groupes.
- **Composition des équipes** : des règles (« toujours ensemble », « jamais ensemble ») et des étiquettes pour équilibrer les profils, respectées discrètement pendant le tirage.
- **Rôles tournants** (secrétaire, porte-parole, gardien du temps…) attribués aux membres.
- **Dans le feu de l'action** : annuler le dernier choix, ajouter un élève en retard, corriger les équipes à la fin (avec une animation d'échange).
- **Pour la classe** : plein écran et mode immersif sur iPhone, mode tableau, sons, cinq dos de cartes, thème sombre.
- **Après le tirage** : copier ou imprimer les équipes, historique des tirages, sauvegarde et restauration des données.
- **Application installable**, qui fonctionne ensuite sans Internet.

## Comment c'est fait

Tout tient dans un seul fichier, `index.html` (HTML, CSS et JavaScript), sans dépendance ni connexion réseau. Les illustrations des cartes sont des dessins SVG originaux intégrés au fichier. Les sons sont synthétisés par le navigateur : aucun fichier audio. La logique du tirage est vérifiée par des tests automatiques avant chaque publication.

## Ouvrir l'application

- **Le plus simple** : double-cliquer sur `index.html`. Elle s'ouvre dans le navigateur et fonctionne hors ligne.
- **Avec un petit serveur local** (utile pour la tester sur une tablette du même réseau) :

  ```bash
  cd "chefs-d-equipe" && python3 -m http.server 8000
  ```

  puis ouvrir `http://localhost:8000`.

## Version Artifact

La page publiée sur claude.ai est construite à partir de `index.html` par :

```bash
python3 outils/version-artifact.py chemin/vers/createams.html
```

Elle masque l'impression et le téléchargement, bloqués dans cette vue. « Copier les équipes » et « Copier la sauvegarde » les remplacent.

## Application installable et hors ligne

En ligne (GitHub Pages ou Netlify), l'application peut s'installer comme une application à part entière : sur iPhone ou iPad, avec Partager › Sur l'écran d'accueil de Safari ; sur ordinateur ou Android, avec le bouton du panneau « Affichage et son » ou l'icône de la barre d'adresse. Elle fonctionne ensuite sans Internet. Fichiers concernés :

- `manifest.webmanifest` : le nom, les couleurs et les icônes ;
- `icones/` : les icônes PNG, dessinées par `python3 outils/icones.py` ;
- `sw.js` : le service worker. La page est toujours demandée au réseau d'abord, ce qui apporte les mises à jour, et la copie n'est utilisée que hors ligne. Il ne reçoit aucune donnée d'élève.

Dans un fichier ouvert directement et dans la page Claude, ces fonctions sont simplement absentes.

## Publier sur GitHub Pages (publication principale)

Le code est dans le dépôt `PiVerTICE/CreaTeams`. L'application est en ligne sur https://pivertice.github.io/CreaTeams/.

À chaque envoi sur la branche `main`, le workflow `.github/workflows/pages.yml` :

1. lance les tests automatiques ; si un test échoue, rien n'est publié ;
2. prépare le dossier `publication/` avec `outils/preparer-publication.py` ;
3. le met en ligne.

GitHub Pages ne permet pas d'en-têtes de sécurité : les règles sont donc dans la page elle-même, par des balises `<meta>` en haut d'`index.html`. Rien n'est chargé depuis un autre site, et la page n'est pas proposée aux moteurs de recherche pendant la phase de test. Pour la rendre trouvable, il suffit de retirer la ligne `robots`. Seule l'interdiction d'afficher la page dans un autre site ne peut pas être reprise.

Le dossier `publication/` est produit à chaque publication : il n'est pas enregistré dans le dépôt (voir `.gitignore`).

## Publier sur Netlify (facultatif)

Le dossier `publication/` contient tout ce qu'il faut déposer. On le prépare, ou on le met à jour, avec :

```bash
python3 outils/preparer-publication.py
```

Le script copie `index.html` (la version complète, avec l'impression et le téléchargement), le manifeste, les icônes et `sw.js`. Il donne au cache hors ligne un nom qui change à chaque nouvelle version. Il écrit aussi `_headers`, les règles de sécurité de Netlify : la page n'est pas proposée aux moteurs de recherche, ne peut pas être intégrée dans un autre site, et rien n'est chargé depuis l'extérieur.

1. Ouvrir https://app.netlify.com/drop et y glisser le dossier `publication`.
2. Netlify donne une adresse du type `nom-au-hasard.netlify.app`. Pour la garder, il faut un compte Netlify gratuit.
3. Pour une adresse plus lisible, aller dans *Site configuration › Change site name*, par exemple `createams-essai.netlify.app`.

**Mise à jour** : relancer `python3 outils/preparer-publication.py`. Ensuite, dans Netlify, ouvrir l'onglet *Deploys* du site et y glisser de nouveau le dossier `publication`. L'adresse reste la même. Les listes des testeurs sont conservées, car elles sont dans leur navigateur et non sur Netlify.

## Publier ailleurs (facultatif)

Le fichier `index.html` suffit. Il peut être déposé tel quel sur n'importe quel hébergement de pages statiques :

- **Netlify Drop** : glisser le dossier sur https://app.netlify.com/drop ;
- **Vercel** : `npx vercel` depuis ce dossier.

Les noms des élèves ne sont jamais envoyés au serveur : même en ligne, ils restent dans le navigateur de chaque appareil.

## Données

| Donnée | Portée |
| --- | --- |
| Classes et listes complètes | navigateur |
| Règles de groupe (toujours ensemble, jamais ensemble) | classe |
| Étiquettes et élèves étiquetés | classe |
| Compteur des rôles | classe, rôle et élève |
| Liste des 30 derniers tirages | classe |
| Son, thème, mode tableau | navigateur (toutes les classes) |
| Élèves cochés ou décochés | classe |
| Réglages (mode, valeur, dos des cartes, suggestions, délai, rôles) | classe |
| Compteur de chefs | classe et élève |
| Compteur des binômes | classe et paire d'élèves |
| Tirage en cours et dernier résultat | classe |

Tout est enregistré dans le `localStorage` du navigateur, sous la clé `chefsEquipe.donnees.v1`. Effacer les données de navigation supprime les listes, qui ne se synchronisent pas entre appareils. La clé, le format des sauvegardes (`les-chefs-d-equipe`) et le nom du dossier gardent l'ancien nom de l'application (« Les chefs d'équipe ») : les classes déjà enregistrées et les anciennes sauvegardes restent ainsi lisibles.

### Sauvegarde et transfert entre appareils

Le panneau « Sauvegarde » de la préparation propose :

- **Copier la sauvegarde** : copie toutes les classes, règles et historiques sous forme de texte. Si la copie automatique est bloquée, le texte s'affiche déjà sélectionné, pour le copier soi-même.
- **Télécharger le fichier** (version locale uniquement) : enregistre la même sauvegarde dans un fichier `.json`.
- **Importer une sauvegarde** : on colle le texte ou on choisit le fichier. « Ajouter les classes » garde les classes existantes : une classe de même nom reçoit « (importée) ». « Remplacer tout » efface d'abord les classes du navigateur.

Un tirage en cours n'est jamais inclus dans la sauvegarde.

Au premier lancement, l'application cherche les données d'une ancienne version dans le navigateur. Si elle n'en trouve que la sélection du dernier tirage, elle y ajoute les noms du groupe initial pour les retrouver tous.

## Règles appliquées

- **Répartition** : en « Taille des équipes », le nombre d'équipes est `⌈élèves / taille⌉`. En « Nombre d'équipes », il est limité à `⌊élèves / 2⌋`. Les tailles ne diffèrent jamais de plus d'un élève (13 élèves, taille 3 : 3, 3, 3, 2, 2). Une équipe compte toujours au moins deux élèves : si la taille demandée créerait une équipe d'un seul élève, le nombre d'équipes est réduit et un message l'indique.
- **Chefs** : chaque chef est tiré parmi les élèves sans équipe qui ont été chefs le moins souvent ; les égalités se départagent au hasard (`crypto.getRandomValues`).
- **Nouveaux binômes** : une étoile dorée marque les cartes qui forment le moins de binômes déjà vus avec l'équipe en cours. Ce n'est qu'une suggestion : aucune carte n'est bloquée, et aucune étoile ne s'affiche quand toutes les cartes se valent.
- **Historique** : les compteurs ne sont mis à jour qu'à la fin d'un tirage complet. Arrêter un tirage ou annuler un choix ne les modifie donc jamais.
- **Page « Composition des équipes »** : on l'ouvre depuis la préparation, qui n'en affiche qu'un résumé. Elle regroupe les étiquettes et les règles de groupe, réglages qu'on fait rarement.
- **Étiquettes à répartir** (8 au plus par classe) : par exemple « Lecteur », « Niveau 1 » ou « Bilingue ». On les coche par élève dans un tableau. Pour chaque étiquette, l'application vise dans chaque équipe un nombre d'élèves proportionnel à la taille de l'équipe. Pendant le tirage :
  - les cartes révèlent discrètement l'élève qui garde une répartition parfaite possible, en tenant compte des règles de groupe et des partenaires « toujours ensemble » ;
  - si aucune répartition parfaite n'existe, elles s'en approchent le plus possible ;
  - la rotation des chefs reste prioritaire ;
  - le résultat affiche, pour chaque équipe, le nombre d'élèves de chaque étiquette (« Lecteur ×1 »).
- **Règles de groupe** : pour chaque classe, on peut indiquer qu'un élève ne doit « jamais » ou « toujours » être avec un autre. Une règle qui touche un élève absent est inactive. Avant le lancement, l'application vérifie qu'une répartition respectant toutes les règles existe. Elle signale aussi les règles contradictoires et un groupe « toujours ensemble » plus grand que les équipes. Pendant le tirage :
  - le chef désigné est toujours compatible avec la suite du tirage ;
  - si la carte touchée cache un élève qui ne peut pas rejoindre l'équipe, son contenu est échangé avec celui d'une autre carte encore cachée et compatible, ce qui est invisible pour la classe ;
  - les étoiles de suggestion ne marquent que des cartes compatibles.
- **Chef choisi à la main** : tant que le chef n'a retourné aucune carte, « Choisir un autre chef » (dans l'annonce) ou « Changer de chef » (dans le bandeau) permet de désigner un autre élève. La liste ne propose que les élèves compatibles avec les règles de groupe, et ce chef compte dans l'historique.
- **Passage au chef suivant** : réglable par classe. Il peut être automatique après 3, 4, 6 ou 10 secondes, ou se faire au toucher avec le bouton « Chef suivant ».
- **Élève en retard** : pendant le tirage, on choisit un élève décoché ou on tape un nouveau prénom. L'élève rejoint l'équipe la plus petite, en priorité une équipe qui choisit encore ses camarades : il devient alors une carte cachée, et les cartes cachées sont remélangées pour ne pas le trahir. Sinon, il est ajouté directement à une équipe déjà formée. Les règles de groupe restent respectées, et l'élève est recoché dans la liste.
- **Rôles tournants** (facultatifs) : Secrétaire, Gardien du temps, Porte-parole, Responsable du matériel, Médiateur. À la fin du tirage, chaque rôle coché va au membre, chef exclu, qui l'a tenu le moins souvent ; le hasard départage les égalités. Une petite équipe ne reçoit que les premiers rôles. Les rôles apparaissent dans le résultat, la copie, l'impression et l'historique.
- **Corriger les équipes** (avec animation) : sur le résultat, on touche deux élèves pour les échanger. L'élève placé à côté de la couronne devient chef, et les rôles restent attachés à leur place. Une alerte signale une règle de groupe non respectée, sans bloquer la correction. À la validation, l'ancienne composition est retirée des compteurs et la nouvelle est ajoutée. Lors d'un échange, les deux prénoms traversent l'écran en se croisant, puis leurs places restent surlignées. Si l'appareil demande de réduire les animations, seul le surlignage reste.
- **Historique** : le bouton « Voir l'historique » montre un tableau croisé « Qui a déjà travaillé avec qui » ; une case vide indique une association qui n'a jamais eu lieu. Il montre aussi, pour chaque élève, combien de fois il a été chef et a tenu chaque rôle. On y trouve aussi les binômes les plus fréquents et les 30 derniers tirages, avec la mention « corrigé » s'il y a lieu.
- **Sons** (activés par défaut, à couper dans « Affichage et son » ou par le bouton du tirage) : défilement des noms, désignation du chef, carte retournée, équipe complète, annulation et fanfare finale. Les navigateurs n'autorisent le son qu'après un premier toucher ou clic sur la page.
- **Dos de cartes** : animaux, objets, espace, saisons et formes géométriques, chacun avec six illustrations et ses propres noms d'équipes.
- **Mode tableau** : pendant le tirage, la barre ne garde que « Annuler le dernier choix », « Plein écran » et « Plus ». Le menu « Plus » regroupe Afficher les équipes, Élève en retard, Son, Afficher toutes les commandes et Arrêter. Échap ou un toucher ailleurs le ferme.
- **Thème sombre** : toutes les couleurs passent par des variables. Dans la version locale, on choisit Automatique (réglage de l'appareil), Clair ou Sombre. Dans la version Artifact, le thème suit celui de Claude. Les cartes gardent leurs couleurs de cartes à jouer.
- **Copier les équipes** : le résultat et le « Dernier tirage » se copient en texte (équipes, chef, membres), prêt à coller dans un document ou un message.
- **Annulation** : « Annuler le dernier choix » (ou Ctrl/Cmd + Z) reste disponible jusqu'au passage au chef suivant, y compris pendant le compte à rebours de 4 secondes affiché quand une équipe est complète.
- **Plein écran** : l'application essaie d'abord le plein écran natif. S'il est absent ou refusé (iPhone, vue intégrée), elle passe en mode immersif CSS, qui remplit toute la zone visible de la page. Échap ferme ce mode.

## Tests automatiques

La logique (répartition, tirage, règles de groupe, rôles, historique, sauvegarde) se trouve dans le bloc `<script id="logique">` de `index.html`. Ce bloc n'accède ni à la page ni au stockage. Les tests le lisent directement dans `index.html` : ils vérifient donc exactement le code livré.

```bash
node --test tests/logique.test.mjs
```

Il faut Node 18 ou plus récent, sans aucune dépendance à installer. Les 45 tests couvrent :

- **A1 à A8 et A10** : la répartition (avec un balayage de 2 à 40 élèves), les élèves décochés, les classes distinctes et la rotation des chefs. Ils vérifient aussi les binômes suggérés sans blocage, l'annulation et l'aller-retour des données.
- **Règles de groupe** : aucune violation sur 300 tirages aléatoires, ainsi que les contradictions et les répartitions impossibles.
- **Étiquettes** : une ou deux étiquettes réparties parfaitement, aussi avec des règles de groupe et des partenaires « toujours ensemble » (cas réel qui échouait dans 2 % des tirages avant correction). Les règles et la rotation des chefs restent prioritaires.
- **Le reste** : élève en retard, rôles, correction des équipes, limite de l'historique, copie texte, valeurs corrompues et migration d'une ancienne version.

Les tirages étant aléatoires, la série a été lancée 15 fois de suite sans échec.

Le plein écran (A9), le toucher, le son et l'impression se vérifient sur les appareils, avec la fiche [ESSAIS-APPAREILS.md](ESSAIS-APPAREILS.md).

## Vérification (section 7 du cahier des charges)

| ID | Résultat |
| --- | --- |
| A1 | Les élèves décochés restent dans la liste, toujours décochés, après le tirage et après un rechargement. |
| A2 | Une classe créée par copie garde sa liste, sa sélection, ses réglages et ses historiques à part. |
| A3 | Avec moins de deux élèves cochés, le tirage ne démarre pas et le message « Cochez au moins deux élèves… » s'affiche. |
| A4 | 13 élèves avec une taille de 3 : 5 équipes de 3, 3, 3, 2, 2 ; chaque élève apparaît une seule fois. |
| A5 | 13 élèves pour 5 équipes : 3, 3, 3, 2, 2. Un balayage automatique de 2 à 40 élèves, dans les deux modes, n'a trouvé aucun écart supérieur à un élève ni aucune équipe de moins de deux. |
| A6 | Sur quatre tirages, les élèves jamais chefs passent en priorité ; les égalités sont tirées au hasard. |
| A7 | Les étoiles apparaissent dès le deuxième tirage, et le choix d'une carte non signalée reste possible. |
| A8 | Après une annulation, l'élève retourne dans les cartes, l'équipe retrouve son état précédent et les compteurs ne changent pas. |
| A9 | Le bouton bascule entre « Plein écran » et « Quitter le plein écran ». En émulation iPhone, le mode immersif remplit la zone de la page (812 px sur 812 px). |
| A10 | Après un rechargement, les listes, les historiques et le dernier tirage sont conservés, et la page imprimée présente les équipes avec leurs chefs. |

Confort et ambiance, testés :
- le thème sombre s'applique au fond, aux panneaux et aux champs ;
- les cinq dos de cartes sont proposés et le dos « espace » s'affiche au tirage ;
- le mode tableau réduit la barre à trois boutons, le menu « Plus » prend le focus et se ferme avec Échap ;
- les sons ne produisent aucune erreur dans la console. Leur rendu sonore n'a pas pu être écouté pendant les tests.

Améliorations de classe, testées sur un tirage avec des règles actives :
- le chef choisi à la main remplace le chef tiré, et les cartes sont refaites ;
- Nina, ajoutée en retard, devient une carte cachée et la dernière équipe passe de 2 à 3 élèves ;
- en mode « au toucher », le tirage attend toujours après 5,5 secondes ;
- chaque équipe reçoit un Secrétaire et un Porte-parole ;
- une correction (échange d'un chef et d'un membre) ajuste les compteurs de chefs et de rôles des deux élèves et signale la règle « toujours ensemble » enfreinte pendant l'essai ;
- l'historique affiche le tableau, les binômes fréquents et le tirage marqué « corrigé ».

Règles de groupe : la logique répond correctement aux cas impossibles (groupe trop grand, élèves à séparer plus nombreux que les équipes, état partiel sans issue). Avec cinq règles et des cartes choisies au hasard, aucune règle n'a été violée sur huit tirages ; 15 cartes sur 80 ont été échangées discrètement. Sauvegarde : l'aller-retour (copie puis import) restitue les classes, les règles et les compteurs. Un texte invalide est refusé avec un message.

Ces scénarios ont été testés dans Chromium (bureau et émulation iPhone). Ils restent à confirmer sur un vrai iPhone (Safari) et sur un tableau interactif.
