#!/usr/bin/env python3
"""Génère les visuels du site (skill Canvas Design, philosophie « Trajectoire »).

Sortie dans assets/img/ :
  hero-trajectoire.png, profil-hybride.png, profil-mobilite.png, profil-force.png,
  profil-endurance.png, guide-seche.png, guide-masse.png, og-image.png
  + docs/visuels/guides-couvertures.pdf (les deux couvertures en PDF)

Outil de développement (Pillow) : il n'est jamais chargé par le site.
Lancement depuis project-hg/ : python3 outils/visuels/generer.py
Chaque image est dessinée en 3x puis réduite (anticrénelage).
"""
import math
import os
import random

from PIL import Image, ImageDraw, ImageFont

RACINE = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SORTIE = os.path.join(RACINE, "assets", "img")
POLICES = os.path.join(RACINE, ".claude", "skills", "canvas-design", "canvas-fonts")
AFFICHE = os.path.join(POLICES, "BigShoulders-Bold.ttf")
MONO = os.path.join(POLICES, "GeistMono-Regular.ttf")

# Version claire (DESIGN.md v2) : fond blanc cassé, tracés noirs, accent orange brûlé.
# BLANC garde son nom historique mais désigne l'encre des tracés (noir).
FOND = (245, 245, 243)
ORANGE = (194, 65, 12)
BLANC = (17, 17, 17)
ECHELLE = 3


def police(chemin, taille):
    return ImageFont.truetype(chemin, int(taille * ECHELLE))


class Toile:
    """Une image RGBA dessinée à l'échelle ECHELLE, avec calques translucides."""

    def __init__(self, largeur, hauteur):
        self.l, self.h = largeur, hauteur
        self.image = Image.new("RGBA", (largeur * ECHELLE, hauteur * ECHELLE), FOND + (255,))

    def calque(self):
        return Image.new("RGBA", self.image.size, (0, 0, 0, 0))

    def poser(self, calque):
        self.image = Image.alpha_composite(self.image, calque)

    def p(self, x, y):
        return (x * ECHELLE, y * ECHELLE)

    def ligne(self, points, couleur, epaisseur, opacite=255):
        calque = self.calque()
        ImageDraw.Draw(calque).line([self.p(x, y) for x, y in points], fill=couleur + (int(opacite),),
                                    width=max(1, int(epaisseur * ECHELLE)), joint="curve")
        self.poser(calque)

    def disque(self, x, y, rayon, couleur, opacite=255, contour=None):
        calque = self.calque()
        boite = [(x - rayon) * ECHELLE, (y - rayon) * ECHELLE, (x + rayon) * ECHELLE, (y + rayon) * ECHELLE]
        dessin = ImageDraw.Draw(calque)
        if contour:
            dessin.ellipse(boite, outline=couleur + (int(opacite),), width=int(contour * ECHELLE))
        else:
            dessin.ellipse(boite, fill=couleur + (int(opacite),))
        self.poser(calque)

    def rect(self, x, y, l, h, couleur, opacite=255):
        calque = self.calque()
        ImageDraw.Draw(calque).rectangle([x * ECHELLE, y * ECHELLE, (x + l) * ECHELLE, (y + h) * ECHELLE],
                                         fill=couleur + (int(opacite),))
        self.poser(calque)

    def texte(self, x, y, contenu, chemin, taille, couleur, opacite=255, ancre="la", espacement=0):
        calque = self.calque()
        dessin = ImageDraw.Draw(calque)
        f = police(chemin, taille)
        if espacement:
            # Espacement des lettres pour les petites annotations.
            curseur = x * ECHELLE
            if ancre.startswith("r"):
                # Ancrage à droite : on recule de la largeur totale espacée.
                total = sum(dessin.textlength(c, font=f) + espacement * ECHELLE for c in contenu) - espacement * ECHELLE
                curseur -= total
                ancre = "l" + ancre[1:]
            for lettre in contenu:
                dessin.text((curseur, y * ECHELLE), lettre, font=f, fill=couleur + (int(opacite),), anchor=ancre)
                curseur += dessin.textlength(lettre, font=f) + espacement * ECHELLE
        else:
            dessin.text(self.p(x, y), contenu, font=f, fill=couleur + (int(opacite),), anchor=ancre)
        self.poser(calque)

    def graduations(self, marge=40, pas=24, opacite=26):
        """Fine règle de chronométreur sur les bords haut et bas : le rythme de la mesure."""
        for i, x in enumerate(range(marge, self.l - marge + 1, pas)):
            longueur = 14 if i % 5 == 0 else 6
            self.ligne([(x, marge), (x, marge + longueur)], BLANC, 1, opacite * (2 if i % 5 == 0 else 1))
            self.ligne([(x, self.h - marge), (x, self.h - marge - longueur)], BLANC, 1, opacite * (2 if i % 5 == 0 else 1))

    def enregistrer(self, nom):
        finale = self.image.resize((self.l, self.h), Image.LANCZOS).convert("RGB")
        chemin = os.path.join(SORTIE, nom)
        finale.save(chemin, optimize=True)
        return finale


def parabole(x0, y0, x1, y1, hauteur, t):
    """Point d'un arc de saut entre (x0, y0) et (x1, y1), t de 0 à 1."""
    x = x0 + (x1 - x0) * t
    y = y0 + (y1 - y0) * t - hauteur * 4 * t * (1 - t)
    return x, y


def hero():
    """Un saut décomposé : impulsion, envol, réception."""
    t = Toile(1200, 1200)
    t.graduations()
    sol = 930
    # Ligne de sol et ses repères de pas.
    t.ligne([(80, sol), (1120, sol)], BLANC, 2, 70)
    for x in range(80, 1121, 40):
        t.ligne([(x, sol), (x, sol + (18 if x % 200 == 80 else 8))], BLANC, 1.5, 60)
    # Arcs fantômes : la même trajectoire répétée avec un léger décalage.
    for k in range(14):
        decal = k * 9
        pts = [parabole(150 + decal, sol, 1050 - decal * 0.4, sol, 610 - k * 22, i / 160) for i in range(161)]
        t.ligne(pts, BLANC, 1.2, 18 + k * 4)
    # Positions du corps : disques qui grossissent jusqu'au sommet, puis s'éteignent.
    n = 26
    for i in range(n + 1):
        u = i / n
        x, y = parabole(150, sol, 1050, sol, 610, u)
        rayon = 6 + 22 * math.sin(math.pi * u)
        opacite = 40 + 200 * math.sin(math.pi * u) ** 2
        t.disque(x, y - rayon, rayon, BLANC, opacite * 0.35, contour=1.4)
    # Le foyer : l'instant où la force sort (fin de l'impulsion).
    fx, fy = parabole(150, sol, 1050, sol, 610, 0.5)
    t.disque(fx, fy - 30, 30, ORANGE)
    t.disque(fx, fy - 30, 54, ORANGE, 120, contour=2)
    t.ligne([(fx, fy - 30), (fx, sol)], ORANGE, 2, 160)
    # Annotations de dossard.
    t.texte(150, sol + 44, "IMPULSION", MONO, 15, BLANC, 170, espacement=3)
    t.texte(fx - 40, sol + 44, "ENVOL", MONO, 15, ORANGE, 255, espacement=3)
    t.texte(960, sol + 44, "RÉCEPTION", MONO, 15, BLANC, 170, espacement=3)
    t.texte(80, 90, "PROJET HG", MONO, 14, BLANC, 150, espacement=4)
    t.texte(1120, 90, "LE MOMENT X", MONO, 14, BLANC, 150, ancre="ra")
    t.texte(80, 1150, "TRAJECTOIRE 01", MONO, 13, BLANC, 110, ancre="ls", espacement=3)
    t.enregistrer("hero-trajectoire.png")


def mot_affiche(t, mot, taille, y_base, x=70, couleur=BLANC):
    t.texte(x, y_base, mot, AFFICHE, taille, couleur, ancre="ls")


def profil_force():
    t = Toile(1200, 900)
    t.graduations()
    # Barres verticales serrées : la compression, la charge.
    base = 560
    random.seed(4)
    for i in range(46):
        x = 90 + i * 22.5
        hauteur = 120 + 300 * math.sin(i / 45 * math.pi) ** 1.6
        epaisseur = 7 + 9 * math.sin(i / 45 * math.pi)
        opacite = 60 + 140 * math.sin(i / 45 * math.pi)
        couleur = ORANGE if i == 23 else BLANC
        t.ligne([(x, base), (x, base - hauteur)], couleur, epaisseur if i != 23 else 16, 255 if i == 23 else opacite)
    t.ligne([(70, base + 18), (1130, base + 18)], BLANC, 2, 90)
    t.texte(1130, base + 52, "CHARGE · TENSION · CONTRÔLE", MONO, 14, BLANC, 150, ancre="ra")
    mot_affiche(t, "FORCE", 260, 840)
    t.enregistrer("profil-force.png")


def profil_endurance():
    t = Toile(1200, 900)
    t.graduations()
    # Une longue ligne régulière, répétée en couches : la cadence qui dure.
    for couche in range(18):
        pts = []
        for i in range(0, 1061, 4):
            x = 70 + i
            y = 300 + couche * 14 + 36 * math.sin(i / 70 + couche * 0.22) * (0.5 + couche / 36)
            pts.append((x, y))
        t.ligne(pts, BLANC, 1.4, 22 + couche * 9)
    # Repères de cadence le long de la dernière ligne.
    for i in range(0, 1061, 53):
        x = 70 + i
        y = 300 + 17 * 14 + 36 * math.sin(i / 70 + 17 * 0.22) * (0.5 + 17 / 36)
        t.disque(x, y, 3.5, BLANC, 200)
    t.disque(1130, 300 + 17 * 14 + 36 * math.sin(1060 / 70 + 17 * 0.22) * (0.5 + 17 / 36), 12, ORANGE)
    t.texte(70, 620, "CADENCE · SOUFFLE · DURÉE", MONO, 14, BLANC, 150, espacement=2)
    mot_affiche(t, "ENDURANCE", 210, 840)
    t.enregistrer("profil-endurance.png")


def profil_mobilite():
    t = Toile(1200, 900)
    t.graduations()
    # Une articulation : un pivot, un éventail d'amplitudes.
    cx, cy = 760, 520
    for i in range(37):
        angle = math.radians(200 + i * 4)
        longueur = 330 if i % 6 == 0 else 280
        x, y = cx + longueur * math.cos(angle), cy + longueur * math.sin(angle)
        t.ligne([(cx, cy), (x, y)], BLANC, 1.4, 40 + (i % 6 == 0) * 80)
    for r in range(80, 361, 40):
        calque = t.calque()
        boite = [(cx - r) * ECHELLE, (cy - r) * ECHELLE, (cx + r) * ECHELLE, (cy + r) * ECHELLE]
        ImageDraw.Draw(calque).arc(boite, 200, 344, fill=BLANC + (40 + r // 6,), width=int(1.4 * ECHELLE))
        t.poser(calque)
    # L'amplitude gagnée, en orange.
    calque = t.calque()
    r = 400
    boite = [(cx - r) * ECHELLE, (cy - r) * ECHELLE, (cx + r) * ECHELLE, (cy + r) * ECHELLE]
    ImageDraw.Draw(calque).arc(boite, 214, 330, fill=ORANGE + (255,), width=int(5 * ECHELLE))
    t.poser(calque)
    t.disque(cx, cy, 14, ORANGE)
    t.texte(70, 120, "AMPLITUDE · CONTRÔLE · AISANCE", MONO, 14, BLANC, 150, espacement=2)
    mot_affiche(t, "MOBILITÉ", 230, 840)
    t.enregistrer("profil-mobilite.png")


def profil_hybride():
    t = Toile(1200, 900)
    t.graduations()
    # Deux langages dans une seule ligne : pics de puissance puis onde longue.
    def y_de(i):
        x = i / 1060
        if x < 0.45:
            return 470 - 230 * abs(math.sin(i / 26)) ** 6 * (1 - x)
        return 470 + 50 * math.sin(i / 60)
    for couche in range(10):
        pts = [(70 + i, y_de(i) + couche * 10) for i in range(0, 1061, 2)]
        t.ligne(pts, BLANC, 1.4, 30 + couche * 18)
    # La jonction des deux qualités : le foyer.
    jx = 70 + 0.45 * 1060
    t.disque(jx, y_de(0.45 * 1060) + 90, 14, ORANGE)
    t.ligne([(jx, 160), (jx, 620)], ORANGE, 2, 180)
    t.texte(jx - 16, 150, "FORCE", MONO, 14, BLANC, 170, ancre="rs", espacement=2)
    t.texte(jx + 16, 150, "ENDURANCE", MONO, 14, BLANC, 170, ancre="ls", espacement=2)
    mot_affiche(t, "HYBRIDE", 240, 840)
    t.enregistrer("profil-hybride.png")


def couverture(nom_fichier, mot, sous_titre, dessin):
    t = Toile(900, 1200)
    t.graduations(marge=36, pas=20)
    dessin(t)
    t.texte(60, 100, "PROJET HG", MONO, 16, BLANC, 180, espacement=5)
    t.texte(840, 100, "GUIDE", MONO, 16, ORANGE, 255, ancre="ra", espacement=5)
    lignes = mot.split("\n")
    taille = 270 if len(lignes) == 1 else 190
    for rang, contenu in enumerate(reversed(lignes)):
        t.texte(56, 1010 - rang * taille * 0.86, contenu, AFFICHE, taille, BLANC, ancre="ls")
    t.texte(60, 1080, sous_titre, MONO, 17, BLANC, 190, espacement=3)
    return t.enregistrer(nom_fichier)


def dessin_seche(t):
    # Des lignes qui s'affinent et convergent : retirer le superflu, garder le tracé.
    for i in range(44):
        x_haut = 70 + i * 17.5
        x_bas = 330 + i * 5.8
        opacite = 40 + 150 * (1 - abs(i - 22) / 22)
        t.ligne([(x_haut, 180), (x_bas, 760)], BLANC, 1.3, opacite)
    t.ligne([(330 + 22 * 5.8, 180), (330 + 22 * 5.8, 760)], ORANGE, 4)
    t.disque(330 + 22 * 5.8, 760, 10, ORANGE)


def dessin_masse(t):
    # Des plaques empilées, les plus lourdes en bas : construire, couche après couche.
    y = 600
    for i in range(12):
        epaisseur = 34 - i * 2.4
        largeur = 680 - i * 40
        x = 450 - largeur / 2
        couleur = ORANGE if i == 3 else BLANC
        t.rect(x, y - epaisseur, largeur, epaisseur, couleur, 255 if i == 3 else 230 - i * 15)
        y -= epaisseur + 9


def og_image():
    t = Toile(1200, 630)
    t.graduations(marge=30, pas=20)
    sol = 520
    for k in range(8):
        pts = [parabole(640 + k * 6, sol, 1130, sol, 380 - k * 18, i / 120) for i in range(121)]
        t.ligne(pts, BLANC, 1.2, 30 + k * 14)
    fx, fy = parabole(640, sol, 1130, sol, 380, 0.5)
    t.disque(fx, fy, 20, ORANGE)
    t.ligne([(620, sol), (1150, sol)], BLANC, 2, 80)
    t.texte(60, 90, "PROJET HG", MONO, 18, BLANC, 190, espacement=5)
    t.texte(56, 300, "QUEL ATHLÈTE", AFFICHE, 120, BLANC, ancre="ls")
    t.texte(56, 420, "ES-TU ?", AFFICHE, 120, ORANGE, ancre="ls")
    t.texte(60, 540, "MUSCULATION · RUNNING · TON SPORT", MONO, 17, BLANC, 190, espacement=2)
    t.enregistrer("og-image.png")


def principal():
    os.makedirs(SORTIE, exist_ok=True)
    hero()
    profil_force()
    profil_endurance()
    profil_mobilite()
    profil_hybride()
    seche = couverture("guide-seche.png", "SÈCHE", "AFFÛTER SANS S'ÉPUISER", dessin_seche)
    masse = couverture("guide-masse.png", "PRISE DE\nMASSE", "CONSTRUIRE SÉANCE APRÈS SÉANCE", dessin_masse)
    og_image()
    pdf = os.path.join(RACINE, "docs", "visuels", "guides-couvertures.pdf")
    seche.save(pdf, save_all=True, append_images=[masse], resolution=150)
    print("Visuels générés dans", SORTIE)


if __name__ == "__main__":
    principal()
