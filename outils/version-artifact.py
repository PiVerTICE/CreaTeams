"""Construit la version Artifact de l'application à partir de index.html.

Usage : python3 outils/version-artifact.py <fichier de sortie>

La version Artifact :
- n'a pas d'enveloppe <!doctype>/<html>/<head>/<body> (ajoutée à la publication) ;
- met VERSION_LOCALE à false : pas de bouton Imprimer ni de téléchargement,
  bloqués dans la vue des Artifacts.
"""
import pathlib
import re
import sys

source = pathlib.Path(__file__).resolve().parent.parent / 'index.html'
texte = source.read_text(encoding='utf-8')

if texte.count('const VERSION_LOCALE = true;') != 1:
    sys.exit('Constante VERSION_LOCALE introuvable dans index.html')
texte = texte.replace('const VERSION_LOCALE = true;', 'const VERSION_LOCALE = false;')

texte = re.sub(r'<!doctype html>\s*<html lang="fr">\s*<head>\s*', '', texte, flags=re.I)
texte = re.sub(r'<meta charset="utf-8">\s*<meta name="viewport"[^>]*>\s*', '', texte)
# La page Claude a ses propres règles de sécurité : on retire celles de la page (elles bloqueraient Claude).
texte = re.sub(r'<!-- Sécurité dans la page[^>]*-->\s*<meta http-equiv="Content-Security-Policy"[^>]*>\s*', '', texte)
# L'installation et le mode hors ligne n'existent que dans la version en ligne (GitHub Pages, Netlify).
texte = re.sub(r'<link rel="(manifest|apple-touch-icon)"[^>]*>\s*', '', texte)
texte = re.sub(r'<meta name="(apple-mobile-web-app-title|mobile-web-app-capable|apple-mobile-web-app-capable)"[^>]*>\s*', '', texte)
titre = "<title>Les chefs d'équipe</title>\n"
texte = titre + texte.replace(titre, '', 1)
texte = texte.replace('</head>\n<body>\n', '', 1).replace('</body>\n</html>\n', '')

for interdit in ('<html', '<body', '</head>', 'rel="manifest"', 'apple-touch-icon', 'Content-Security-Policy'):
    if interdit in texte:
        sys.exit('Enveloppe restante : ' + interdit)

sortie = pathlib.Path(sys.argv[1])
sortie.parent.mkdir(parents=True, exist_ok=True)
sortie.write_text(texte, encoding='utf-8')
print('Version Artifact écrite :', sortie)
