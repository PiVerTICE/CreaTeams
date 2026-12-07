// Service worker : garde une copie de l'application pour l'utiliser sans Internet.
// La page est toujours demandée au réseau d'abord (pour recevoir les mises à jour),
// et la copie n'est utilisée que hors ligne. Aucune donnée d'élève ne passe ici :
// les listes restent dans le stockage du navigateur.
const CACHE = 'chefs-equipe-dev'; // remplacé à la publication par une version unique
const FICHIERS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './icones/icone-192.png',
  './icones/icone-512.png',
  './icones/icone-maskable-512.png',
  './icones/apple-touch-icon.png'
];

self.addEventListener('install', (evenement) => {
  evenement.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(FICHIERS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (evenement) => {
  evenement.waitUntil(
    caches.keys()
      .then((cles) => Promise.all(cles.filter((cle) => cle !== CACHE).map((cle) => caches.delete(cle))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (evenement) => {
  const requete = evenement.request;
  if (requete.method !== 'GET' || new URL(requete.url).origin !== self.location.origin) return;
  if (requete.mode === 'navigate') {
    evenement.respondWith(
      fetch(requete)
        .then((reponse) => {
          if (reponse.ok) {
            const copie = reponse.clone();
            caches.open(CACHE).then((cache) => cache.put('./index.html', copie));
          }
          return reponse;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }
  evenement.respondWith(caches.match(requete).then((trouve) => trouve || fetch(requete)));
});
