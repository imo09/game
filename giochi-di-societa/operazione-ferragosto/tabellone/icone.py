"""Disegni dei luoghi del tabellone. Ogni disegno sta in un riquadro 48 x 48."""

I = "#1F2A33"      # inchiostro
TETTO = "#D9653B"
MURO = "#FFF3D6"
VERDE = "#2E8B62"
MARE = "#157A96"
SOLE = "#F2B632"
LEGNO = "#B07A3E"
GRIGIO = "#8A9098"
SABBIA = "#E9C77B"
ROSSO = "#E4572E"
BLU = "#3F86C2"


def _stazione():
    return f'''<path d="M2 43h44" stroke-width="2"/><path d="M6 41v4M13 41v4M20 41v4M27 41v4M34 41v4M41 41v4" stroke-width="1.6"/>
<rect x="8" y="21" width="32" height="17" fill="{MURO}"/><path d="M5 22 24 9l19 13z" fill="{TETTO}"/>
<circle cx="24" cy="17" r="3.2" fill="#fff"/><path d="M24 15.200v1.800l1.300.900" stroke-width="1"/>
<rect x="21" y="28" width="6" height="10" fill="{LEGNO}"/><rect x="11" y="26" width="6" height="6" fill="#BFE3E0"/><rect x="31" y="26" width="6" height="6" fill="#BFE3E0"/>'''


def _cancello():
    return f'''<rect x="5" y="15" width="8" height="28" fill="{MURO}"/><rect x="35" y="15" width="8" height="28" fill="{MURO}"/>
<path d="M3.500 15h11M33.500 15h11" stroke-width="2.4"/><circle cx="9" cy="11" r="3" fill="{VERDE}"/><circle cx="39" cy="11" r="3" fill="{VERDE}"/>
<path d="M13 23q11-11 22 0M13 40h22M17 20.500V40M21 18.500V40M24 18V40M27 18.500V40M31 20.500V40" fill="none" stroke-width="1.8"/>'''


def _villa():
    return f'''<path d="M7 42V25M41 42V27" stroke="{LEGNO}" stroke-width="2.4"/><ellipse cx="7" cy="21" rx="6" ry="4.500" fill="{VERDE}"/><ellipse cx="41" cy="23" rx="6" ry="4.500" fill="{VERDE}"/>
<rect x="13" y="24" width="22" height="17" fill="{MURO}"/><path d="M10 25 24 12l14 13z" fill="{TETTO}"/>
<rect x="21.500" y="31" width="5" height="10" fill="{LEGNO}"/><rect x="15" y="28" width="4.500" height="5.500" fill="{VERDE}"/><rect x="28.500" y="28" width="4.500" height="5.500" fill="{VERDE}"/>
<path d="M11 42h26" stroke-width="1.6"/>'''


def _tennis():
    return f'''<rect x="4" y="9" width="40" height="30" rx="2" fill="#C9603C"/>
<g stroke="#fff" stroke-width="1.3" fill="none"><rect x="8" y="13" width="32" height="22"/><path d="M8 17h32M8 31h32M16 17v14M32 17v14M16 24h16"/></g>
<path d="M24 11v26" stroke-width="1.6" stroke-dasharray="1.500 1.500"/>'''


def _campo(colore="#4FA36B"):
    return f'''<rect x="3" y="9" width="42" height="30" rx="2" fill="{colore}"/>
<g stroke="#fff" stroke-width="1.3" fill="none"><rect x="6" y="12" width="36" height="24"/><path d="M24 12v24"/><circle cx="24" cy="24" r="5"/><rect x="6" y="18" width="6" height="12"/><rect x="36" y="18" width="6" height="12"/></g>'''


def _parchetto():
    return f'''<path d="M40 42V20" stroke="{LEGNO}" stroke-width="2.4"/><circle cx="40" cy="15" r="7" fill="{VERDE}"/>
<path d="M5 42 11 15h18l6 27" fill="none" stroke-width="2.2"/><path d="M16 15v13M24 15v13" stroke-width="1.2"/><path d="M14 28.500h12" stroke="{ROSSO}" stroke-width="3.2"/>'''


def _pini():
    return f'''<path d="M10 43V25M24 43V19M38 43V27" stroke="{LEGNO}" stroke-width="2.6"/>
<ellipse cx="10" cy="21" rx="8.500" ry="5.500" fill="{VERDE}"/><ellipse cx="24" cy="15" rx="10.500" ry="6.500" fill="#3C9A70"/><ellipse cx="38" cy="23" rx="8.500" ry="5.500" fill="{VERDE}"/>'''


def _vialetto():
    return f'''<path d="M12 44h24L28 7h-8z" fill="#EAD9A6"/><path d="M24 40v-5M24 30v-4M24 21v-3M24 14v-2" stroke="#fff" stroke-width="1.6"/>
<ellipse cx="7" cy="27" rx="4" ry="11" fill="{VERDE}"/><ellipse cx="41" cy="27" rx="4" ry="11" fill="{VERDE}"/>'''


def _scala():
    return f'''<path d="M4 8h8v7h7v7h7v7h7v7h9v6H4z" fill="{SABBIA}"/><path d="M4 2 44 30" stroke-width="1.8"/><path d="M12 7.500V2M26 17.500V12M40 27.500V22" stroke-width="1.4"/>
<path d="M4 46q4-4 8 0t8 0 8 0 8 0 8 0" fill="none" stroke="{MARE}" stroke-width="2"/>'''


def _cabine():
    pezzi = []
    for k, col in enumerate([ROSSO, SOLE, BLU, "#2E9E78"]):
        x = 3 + k * 10.6
        pezzi.append(f'<rect x="{x:.1f}" y="21" width="9.400" height="20" fill="{col}"/><path d="M{x - 1:.1f} 21.500 {x + 4.7:.1f} 12l5.700 9.500z" fill="#fff"/>'
                     f'<path d="M{x + 3:.1f} 41V29h3.400v12" fill="#fff" stroke-width="1"/>')
    return "".join(pezzi) + '<path d="M1 42h46" stroke-width="1.6"/>'


def _lido(colore, secondo):
    om = ""
    for k, (x, y) in enumerate([(9, 16), (9, 29), (9, 42), (39, 16), (39, 29), (39, 42)]):
        c = colore if k % 2 == 0 else secondo
        om += f'<circle cx="{x}" cy="{y - 2}" r="5.600" fill="{c}"/><path d="M{x - 5.6} {y - 2}h11.200M{x} {y - 7.6}v11.200" stroke="#fff" stroke-width="1"/><circle cx="{x}" cy="{y - 2}" r="1.200" fill="#fff" stroke="none"/>'
    return f'''<path d="M24 12v34" stroke="{LEGNO}" stroke-width="5"/><path d="M24 14v3M24 20v3M24 26v3M24 32v3M24 38v3" stroke="#fff" stroke-width=".800"/>
<rect x="13" y="1.500" width="22" height="10" rx="2" fill="{colore}"/><path d="M17 6.500h14" stroke="#fff" stroke-width="2"/>{om}'''


def _spiaggia():
    return f'''<path d="M6 41h26l-3-10H9z" fill="{SABBIA}"/><rect x="14" y="17" width="10" height="14" fill="{SABBIA}"/><path d="M14 17v-3h2.500v2h2.500v-2h2.500v2H24v-2" fill="none"/>
<path d="M19 14V5l8 3-8 3" fill="{ROSSO}"/><path d="M35 41l-2-10h11l-2 10z" fill="{BLU}"/><path d="M33.500 31q5-7 10 0" fill="none"/>
<path d="M2 45q4-3 8 0t8 0 8 0 8 0 8 0 4 0" fill="none" stroke="{MARE}" stroke-width="1.8"/>'''


def _sbarra():
    return f'''<rect x="7" y="20" width="7" height="23" fill="{GRIGIO}"/><g transform="rotate(-18 10 22)"><rect x="8" y="19" width="36" height="6" rx="1" fill="#fff"/>
<path d="M14 19v6M26 19v6M38 19v6" stroke="{ROSSO}" stroke-width="5" stroke-linecap="butt"/><rect x="8" y="19" width="36" height="6" rx="1" fill="none"/></g><path d="M3 43h42" stroke-width="1.6"/>'''


def _fontanella():
    return f'''<path d="M16 43V18q0-7 7-7t7 7v25z" fill="{GRIGIO}"/><path d="M30 21h8v5" fill="none" stroke-width="3"/><path d="M38 28v9" stroke="{MARE}" stroke-width="2" stroke-dasharray="2 2"/>
<ellipse cx="38" cy="41" rx="6" ry="2.500" fill="#BFE3E0"/><path d="M12 43h22" stroke-width="2"/><circle cx="23" cy="20" r="2" fill="#fff"/>'''


def _muretto():
    return f'''<circle cx="15" cy="13" r="4.500" fill="#F2C9A0"/><path d="M9 27q0-9 6-9t6 9z" fill="{ROSSO}"/><circle cx="31" cy="14" r="4.500" fill="#F2C9A0"/><path d="M25 27q0-8 6-8t6 8z" fill="{BLU}"/>
<rect x="3" y="27" width="42" height="13" fill="#D9C7A0"/><path d="M3 33.500h42M12 27v6.500M26 27v6.500M38 27v6.500M19 33.500V40M33 33.500V40" stroke-width="1"/>'''


def _bar():
    return f'''<path d="M3 20Q14 5 25 20z" fill="{ROSSO}"/><path d="M14 6v0M10 20q4-12 4-14M18 20q-4-12-4-14" fill="none" stroke="#fff" stroke-width="1"/><path d="M14 20v22M6 30h16M8 42h12" stroke-width="2"/>
<path d="M30 28h11v8q0 6-5.500 6T30 36z" fill="#fff"/><path d="M41 31q5 0 5 3t-5 3" fill="none"/><path d="M33 24q2-3 0-6M38 24q2-3 0-6" fill="none" stroke="{GRIGIO}"/>'''


def _forno():
    return f'''<path d="M4 20l4-9h32l4 9z" fill="{TETTO}"/><path d="M12 11l-2 9M20 11l-1 9M28 11l1 9M36 11l2 9" stroke="#fff" stroke-width="1.6"/>
<ellipse cx="24" cy="33" rx="17" ry="9" fill="#D9A05B"/><path d="M14 30l4 7M21 28l4 8M28 28l4 7" stroke="#8A5A2B" stroke-width="1.8"/>'''


def _piazzetta():
    return f'''<circle cx="24" cy="26" r="20" fill="#F0DDB0"/><circle cx="24" cy="26" r="13" fill="none" stroke-dasharray="2.500 2.500" stroke-width="1"/>
<circle cx="24" cy="26" r="7" fill="#BFE3E0"/><circle cx="24" cy="26" r="2.500" fill="#fff"/><path d="M24 23.500v-7" stroke="{MARE}" stroke-width="1.6"/><path d="M21 17q3-4 6 0" fill="none" stroke="{MARE}"/>
<rect x="5" y="24" width="5" height="4" fill="{LEGNO}"/><rect x="38" y="24" width="5" height="4" fill="{LEGNO}"/><rect x="22" y="40" width="4" height="4.500" fill="{LEGNO}"/>
<circle cx="10" cy="12" r="4" fill="{VERDE}"/><circle cx="38" cy="12" r="4" fill="{VERDE}"/>'''


def _tabaccaio():
    return f'''<rect x="6" y="18" width="30" height="24" fill="{MURO}"/><path d="M4 18h34v6H4z" fill="{BLU}"/><rect x="10" y="28" width="9" height="9" fill="#BFE3E0"/><rect x="24" y="28" width="7" height="14" fill="{LEGNO}"/>
<rect x="32" y="3" width="13" height="13" rx="1.500" fill="{I}"/><path d="M35 6.500h7M38.500 6.500v7" stroke="#fff" stroke-width="2.200"/>'''


def _lungomare():
    return f'''<path d="M13 33q-3-11 2-20" fill="none" stroke="{LEGNO}" stroke-width="3"/><g fill="none" stroke="{VERDE}" stroke-width="3"><path d="M15 13q-8-6-13 1M15 13q-4-9 4-11M15 13q8-7 13 1M15 13q7 1 9 9M15 13q-7 2-8 9"/></g>
<path d="M40 33V9" stroke-width="2"/><circle cx="40" cy="7" r="3.500" fill="{SOLE}"/>
<path d="M2 33h44M2 42h44" stroke-width="2"/><path d="M6 33v9M12 33v9M18 33v9M24 33v9M30 33v9M36 33v9M42 33v9" stroke-width="1.400"/>'''


def _pizza():
    return f'''<path d="M24 45 6 13q18-9 36 0z" fill="#F4C55A"/><path d="M6 13q18-9 36 0" fill="none" stroke="{LEGNO}" stroke-width="4.500"/>
<circle cx="19" cy="20" r="3.200" fill="{ROSSO}"/><circle cx="29" cy="24" r="3.200" fill="{ROSSO}"/><circle cx="23" cy="32" r="2.800" fill="{ROSSO}"/><circle cx="31" cy="16" r="1.600" fill="{VERDE}"/>'''


def _rotonda():
    return f'''<path d="M9 26v15M24 31v13M39 26v15" stroke-width="2.200"/><ellipse cx="24" cy="21" rx="20" ry="10" fill="{MURO}"/><ellipse cx="24" cy="19" rx="15" ry="6.500" fill="none" stroke-dasharray="2 2" stroke-width="1"/>
<path d="M20 20Q26 8 32 20z" fill="{ROSSO}"/><path d="M26 20v4" stroke-width="1.400"/><path d="M2 45q4-3 8 0t8 0 8 0 8 0 8 0 4 0" fill="none" stroke="{MARE}" stroke-width="1.800"/>'''


def _ciambella():
    return f'''<circle cx="24" cy="24" r="21" fill="#F27EA9"/><g stroke="#fff" stroke-width="5" stroke-linecap="butt" fill="none"><path d="M24 3v12M24 33v12M3 24h12M33 24h12"/></g>
<circle cx="24" cy="24" r="21" fill="none"/><circle cx="24" cy="24" r="9" fill="#BFE3E0"/><path d="M10 15q4-7 11-8" fill="none" stroke="#fff" stroke-width="2" opacity=".8"/>'''


def _gelato():
    return f'''<path d="M15 24l9 21 9-21z" fill="#D9A05B"/><path d="M18 30l8 4M17 26l11 5M30 26l-9 8" stroke="#8A5A2B" stroke-width=".900"/>
<circle cx="18" cy="19" r="7" fill="#F27EA9"/><circle cx="30" cy="19" r="7" fill="#FFF3D6"/><circle cx="24" cy="11" r="7" fill="#8ED1A5"/>'''


def _mercato():
    return f'''<path d="M7 19v22M41 19v22" stroke-width="2"/><path d="M3 19l4-9h34l4 9z" fill="#fff"/><path d="M11 10l-2.500 9h6l1.500-9zM21 10v9h6v-9zM32 10l1.500 9h6L37 10z" fill="{ROSSO}"/>
<rect x="5" y="30" width="38" height="11" fill="{LEGNO}"/><circle cx="12" cy="28" r="3" fill="{SOLE}"/><circle cx="18" cy="28" r="3" fill="{ROSSO}"/><circle cx="24" cy="28" r="3" fill="{VERDE}"/><circle cx="30" cy="28" r="3" fill="{SOLE}"/><circle cx="36" cy="28" r="3" fill="{ROSSO}"/>'''


def _sala():
    return f'''<path d="M12 45V10q0-5 5-5h14q5 0 5 5v35z" fill="#7B4BB3"/><rect x="16" y="9" width="16" height="12" rx="1.500" fill="{I}"/>
<path d="M19 17h3v-3h3v3h3" fill="none" stroke="#7CE0A0" stroke-width="1.600"/><path d="M12 25h24" stroke-width="1.400"/><path d="M19 31v-4" stroke-width="2"/><circle cx="19" cy="26" r="2.200" fill="{ROSSO}"/>
<circle cx="27" cy="30" r="1.900" fill="{SOLE}"/><circle cx="32" cy="29" r="1.900" fill="{ROSSO}"/><rect x="20" y="36" width="8" height="5" fill="{I}"/>'''


def _edicola():
    return f'''<rect x="9" y="19" width="30" height="23" fill="#2E9E78"/><path d="M5 19q19-14 38 0z" fill="#1F6F54"/><rect x="13" y="23" width="22" height="9" fill="#fff"/>
<path d="M15 26h5M15 29h5M23 26h5M23 29h5M31 26h2M31 29h2" stroke-width="1"/><rect x="13" y="35" width="6" height="7" fill="{SOLE}"/><rect x="21" y="35" width="6" height="7" fill="{ROSSO}"/><rect x="29" y="35" width="6" height="7" fill="#fff"/>'''


def _rudere():
    return f'''<path d="M5 43q2-7 0-11M43 43q-3-6 1-10M9 43q0-4 2-6" fill="none" stroke="{VERDE}" stroke-width="2"/>
<path d="M9 42 11 22h25l3 20z" fill="#BDB6A4"/><path d="M7 23 24 8l9 8v-4h4v8l3 3z" fill="#7A6A5A"/><path d="M19 13l4 4-2 3" fill="none" stroke-width="1"/>
<rect x="14" y="26" width="8" height="8" fill="#3A3F45"/><path d="M13 27l10 6M13 33l10-6" stroke="{LEGNO}" stroke-width="2.200"/><rect x="27" y="29" width="7" height="13" fill="#3A3F45"/>
<path d="M25 22l-2 5 3 3-1 5" fill="none" stroke-width="1"/>'''


def _terrazza():
    return f'''<path d="M2 22h44" stroke="{MARE}" stroke-width="1.400"/><path d="M12 22a12 12 0 0 1 24 0z" fill="{SOLE}"/><path d="M24 5v3M11 10l2 2M37 10l-2 2" stroke="{SOLE}" stroke-width="1.800"/>
<path d="M3 44h42l-5-13H8z" fill="#EBD9B0"/><path d="M13 31l-3 13M24 31v13M35 31l3 13M5.500 37.500h37" stroke-width=".900"/>
<path d="M5 22h38M5 31h38" stroke-width="2.400"/><path d="M9 22v9M15 22v9M21 22v9M27 22v9M33 22v9M39 22v9" stroke-width="1.800"/>'''


def _chiesa():
    return f'''<rect x="32" y="11" width="10" height="32" fill="{MURO}"/><path d="M30.500 11 37 3l6.500 8z" fill="{TETTO}"/><rect x="35" y="15" width="4" height="6.500" rx="2" fill="#3A3F45"/><path d="M32 25h10" stroke-width="1"/>
<rect x="6" y="23" width="24" height="20" fill="{MURO}"/><path d="M3.500 24 18 10l14.500 14z" fill="{TETTO}"/><circle cx="18" cy="21" r="3.200" fill="#BFE3E0"/>
<path d="M14.500 43V34q3.500-5 7 0v9z" fill="{LEGNO}"/><path d="M18 3v7M15.300 5.500h5.400" stroke-width="1.900"/>'''


def _garage():
    return f'''<rect x="3" y="15" width="34" height="28" fill="#ECE5D2"/><rect x="2" y="6" width="36" height="9.500" rx="1.500" fill="{SOLE}"/>
<path d="M8 10.800q6-5 12 0q-6 5-12 0zM20 10.800l5-3.300v6.600z" fill="{I}" stroke="none"/><circle cx="11.500" cy="10.200" r=".900" fill="#fff" stroke="none"/><path d="M28 9h7M28 12.500h5" stroke-width="1.300"/>
<rect x="8" y="21" width="24" height="22" fill="#3A4750"/><rect x="8" y="21" width="24" height="9" fill="{GRIGIO}"/><path d="M8 24h24M8 27h24" stroke-width=".900"/>
<path d="M36 29h10l-3 16h-4z" fill="#fff"/><path d="M37.300 34h7.600M38.200 39h5.800" stroke="{ROSSO}" stroke-width="1.600"/><path d="M38 29v-6M41 29v-8M44 29v-5" stroke="{SOLE}" stroke-width="2.600"/>'''


def _piazza():
    return f'''<rect x="3" y="8" width="42" height="34" rx="4" fill="#F0DDB0"/><path d="M3 19h42M3 31h42M14 8v34M34 8v34" stroke="#fff" stroke-width="1.400"/>
<circle cx="24" cy="25" r="8.500" fill="#BFE3E0"/><circle cx="24" cy="25" r="3.200" fill="#fff"/><path d="M24 22v-6M21 17q3-4 6 0" fill="none" stroke="{MARE}" stroke-width="1.400"/>
<circle cx="8.500" cy="13.500" r="3.600" fill="{VERDE}"/><circle cx="39.500" cy="13.500" r="3.600" fill="{VERDE}"/><circle cx="8.500" cy="36.500" r="3.600" fill="{VERDE}"/><circle cx="39.500" cy="36.500" r="3.600" fill="{VERDE}"/>'''


def _sirena():
    return f'''<path d="M26 40q-11-9-3-21-11-1-14-11 9 0 14 7 5-7 14-7-3 10-14 11 9 11 3 21z" fill="#2FA8A0"/><path d="M22 24q3 2 6 0M21 29q4 2 7 0M22 34q3 2 5 0" fill="none" stroke="#fff" stroke-width="1.100"/>
<path d="M2 43q4-4 8 0t8 0 8 0 8 0 8 0 4 0" fill="none" stroke="{MARE}" stroke-width="2"/>'''


def _torre():
    return f'''<circle cx="8" cy="39" r="6" fill="{VERDE}"/><circle cx="41" cy="38" r="7" fill="{VERDE}"/><circle cx="35" cy="42" r="4.500" fill="#3C9A70"/>
<path d="M14 44 17 14h14l3 30z" fill="#CDB48C"/><path d="M15 14V8h4v3h3V8h4v3h3V8h4v6z" fill="#CDB48C"/><rect x="22" y="20" width="4" height="7" rx="2" fill="#3A3F45"/>
<path d="M19 33h3M26 37h4M20 40h3" stroke-width=".900"/><path d="M21.500 44v-6q2.500-3 5 0v6" fill="#3A3F45"/>'''


def _colonia():
    return f'''<path d="M24 20V6" stroke-width="1.600"/><path d="M24 6h9v6h-9z" fill="{ROSSO}"/><rect x="3" y="20" width="42" height="21" fill="{MURO}"/><path d="M2 20h44" stroke-width="2.600"/>
<g fill="#BFE3E0"><rect x="6" y="24" width="5" height="6"/><rect x="13.500" y="24" width="5" height="6"/><rect x="29.500" y="24" width="5" height="6"/><rect x="37" y="24" width="5" height="6"/></g>
<path d="M21 41V30q3-4 6 0v11" fill="{LEGNO}"/><path d="M1 41h46" stroke-width="1.600"/>'''


def _porto():
    return f'''<path d="M29 42 31.500 15h7L41 42z" fill="#fff"/><path d="M30.700 23h8.600l.500 6h-9.600z" fill="{ROSSO}"/><rect x="31.500" y="8" width="7" height="7" fill="{SOLE}"/><path d="M30 8l5-5 5 5z" fill="{I}"/>
<path d="M39 11h7M39 13.500l6 3" stroke="{SOLE}" stroke-width="1.400"/><path d="M13 33V18" stroke-width="1.600"/><path d="M13 19l9 12H13z" fill="#fff"/><rect x="6" y="28" width="6" height="5" fill="#fff"/>
<path d="M2 33h22l-3 8H5z" fill="{BLU}"/><path d="M1 45q4-3 8 0t8 0 8 0 8 0 8 0 6 0" fill="none" stroke="{MARE}" stroke-width="1.800"/>'''


def _forte():
    return f'''<path d="M24 16V3M19 3v5q5 4 10 0V3" fill="none" stroke-width="2"/><path d="M10 42V17h4v3h4v-3h4v3h4v-3h4v3h4v-3h4v25z" fill="#C9A47C"/>
<path d="M3 43V24l9-5v24zM45 43V24l-9-5v24z" fill="#B58E66"/><path d="M20.500 43V34q3.500-5 7 0v9z" fill="#3A3F45"/><path d="M16 27h3M29 27h3" stroke-width="2"/><path d="M1 43h46" stroke-width="1.600"/>'''


DISEGNI = {
    "stazione": _stazione(), "cancello": _cancello(), "villa": _villa(), "tennis": _tennis(), "campo": _campo(),
    "campetto": _campo("#D98A4B"), "parchetto": _parchetto(), "pini": _pini(), "vialetto": _vialetto(), "scala": _scala(),
    "cabine": _cabine(), "lido1": _lido(SOLE, "#fff"), "lido2": _lido(BLU, "#8ED1A5"), "spiaggia": _spiaggia(),
    "sbarra": _sbarra(), "fontanella": _fontanella(), "muretto": _muretto(), "bar": _bar(), "forno": _forno(),
    "piazzetta": _piazzetta(), "tabaccaio": _tabaccaio(), "lungomare": _lungomare(), "pizza": _pizza(),
    "rotonda": _rotonda(), "ciambella": _ciambella(), "gelato": _gelato(), "mercato": _mercato(), "sala": _sala(),
    "edicola": _edicola(), "rudere": _rudere(), "terrazza": _terrazza(), "chiesa": _chiesa(), "garage": _garage(),
    "piazza": _piazza(), "sirena": _sirena(), "torre": _torre(), "colonia": _colonia(), "porto": _porto(), "forte": _forte(),
}

# Segni piccoli sparsi per dare l'idea del posto
MINI = {
    "casa": f'<path d="M1 9V5l4-3.500L9 5v4z" fill="{MURO}"/><path d="M0 5.300 5 1l5 4.300" fill="none" stroke="{TETTO}" stroke-width="1.600"/>',
    "palazzo": f'<rect x="1.500" y="3" width="7" height="6.500" fill="{MURO}"/><path d="M.800 3h8.400" stroke="{GRIGIO}" stroke-width="1.800"/><path d="M5 9.500V7" stroke-width="1.200"/>',
    "pino": f'<circle cx="5" cy="5" r="4.200" fill="{VERDE}"/><circle cx="3.800" cy="3.800" r="1.400" fill="#5DB389" stroke="none"/>',
}
for _k, _c in enumerate([ROSSO, BLU, SOLE]):
    MINI["ombrellone%d" % _k] = f'<circle cx="5" cy="5" r="3.800" fill="{_c}"/><circle cx="5" cy="5" r="1.100" fill="#fff" stroke="none"/>'


def simboli():
    out = []
    for nome, corpo in DISEGNI.items():
        out.append(f'<symbol id="i-{nome}" viewBox="0 0 48 48"><g stroke="{I}" stroke-width="1.400" stroke-linejoin="round" stroke-linecap="round">{corpo}</g></symbol>')
    for nome, corpo in MINI.items():
        out.append(f'<symbol id="m-{nome}" viewBox="0 0 10 10"><g stroke="{I}" stroke-width=".800" stroke-linejoin="round">{corpo}</g></symbol>')
    return "\n".join(out)
