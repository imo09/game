#!/usr/bin/env python3
"""Costruisce il tabellone di Operazione Ferragosto come file a parte.

La piantina nasce da una griglia di caselle esagonali scritta a mano (RIGHE).
Ogni lettera e' un luogo: i confini tra lettere diverse, piu' i passaggi speciali,
devono coincidere uno per uno con la rete del gioco di riferimento (ATTESI).
Se un confine manca o avanza lo script si ferma e lo elenca.

Uso:  python3 costruisci.py           controlla e scrive tabellone.svg e tabellone.html
      python3 costruisci.py --prova   controlla soltanto

Servono numpy, scipy e shapely (2.1 o successivo).
"""
import base64
import math
import random
import sys
from pathlib import Path

QUI = Path(__file__).resolve().parent
sys.path.insert(0, str(QUI))
import icone  # noqa: E402

VERSIONE = "v0.2"

# --- 1. Griglia ------------------------------------------------------------
# "_" campagna, "." mare, "%" pineta e bosco, "~" fosso, "=" scarpata del lungomare, "#" via Ardeatina.
# Le righe dispari sono sfalsate di mezza casella verso destra.
RIGHE = [
    [("_", 50)], [("_", 50)], [("_", 50)],
    [("_", 9), ("o", 13), ("t", 7), ("A", 4), ("B", 5), ("C", 6), ("D", 6)],
    [("_", 9), ("o", 13), ("t", 7), ("A", 4), ("B", 5), ("C", 6), ("D", 6)],
    [("_", 9), ("o", 13), ("t", 7), ("A", 4), ("B", 4), ("E", 7), ("D", 6)],
    [("_", 9), ("n", 6), ("p", 5), ("q", 5), ("t", 4), ("A", 4), ("B", 4), ("E", 7), ("D", 6)],
    [("_", 9), ("n", 6), ("p", 5), ("q", 5), ("t", 4), ("H", 3), ("I", 4), ("F", 9), ("D", 5)],
    [("_", 9), ("n", 6), ("p", 3), ("r", 4), ("s", 6), ("t", 1), ("H", 3), ("I", 4), ("F", 9), ("G", 5)],
    [("_", 9), ("n", 6), ("p", 3), ("r", 4), ("s", 6), ("J", 1), ("H", 4), ("I", 4), ("F", 6), ("G", 7)],
    [("_", 9), ("n", 6), ("p", 3), ("r", 4), ("s", 6), ("J", 1), ("H", 4), ("I", 6), ("%", 3), ("G", 5), ("%", 3)],
    [("#", 28), ("J", 3), ("I", 8), ("%", 11)],
    [("_", 3), ("a", 4), ("b", 4), ("c", 4), ("%", 2), ("u", 8), ("v", 3), ("J", 4), ("I", 8), ("%", 10)],
    [("_", 3), ("a", 4), ("b", 4), ("c", 4), ("%", 2), ("u", 8), ("v", 3), ("J", 4), ("I", 8), ("%", 10)],
    [("_", 3), ("a", 4), ("b", 4), ("c", 4), ("%", 2), ("u", 8), ("v", 3), ("J", 4), ("I", 8), ("%", 10)],
    [("_", 3), ("d", 5), ("e", 5), ("f", 2), ("%", 2), ("u", 2), ("w", 8), ("~", 1), ("J", 4), ("I", 8), ("%", 1), ("M", 4), ("N", 5)],
    [("_", 3), ("d", 5), ("e", 5), ("f", 2), ("%", 2), ("u", 2), ("w", 8), ("~", 1), ("J", 4), ("I", 8), ("%", 1), ("M", 4), ("N", 5)],
    [("_", 3), ("d", 5), ("e", 5), ("f", 2), ("%", 2), ("u", 2), ("w", 8), ("~", 1), ("K", 6), ("L", 6), ("%", 1), ("M", 4), ("N", 5)],
    [("_", 3), ("g", 7), ("h", 5), ("%", 2), ("u", 2), ("x", 3), ("w", 5), ("~", 1), ("K", 6), ("L", 6), ("%", 1), ("M", 4), ("N", 5)],
    [("_", 3), ("g", 7), ("h", 5), ("%", 2), ("u", 2), ("x", 3), ("w", 5), ("~", 1), ("K", 6), ("L", 6), ("%", 2), ("O", 4), ("P", 4)],
    [("_", 3), ("g", 7), ("h", 5), ("%", 2), ("u", 2), ("x", 3), ("w", 5), ("~", 1), ("K", 6), ("L", 6), ("%", 2), ("O", 4), ("P", 4)],
    [("_", 3), ("=", 4), ("i", 5), ("=", 3), ("%", 5), ("y", 5), ("w", 2), ("~", 1), (".", 14), ("O", 4), ("P", 4)],
    [("_", 3), ("=", 4), ("i", 5), ("=", 3), ("%", 5), ("y", 5), ("w", 2), ("~", 1), (".", 14), ("O", 4), ("P", 4)],
    [("_", 3), ("j", 11), ("l", 2), ("%", 4), ("y", 5), ("w", 2), ("~", 1), (".", 22)],
    [("_", 3), ("j", 11), ("l", 2), ("%", 4), (".", 30)],
    [("_", 3), ("k", 6), ("l", 7), ("%", 1), (".", 33)],
    [("_", 3), ("k", 6), ("l", 7), ("%", 1), (".", 6), ("z", 3), (".", 24)],
    [("_", 3), ("k", 6), ("l", 7), ("%", 1), (".", 6), ("z", 3), (".", 24)],
    [("_", 3), ("m", 13), (".", 34)],
    [("_", 3), ("m", 13), (".", 34)],
    [(".", 50)], [(".", 50)], [(".", 50)], [(".", 50)],
]
GRIGLIA = ["".join(c * n for c, n in riga) for riga in RIGHE]
COLONNE = 50
assert all(len(r) == COLONNE for r in GRIGLIA), [len(r) for r in GRIGLIA]

# --- 2. Zone, luoghi, confini ----------------------------------------------
ZONE = [
    ("smeraldo", "Lo Smeraldo", 5, "#2E9E78", "abcdefghi"),
    ("spiaggia", "La Spiaggia", 2, "#F0BE4A", "jklm"),
    ("villini", "I Villini", 5, "#9C82CC", "nopqrst"),
    ("piazzetta", "La Piazzetta", 3, "#F08A3C", "uvwxyz"),
    ("centro", "Lavinio centro", 7, "#E06A8C", "ABCDEFGHIJKL"),
    ("anzio", "Verso Anzio", 2, "#3F86C2", "MNOP"),
]
# lettera, nome, disegno. L'ordine da' il numero del luogo.
LUOGHI = [
    ("a", "Stazione di Lavinio", "stazione"), ("b", "Il cancello dello Smeraldo", "cancello"), ("c", "Casa di Draghi", "villa"),
    ("d", "Il campo da tennis", "tennis"), ("e", "Campo dello Smeraldo", "campo"), ("f", "Il parchetto", "parchetto"),
    ("g", "La pineta dello Smeraldo", "pini"), ("h", "Il vialetto", "vialetto"), ("i", "La discesa a mare", "scala"),
    ("j", "Le cabine", "cabine"), ("k", "Jolly Lido", "lido1"), ("l", "La Lucciola", "lido2"), ("m", "La spiaggia libera", "spiaggia"),
    ("n", "La sbarra dei Villini", "sbarra"), ("o", "Il viale dei pini", "pini"), ("p", "Il campetto", "campetto"),
    ("q", "La fontanella", "fontanella"), ("r", "Il muretto", "muretto"), ("s", "Il bar dei Villini", "bar"), ("t", "Il forno", "forno"),
    ("u", "La piazzetta", "piazzetta"), ("v", "Il tabaccaio", "tabaccaio"), ("w", "Il lungomare", "lungomare"),
    ("x", "La pizzeria al taglio", "pizza"), ("y", "La rotonda sul mare", "rotonda"), ("z", "Il ciambellone", "ciambella"),
    ("A", "La gelateria", "gelato"), ("B", "Il mercato", "mercato"), ("C", "La sala giochi", "sala"),
    ("D", "Stazione di Villa Claudia", "stazione"), ("E", "L'edicola", "edicola"), ("F", "La casa abbandonata", "rudere"),
    ("G", "La terrazza", "terrazza"), ("H", "La chiesa", "chiesa"), ("I", "Il fish and chips", "garage"),
    ("J", "Piazza di Lavinio", "piazza"), ("K", "Lungomare Enea", "lungomare"), ("L", "Passeggiata delle Sirene", "sirena"),
    ("M", "Tor Caldara", "torre"), ("N", "Anzio Colonia", "colonia"), ("O", "Anzio", "porto"), ("P", "Nettuno", "forte"),
]
NUMERO = {l[0]: i + 1 for i, l in enumerate(LUOGHI)}
ZONA_DI = {ch: z for z in ZONE for ch in z[4]}

ATTESI = """
a-b a-d b-d b-e b-c c-e c-f d-e d-g e-f e-g e-h f-h g-h g-i h-i i-j
j-k j-l k-l k-m l-m
n-o n-p o-p o-q o-t p-q p-r q-r q-s q-t r-s s-t s-J t-A t-H t-J
u-v u-w u-x v-w v-J w-x w-y x-y
A-B A-H A-I B-C B-E B-F B-I C-E C-D D-E D-F D-G E-F F-G F-I H-I H-J I-J I-K I-L J-K K-L
M-N M-O N-O N-P O-P
""".split()
# Passaggi speciali: da, a, tipo, punto di partenza e di arrivo in caselle (colonna, riga), punto del cartellino
PASSAGGI = [
    ("a", "D", "treno", None, None, None),
    ("c", "n", "strisce", (12.5, 10.55), (12.5, 11.45), (14.2, 11.0)),
    ("r", "u", "strisce", (19.5, 10.55), (19.5, 11.45), (21.2, 11.0)),
    ("s", "u", "strisce", (23.0, 10.55), (23.0, 11.45), (24.7, 11.0)),
    ("s", "v", "strisce", (26.0, 10.55), (26.0, 11.45), (27.7, 11.0)),
    ("l", "u", "sentiero", (15.3, 22.7), (16.9, 20.5), (15.2, 21.2)),
    ("w", "z", "nuoto", (25.3, 23.7), (24.5, 25.4), (26.3, 24.6)),
    ("y", "z", "nuoto", (22.3, 23.7), (23.2, 25.4), (21.5, 24.7)),
    ("L", "M", "strada", (39.3, 17.8), (41.0, 17.5), (39.9, 16.4)),
]


# Ritocchi a mano della posizione di disegno e nome dentro il luogo (in punti del disegno)
SPOSTA = {"K": (0, 3), "L": (-6, 5), "M": (4, -7), "N": (0, -7), "O": (12, 6), "P": (-10, 6), "u": (0, 4), "J": (-4, 14), "I": (0, -8)}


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
    legami = {coppia(p[0], p[1]) for p in PASSAGGI}
    errori = ["manca il confine %s-%s" % x for x in sorted(attesi - trovati)]
    errori += ["confine di troppo %s-%s" % x for x in sorted(trovati - attesi)]
    errori += ["passaggio che e' anche confine %s-%s" % x for x in sorted(legami & trovati)]
    lettere = {ch for riga in GRIGLIA for ch in riga if ch.isalpha()}
    if lettere != set(NUMERO):
        errori.append("luoghi diversi tra griglia ed elenco: %s" % sorted(lettere ^ set(NUMERO)))
    if len(lettere) != 42 or len(attesi | legami) != 82:
        errori.append("attesi 42 luoghi e 82 confini, trovati %d e %d" % (len(lettere), len(attesi | legami)))
    return errori


# --- 3. Geometria ----------------------------------------------------------
L, A = 26.0, 23.0
LARG, ALT = (COLONNE + 0.5) * L, len(GRIGLIA) * A


def centro(r, c):
    return ((c + 0.5 + (0.5 if r % 2 else 0.0)) * L, (r + 0.5) * A)


def px(col, riga):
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


def poligoni(geom):
    return list(geom.geoms) if geom.geom_type == "MultiPolygon" else [geom]


def tracciato(geom, liscio=0):
    pezzi = []
    for p in poligoni(geom):
        for anello in [p.exterior] + list(p.interiors):
            pt = list(anello.coords)[:-1]
            if liscio:
                pt = chaikin(pt, liscio)
            pezzi.append("M" + "L".join("%.1f,%.1f" % q for q in pt) + "Z")
    return "".join(pezzi)


def curva(punti):
    """Linea morbida che passa vicino ai punti dati (coordinate in caselle)."""
    p = [px(*q) for q in punti]
    d = "M%.1f,%.1f" % p[0]
    for i in range(1, len(p) - 1):
        mx, my = (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2
        d += " Q%.1f,%.1f %.1f,%.1f" % (p[i][0], p[i][1], mx, my)
    return d + " L%.1f,%.1f" % p[-1]


def geometria():
    import numpy as np
    import shapely
    from scipy.spatial import Voronoi
    from shapely.geometry import Polygon
    from shapely.ops import polylabel, unary_union

    caso = random.Random(7)
    righe, bordo = len(GRIGLIA), 3
    semi, tipi, dentro = [], [], []
    for r in range(-bordo, righe + bordo):
        for c in range(-bordo, COLONNE + bordo):
            x, y = centro(r, c)
            ok = 0 <= r < righe and 0 <= c < COLONNE
            ch = GRIGLIA[min(max(r, 0), righe - 1)][min(max(c, 0), COLONNE - 1)]
            if not ok and ch not in "_.#":
                ch = "_"
            semi.append((x + caso.uniform(-0.2, 0.2) * L, y + caso.uniform(-0.2, 0.2) * A))
            tipi.append(ch)
            dentro.append(ok)
    vor = Voronoi(np.array(semi))
    celle = {}
    for i, reg in enumerate(vor.point_region):
        idx = vor.regions[reg]
        if not idx or -1 in idx:
            continue
        sx, sy = semi[i]
        vert = sorted((tuple(vor.vertices[j]) for j in idx), key=lambda v: math.atan2(v[1] - sy, v[0] - sx))
        celle.setdefault(tipi[i], []).append(Polygon(vert))
    chiavi = sorted(celle)
    grezzi = [unary_union(celle[k]).buffer(0) for k in chiavi]
    assert shapely.coverage_is_valid(grezzi).all() if hasattr(shapely.coverage_is_valid(grezzi), "all") else shapely.coverage_is_valid(grezzi)
    dritti = shapely.coverage_simplify(grezzi, 6.5)
    forma = dict(zip(chiavi, dritti))
    grezza = dict(zip(chiavi, grezzi))
    luoghi = {}
    for ch in NUMERO:
        g = forma[ch]
        assert g.geom_type == "Polygon", "il luogo %s e' spezzato" % ch
        e = polylabel(g, tolerance=1.0)
        luoghi[ch] = {"d": tracciato(g), "x": e.x, "y": e.y, "area": g.area, "b": g.bounds}
    mare = tracciato(unary_union([grezza["."], grezza["z"]]).buffer(5), 3)
    punti = [(tipi[i], semi[i][0], semi[i][1]) for i in range(len(semi)) if dentro[i]]
    return {"luoghi": luoghi, "mare": mare, "forma": {k: tracciato(v) for k, v in forma.items() if not k.isalpha()}, "punti": punti}


# --- 4. Disegno ------------------------------------------------------------
INK = "#1F2A33"


def schiarisci(esa, q):
    n = int(esa[1:], 16)
    return "#%02X%02X%02X" % tuple(round(v + (255 - v) * q) for v in ((n >> 16) & 255, (n >> 8) & 255, n & 255))


def righe_nome(nome, massimo=13):
    if len(nome) <= massimo:
        return [nome]
    parole = nome.split(" ")
    meglio, minimo = [nome], len(nome)
    for i in range(1, len(parole)):
        a, b = " ".join(parole[:i]), " ".join(parole[i:])
        if max(len(a), len(b)) < minimo:
            minimo, meglio = max(len(a), len(b)), [a, b]
    return meglio


def cartellino(x, y, n1, n2):
    """Etichetta scura con i due numeri collegati e una doppia freccia."""
    return (f'<g transform="translate({x:.1f},{y:.1f})"><rect x="-21" y="-8" width="42" height="16" rx="8" fill="{INK}" stroke="#fff" stroke-width="1.400"/>'
            f'<text class="t-cart" x="-12" y="3.300">{n1}</text><text class="t-cart" x="12" y="3.300">{n2}</text>'
            f'<path d="M-4.500 0h9M-4.500 0l2.600-2.600M-4.500 0l2.600 2.600M4.500 0l-2.600-2.600M4.500 0l-2.600 2.600" fill="none" stroke="#F2B632" stroke-width="1.500" stroke-linecap="round"/></g>')


def carattere(nome):
    dati = (QUI / "caratteri" / nome).read_bytes()
    return "data:font/woff2;base64," + base64.b64encode(dati).decode()


def disegna(geo):
    s = []
    add = s.append
    add(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {LARG:.0f} {ALT:.0f}" role="img" aria-label="Tabellone di Operazione Ferragosto: piantina di Lavinio con 42 luoghi">')
    add(f'''<defs><style>
@font-face{{font-family:"Lilita One";src:url({carattere("lilita-one-latin-400-normal.woff2")}) format("woff2")}}
@font-face{{font-family:"Nunito";font-weight:800;src:url({carattere("nunito-latin-800-normal.woff2")}) format("woff2")}}
text{{font-family:"Nunito",system-ui,sans-serif;font-weight:800;fill:{INK}}}
.t-nome{{font-size:9.6px;text-anchor:middle;paint-order:stroke;stroke:#FFFBF0;stroke-width:3px;stroke-linejoin:round}}
.t-num{{font-size:9.6px;text-anchor:middle}}
.t-cart{{font-size:9px;text-anchor:middle;fill:#fff}}
.t-via{{font-size:8.5px;fill:#fff;letter-spacing:2px;text-anchor:middle}}
.t-nota{{font-size:8.5px;letter-spacing:.8px}}
.t-tit{{font-family:"Lilita One","Arial Rounded MT Bold",sans-serif;font-weight:400}}
.lotto{{stroke:#FFFBF0;stroke-width:4.6;stroke-linejoin:round}}
.filo{{fill:none;stroke:{INK};stroke-width:.9;stroke-linejoin:round;opacity:.55}}
</style>
<pattern id="p-onde" width="46" height="24" patternUnits="userSpaceOnUse"><rect width="46" height="24" fill="#BFE3E0"/><path d="M3 8q5-5 10 0t10 0M26 20q5-5 10 0t10 0" fill="none" stroke="#fff" stroke-width="1.300" opacity=".8" stroke-linecap="round"/></pattern>
<pattern id="p-sabbia" width="14" height="12" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r=".900" fill="#B98F3E" opacity=".55"/><circle cx="10" cy="8" r=".900" fill="#B98F3E" opacity=".55"/></pattern>
<pattern id="p-scarpata" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(-25)"><rect width="7" height="7" fill="#D8C08A"/><path d="M0 3.500h7" stroke="#8A6A32" stroke-width="1.400"/></pattern>
<clipPath id="cornice"><rect width="{LARG:.0f}" height="{ALT:.0f}" rx="14"/></clipPath>
{icone.simboli()}
<symbol id="treno" viewBox="0 0 96 26"><g stroke="{INK}" stroke-width="1.400" stroke-linejoin="round"><rect x="2" y="6" width="28" height="14" rx="3" fill="#E4572E"/><rect x="33" y="6" width="28" height="14" rx="3" fill="#FFF3D6"/><path d="M64 20V6h18q11 2 12 14z" fill="#E4572E"/>
<g fill="#BFE3E0"><rect x="6" y="9" width="6" height="5"/><rect x="15" y="9" width="6" height="5"/><rect x="37" y="9" width="6" height="5"/><rect x="46" y="9" width="6" height="5"/><path d="M78 9h6q4 1 5 5H78z"/><rect x="67" y="9" width="6" height="5"/></g>
<g fill="{INK}"><circle cx="9" cy="21.500" r="2.600"/><circle cx="23" cy="21.500" r="2.600"/><circle cx="40" cy="21.500" r="2.600"/><circle cx="54" cy="21.500" r="2.600"/><circle cx="70" cy="21.500" r="2.600"/><circle cx="86" cy="21.500" r="2.600"/></g></g></symbol>
<symbol id="barca" viewBox="0 0 40 40"><g stroke="{INK}" stroke-width="1.300" stroke-linejoin="round"><path d="M19 4v24"/><path d="M21 6l13 20H21z" fill="#fff"/><path d="M17 10L7 26h10z" fill="#E4572E"/><path d="M4 29h32l-5 7H9z" fill="#12495C"/></g></symbol>
</defs>''')
    add('<g clip-path="url(#cornice)">')
    # Fondo: sabbia sotto tutto, poi campagna, bosco, scarpata, fosso
    add(f'<rect width="{LARG:.0f}" height="{ALT:.0f}" fill="#F1DFA9"/>')
    F = geo["forma"]
    add(f'<path d="{F["_"]}" fill="#E9E2BF"/>')
    add(f'<path d="{F["%"]}" fill="#8CC79C" stroke="{INK}" stroke-width=".800" stroke-opacity=".5"/>')
    add(f'<path d="{F["="]}" fill="url(#p-scarpata)" stroke="{INK}" stroke-width="1"/>')
    add(f'<path d="{F["~"]}" fill="#8FD0DA" stroke="{INK}" stroke-width="1"/>')
    # Campi nella campagna e alberi nel bosco
    caso = random.Random(3)
    for tipo, x, y in geo["punti"]:
        if tipo == "%":
            d = 15 + caso.random() * 5
            add(f'<use href="#m-pino" x="{x - d / 2 + caso.uniform(-3, 3):.1f}" y="{y - d / 2 + caso.uniform(-3, 3):.1f}" width="{d:.1f}" height="{d:.1f}"/>')
    # Lotti: un luogo e' un isolato, i bordi chiari sono le stradine
    col = {z[0]: z[3] for z in ZONE}
    for ch, dati in geo["luoghi"].items():
        if ch == "z":
            continue
        z = ZONA_DI[ch]
        tinta = schiarisci(z[3], [0.42, 0.56, 0.49][NUMERO[ch] % 3])
        add(f'<path class="lotto" d="{dati["d"]}" fill="{tinta}"/>')
        if z[0] == "spiaggia":
            add(f'<path d="{dati["d"]}" fill="url(#p-sabbia)"/>')
        add(f'<path class="filo" d="{dati["d"]}"/>')
    # Segni piccoli: case, palazzine, alberi, ombrelloni
    mini = {"smeraldo": "pino", "spiaggia": "ombrellone", "villini": "casa", "piazzetta": "palazzo", "centro": "palazzo", "anzio": "casa"}
    k = 0
    for tipo, x, y in geo["punti"]:
        if not tipo.isalpha() or tipo == "z":
            continue
        k += 1
        dati = geo["luoghi"][tipo]
        if k % 3 or abs(x - dati["x"]) < 68 and abs(y - dati["y"]) < 46:
            continue
        segno = mini[ZONA_DI[tipo][0]]
        if segno == "ombrellone":
            segno += str(k % 3)
        add(f'<use href="#m-{segno}" x="{x - 5.5:.1f}" y="{y - 5.5:.1f}" width="11" height="11" opacity=".85"/>')
    # Via Ardeatina: strada larga, si passa solo sulle strisce
    ya = 11.5 * A
    xf = px(27.25, 0)[0]
    add(f'<path d="{F["#"]}" fill="#6F757D"/>')
    add(f'<path d="M-10,{ya:.1f} H{xf:.1f}" fill="none" stroke="{INK}" stroke-width="30" stroke-linecap="round"/><path d="M-10,{ya:.1f} H{xf:.1f}" fill="none" stroke="#6F757D" stroke-width="27" stroke-linecap="round"/>')
    add(f'<path d="M-10,{ya - 10.5:.1f} H{xf:.1f}M-10,{ya + 10.5:.1f} H{xf:.1f}" fill="none" stroke="#fff" stroke-width="1.200" opacity=".9"/>')
    # Strada per Anzio: passa dentro i luoghi, non separa
    strada1 = curva([(27.0, 11.0), (29.6, 11.7), (30.9, 13.6), (31.3, 15.5), (33.0, 16.4), (37.4, 16.4), (39.0, 17.2), (40.4, 17.9), (42.0, 18.45), (46.0, 18.45), (49.9, 18.3)])
    strada2 = curva([(41.6, 18.3), (41.95, 19.2), (41.9, 20.0), (42.3, 20.8)])
    strada3 = curva([(48.4, 18.4), (48.9, 19.2), (48.8, 20.0), (48.5, 20.8)])
    for d in (strada1, strada2, strada3):
        add(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="8.500" stroke-linecap="round"/><path d="{d}" fill="none" stroke="#9BA1A9" stroke-width="6" stroke-linecap="round"/><path d="{d}" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="5 5"/>')
    # Mare sopra la terra: la riva segue la costa
    add(f'<path d="{geo["mare"]}" fill="none" stroke="#fff" stroke-width="9" opacity=".75" stroke-linejoin="round"/>')
    add(f'<path d="{geo["mare"]}" fill="url(#p-onde)" stroke="{INK}" stroke-width="1.300" stroke-linejoin="round"/>')
    add(f'<text class="t-tit" x="{px(7, 0)[0]:.0f}" y="{ALT - 24:.0f}" font-size="19" style="fill:#157A96" opacity=".75" letter-spacing="6">MAR TIRRENO</text>')
    for bx, by, bd in ((px(31, 0)[0], px(0, 25.5)[1], 34), (px(12, 0)[0], px(0, 31.2)[1], 24), (px(37, 0)[0], px(0, 22.6)[1], 22)):
        add(f'<use href="#barca" x="{bx:.0f}" y="{by:.0f}" width="{bd}" height="{bd}"/>')
    # Ferrovia: fa il giro dietro il paese e collega le due stazioni
    yt, x1, raggio = 1.35 * A, px(0.7, 0)[0], 34
    xa, ya1 = geo["luoghi"]["a"]["b"][0] + 9, px(0, 13.0)[1]
    xd, yd = geo["luoghi"]["D"]["x"], geo["luoghi"]["D"]["b"][1] + 12
    binario = f'M{LARG + 12:.1f},{yt:.1f} H{x1 + raggio:.1f} Q{x1:.1f},{yt:.1f} {x1:.1f},{yt + raggio:.1f} V{ya1 - 20:.1f} Q{x1:.1f},{ya1:.1f} {x1 + 20:.1f},{ya1:.1f} H{xa:.1f}'
    scambio = f'M{xd + 46:.1f},{yt:.1f} Q{xd + 6:.1f},{yt:.1f} {xd:.1f},{yd:.1f}'
    for d in (binario, scambio):
        add(f'<path d="{d}" fill="none" stroke="#5B4636" stroke-width="11" stroke-dasharray="2.400 5.600"/><path d="{d}" fill="none" stroke="{INK}" stroke-width="5.600"/><path d="{d}" fill="none" stroke="#E9E2BF" stroke-width="2.400"/>')
    add(f'<circle cx="{xa:.1f}" cy="{ya1:.1f}" r="4.500" fill="{INK}"/><circle cx="{xd:.1f}" cy="{yd:.1f}" r="4.500" fill="{INK}"/>')
    # passaggio a livello sull'Ardeatina
    add(f'<path d="M{x1 - 13:.1f},{11 * A - 2:.1f}h26M{x1 - 13:.1f},{12 * A + 2:.1f}h26" stroke="#E4572E" stroke-width="3.400" stroke-dasharray="4 3"/>')
    add(f'<use href="#treno" x="{px(16.5, 0)[0]:.0f}" y="{yt - 21:.1f}" width="78" height="21"/>')
    add(f'<text class="t-nota" x="{px(20.2, 0)[0]:.0f}" y="{yt - 8:.1f}">FERROVIA ROMA - NETTUNO: il treno fa il giro dietro il paese e collega le due stazioni</text>')
    n1, n30 = NUMERO["a"], NUMERO["D"]
    add(cartellino(px(31.4, 0)[0] + 150, yt - 11, n1, n30))
    add(cartellino(x1 + 34, ya1 - 34, n1, n30))
    add(cartellino(xd - 36, yd - 4, n1, n30))
    add(f'<text class="t-nota" x="{LARG - 10:.0f}" y="{yt - 8:.1f}" text-anchor="end" font-size="7.500">per Anzio e Nettuno</text>')
    # Passaggi speciali
    for da, a, tipo, p, q, c in PASSAGGI:
        if tipo == "treno":
            continue
        (x0, y0), (x2, y2) = px(*p), px(*q)
        d = f"M{x0:.1f},{y0:.1f} L{x2:.1f},{y2:.1f}"
        if tipo == "strisce":
            add(f'<path d="M{x0:.1f},{11 * A - 3:.1f} V{12 * A + 3:.1f}" stroke="{INK}" stroke-width="23"/><path d="M{x0:.1f},{11 * A - 2:.1f} V{12 * A + 2:.1f}" stroke="#fff" stroke-width="20" stroke-dasharray="3 2.700"/>')
            add(f'<path d="M{x0:.1f},{11 * A - 4:.1f}v-9M{x0:.1f},{12 * A + 4:.1f}v9" stroke="{INK}" stroke-width="2.400" stroke-dasharray="2.500 2.500"/>')
        elif tipo == "sentiero":
            add(f'<path d="{d}" stroke="{INK}" stroke-width="9" stroke-linecap="round"/><path d="{d}" stroke="#D9A866" stroke-width="6.400" stroke-dasharray="3 1.500"/>')
        elif tipo == "nuoto":
            add(f'<path d="{d}" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85"/><path d="{d}" stroke="{INK}" stroke-width="3" stroke-dasharray="0.100 5.600" stroke-linecap="round"/>')
        add(cartellino(*px(*c), NUMERO[da], NUMERO[a]))
    add(f'<text class="t-via" x="{px(7.0, 0)[0]:.0f}" y="{ya + 3:.1f}">VIA ARDEATINA</text>')
    add(f'<text class="t-nota" x="{px(3.1, 0)[0]:.0f}" y="{px(0, 21.4)[1]:.0f}" font-size="6.300">LUNGOMARE</text><text class="t-nota" x="{px(3.1, 0)[0]:.0f}" y="{px(0, 22.1)[1]:.0f}" font-size="6.300">CELESTE</text>')
    add(f'<text class="t-nota" transform="translate({px(26.95, 0)[0]:.0f},{px(0, 19.5)[1]:.0f}) rotate(-90)" text-anchor="middle" font-size="7" style="fill:#12495C">IL FOSSO</text>')
    add(f'<text class="t-nome" x="{px(44.6, 0)[0]:.0f}" y="{px(0, 12.9)[1]:.0f}" style="fill:#1F5F45;letter-spacing:1px">BOSCO DI TOR CALDARA</text>')
    # Disegni, numeri e nomi
    for ch, nome, disegno in LUOGHI:
        dati = geo["luoghi"][ch]
        x, y = dati["x"] + SPOSTA.get(ch, (0, 0))[0], dati["y"] + SPOSTA.get(ch, (0, 0))[1]
        alto = dati["area"] / (dati["b"][2] - dati["b"][0])
        r = righe_nome(nome)
        if ch == "z":
            (x, y), alto = px(24.0, 26.4), 90
        if alto < 54:
            # luogo basso e largo: disegno a sinistra, nome a destra
            lato = 31
            largo = max(len(t) for t in r) * 5.3
            sx = x - (lato + 7 + largo) / 2
            add(f'<use href="#i-{disegno}" x="{sx:.1f}" y="{y - lato / 2:.1f}" width="{lato}" height="{lato}"/>')
            bx, by = sx - 3, y - lato / 2 + 5
            for i, t in enumerate(r):
                add(f'<text class="t-nome" style="text-anchor:start" x="{sx + lato + 7:.1f}" y="{y + 3.5 + (i - (len(r) - 1) / 2) * 10.5:.1f}">{t}</text>')
        else:
            testo = len(r) * 10.5 + 2
            lato = max(30.0, min(54.0, math.sqrt(dati["area"]) * 0.44, dati["b"][3] - dati["b"][1] - testo - 16))
            if ch == "z":
                lato = 50
            su = y - (lato + testo) / 2
            add(f'<use href="#i-{disegno}" x="{x - lato / 2:.1f}" y="{su:.1f}" width="{lato:.0f}" height="{lato:.0f}"/>')
            bx, by = x - lato / 2 - 3, su + 7
            for i, t in enumerate(r):
                add(f'<text class="t-nome" x="{x:.1f}" y="{su + lato + 10 + i * 10.5:.1f}">{t}</text>')
        add(f'<circle cx="{bx:.1f}" cy="{by:.1f}" r="9" fill="#fff" stroke="{INK}" stroke-width="1.500"/><text class="t-num" x="{bx:.1f}" y="{by + 3.4:.1f}">{NUMERO[ch]}</text>')
    # Cartiglio, zone e legenda nel mare
    cx0, cy0 = px(40.0, 0)[0], px(0, 25.3)[1]
    add(f'<g transform="translate({cx0:.0f},{cy0:.0f})"><rect width="252" height="162" rx="10" fill="#FFFBF0" stroke="{INK}" stroke-width="2"/>'
        f'<text class="t-tit" x="126" y="42" font-size="38" text-anchor="middle" style="fill:#E4572E">LAVINIO</text>'
        f'<text class="t-nota" x="126" y="60" text-anchor="middle" font-size="9.500" letter-spacing="2.400">LIDO DI ENEA - ANZIO</text>'
        f'<path d="M20 70h212" stroke="{INK}" stroke-width="1" stroke-dasharray="3 3"/>')
    for i, z in enumerate(ZONE):
        zx, zy = 16 + (i % 2) * 114, 80 + (i // 2) * 21
        add(f'<rect x="{zx}" y="{zy}" width="106" height="16" rx="8" fill="{z[3]}" stroke="{INK}" stroke-width="1"/><text x="{zx + 8}" y="{zy + 11.4}" font-size="9">{z[1]}</text>'
            f'<rect x="{zx + 82}" y="{zy + 2.5}" width="21" height="11" rx="5.500" fill="#fff"/><text x="{zx + 92.5}" y="{zy + 11.2}" font-size="8.600" text-anchor="middle">+{z[2]}</text>')
    add(f'<text class="t-nota" x="126" y="153" text-anchor="middle" font-size="7">Tabellone {VERSIONE} - 42 luoghi, 6 zone, 82 confini</text></g>')
    lx0, ly0 = px(27.6, 0)[0], px(0, 25.3)[1]
    voci = [("strisce", "Strisce: l'Ardeatina si attraversa solo qui"), ("treno", "Treno: da una stazione all'altra"), ("sentiero", "Sentiero nella pineta"),
            ("nuoto", "A nuoto fino al ciambellone"), ("strada", "Strada per Anzio: collega, non separa")]
    add(f'<g transform="translate({lx0:.0f},{ly0:.0f})"><rect width="296" height="162" rx="10" fill="#FFFBF0" stroke="{INK}" stroke-width="2"/><text class="t-tit" x="16" y="26" font-size="17">Come ci si sposta</text>'
        f'<text x="16" y="42" font-size="8.600">Tra due luoghi che si toccano, oppure dove trovi un cartellino</text>')
    add(cartellino(250, 21, n1, n30).replace("<g ", "<g "))
    for i, (tipo, testo) in enumerate(voci):
        yy = 62 + i * 20.5
        if tipo == "strisce":
            seg = f'<rect x="16" y="{yy - 8}" width="34" height="16" fill="#6F757D" stroke="{INK}"/><path d="M33,{yy - 8}v16" stroke="#fff" stroke-width="14" stroke-dasharray="3 2.700"/>'
        elif tipo == "treno":
            seg = f'<path d="M16,{yy}h34" stroke="#5B4636" stroke-width="11" stroke-dasharray="2.400 5.600"/><path d="M16,{yy}h34" stroke="{INK}" stroke-width="5.600"/><path d="M16,{yy}h34" stroke="#E9E2BF" stroke-width="2.400"/>'
        elif tipo == "sentiero":
            seg = f'<path d="M18,{yy}h30" stroke="{INK}" stroke-width="9" stroke-linecap="round"/><path d="M18,{yy}h30" stroke="#D9A866" stroke-width="6.400" stroke-dasharray="3 1.500"/>'
        elif tipo == "nuoto":
            seg = f'<rect x="16" y="{yy - 8}" width="34" height="16" fill="#BFE3E0"/><path d="M19,{yy}h28" stroke="{INK}" stroke-width="3" stroke-dasharray="0.100 5.600" stroke-linecap="round"/>'
        else:
            seg = f'<path d="M18,{yy}h30" stroke="{INK}" stroke-width="8.500" stroke-linecap="round"/><path d="M18,{yy}h30" stroke="#9BA1A9" stroke-width="6" stroke-linecap="round"/><path d="M18,{yy}h30" stroke="#fff" stroke-width="1" stroke-dasharray="5 5"/>'
        add(seg + f'<text x="60" y="{yy + 3.2}" font-size="9">{testo}</text>')
    add('</g>')
    add('</g>')
    add(f'<rect x="1.500" y="1.500" width="{LARG - 3:.0f}" height="{ALT - 3:.0f}" rx="13" fill="none" stroke="{INK}" stroke-width="3"/>')
    add('</svg>')
    return "\n".join(s)


PAGINA = """<!DOCTYPE html>
<html lang="it">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tabellone di Operazione Ferragosto</title>
<style>
html,body{margin:0;background:#12495C}
.tavolo{max-width:1700px;margin:0 auto;padding:12px}
.tavolo svg{display:block;width:100%;height:auto;border-radius:14px;box-shadow:0 6px 24px rgba(0,0,0,.35)}
@media (max-width:900px){.tavolo{overflow-x:auto}.tavolo svg{width:1500px}}
@media print{@page{size:A3 landscape;margin:8mm}html,body{background:#fff}.tavolo{padding:0;max-width:none}.tavolo svg{box-shadow:none}}
</style>
</head>
<body>
<div class="tavolo">
%SVG%
</div>
</body>
</html>
"""


def main():
    errori = controlla()
    if errori:
        print("\n".join(errori))
        sys.exit(1)
    print("Griglia corretta: 42 luoghi, 82 confini (di cui %d passaggi speciali)." % len(PASSAGGI))
    if "--prova" in sys.argv:
        return
    svg = disegna(geometria())
    (QUI / "tabellone.svg").write_text(svg + "\n", encoding="utf-8")
    (QUI / "tabellone.html").write_text(PAGINA.replace("%SVG%", svg), encoding="utf-8")
    print("Scritti tabellone.svg e tabellone.html (%d caratteri)." % len(svg))


if __name__ == "__main__":
    main()
