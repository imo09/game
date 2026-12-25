#!/usr/bin/env python3
"""Costruisce la geometria del tabellone di Operazione Ferragosto.

Il tabellone nasce da una griglia di caselle esagonali scritta a mano (GRIGLIA).
Ogni lettera e' un luogo; i confini tra lettere diverse devono coincidere,
uno per uno, con i confini del gioco di riferimento (ATTESI). Se anche un solo
confine manca o avanza, lo script si ferma e li elenca.

Uso:  python3 costruisci.py            controlla e riscrive la geometria nella scheda
      python3 costruisci.py --prova    controlla soltanto

Servono numpy, scipy e shapely.
"""
import json
import math
import random
import re
import sys
from pathlib import Path

QUI = Path(__file__).resolve().parent
SCHEDA = QUI.parent / "index.html"

# --- 1. Griglia ------------------------------------------------------------
# Lettere minuscole e maiuscole: luoghi. "_" campagna, "." mare, "%" pineta, "#" via Ardeatina.
# Le righe dispari sono sfalsate di mezza casella verso destra (griglia esagonale).
RIGHE = [
    [("_", 41)],
    [("_", 1), ("a", 3), ("b", 4), ("c", 4), ("#", 1), ("n", 4), ("o", 5), ("t", 4), ("A", 3), ("B", 4), ("C", 3), ("D", 4), ("_", 1)],
    [("_", 1), ("a", 3), ("b", 4), ("c", 4), ("#", 1), ("n", 4), ("o", 5), ("t", 4), ("A", 3), ("B", 4), ("C", 3), ("D", 4), ("_", 1)],
    [("_", 1), ("a", 3), ("b", 4), ("c", 4), ("#", 1), ("n", 4), ("o", 5), ("t", 4), ("A", 3), ("B", 3), ("E", 4), ("D", 4), ("_", 1)],
    [("_", 1), ("d", 4), ("e", 5), ("f", 2), ("#", 1), ("p", 5), ("q", 4), ("t", 4), ("A", 3), ("B", 3), ("E", 4), ("D", 4), ("_", 1)],
    [("_", 1), ("d", 4), ("e", 5), ("f", 2), ("#", 1), ("p", 5), ("q", 4), ("t", 4), ("H", 2), ("I", 3), ("F", 6), ("D", 3), ("_", 1)],
    [("_", 1), ("d", 4), ("e", 5), ("f", 2), ("#", 1), ("p", 5), ("q", 4), ("t", 4), ("H", 2), ("I", 3), ("F", 6), ("G", 3), ("_", 1)],
    [("_", 1), ("g", 6), ("h", 5), ("#", 1), ("r", 7), ("s", 5), ("J", 1), ("H", 3), ("I", 3), ("F", 4), ("G", 4), ("_", 1)],
    [("_", 1), ("g", 6), ("h", 5), ("#", 1), ("r", 7), ("s", 5), ("J", 1), ("H", 3), ("I", 5), (".", 2), ("G", 3), (".", 2)],
    [("_", 1), ("g", 6), ("h", 5), ("#", 13), ("J", 3), ("I", 5), ("L", 2), (".", 6)],
    [("_", 1), ("i", 9), ("%", 3), ("u", 7), ("v", 5), ("J", 4), ("K", 3), ("L", 3), (".", 6)],
    [("_", 1), ("i", 9), ("%", 3), ("u", 7), ("v", 5), ("J", 4), ("K", 3), ("L", 2), (".", 7)],
    [("_", 1), ("j", 9), ("%", 3), ("u", 7), ("v", 5), ("J", 4), ("K", 2), (".", 10)],
    [("_", 1), ("j", 9), ("%", 3), ("u", 4), ("w", 7), (".", 17)],
    [("_", 1), ("k", 3), ("l", 7), ("%", 2), ("u", 4), ("w", 7), (".", 17)],
    [("_", 1), ("k", 3), ("l", 7), ("%", 2), ("x", 5), ("w", 6), (".", 7), ("M", 3), (".", 1), ("N", 3), (".", 3)],
    [("_", 1), ("k", 2), ("m", 4), ("l", 4), ("%", 2), ("x", 5), ("w", 5), (".", 8), ("M", 4), ("N", 3), (".", 3)],
    [(".", 3), ("m", 4), (".", 5), ("%", 1), (".", 1), ("y", 8), (".", 10), ("O", 4), ("P", 3), (".", 2)],
    [(".", 14), ("y", 7), (".", 3), ("z", 3), (".", 5), ("O", 4), ("P", 3), (".", 2)],
    [(".", 24), ("z", 3), (".", 6), ("O", 2), ("P", 3), (".", 3)],
    [(".", 41)],
    [(".", 41)],
]
GRIGLIA = ["".join(c * n for c, n in riga) for riga in RIGHE]
COLONNE = 41
assert all(len(r) == COLONNE for r in GRIGLIA), [len(r) for r in GRIGLIA]

# --- 2. Confini attesi -----------------------------------------------------
# Stessa rete del tabellone italiano di riferimento: 42 luoghi, 82 confini.
ZONE = {
    "smeraldo": "abcdefghi",   # 9 luoghi, +5
    "spiaggia": "jklm",        # 4 luoghi, +2
    "villini": "nopqrst",      # 7 luoghi, +5
    "piazzetta": "uvwxyz",     # 6 luoghi, +3
    "centro": "ABCDEFGHIJKL",  # 12 luoghi, +7
    "anzio": "MNOP",           # 4 luoghi, +2
}
ATTESI = """
a-b a-d b-d b-e b-c c-e c-f d-e d-g e-f e-g e-h f-h g-h g-i h-i i-j
j-k j-l k-l k-m l-m
n-o n-p o-p o-q o-t p-q p-r q-r q-s q-t r-s s-t s-J t-A t-H t-J
u-v u-w u-x v-w v-J w-x w-y x-y
A-B A-H A-I B-C B-E B-F B-I C-E C-D D-E D-F D-G E-F F-G F-I H-I H-J I-J I-K I-L J-K K-L
M-N M-O N-O N-P O-P
""".split()
# Collegamenti che non sono un confine di terra: (da, a, tipo, punto di partenza, punto di arrivo) in caselle (colonna, riga)
COLLEGAMENTI = [
    ("a", "D", "treno", None, None),
    ("c", "n", "strisce", (11.2, 2.0), (12.9, 2.0)),
    ("r", "u", "strisce", (15.5, 8.45), (15.5, 9.6)),
    ("s", "u", "strisce", (19.9, 8.45), (19.1, 9.6)),
    ("s", "v", "strisce", (22.5, 8.45), (22.5, 9.6)),
    ("l", "u", "passerella", (10.5, 14.6), (12.8, 13.6)),
    ("w", "z", "bracciata", (22.6, 16.3), (24.4, 17.7)),
    ("y", "z", "bracciata", (20.9, 18.0), (23.7, 18.5)),
    ("L", "M", "sentiero", (33.6, 11.3), (32.4, 14.7)),
]


def coppia(x, y):
    return tuple(sorted((x, y)))


def vicini(r, c):
    yield r, c - 1
    yield r, c + 1
    sposta = 0 if r % 2 == 0 else 1
    for rr in (r - 1, r + 1):
        yield rr, c - 1 + sposta
        yield rr, c + sposta


def controlla():
    trovati = set()
    for r, riga in enumerate(GRIGLIA):
        for c, ch in enumerate(riga):
            if not ch.isalpha():
                continue
            for rr, cc in vicini(r, c):
                if 0 <= rr < len(GRIGLIA) and 0 <= cc < COLONNE:
                    altro = GRIGLIA[rr][cc]
                    if altro.isalpha() and altro != ch:
                        trovati.add(coppia(ch, altro))
    attesi = {coppia(*x.split("-")) for x in ATTESI}
    legami = {coppia(a, b) for a, b, *_ in COLLEGAMENTI}
    errori = []
    for x in sorted(attesi - trovati):
        errori.append("manca il confine %s-%s" % x)
    for x in sorted(trovati - attesi):
        errori.append("confine di troppo %s-%s" % x)
    for x in sorted(legami & trovati):
        errori.append("collegamento che e' anche confine %s-%s" % x)
    lettere = {ch for riga in GRIGLIA for ch in riga if ch.isalpha()}
    in_zone = set("".join(ZONE.values()))
    if lettere != in_zone:
        errori.append("luoghi diversi tra griglia e zone: %s" % sorted(lettere ^ in_zone))
    tutti = attesi | legami
    if len(lettere) != 42 or len(tutti) != 82:
        errori.append("attesi 42 luoghi e 82 confini, trovati %d e %d" % (len(lettere), len(tutti)))
    return errori, sorted(tutti)


# --- 3. Geometria ----------------------------------------------------------
L, A = 26.0, 23.0  # larghezza e altezza di una casella


def centro(r, c):
    return ((c + 0.5 + (0.5 if r % 2 else 0.0)) * L, (r + 0.5) * A)


def punto(col, riga):
    return ((col + 0.75) * L, (riga + 0.5) * A)


def chaikin(punti, giri=2):
    for _ in range(giri):
        nuovi = []
        n = len(punti)
        for i in range(n):
            (x0, y0), (x1, y1) = punti[i], punti[(i + 1) % n]
            nuovi.append((0.75 * x0 + 0.25 * x1, 0.75 * y0 + 0.25 * y1))
            nuovi.append((0.25 * x0 + 0.75 * x1, 0.25 * y0 + 0.75 * y1))
        punti = nuovi
    return punti


def tracciato(geom):
    from shapely.geometry import MultiPolygon
    poligoni = list(geom.geoms) if isinstance(geom, MultiPolygon) else [geom]
    pezzi = []
    for p in poligoni:
        for anello in [p.exterior] + list(p.interiors):
            pt = chaikin(list(anello.coords)[:-1])
            pezzi.append("M" + "L".join("%.1f,%.1f" % q for q in pt) + "Z")
    return "".join(pezzi)


def costruisci():
    import numpy as np
    from scipy.spatial import Voronoi
    from shapely.geometry import Polygon
    from shapely.ops import polylabel, unary_union

    caso = random.Random(42)
    righe = len(GRIGLIA)
    bordo = 3
    semi, tipi = [], []
    for r in range(-bordo, righe + bordo):
        for c in range(-bordo, COLONNE + bordo):
            x, y = centro(r, c)
            dentro = 0 <= r < righe and 0 <= c < COLONNE
            ch = GRIGLIA[min(max(r, 0), righe - 1)][min(max(c, 0), COLONNE - 1)]
            if not dentro and ch not in "_.":
                ch = "_"
            semi.append((x + caso.uniform(-0.26, 0.26) * L, y + caso.uniform(-0.26, 0.26) * A))
            tipi.append(ch)
    vor = Voronoi(np.array(semi))
    celle = {}
    for i, reg in enumerate(vor.point_region):
        idx = vor.regions[reg]
        if not idx or -1 in idx:
            continue
        sx, sy = semi[i]
        vert = sorted((tuple(vor.vertices[j]) for j in idx), key=lambda v: math.atan2(v[1] - sy, v[0] - sx))
        celle.setdefault(tipi[i], []).append(Polygon(vert))

    def unione(chiavi):
        return unary_union([p for k in chiavi for p in celle.get(k, [])]).buffer(0)

    luoghi = {}
    for ch in sorted(set("".join(ZONE.values()))):
        g = unione(ch)
        assert g.geom_type == "Polygon", "il luogo %s e' spezzato in piu' parti" % ch
        e = polylabel(g, tolerance=1.0)
        luoghi[ch] = {"d": tracciato(g), "x": round(e.x, 1), "y": round(e.y, 1)}
    zone, riquadri = {}, {}
    for nome, lettere in ZONE.items():
        g = unione(lettere)
        zone[nome] = tracciato(g)
        riquadri[nome] = [round(v, 1) for v in g.bounds]
    terra = tracciato(unione([k for k in celle if k != "."]))
    pineta = tracciato(unione("%"))

    larg, alt = (COLONNE + 0.5) * L, righe * A
    xs = (12 + 0.75) * L
    ys = 9.5 * A
    strada = "M%.1f,%.1f L%.1f,%.1f Q%.1f,%.1f %.1f,%.1f L%.1f,%.1f" % (
        xs, -10, xs, ys - 30, xs, ys, xs + 30, ys, (25.1) * L, ys)
    legami = []
    for a, b, tipo, p, q in COLLEGAMENTI:
        if tipo == "treno":
            xa, xb = luoghi[a]["x"], luoghi[b]["x"]
            yt = 0.5 * A
            legami.append({"da": a, "a": b, "tipo": tipo,
                           "d": "M%.1f,%.1f V%.1f H%.1f V%.1f" % (xa, 1.15 * A, yt, xb, 1.15 * A)})
        else:
            (x0, y0), (x1, y1) = punto(*p), punto(*q)
            legami.append({"da": a, "a": b, "tipo": tipo, "d": "M%.1f,%.1f L%.1f,%.1f" % (x0, y0, x1, y1)})
    return {"larghezza": round(larg, 1), "altezza": round(alt, 1), "terra": terra, "pineta": pineta,
            "strada": strada, "luoghi": luoghi, "zone": zone, "riquadri": riquadri, "collegamenti": legami}


def main():
    errori, confini = controlla()
    if errori:
        print("\n".join(errori))
        sys.exit(1)
    print("Griglia corretta: 42 luoghi, %d confini (di cui %d collegamenti speciali)." % (len(confini), len(COLLEGAMENTI)))
    if "--prova" in sys.argv:
        return
    geo = costruisci()
    geo["confini"] = ["%s-%s" % x for x in confini]
    testo = "const GEOMETRIA = " + json.dumps(geo, ensure_ascii=False, separators=(",", ":")) + ";"
    if SCHEDA.exists():
        html = SCHEDA.read_text(encoding="utf-8")
        nuovo, n = re.subn(r"(/\*GEOMETRIA:inizio\*/).*?(/\*GEOMETRIA:fine\*/)",
                           lambda m: m.group(1) + "\n" + testo + "\n" + m.group(2), html, flags=re.S)
        if n == 1:
            SCHEDA.write_text(nuovo, encoding="utf-8")
            print("Geometria aggiornata in index.html (%d caratteri)." % len(testo))
        else:
            print("Segnaposto della geometria non trovato in index.html.")


if __name__ == "__main__":
    main()
