"""Dessine les icônes PNG de l'application (sans aucune bibliothèque).

Usage : python3 outils/icones.py
Crée icones/icone-192.png, icone-512.png, icone-maskable-512.png et apple-touch-icon.png.
Le dessin reprend le logo : trois cartes et une couronne, sur fond indigo.
"""
import math
import pathlib
import struct
import zlib

INDIGO = (58, 61, 176)
ORANGE = (217, 98, 43)
BLEU = (91, 141, 239)
BLANC = (255, 255, 255)
OR = (243, 178, 0)
OR_FONCE = (122, 79, 0)


def rectangle_arrondi(x, y, l, h, r, angle=0.0, cx=None, cy=None, pas=6):
    """Polygone d'un rectangle à coins arrondis, tourné de `angle` degrés autour de (cx, cy)."""
    points = []
    coins = [(x + l - r, y + r, -90), (x + l - r, y + h - r, 0), (x + r, y + h - r, 90), (x + r, y + r, 180)]
    for ccx, ccy, depart in coins:
        for k in range(pas + 1):
            a = math.radians(depart + 90 * k / pas)
            points.append((ccx + r * math.cos(a), ccy + r * math.sin(a)))
    if angle:
        cx = x + l / 2 if cx is None else cx
        cy = y + h / 2 if cy is None else cy
        a = math.radians(angle)
        points = [(cx + (px - cx) * math.cos(a) - (py - cy) * math.sin(a),
                   cy + (px - cx) * math.sin(a) + (py - cy) * math.cos(a)) for px, py in points]
    return points


def cercle(cx, cy, r, pas=48):
    return [(cx + r * math.cos(2 * math.pi * k / pas), cy + r * math.sin(2 * math.pi * k / pas)) for k in range(pas)]


def dessiner(taille, echelle, fond_plein=True):
    """Rend l'icône en sur-échantillonnage 4×4 puis réduit. Coordonnées du dessin : 0 à 64."""
    ss = 4
    n = taille * ss
    image = bytearray(bytes(INDIGO) * (n * n)) if fond_plein else bytearray(n * n * 3)

    def remplir(polygone, couleur):
        # Transformation : centre du dessin (32, 30) au centre de l'image, à l'échelle demandée.
        pts = [((px - 32) * echelle + 32, (py - 30) * echelle + 32) for px, py in polygone]
        pts = [(px * n / 64, py * n / 64) for px, py in pts]
        ymin = max(0, int(min(p[1] for p in pts)))
        ymax = min(n - 1, int(max(p[1] for p in pts)) + 1)
        aretes = list(zip(pts, pts[1:] + pts[:1]))
        for y in range(ymin, ymax + 1):
            yc = y + 0.5
            xs = []
            for (x1, y1), (x2, y2) in aretes:
                if (y1 <= yc < y2) or (y2 <= yc < y1):
                    xs.append(x1 + (yc - y1) * (x2 - x1) / (y2 - y1))
            xs.sort()
            for k in range(0, len(xs) - 1, 2):
                debut = max(0, int(math.ceil(xs[k] - 0.5)))
                fin = min(n - 1, int(math.floor(xs[k + 1] - 0.5)))
                if fin >= debut:
                    image[(y * n + debut) * 3:(y * n + fin + 1) * 3] = bytes(couleur) * (fin - debut + 1)

    remplir(rectangle_arrondi(5, 25, 20, 28, 4, -13, 15, 39), ORANGE)
    remplir(rectangle_arrondi(39, 25, 20, 28, 4, 13, 49, 39), BLEU)
    remplir(rectangle_arrondi(21, 21, 22, 32, 4), BLANC)
    remplir(cercle(32, 37, 5), INDIGO)
    couronne = [(22, 17), (20, 5), (27, 10), (32, 2), (37, 10), (44, 5), (42, 17)]
    contour = [((px - 32) * 1.12 + 32, (py - 10) * 1.12 + 10) for px, py in couronne]
    remplir(contour, OR_FONCE)
    remplir(couronne, OR)

    # Réduction 4×4 → 1 pixel.
    sortie = bytearray(taille * taille * 3)
    for y in range(taille):
        for x in range(taille):
            r = g = b = 0
            for dy in range(ss):
                ligne = ((y * ss + dy) * n + x * ss) * 3
                for dx in range(ss):
                    i = ligne + dx * 3
                    r += image[i]; g += image[i + 1]; b += image[i + 2]
            o = (y * taille + x) * 3
            sortie[o] = r // 16; sortie[o + 1] = g // 16; sortie[o + 2] = b // 16
    return sortie


def ecrire_png(chemin, taille, pixels):
    lignes = b''.join(b'\x00' + bytes(pixels[y * taille * 3:(y + 1) * taille * 3]) for y in range(taille))

    def bloc(type_, donnees):
        return struct.pack('>I', len(donnees)) + type_ + donnees + struct.pack('>I', zlib.crc32(type_ + donnees) & 0xffffffff)

    png = b'\x89PNG\r\n\x1a\n' + bloc(b'IHDR', struct.pack('>IIBBBBB', taille, taille, 8, 2, 0, 0, 0)) \
        + bloc(b'IDAT', zlib.compress(lignes, 9)) + bloc(b'IEND', b'')
    chemin.write_bytes(png)


dossier = pathlib.Path(__file__).resolve().parent.parent / 'icones'
dossier.mkdir(exist_ok=True)
# Icônes « any » : dessin large. « maskable » et Apple : dessin réduit, car le système rogne les bords.
for nom, taille, echelle in [('icone-192.png', 192, 0.82), ('icone-512.png', 512, 0.82),
                             ('icone-maskable-512.png', 512, 0.62), ('apple-touch-icon.png', 180, 0.72)]:
    ecrire_png(dossier / nom, taille, dessiner(taille, echelle))
    print('écrit :', dossier / nom)
