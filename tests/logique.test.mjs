// Tests automatiques de la logique des Chefs d'équipe.
// Lancement : node --test tests/   (Node 18 ou plus récent, aucune dépendance à installer)
//
// Le bloc <script id="logique"> est lu directement dans index.html : on teste exactement le code livré.

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const source = html.match(/<script id="logique">([\s\S]*?)<\/script>/);
assert.ok(source, 'bloc <script id="logique"> introuvable dans index.html');
const racine = {};
new Function('window', source[1])(racine);
const L = racine.ChefsLogique;

/* ---------- Outils ---------- */
const NOMS_13 = ['Adam', 'Alice', 'Chloé', 'Emma', 'Hugo', 'Inès', 'Jules', 'Léa', 'Louis', 'Lucas', 'Manon', 'Noah', 'Zoé'];

function classeTest(noms = NOMS_13, reglages = {}) {
  const c = L.nouvelleClasse('Test', noms);
  Object.assign(c.reglages, reglages);
  return c;
}
const idDe = (classe, nom) => classe.eleves.find((e) => e.nom === nom).id;
const regle = (classe, type, a, b) => ({ id: L.nouvelId('regle'), type, a: idDe(classe, a), b: idDe(classe, b) });

// Joue un tirage complet en retournant les cartes au hasard (ou la première).
function jouerTirage(classe, choix = 'hasard') {
  const r = L.creerTirage(classe);
  if (r.erreur) return r;
  const t = r.tirage;
  for (let garde = 0; garde < 2000; garde++) {
    if (t.phase === 'choix') {
      const cachees = t.cartes.map((c, i) => i).filter((i) => !t.cartes[i].retournee);
      const i = choix === 'premiere' ? cachees[0] : cachees[Math.floor(Math.random() * cachees.length)];
      assert.ok(L.revelerCarte(t, i), 'une carte cachée doit pouvoir être retournée');
    } else if (L.equipeSuivante(classe) === 'fin') {
      return { tirage: t, resultat: L.cloturerTirage(classe) };
    }
  }
  throw new Error('le tirage ne se termine pas');
}

function equipeDe(res) {
  const m = new Map();
  res.equipes.forEach((e, i) => [e.chefId, ...e.membresIds].forEach((id) => m.set(id, i)));
  return m;
}
const ecart = (valeurs) => Math.max(...valeurs) - Math.min(...valeurs);

/* ---------- Répartition (A3, A4, A5) ---------- */
describe('Répartition des équipes', () => {
  test('A4 : 13 élèves, taille 3 → 5 équipes de 3, 3, 3, 2, 2', () => {
    assert.deepEqual(L.calculerRepartition(13, { mode: 'taille', taille: 3 }).tailles, [3, 3, 3, 2, 2]);
  });

  test('A5 : 13 élèves, 5 équipes → 3, 3, 3, 2, 2', () => {
    assert.deepEqual(L.calculerRepartition(13, { mode: 'nombre', nombre: 5 }).tailles, [3, 3, 3, 2, 2]);
  });

  test('équilibre et minimum de deux élèves, de 2 à 40 élèves, dans les deux modes', () => {
    for (let n = 2; n <= 40; n++) {
      for (let v = 1; v <= 20; v++) {
        for (const mode of ['taille', 'nombre']) {
          const r = L.calculerRepartition(n, { mode, taille: Math.max(2, v), nombre: v });
          const somme = r.tailles.reduce((a, b) => a + b, 0);
          assert.equal(somme, n, `${n} élèves, ${mode} ${v}`);
          assert.ok(ecart(r.tailles) <= 1, `écart > 1 pour ${n} élèves, ${mode} ${v}`);
          assert.ok(Math.min(...r.tailles) >= 2, `équipe de moins de 2 pour ${n} élèves, ${mode} ${v}`);
          if (mode === 'taille' && !r.note) assert.ok(Math.max(...r.tailles) <= Math.max(2, v));
        }
      }
    }
  });

  test('taille impossible : le nombre d\'équipes est réduit et signalé', () => {
    const r = L.calculerRepartition(7, { mode: 'taille', taille: 2 });
    assert.deepEqual(r.tailles, [3, 2, 2]);
    assert.match(r.note, /au moins deux élèves/);
  });

  test('A3 : moins de deux élèves cochés → pas de tirage, message explicite', () => {
    const c = classeTest(['Adam', 'Alice', 'Chloé']);
    c.eleves.forEach((e, i) => { e.selectionne = i === 0; });
    const r = L.creerTirage(c);
    assert.match(r.erreur, /au moins deux élèves/);
    assert.equal(c.tirage, null);
  });
});

/* ---------- Tirage complet (A1, A2, A4) ---------- */
describe('Tirage', () => {
  test('chaque élève coché apparaît une seule fois, tailles respectées (300 tirages variés)', () => {
    for (let k = 0; k < 300; k++) {
      const n = 2 + (k % 30);
      const noms = Array.from({ length: n }, (_, i) => 'Élève ' + (i + 1));
      const c = classeTest(noms, { mode: k % 2 ? 'nombre' : 'taille', taille: 2 + (k % 5), nombre: 1 + (k % 7) });
      const attendu = L.calculerRepartition(n, c.reglages).tailles;
      const { resultat } = jouerTirage(c);
      const ids = resultat.equipes.flatMap((e) => [e.chefId, ...e.membresIds]);
      assert.equal(ids.length, n);
      assert.equal(new Set(ids).size, n);
      assert.deepEqual(resultat.equipes.map((e) => 1 + e.membresIds.length), attendu);
    }
  });

  test('A1 : les élèves décochés restent dans la liste, décochés, et ne participent pas', () => {
    const c = classeTest();
    for (const nom of ['Hugo', 'Léa', 'Zoé']) c.eleves.find((e) => e.nom === nom).selectionne = false;
    const { resultat } = jouerTirage(c);
    const places = equipeDe(resultat);
    for (const nom of ['Hugo', 'Léa', 'Zoé']) {
      const e = c.eleves.find((x) => x.nom === nom);
      assert.ok(e, nom + ' doit rester dans la liste');
      assert.equal(e.selectionne, false);
      assert.equal(places.has(e.id), false);
    }
    assert.equal(c.eleves.length, 13);
  });

  test('A2 : deux classes gardent des compteurs distincts', () => {
    const a = classeTest();
    const b = classeTest();
    jouerTirage(a);
    assert.equal(a.nbTirages, 1);
    assert.equal(b.nbTirages, 0);
    assert.deepEqual(b.compteurChefs, {});
    assert.deepEqual(b.compteurBinomes, {});
  });

  test('le dernier résultat et l\'historique sont enregistrés, le tirage est fermé', () => {
    const c = classeTest();
    const { resultat } = jouerTirage(c);
    assert.equal(c.tirage, null);
    assert.equal(c.dernierResultat, resultat);
    assert.equal(c.historiqueTirages[0], resultat);
    assert.equal(c.nbTirages, 1);
  });
});

/* ---------- Chefs (A6) ---------- */
describe('Rotation des chefs', () => {
  // Le cahier des charges choisit le chef parmi les élèves pas encore placés : chaque chef désigné
  // doit avoir le plus petit compteur parmi les élèves encore libres à ce moment-là.
  test('A6 : chaque chef désigné a été chef le moins souvent parmi les élèves encore libres', () => {
    const c = classeTest();
    const verifierChef = (t) => {
      const chef = t.equipes[t.courante].chef;
      const libres = [chef, ...t.cartes.map((carte) => carte.eleve)];
      const min = Math.min(...libres.map((id) => c.compteurChefs[id] || 0));
      assert.equal(c.compteurChefs[chef] || 0, min);
    };
    for (let k = 0; k < 20; k++) {
      const t = L.creerTirage(c).tirage;
      verifierChef(t);
      for (let garde = 0; garde < 500; garde++) {
        if (t.phase === 'choix') {
          const cachees = t.cartes.map((x, i) => i).filter((i) => !t.cartes[i].retournee);
          L.revelerCarte(t, cachees[Math.floor(Math.random() * cachees.length)]);
        } else if (L.equipeSuivante(c) === 'chef') verifierChef(t);
        else break;
      }
      L.cloturerTirage(c);
    }
  });

  test('A6 : sur de nombreux tirages, la responsabilité tourne (écart des compteurs limité)', () => {
    const c = classeTest();
    for (let k = 0; k < 26; k++) jouerTirage(c);
    const comptes = c.eleves.map((e) => c.compteurChefs[e.id] || 0);
    assert.equal(comptes.reduce((a, b) => a + b, 0), 26 * 5);
    assert.ok(Math.min(...comptes) >= 1, 'un élève n\'a jamais été chef : ' + comptes.join(','));
    assert.ok(ecart(comptes) <= 4, 'écart trop grand : ' + comptes.join(','));
  });

  test('A6 : un même élève n\'est jamais chef deux fois dans un tirage', () => {
    for (let k = 0; k < 50; k++) {
      const { resultat } = jouerTirage(classeTest());
      const chefs = resultat.equipes.map((e) => e.chefId);
      assert.equal(new Set(chefs).size, chefs.length);
    }
  });

  test('A6 : les égalités sont départagées au hasard (premier chef varié)', () => {
    const premiers = new Set();
    for (let k = 0; k < 80; k++) premiers.add(jouerTirage(classeTest()).resultat.equipes[0].chef);
    assert.ok(premiers.size >= 6, 'seulement ' + premiers.size + ' premiers chefs différents');
  });

  test('chef choisi à la main : les cartes sont refaites et l\'ancien chef redevient une carte', () => {
    const c = classeTest();
    const t = L.creerTirage(c).tirage;
    const ancien = t.equipes[0].chef;
    const nouveau = t.cartes[0].eleve;
    assert.ok(L.chefPossible(t, nouveau));
    L.remplacerChef(t, nouveau);
    assert.equal(t.equipes[0].chef, nouveau);
    assert.deepEqual(t.equipes[0].membres, [nouveau]);
    assert.ok(t.cartes.some((carte) => carte.eleve === ancien));
    assert.ok(!t.cartes.some((carte) => carte.eleve === nouveau));
    assert.equal(t.cartes.length, 12);
  });
});

/* ---------- Binômes et suggestions (A7) ---------- */
describe('Nouveaux binômes', () => {
  test('A7 : les cartes suggérées sont celles qui forment le moins de binômes déjà vus', () => {
    const c = classeTest();
    const t = L.creerTirage(c).tirage;
    const chef = t.equipes[0].chef;
    const [deja, nouveau] = [t.cartes[0].eleve, t.cartes[1].eleve];
    t.cartes.forEach((carte) => { if (carte.eleve !== nouveau) c.compteurBinomes[L.clePaire(chef, carte.eleve)] = 3; });
    const suggestions = L.cartesSuggerees(c);
    assert.deepEqual([...suggestions], [1]);
    // Simple préférence : une autre carte reste jouable.
    assert.equal(L.revelerCarte(t, 0), deja);
  });

  test('A7 : aucune étoile quand toutes les cartes se valent, ni quand les suggestions sont coupées', () => {
    const c = classeTest();
    L.creerTirage(c);
    assert.equal(L.cartesSuggerees(c).size, 0);
    c.reglages.suggestions = false;
    const chef = c.tirage.equipes[0].chef;
    c.compteurBinomes[L.clePaire(chef, c.tirage.cartes[0].eleve)] = 5;
    assert.equal(L.cartesSuggerees(c).size, 0);
  });

  test('les binômes d\'un tirage sont comptés une fois par paire', () => {
    const c = classeTest();
    const { resultat } = jouerTirage(c);
    const attendu = resultat.equipes.reduce((s, e) => { const n = 1 + e.membresIds.length; return s + n * (n - 1) / 2; }, 0);
    const total = Object.values(c.compteurBinomes).reduce((a, b) => a + b, 0);
    assert.equal(total, attendu);
  });
});

/* ---------- Annulation (A8) ---------- */
describe('Annuler le dernier choix', () => {
  test('A8 : l\'élève retourne dans les cartes, l\'équipe et les compteurs sont inchangés', () => {
    const c = classeTest();
    const t = L.creerTirage(c).tirage;
    const avant = JSON.stringify({ membres: t.equipes[0].membres, cartes: t.cartes, phase: t.phase });
    const compteurs = JSON.stringify([c.compteurChefs, c.compteurBinomes, c.nbTirages]);
    const eleve = L.revelerCarte(t, 3);
    assert.ok(t.equipes[0].membres.includes(eleve));
    const annule = L.annulerChoix(t);
    assert.deepEqual(annule, { index: 3, eleve });
    assert.equal(JSON.stringify({ membres: t.equipes[0].membres, cartes: t.cartes, phase: t.phase }), avant);
    assert.equal(JSON.stringify([c.compteurChefs, c.compteurBinomes, c.nbTirages]), compteurs);
  });

  test('annuler la carte qui complétait l\'équipe rouvre l\'équipe', () => {
    const c = classeTest(NOMS_13.slice(0, 4), { taille: 2 });
    const t = L.creerTirage(c).tirage;
    L.revelerCarte(t, 0);
    assert.equal(t.phase, 'complete');
    L.annulerChoix(t);
    assert.equal(t.phase, 'choix');
    assert.equal(L.annulerChoix(t), null);
  });
});

/* ---------- Règles de groupe ---------- */
describe('Règles de groupe', () => {
  test('aucune règle violée sur 300 tirages aléatoires (cartes échangées discrètement)', () => {
    for (let k = 0; k < 300; k++) {
      const c = classeTest(NOMS_13, { taille: 2 + (k % 3) });
      c.regles = [
        regle(c, 'separer', 'Hugo', 'Lucas'),
        regle(c, 'separer', 'Adam', 'Alice'),
        regle(c, 'ensemble', 'Inès', 'Léa'),
        regle(c, 'separer', 'Emma', 'Inès')
      ];
      const r = jouerTirage(c);
      assert.ok(!r.erreur, r.erreur);
      const eq = equipeDe(r.resultat);
      assert.notEqual(eq.get(idDe(c, 'Hugo')), eq.get(idDe(c, 'Lucas')));
      assert.notEqual(eq.get(idDe(c, 'Adam')), eq.get(idDe(c, 'Alice')));
      assert.equal(eq.get(idDe(c, 'Inès')), eq.get(idDe(c, 'Léa')));
      assert.notEqual(eq.get(idDe(c, 'Emma')), eq.get(idDe(c, 'Inès')));
      assert.deepEqual(L.reglesNonRespectees(c, r.resultat.equipes.map((e) => [e.chefId, ...e.membresIds])), []);
    }
  });

  test('règles contradictoires détectées', () => {
    const c = classeTest();
    c.regles = [regle(c, 'ensemble', 'Adam', 'Alice'), regle(c, 'ensemble', 'Alice', 'Chloé'), regle(c, 'separer', 'Adam', 'Chloé')];
    assert.match(L.creerTirage(c).erreur, /se contredisent/);
  });

  test('groupe « toujours ensemble » plus grand que les équipes refusé', () => {
    const c = classeTest(NOMS_13.slice(0, 12), { taille: 2 });
    c.regles = [regle(c, 'ensemble', 'Adam', 'Alice'), regle(c, 'ensemble', 'Alice', 'Chloé')];
    assert.match(L.creerTirage(c).erreur, /groupe « toujours ensemble » compte 3 élèves/);
  });

  test('séparations impossibles refusées (3 élèves à séparer, 2 équipes)', () => {
    const c = classeTest(NOMS_13.slice(0, 6), { mode: 'nombre', nombre: 2 });
    c.regles = [regle(c, 'separer', 'Adam', 'Alice'), regle(c, 'separer', 'Alice', 'Chloé'), regle(c, 'separer', 'Adam', 'Chloé')];
    assert.match(L.creerTirage(c).erreur, /ne permettent pas cette répartition/);
  });

  test('une règle touchant un élève absent est inactive', () => {
    const c = classeTest(NOMS_13, { taille: 2 });
    c.regles = [regle(c, 'ensemble', 'Adam', 'Alice'), regle(c, 'ensemble', 'Alice', 'Chloé')];
    c.eleves.find((e) => e.nom === 'Chloé').selectionne = false;
    assert.ok(!L.creerTirage(c).erreur);
  });
});

/* ---------- Élève en retard ---------- */
describe('Élève en retard', () => {
  test('devient une carte cachée quand l\'équipe la plus petite choisit encore', () => {
    const c = classeTest();
    for (const nom of ['Zoé', 'Noah']) c.eleves.find((e) => e.nom === nom).selectionne = false;
    const t = L.creerTirage(c).tirage;
    assert.deepEqual(t.tailles, [3, 3, 3, 2]);
    const zoe = idDe(c, 'Zoé');
    const place = L.placerRetardataire(c, zoe);
    assert.deepEqual(JSON.parse(JSON.stringify(place)), { equipe: 3, direct: false });
    assert.deepEqual(t.tailles, [3, 3, 3, 3]);
    assert.ok(t.cartes.some((carte) => carte.eleve === zoe && !carte.retournee));
  });

  test('rejoint directement une équipe déjà formée quand c\'est la plus petite', () => {
    const c = classeTest(NOMS_13.slice(0, 5), { mode: 'nombre', nombre: 2 });
    c.eleves.find((e) => e.nom === 'Emma').selectionne = false;
    const r = L.creerTirage(c);
    const t = r.tirage;
    while (t.phase === 'choix') L.revelerCarte(t, t.cartes.findIndex((x) => !x.retournee));
    L.equipeSuivante(c);
    while (t.phase === 'choix') L.revelerCarte(t, t.cartes.findIndex((x) => !x.retournee));
    const emma = idDe(c, 'Emma');
    const place = L.placerRetardataire(c, emma);
    assert.equal(place.direct, true);
    assert.ok(t.equipes[place.equipe].membres.includes(emma));
    assert.equal(L.equipeSuivante(c), 'fin');
    const res = L.cloturerTirage(c);
    assert.equal(res.equipes.flatMap((e) => [e.chefId, ...e.membresIds]).length, 5);
  });

  test('respecte les règles de groupe en choisissant son équipe', () => {
    for (let k = 0; k < 100; k++) {
      const c = classeTest();
      c.eleves.find((e) => e.nom === 'Zoé').selectionne = false;
      c.regles = [regle(c, 'ensemble', 'Zoé', 'Adam')];
      const t = L.creerTirage(c).tirage;
      L.revelerCarte(t, 0);
      assert.ok(L.placerRetardataire(c, idDe(c, 'Zoé')));
      while (true) {
        if (t.phase === 'choix') L.revelerCarte(t, t.cartes.findIndex((x) => !x.retournee));
        else if (L.equipeSuivante(c) === 'fin') break;
      }
      const eq = equipeDe(L.cloturerTirage(c));
      assert.equal(eq.get(idDe(c, 'Zoé')), eq.get(idDe(c, 'Adam')));
    }
  });
});

/* ---------- Rôles, correction, historique ---------- */
describe('Rôles et correction', () => {
  test('chaque rôle va au membre qui l\'a tenu le moins souvent, jamais au chef', () => {
    const c = classeTest(NOMS_13, { roles: ['secretaire', 'temps'] });
    const [a, b, d] = ['Adam', 'Alice', 'Chloé'].map((n) => idDe(c, n));
    c.compteurRoles = { secretaire: { [a]: 2, [b]: 0, [d]: 1 }, temps: { [a]: 0, [b]: 3, [d]: 5 } };
    const roles = L.attribuerRoles(c, [a, b, d]);
    assert.deepEqual(roles, { [b]: 'secretaire', [a]: 'temps' });
    const { resultat } = jouerTirage(c);
    for (const e of resultat.equipes) assert.ok(!(e.chefId in e.roles));
  });

  test('une petite équipe reçoit seulement les premiers rôles', () => {
    const c = classeTest(NOMS_13, { roles: ['secretaire', 'temps', 'materiel'] });
    assert.deepEqual(Object.values(L.attribuerRoles(c, [idDe(c, 'Adam')])), ['secretaire']);
  });

  test('corriger : échanger un chef et un membre met à jour chefs, rôles et historique', () => {
    const c = classeTest(NOMS_13, { roles: ['secretaire'] });
    const { resultat } = jouerTirage(c);
    const places = resultat.equipes.map((e) => [{ id: e.chefId, nom: e.chef }, ...e.membresIds.map((id, j) => ({ id, nom: e.membres[j] }))]);
    const chef = places[0][0];
    const membre = places[1][1];
    const roleMembre = resultat.equipes[1].roles[membre.id];
    [places[0][0], places[1][1]] = [membre, chef];
    const avantChef = c.compteurChefs[chef.id];
    const avantMembre = c.compteurChefs[membre.id] || 0;
    const nouveau = L.corrigerResultat(c, places);
    assert.equal(nouveau.corrige, true);
    assert.equal(nouveau.equipes[0].chefId, membre.id);
    assert.equal(c.compteurChefs[chef.id] || 0, avantChef - 1);
    assert.equal(c.compteurChefs[membre.id], avantMembre + 1);
    assert.equal(nouveau.equipes[1].roles[chef.id], roleMembre);
    assert.equal(c.historiqueTirages.length, 1);
    assert.equal(c.historiqueTirages[0], nouveau);
    // Les compteurs correspondent exactement à la composition corrigée.
    const total = Object.values(c.compteurBinomes).reduce((a, b) => a + b, 0);
    const attendu = nouveau.equipes.reduce((s, e) => { const n = 1 + e.membresIds.length; return s + n * (n - 1) / 2; }, 0);
    assert.equal(total, attendu);
  });

  test('l\'historique garde au plus 30 tirages, le plus récent en premier', () => {
    const c = classeTest();
    let dernier;
    for (let k = 0; k < 33; k++) dernier = jouerTirage(c).resultat;
    assert.equal(c.historiqueTirages.length, L.HISTORIQUE_MAX);
    assert.equal(c.historiqueTirages[0], dernier);
    assert.equal(c.nbTirages, 33);
  });

  test('copie texte des équipes : chef et rôles', () => {
    const c = classeTest(NOMS_13, { roles: ['porte-parole'] });
    const { resultat } = jouerTirage(c);
    const texte = L.texteEquipes(resultat);
    assert.match(texte, /^Les équipes · Test/);
    assert.equal((texte.match(/Chef : /g) || []).length, 5);
    assert.equal((texte.match(/\(Porte-parole\)/g) || []).length, 5);
  });
});

/* ---------- Données (A10, sauvegarde, migration) ---------- */
describe('Données enregistrées', () => {
  test('A10 : un aller-retour JSON (rechargement ou sauvegarde) conserve tout', () => {
    const d = L.donneesInitiales();
    const c = d.classes[0];
    c.regles = [regle(c, 'separer', 'Adam', 'Alice')];
    c.reglages.roles = ['temps'];
    c.eleves[2].selectionne = false;
    jouerTirage(c);
    jouerTirage(c);
    const relu = L.lireSauvegarde(JSON.stringify({ format: 'les-chefs-d-equipe', donnees: d }));
    assert.deepEqual(JSON.parse(JSON.stringify(relu)), JSON.parse(JSON.stringify(d)));
  });

  test('un tirage en cours survit au rechargement', () => {
    const d = L.donneesInitiales();
    const c = d.classes[0];
    const t = L.creerTirage(c).tirage;
    L.revelerCarte(t, 0);
    const relu = L.normaliser(JSON.parse(JSON.stringify(d)));
    assert.equal(relu.classes[0].tirage.equipes[0].membres.length, 2);
  });

  test('un texte qui n\'est pas une sauvegarde est refusé', () => {
    assert.equal(L.lireSauvegarde('bonjour'), null);
    assert.equal(L.lireSauvegarde('{"classes": []}'), null);
    assert.equal(L.lireSauvegarde(''), null);
  });

  test('valeurs hors limites corrigées à la lecture', () => {
    const d = L.normaliser({ classes: [{ nom: '  CM2  ', eleves: [{ nom: 'Léa' }, { nom: '' }, null], reglages: { mode: 'x', taille: -4, dos: 'inconnu', delai: 7, roles: ['temps', 'faux'] }, regles: [{ type: 'ensemble', a: 'x', b: 'y' }] }], preferences: { theme: 'violet' } });
    const c = d.classes[0];
    assert.equal(c.nom, 'CM2');
    assert.equal(c.eleves.length, 1);
    assert.deepEqual(JSON.parse(JSON.stringify(c.reglages)), { mode: 'taille', taille: 2, nombre: 4, dos: 'animaux', suggestions: true, delai: 4, roles: ['temps'], equilibrer: true });
    assert.deepEqual(c.regles, []);
    assert.equal(d.preferences.theme, 'auto');
  });

  test('migration : la sélection du dernier tirage est complétée par le groupe initial', () => {
    const c = L.extraireAncienneListe({ nom: 'CE2', groupeInitial: ['Adam', 'Alice', 'Chloé'], selection: ['Adam', 'Chloé'] });
    assert.equal(c.nom, 'CE2');
    assert.deepEqual(c.eleves.map((e) => [e.nom, e.selectionne]), [['Adam', true], ['Alice', false], ['Chloé', true]]);
    const seule = L.extraireAncienneListe({ selection: ['Emma', 'Hugo'] });
    assert.deepEqual(seule.eleves.map((e) => e.nom), ['Emma', 'Hugo']);
  });
});

/* ---------- Étiquettes à répartir ---------- */
describe('Étiquettes', () => {
  const NOMS_15 = [...NOMS_13, 'Nina', 'Sacha'];
  function etiqueter(classe, nomEtiquette, noms) {
    const etiquette = { id: L.nouvelId('etiquette'), nom: nomEtiquette };
    classe.etiquettes.push(etiquette);
    for (const nom of noms) classe.eleves.find((e) => e.nom === nom).etiquettes.push(etiquette.id);
    return etiquette.id;
  }
  const parEquipe = (classe, res, idEtiquette) => res.equipes.map((e) =>
    [e.chefId, ...e.membresIds].filter((id) => classe.eleves.find((x) => x.id === id).etiquettes.includes(idEtiquette)).length);

  test('5 élèves étiquetés, 5 équipes de 3 : exactement un par équipe (200 tirages)', () => {
    for (let k = 0; k < 200; k++) {
      const c = classeTest(NOMS_15);
      const lecteur = etiqueter(c, 'Lecteur', ['Adam', 'Alice', 'Chloé', 'Emma', 'Hugo']);
      const { resultat } = jouerTirage(c);
      assert.deepEqual(parEquipe(c, resultat, lecteur), [1, 1, 1, 1, 1]);
    }
  });

  test('deux étiquettes à la fois : chaque équipe reçoit un élève de chaque (200 tirages)', () => {
    for (let k = 0; k < 200; k++) {
      const c = classeTest(NOMS_15);
      const n1 = etiqueter(c, 'Niveau 1', ['Adam', 'Alice', 'Chloé', 'Emma', 'Hugo']);
      const n3 = etiqueter(c, 'Niveau 3', ['Inès', 'Jules', 'Léa', 'Louis', 'Lucas']);
      const { resultat } = jouerTirage(c);
      assert.deepEqual(parEquipe(c, resultat, n1), [1, 1, 1, 1, 1]);
      assert.deepEqual(parEquipe(c, resultat, n3), [1, 1, 1, 1, 1]);
    }
  });

  test('4 élèves étiquetés pour 5 équipes : jamais deux dans la même équipe', () => {
    for (let k = 0; k < 200; k++) {
      const c = classeTest();
      const id = etiqueter(c, 'Bilingue', ['Adam', 'Hugo', 'Léa', 'Zoé']);
      const { resultat } = jouerTirage(c);
      assert.ok(Math.max(...parEquipe(c, resultat, id)) <= 1);
    }
  });

  test('les règles de groupe restent prioritaires sur les étiquettes', () => {
    for (let k = 0; k < 150; k++) {
      const c = classeTest(NOMS_15);
      etiqueter(c, 'Lecteur', ['Adam', 'Alice', 'Chloé', 'Emma', 'Hugo']);
      c.regles = [regle(c, 'ensemble', 'Adam', 'Alice'), regle(c, 'separer', 'Hugo', 'Inès')];
      const { resultat } = jouerTirage(c);
      const eq = equipeDe(resultat);
      assert.equal(eq.get(idDe(c, 'Adam')), eq.get(idDe(c, 'Alice')));
      assert.notEqual(eq.get(idDe(c, 'Hugo')), eq.get(idDe(c, 'Inès')));
    }
  });

  test('étiquettes + partenaires « toujours ensemble » : répartition parfaite (cas réel, 300 tirages)', () => {
    for (let k = 0; k < 300; k++) {
      const c = classeTest(NOMS_15);
      const lecteur = etiqueter(c, 'Lecteur', ['Adam', 'Alice', 'Chloé', 'Emma', 'Hugo']);
      c.regles = [regle(c, 'separer', 'Hugo', 'Lucas'), regle(c, 'ensemble', 'Inès', 'Léa'), regle(c, 'separer', 'Adam', 'Alice'),
        regle(c, 'ensemble', 'Emma', 'Zoé'), regle(c, 'separer', 'Zoé', 'Inès')];
      const { resultat } = jouerTirage(c);
      assert.deepEqual(parEquipe(c, resultat, lecteur), [1, 1, 1, 1, 1]);
      assert.deepEqual(L.reglesNonRespectees(c, resultat.equipes.map((e) => [e.chefId, ...e.membresIds])), []);
    }
  });

  test('répartition désactivée : aucune pénalité', () => {
    const c = classeTest(NOMS_15, { equilibrer: false });
    etiqueter(c, 'Lecteur', ['Adam', 'Alice', 'Chloé', 'Emma', 'Hugo']);
    const t = L.creerTirage(c).tirage;
    assert.equal(t.equilibrer, false);
    assert.equal(L.penaliteEtiquettes(t, 0, idDe(c, 'Adam')), 0);
  });

  test('la rotation des chefs passe avant les étiquettes', () => {
    const c = classeTest(NOMS_15);
    etiqueter(c, 'Lecteur', ['Adam', 'Alice', 'Chloé', 'Emma', 'Hugo']);
    for (const e of c.eleves) c.compteurChefs[e.id] = e.nom === 'Zoé' ? 0 : 3;
    assert.equal(L.creerTirage(c).tirage.equipes[0].chef, idDe(c, 'Zoé'));
  });

  test('lecture : étiquettes inconnues retirées, noms nettoyés', () => {
    const d = L.normaliser({ classes: [{ nom: 'CM1', etiquettes: [{ id: 'e1', nom: '  Niveau   1 ' }, { nom: '' }], eleves: [{ id: 'a', nom: 'Léa', etiquettes: ['e1', 'inconnue', 'e1'] }] }] });
    const c = d.classes[0];
    assert.deepEqual(JSON.parse(JSON.stringify(c.etiquettes)), [{ id: 'e1', nom: 'Niveau 1' }]);
    assert.deepEqual(c.eleves[0].etiquettes, ['e1']);
  });
});
