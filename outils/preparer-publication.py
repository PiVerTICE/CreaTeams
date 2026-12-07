"""Prépare le dossier publication/ à glisser sur Netlify.

Usage : python3 outils/preparer-publication.py

Copie index.html, le manifeste, le service worker et les icônes, écrit les règles _headers,
et donne au cache hors ligne un nom unique (calculé sur le contenu) pour que les appareils
reçoivent la nouvelle version.
"""
import hashlib
import pathlib
import shutil

racine = pathlib.Path(__file__).resolve().parent.parent
sortie = racine / 'publication'
sortie.mkdir(exist_ok=True)
(sortie / 'icones').mkdir(exist_ok=True)

fichiers = ['index.html', 'manifest.webmanifest'] + ['icones/' + p.name for p in sorted((racine / 'icones').glob('*.png'))]
empreinte = hashlib.sha256()
for nom in fichiers:
    shutil.copyfile(racine / nom, sortie / nom)
    empreinte.update((racine / nom).read_bytes())

sw = (racine / 'sw.js').read_text(encoding='utf-8')
ancien = "const CACHE = 'chefs-equipe-dev';"
if ancien not in sw:
    raise SystemExit('Nom de cache introuvable dans sw.js')
(sortie / 'sw.js').write_text(sw.replace(ancien, "const CACHE = 'chefs-equipe-" + empreinte.hexdigest()[:12] + "';"), encoding='utf-8')

(sortie / '_headers').write_text("""# En-têtes ajoutés par Netlify à chaque page du site.
/*
  # Phase de test : la page n'apparaît pas dans les moteurs de recherche.
  X-Robots-Tag: noindex, nofollow
  # La page ne peut pas être affichée à l'intérieur d'un autre site.
  X-Frame-Options: DENY
  X-Content-Type-Options: nosniff
  Referrer-Policy: no-referrer
  # Rien n'est chargé depuis un autre site ; seuls les fichiers de l'application sont autorisés.
  Content-Security-Policy: default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'unsafe-inline'; img-src 'self' data:; manifest-src 'self'; worker-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'

# Le service worker et la page sont toujours revérifiés : les mises à jour arrivent tout de suite.
/sw.js
  Cache-Control: no-cache
/index.html
  Cache-Control: no-cache
/
  Cache-Control: no-cache
""", encoding='utf-8')

print('Dossier prêt :', sortie)
for p in sorted(sortie.rglob('*')):
    if p.is_file():
        print('  ', p.relative_to(sortie))
