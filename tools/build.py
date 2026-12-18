import base64, datetime, json, pathlib, shutil, subprocess

root = pathlib.Path(__file__).resolve().parent.parent
import sys as _sys; _sys.path.insert(0, str(root / "tools")); import elio_css as _elio_css
import re
def _neu_in_app():
    """docs/neu.md: Zeilen „- Version · Datum · Text“ → Liste für „Neu in der App“ (Max 17.12.2026)"""
    p = root / "docs/neu.md"
    if not p.exists():
        return []
    L = []
    for z in p.read_text(encoding="utf-8").splitlines():
        if z.startswith("- ") and z.count(" · ") >= 2:
            v, d, t = z[2:].split(" · ", 2)
            t, _, x = t.partition(" | ")
            L.append({"v": v.strip(), "d": d.strip(), "t": t.strip(), "x": x.strip()})
    return L[:80]

# Pflicht (Max 17.12.2026): jede Version braucht eine Zeile in docs/neu.md – neue Funktion oder „Behoben: …“. Sonst bricht der Bau ab.
_ver = (root / "VERSION").read_text(encoding="utf-8").strip()
if _ver not in [x["v"] for x in _neu_in_app()]:
    raise SystemExit(f"\n✗ docs/neu.md: Für Version {_ver} fehlt eine Zeile.\n  Oben ergänzen: - {_ver} · {datetime.date.today().strftime('%d.%m.%Y')} · Titel | Erklärung   (Fehler: Titel mit „Behoben: “ beginnen)\n")

def _elio_js():   # Elio: Stil aus src/elio/{gemeinsam,mobil,desktop}.css einsetzen (Max 11.12.2026: Desktop und Mobil getrennt)
    t = (root / "src/elio.js").read_text(encoding="utf-8")
    assert "/*ELIO_CSS*/" in t
    # Werkzeuge im Seitenbereich sind Module (Max 11.12.2026): src/elio/module/<name>.js wird an seiner Stelle eingesetzt
    # alle Dateien in src/elio/module/*.js werden am Platzhalter eingesetzt – neues Werkzeug = neue Datei, sonst nichts
    assert t.count("  /*ELIO_MODULE*/") == 1
    t = t.replace("  /*ELIO_MODULE*/", "\n".join(p.read_text(encoding="utf-8").rstrip("\n") for p in sorted((root / "src/elio/module").glob("*.js"))))
    return t.replace("/*ELIO_CSS*/", _elio_css.baue(root))
b64 = lambda p: base64.b64encode((root / p).read_bytes()).decode()
import hashlib, re
# Versionsnummer wird von Hand in der Datei VERSION gepflegt (Major.Minor.Patch, 1.0.0 = mit Synchronisation)
V = (root / "VERSION").read_text(encoding="utf-8").strip()
n = V
version = f"{V} · {datetime.date.today().strftime('%d.%m.%Y')}"


# Herstellerbilder vom eigenen Server: nur Einträge, deren Datei in bilder/ wirklich liegt (tools/bilder.py)
_liste = root / "bilder" / "liste.json"
# Bilder, die schon im SharePoint liegen (Stand der Liste bilder/alle.json), behalten ihre Zuordnung auch ohne Datei auf dem Server
_alle_json = root / "bilder" / "alle.json"
_IM_SP = {n for n in json.loads(_alle_json.read_text(encoding="utf-8")) if not n.startswith("katalog/")} if _alle_json.exists() else set()
# Produktdatenbank (1.63.0): eine Datei für alle Apps – E-Check hat sie ganz eingebaut, EVSE nur die Wallboxen, Baustelle nur das Material,
# die Übersicht nichts (lädt bei Bedarf produkte/daten.json). Erzeugt aus den bisherigen Katalogen: tools/produkte.cjs
subprocess.run(["node", str(root / "tools/produkte.cjs")], check=True)
_PD = json.loads((root / "produkte/daten.json").read_text(encoding="utf-8"))
def _pd_js(bereich=None, voll=False, app=""):
    L = _PD["produkte"] if voll else [p for p in _PD["produkte"] if bereich and bereich in p.get("ber", [])]
    return json.dumps({"stand": _PD["stand"], "n": _PD["n"], "voll": voll, "app": app, "produkte": L}, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c")
PD_APP = {"echeck/index.html": _pd_js(voll=True, app="echeck"), "evse/index.html": _pd_js("wallbox", app="evse"), "baustelle/index.html": _pd_js("material", app="baustelle"), "uebersicht/index.html": _pd_js(app="uebersicht")}
_PD_SRC = (root / "src/produkte.js").read_text(encoding="utf-8")

BILDER = {u: n for u, n in (json.loads(_liste.read_text(encoding="utf-8")).items() if _liste.exists() else []) if (root / "bilder" / n).exists() or n in _IM_SP}



# ---- Hover nur für echte Maus (Max 13.11.2026) ----
# Am Handy bleibt ein :hover nach dem Antippen "hängen" (z. B. Kreis unter dem Zurück-Pfeil auf der nächsten Seite),
# manche Android-Geräte melden sogar (hover:hover). Darum wird beim Bauen JEDE :hover-Regel in den Haupt-<style>-Blöcken
# in @media (hover:hover) and (pointer:fine) gelegt; bestehende (hover:hover)-Abfragen bekommen "and (pointer:fine)" dazu.
# Quelltext bleibt unverändert, neue Regeln sind automatisch mit erfasst.
_HQ = "(hover:hover) and (pointer:fine)"
def _sel_teilen(sel):
    teile, tiefe, start = [], 0, 0
    for i, ch in enumerate(sel):
        if ch in "([": tiefe += 1
        elif ch in ")]": tiefe -= 1
        elif ch == "," and tiefe == 0: teile.append(sel[start:i]); start = i + 1
    teile.append(sel[start:]); return [t for t in (x.strip() for x in teile) if t]
def _block_ende(css, j):
    tiefe, i, n = 0, j, len(css)
    while i < n:
        if css.startswith("/*", i):
            k = css.find("*/", i + 2); i = n if k < 0 else k + 2; continue
        c = css[i]
        if c in "\"'":
            k = i + 1
            while k < n and css[k] != c:
                k += 2 if css[k] == "\\" else 1
            i = k + 1; continue
        if c == "{": tiefe += 1
        elif c == "}":
            tiefe -= 1
            if tiefe == 0: return i
        i += 1
    return n - 1
# zusätzlich: nach Bedienung mit dem Finger (Klasse "per-finger" an <html>, setzt kopf.js) gilt kein :hover – auch wenn das Gerät "Maus" meldet.
# :where() hält die Spezifität gleich, die Reihenfolge der Regeln bleibt.
def _tipp(sel):
    return sel if re.match(r"^(:root|html)\b", sel) else ":where(html:not(.per-finger)) " + sel
def hover_maus(css, in_hover=False, nur_tipp=False):
    out, i, n = [], 0, len(css)
    while i < n:
        if css[i].isspace():
            k = i
            while k < n and css[k].isspace(): k += 1
            out.append(css[i:k]); i = k; continue
        if css.startswith("/*", i):
            k = css.find("*/", i + 2); k = n if k < 0 else k + 2; out.append(css[i:k]); i = k; continue
        j = css.find("{", i); k = css.find("}", i)
        if j < 0 or (0 <= k < j): out.append(css[i:]); break
        kopf = css[i:j]; e = _block_ende(css, j); innen = css[j + 1:e]; pre = kopf.strip()
        if pre.startswith("@media"):
            hq = "hover:hover" in pre.replace(" ", "")
            if hq and "pointer:fine" not in pre.replace(" ", ""): kopf = re.sub(r"\(\s*hover\s*:\s*hover\s*\)", "(hover:hover) and (pointer:fine)", kopf)
            out.append(kopf + "{" + hover_maus(innen, in_hover or hq, hq) + "}")
        elif pre.startswith("@supports") or pre.startswith("@layer") or pre.startswith("@container"):
            out.append(kopf + "{" + hover_maus(innen, in_hover) + "}")
        elif pre.startswith("@") or ":hover" not in pre:
            out.append(css[i:e + 1])
        elif in_hover:   # schon in einer (hover:hover)-Abfrage: nur die Finger-Sperre ergänzen
            ws = kopf[:len(kopf) - len(kopf.lstrip())]
            S = _sel_teilen(pre); H = [x for x in S if ":hover" in x]; R = [x for x in S if ":hover" not in x]
            out.append(ws + ",".join(R + [_tipp(x) for x in H]) + "{" + innen + "}")
        else:
            ws = kopf[:len(kopf) - len(kopf.lstrip())]
            S = _sel_teilen(pre); H = [x for x in S if ":hover" in x]; R = [x for x in S if ":hover" not in x]
            if R: out.append(ws + ",".join(R) + "{" + innen + "}"); ws = ""
            out.append(ws + "@media " + _HQ + "{" + ",".join(_tipp(x) for x in H) + "{" + innen + "}}")
        i = e + 1
    return "".join(out)
def hover_html(html):
    teile, pos = [], 0
    for m in re.finditer(r"<style([^>]*)>(.*?)</style>", html, re.S):
        a = m.start(); s0 = html.rfind("<script", 0, a); s1 = html.rfind("</script>", 0, a)
        if s0 > s1: continue   # <style> in einem Script-Text (PDF, Etiketten …) – nicht anfassen
        teile.append(html[pos:m.start(2)]); teile.append(hover_maus(m.group(2))); pos = m.end(2)
    teile.append(html[pos:]); return "".join(teile)

# Logo (neu gezeichnet 11/2026): in der Oberfläche als SVG (scharf auf jedem Bildschirm), in den PDFs als PNG –
# jsPDF kann kein SVG. Standard ist die Version mit Schatten wie im Original (Max 27.11.2026).
LOGO_HELL = "data:image/svg+xml;base64," + b64("brand/logo-v2-hell.svg")
LOGO_DUNKEL = "data:image/svg+xml;base64," + b64("brand/logo-v2-dunkel.svg")
LOGO_PDF = "data:image/png;base64," + b64("brand/logo-v2-pdf.png")


# Katalogbilder werden separat und unveränderlich nach Inhaltsstand veröffentlicht.
_kat_src = root / "src/katalog"
_kat_index = (_kat_src / "index.json").read_text(encoding="utf-8")
_kat_hash = hashlib.sha256(_kat_index.encode("utf-8")).hexdigest()[:16]
# Die Katalogbilder (u. a. Electromarker-Grafiken, Nutzung per E-Mail erlaubt) liegen NICHT öffentlich auf dem Server, sondern wie die
# Produktbilder im SharePoint unter „_App/Bilder“ (Name „katalog~assets~<id>.<endung>“), lesbar nur nach der Anmeldung.
# Hochgeladen werden sie einmal vom Entwickler: Gebäudetechnik › Einstellungen › Labor › „Gerätekatalog-Bilder hochladen“.
_kat_js = (root / "src/geraetekatalog.js").read_text(encoding="utf-8")
_kat_js = _kat_js.replace("/*KATALOG_INDEX*/[]", json.dumps(json.loads(_kat_index)["assets"], ensure_ascii=False).replace("<", "\\u003c"))
_kat_js = _kat_js.replace("/*KATALOG_PROFILE*/{}", (_kat_src / "profiles.json").read_text(encoding="utf-8"))
_kat_js = _kat_js.replace('/*KATALOG_ROOT*/""', json.dumps("../bilder/katalog/"))
_kat_js = (_kat_src / "klemmen-engine.js").read_text(encoding="utf-8") + "\n" + _kat_js

def baue(quelle, ziel, icon):
    html = (root / quelle).read_text(encoding="utf-8")
    html = html.replace("/*PDFSTIL*/", (root / "src/pdfstil.js").read_text(encoding="utf-8"))
    html = html.replace("<!--JSPDF-->", (root / "vendor/jspdf.umd.min.js").read_text(encoding="utf-8"))
    html = html.replace("<!--MSAL-->", (root / "vendor/msal-browser-3.28.1.min.js").read_text(encoding="utf-8"))
    html = html.replace("<!--EHANDWERK-->", "data:image/jpeg;base64," + b64("brand/e-handwerk.jpg"))
    html = html.replace("<!--VERSION-->", version)
    # Wallboxen der EVSE-App kommen aus der Produktdatenbank (wallbox-daten.js ist nur noch Eingabe für tools/produkte.cjs)
    html = html.replace("/*WALLBOXDATEN*/", "const katSeedZeilen=()=>pdWallboxZeilen();")
    html = html.replace("/*BIBLIOTHEK*/", (root / "src/bibliothek.js").read_text(encoding="utf-8") + "\n" + (root / "src/ablage.js").read_text(encoding="utf-8") + "\n" + _PD_SRC.replace("/*PD_DATEN*/null", PD_APP[ziel]))
    html = html.replace("/*DEMO*/", (root / "src/demo.js").read_text(encoding="utf-8") + "\n" + (root / "src/tour.js").read_text(encoding="utf-8") + "\n" + (root / "src/fern.js").read_text(encoding="utf-8"))
    html = html.replace("/*BLATT*/", (root / "src/blatt.js").read_text(encoding="utf-8"))
    html = html.replace("/*FELDER*/", (root / "src/blatt.css").read_text(encoding="utf-8") + "\n" + (root / "src/farbwahl.css").read_text(encoding="utf-8") + "\n" + (root / "src/datumwahl.css").read_text(encoding="utf-8") + "\n" + (root / "src/felder.css").read_text(encoding="utf-8") + "\n" + (root / "src/geraetekatalog.css").read_text(encoding="utf-8") + "\n" + (root / "src/plaene.css").read_text(encoding="utf-8") + "\n" + (root / "src/hydraulik.css").read_text(encoding="utf-8") + "\n" + (root / "src/produkte.css").read_text(encoding="utf-8") + ("\n" + (root / "src/dateisymbole.css").read_text(encoding="utf-8") if quelle == "src/start.html" else ""))
    html = html.replace("/*KOPF*/", (root / "src/kopf.js").read_text(encoding="utf-8").replace("/*BILDER*/{}", json.dumps(BILDER, ensure_ascii=False)))
    html = html.replace("/*PROFIL*/", (root / "src/ebene.js").read_text(encoding="utf-8") + "\n" + (root / "src/profil.js").read_text(encoding="utf-8").replace("/*NEU_IN_APP*/[]", json.dumps(_neu_in_app(), ensure_ascii=False)) + "\n" + (root / "src/wuensche.js").read_text(encoding="utf-8"))
    if _neu_in_app():   # „Wie weit sind die Apps?“: Stand = Datum der neuesten Zeile in docs/neu.md
        import re as _re0
        html = _re0.sub(r'const ENTW_STAND="[^"]*";', 'const ENTW_STAND="' + _neu_in_app()[0]["d"] + '";', html)
    html = html.replace("/*ANFORDERUNG*/", (root / "src/anforderung.js").read_text(encoding="utf-8") + "\n" + (root / "src/labor.js").read_text(encoding="utf-8") + "\n" + (root / "src/nfc-diag.js").read_text(encoding="utf-8") + ("\n" + (root / "src/dateisymbole.js").read_text(encoding="utf-8") if quelle == "src/start.html" else ""))   # Datei-Symbole (Entwicklerseite) nur in der Übersicht
    html = html.replace("/*ABGLEICH*/", (root / "src/abgleich.js").read_text(encoding="utf-8"))
    html = html.replace("/*ANSCHLUSS*/", (root / "src/anschluss.js").read_text(encoding="utf-8").replace("/*MFTSVG*/\"\"", json.dumps((root / "src/geraete/pruefgeraet.svg").read_text(encoding="utf-8"), ensure_ascii=False)).replace("/*FEVSVG*/\"\"", json.dumps((root / "src/geraete/fev300.svg").read_text(encoding="utf-8"), ensure_ascii=False)))
    html = html.replace("/*FILTER*/", (root / "src/filter.js").read_text(encoding="utf-8"))
    html = html.replace("/*KUNDE*/", (root / "src/farbwahl.js").read_text(encoding="utf-8") + "\n" + (root / "src/datumwahl.js").read_text(encoding="utf-8") + "\n" + (root / "src/kunde.js").read_text(encoding="utf-8") + "\n" + (root / "src/funktionen.js").read_text(encoding="utf-8") + "\n" + (root / "src/parken.js").read_text(encoding="utf-8") + "\n" + (root / "src/standort.js").read_text(encoding="utf-8") + "\n" + (root / "src/kdimport.js").read_text(encoding="utf-8") + "\n" + (root / "src/ki.js").read_text(encoding="utf-8") + "\n" + (root / "src/handbuch-link.js").read_text(encoding="utf-8") + "\n" + (root / "src/suche.js").read_text(encoding="utf-8") + "\n" + (root / "src/foto-markieren.js").read_text(encoding="utf-8") + "\n" + (root / "src/plausi.js").read_text(encoding="utf-8") + "\n" + (root / "src/rechner.js").read_text(encoding="utf-8") + "\n" + (root / "src/scanner.js").read_text(encoding="utf-8") + "\n" + (root / "src/bilder-sp.js").read_text(encoding="utf-8") + "\n" + _elio_js() + "\n" + (root / "src/hochformat.js").read_text(encoding="utf-8"))
    html = html.replace("/*ECHECKPRUEF*/", (root / "src/lbx-zip.js").read_text(encoding="utf-8") + "\n" + (root / "src/echeck-pruef.js").read_text(encoding="utf-8") + "\n" + (root / "src/wisch.js").read_text(encoding="utf-8") + "\n" + (root / "src/netzplan.js").read_text(encoding="utf-8") + "\n" + (root / "src/netzmessen.js").read_text(encoding="utf-8"))
    html = html.replace("/*LEGENDE*/", (root / "src/legende.js").read_text(encoding="utf-8") + "\n" + _kat_js)
    html = html.replace("<!--ECHECK_PLAKETTE-->", "data:image/jpeg;base64," + b64("brand/echeck-plakette.jpg"))
    html = html.replace("/*VERTEILER*/", (root / "src/verteiler.js").read_text(encoding="utf-8") + "\n" + (root / "src/material-daten.js").read_text(encoding="utf-8") + "\n" + (root / "src/vt-aufnahme.js").read_text(encoding="utf-8") + "\n" + ((root / "src/vp.js").read_text(encoding="utf-8") + "\n" if "/*VORGAENGE*/" not in html else "") + (root / "src/vt-konfig.js").read_text(encoding="utf-8") + "\n" + (root / "src/zaehlerschrank.js").read_text(encoding="utf-8") + "\n" + (root / "src/zs-zeichnung.js").read_text(encoding="utf-8") + "\n" + (root / "src/vt-uebersicht.js").read_text(encoding="utf-8") + "\n" + (root / "src/anlagenpass.js").read_text(encoding="utf-8") + "\n" + (root / "src/vt-elio.js").read_text(encoding="utf-8"))
    html = html.replace("/*QR*/", (root / "vendor/qrcode-generator.min.js").read_text(encoding="utf-8") + "\n" + (root / "src/qr-kern.js").read_text(encoding="utf-8") + "\n" + (root / "src/qr.js").read_text(encoding="utf-8") + "\n" + (root / "src/knx.js").read_text(encoding="utf-8") + "\n" + (root / "src/raumarten.js").read_text(encoding="utf-8") + "\n" + (root / "src/gebaeude-verw.js").read_text(encoding="utf-8") + "\n" + (root / "src/knx-projekt.js").read_text(encoding="utf-8") + "\n" + (root / "src/ets-import.js").read_text(encoding="utf-8") + "\n" + (root / "src/knx-plan.js").read_text(encoding="utf-8") + "\n" + (root / "src/knx-arbeit.js").read_text(encoding="utf-8") + "\n" + (root / "src/knx-vorlagen.js").read_text(encoding="utf-8") + "\n" + (root / "src/knx-symbole.js").read_text(encoding="utf-8") + "\n" + (root / "src/knx-katalog.js").read_text(encoding="utf-8") + "\n" + (root / "src/plaene.js").read_text(encoding="utf-8") + "\n" + (root / "src/plan-werk.js").read_text(encoding="utf-8") + "\n" + (root / "src/vp-steuerung.js").read_text(encoding="utf-8") + "\n" + (root / "src/verteilerplan.js").read_text(encoding="utf-8") + "\n" + (root / "src/vp-import.js").read_text(encoding="utf-8") + "\n" + (root / "src/vp-programm.js").read_text(encoding="utf-8") + "\n" + (root / "src/vp-werkzeuge.js").read_text(encoding="utf-8") + "\n" + (root / "src/vp-ipad.js").read_text(encoding="utf-8") + "\n" + (root / "src/vp-tabelle.js").read_text(encoding="utf-8") + "\n" + (root / "src/vp-netz.js").read_text(encoding="utf-8") + "\n" + (root / "src/vp-cad.js").read_text(encoding="utf-8") + "\n" + (root / "src/vp-katalog.js").read_text(encoding="utf-8") + "\n" + (root / "src/vp-aktor.js").read_text(encoding="utf-8") + "\n" + (root / "src/ip-vektor.js").read_text(encoding="utf-8") + "\n" + (root / "src/ip-plan.js").read_text(encoding="utf-8") + "\n" + (root / "src/vp-etikett.js").read_text(encoding="utf-8") + "\n" + (root / "src/licht-plan.js").read_text(encoding="utf-8") + "\n" + (root / "src/hydraulik.js").read_text(encoding="utf-8"))
    html = html.replace("/*QRWB*/", (root / "vendor/qrcode-generator.min.js").read_text(encoding="utf-8") + "\n" + (root / "src/lbx-zip.js").read_text(encoding="utf-8") + "\n" + (root / "src/qr-kern.js").read_text(encoding="utf-8") + "\n" + (root / "src/qr-wb.js").read_text(encoding="utf-8"))
    html = html.replace("/*PDFANSICHT*/", (root / "src/pdfansicht.js").read_text(encoding="utf-8"))
    html = html.replace("/*ZEIT*/", (root / "src/zeit.js").read_text(encoding="utf-8"))
    html = html.replace("/*HANDBUCH*/", (root / "src/handbuch-vorlage.js").read_text(encoding="utf-8") + "\n" + (root / "src/handbuch.js").read_text(encoding="utf-8") + "\n" + (root / "src/handbuch-bilder.js").read_text(encoding="utf-8") + "\n" + (root / "src/skizze.js").read_text(encoding="utf-8") + "\n" + (root / "src/skizze-vorbilder.js").read_text(encoding="utf-8") + "\n" + (root / "src/handbuch-bau.js").read_text(encoding="utf-8") + "\n" + (root / "src/normen-vorlage.js").read_text(encoding="utf-8") + "\n" + (root / "src/normen.js").read_text(encoding="utf-8") + "\n" + (root / "src/normen-grafik.js").read_text(encoding="utf-8") + "\n" + (root / "src/buch.js").read_text(encoding="utf-8"))
    html = html.replace("/*FRISTEN*/", (root / "src/fristen.js").read_text(encoding="utf-8") + "\n" + (root / "src/betrieb.js").read_text(encoding="utf-8"))
    html = html.replace("/*DATEIEN*/", (root / "src/dateien.js").read_text(encoding="utf-8"))
    html = html.replace("/*VORGAENGE*/", (root / "src/vp.js").read_text(encoding="utf-8") + "\n" + (root / "src/vorgaenge.js").read_text(encoding="utf-8"))
    html = html.replace("/*ANLAGEN*/", (root / "src/anlagen.js").read_text(encoding="utf-8"))
    html = html.replace("/*KALENDER*/", (root / "src/kalender.js").read_text(encoding="utf-8") + "\n" + (root / "src/kverlauf.js").read_text(encoding="utf-8"))   # Verlauf/Erinnerungen beim Kunden (CRM) nur in der Übersicht
    if "/*VTKI*/" in html:   # Elio in der Übersicht braucht das Zeilenformat der Verteiler-Aufnahme (steht in verteiler.js)
        import re as _re
        _m = _re.search(r"const VTI_KI_SYSTEM=`.*?`;", (root / "src/verteiler.js").read_text(encoding="utf-8"), _re.S)
        html = html.replace("/*VTKI*/", _m.group(0) if _m else "")
    html = html.replace("/*MATERIAL*/", (root / "src/material-daten.js").read_text(encoding="utf-8") + "\n" + (root / "src/material.js").read_text(encoding="utf-8"))
    html = html.replace("/*ZEICHNEN*/", (root / "src/zeichnen.js").read_text(encoding="utf-8"))
    html = html.replace("/*AUFNAHME*/", (root / "src/aufnahme.js").read_text(encoding="utf-8") + "\n" + (root / "src/besichtigung.js").read_text(encoding="utf-8") + "\n" + (root / "src/abnahme.js").read_text(encoding="utf-8") + "\n" + (root / "src/schreiben.js").read_text(encoding="utf-8") + "\n" + (root / "src/texte.js").read_text(encoding="utf-8"))
    html = html.replace('href="manifest.webmanifest"', f'href="manifest.webmanifest?v={n}"')
    html = html.replace("<!--VF_MEDIEN-->", "<script>" + (root / "src/vf-medien.js").read_text(encoding="utf-8") + "</script>")  # Tafel-Ansicht: Gerät je Rahmen
    html = html.replace("<!--ICON_FAV-->", "data:image/png;base64," + b64(icon.split("/")[0] + "/icon-rund-64.png"))  # abgerundet für den Browser-Tab
    html = html.replace("<!--ICON-->", "data:image/png;base64," + b64(icon))
    html = html.replace("<!--ICON_START-->", "data:image/png;base64," + b64("uebersicht/icon-180.png"))
    html = html.replace("<!--ICON_EVSE-->", "data:image/png;base64," + b64("evse/icon-180.png"))
    html = html.replace("<!--ICON_BAU-->", "data:image/png;base64," + b64("baustelle/icon-180.png"))
    html = html.replace("<!--ICON_ECHECK-->", "data:image/png;base64," + b64("echeck/icon-180.png"))
    html = html.replace("<!--LOGO_HELL-->", LOGO_HELL)
    html = html.replace("<!--LOGO_DUNKEL-->", LOGO_DUNKEL)
    html = html.replace("<!--LOGO_PDF-->", LOGO_PDF)
    for w in (400, 600, 700, 800):
        html = html.replace(f"<!--F{w}-->", b64(f"vendor/fonts/manrope-latin-{w}-normal.woff2"))
    html = hover_html(html)
    (root / ziel).write_text(html, encoding="utf-8")
    # Cache-Name des Service Workers folgt automatisch Version + Inhalt, nie mehr von Hand hochzählen
    sw = root / pathlib.Path(ziel).parent / "sw.js"
    h = hashlib.sha1(html.encode("utf-8")).hexdigest()[:8]
    t = sw.read_text(encoding="utf-8")
    t = re.sub(r'const CACHE = "([a-z]+)-v[^"]*"', lambda m: f'const CACHE = "{m.group(1)}-v{V}-{h}"', t, count=1)
    sw.write_text(t, encoding="utf-8")
    print(f"{ziel}: {len(html)} Zeichen, Cache {m.group(1) if (m:=re.search(r'const CACHE = \"([^\"]+)\"', t)) else '?'}")


# Liste aller Bilddateien auf dem Server – für den einmaligen Umzug in den SharePoint (bilder-sp.js)
_alle = sorted(str(p.relative_to(root / "bilder")) for p in (root / "bilder").rglob("*") if p.is_file() and p.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp", ".gif", ".avif", ".svg") and not str(p.relative_to(root / "bilder")).startswith("katalog/"))   # Katalogbilder gehören nie auf den Server
# Nur ergänzen, nie verkleinern (Max 18.11.2026): Bilder, die schon im SharePoint liegen, bleiben in der Liste, auch wenn die Datei
# hier gelöscht ist. Dateien, die gerade auf dem Server liegen, stehen vorn – bilder-sp.js prüft am ersten Eintrag, ob es etwas hochzuladen gibt.
if _alle: (root / "bilder" / "alle.json").write_text(json.dumps(_alle + [n for n in sorted(_IM_SP) if n not in set(_alle)], ensure_ascii=False), encoding="utf-8")
baue("src/start.html", "uebersicht/index.html", "uebersicht/icon-180.png")
baue("src/app.html", "evse/index.html", "evse/icon-180.png")

# Elio am PC als eigene App (Max 15.12.2026): /elio/ ist die Übersicht im Elio-Modus mit eigenem Manifest und Symbol – bewusst außerhalb
# von /uebersicht/, damit Chrome/Edge das Fenster nicht der installierten Übersicht zuordnen.
# <base> lässt alle relativen Adressen (sw.js, pdfjs, ../evse/ …) weiter auf /uebersicht/ zeigen; Anmeldung läuft über /uebersicht/.
def baue_elio():
    html = (root / "uebersicht/index.html").read_text(encoding="utf-8")
    html = html.replace('<meta charset="utf-8">\n', '<meta charset="utf-8">\n<base href="/uebersicht/">\n<script>/* Sprungmarken (#…) im Elio-Fenster nicht über <base> zur Übersicht schicken */\ndocument.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest(\'a[href^="#"]\');if(!a)return;e.preventDefault();var el=document.getElementById(a.getAttribute("href").slice(1));if(el)el.scrollIntoView({behavior:"smooth"});},true);</script>\n', 1)
    assert '<base href="/uebersicht/">' in html
    html = re.sub(r'<link rel="manifest" id="mfLink" href="manifest\.webmanifest[^"]*">', f'<link rel="manifest" id="mfLink" href="/elio/manifest.webmanifest?v={V}">', html, count=1)
    html = re.sub(r'<link rel="apple-touch-icon" href="[^"]*">', '<link rel="apple-touch-icon" href="data:image/png;base64,' + b64("elio/icon-180.png") + '">', html, count=1)
    html = re.sub(r'<link rel="icon" type="image/png" sizes="64x64" href="[^"]*">', '<link rel="icon" type="image/png" sizes="64x64" href="data:image/png;base64,' + b64("elio/icon-rund-64.png") + '">', html, count=1)
    html = html.replace('<meta name="apple-mobile-web-app-title" content="Übersicht">', '<meta name="apple-mobile-web-app-title" content="Elio">', 1)
    html = html.replace("<title>Übersicht</title>", "<title>Elio</title>", 1)
    (root / "elio/index.html").write_text(html, encoding="utf-8")
    print(f"elio/index.html: {len(html)} Zeichen")
baue_elio()
baue("src/baustelle.html", "baustelle/index.html", "baustelle/icon-180.png")
baue("src/echeck.html", "echeck/index.html", "echeck/icon-180.png")


for app in ("evse", "uebersicht", "baustelle", "echeck"):
    (root / app / "pdfjs").mkdir(exist_ok=True)
    for f in ("pdf.min.js", "pdf.worker.min.js"):
        shutil.copyfile(root / "vendor/pdfjs" / f, root / app / "pdfjs" / f)


# Öffentliche Info-Seite hinter den QR-Aufklebern (/q/) – ohne Daten, nur Kontakt; angemeldete Mitarbeiter gehen weiter in die App
def baue_qr():
    html = (root / "src/qr-seite.html").read_text(encoding="utf-8")
    html = html.replace("<!--LOGO_HELL-->", LOGO_HELL)
    html = html.replace("<!--LOGO_DUNKEL-->", LOGO_DUNKEL)
    html = html.replace("<!--ICON_FAV-->", "data:image/png;base64," + b64("echeck/icon-rund-64.png"))
    for w in (400, 700, 800):
        html = html.replace(f"<!--F{w}-->", b64(f"vendor/fonts/manrope-latin-{w}-normal.woff2"))
    (root / "q").mkdir(exist_ok=True)
    (root / "q" / "index.html").write_text(html, encoding="utf-8")
    shutil.copyfile(root / "src/fi-pruefung.ics", root / "q" / "fi-pruefung.ics")
    print(f"q/index.html: {len(html)} Zeichen")
    # Impressum und Datenschutz für die öffentlichen Seiten (QR-Seite, Anmeldeseiten) – /recht/
    r = (root / "src/recht.html").read_text(encoding="utf-8")
    r = r.replace("<!--LOGO_HELL-->", LOGO_HELL)
    r = r.replace("<!--LOGO_DUNKEL-->", LOGO_DUNKEL)
    r = r.replace("<!--ICON_FAV-->", "data:image/png;base64," + b64("echeck/icon-rund-64.png"))
    for w in (400, 700, 800):
        r = r.replace(f"<!--F{w}-->", b64(f"vendor/fonts/manrope-latin-{w}-normal.woff2"))
    (root / "recht").mkdir(exist_ok=True)
    (root / "recht" / "index.html").write_text(r, encoding="utf-8")
    print(f"recht/index.html: {len(r)} Zeichen")



# Tafel-Ansicht für Vorführungen (/vorfuehren/): App groß, daneben Handy und iPad als Rahmen – Aufruf aus Labor › Vorführmodus
def baue_vf(name="vorfuehren"):
    html = (root / f"src/{name}.html").read_text(encoding="utf-8")
    html = html.replace("<!--ICON_FAV-->", "data:image/png;base64," + b64("uebersicht/icon-rund-64.png"))
    html = html.replace("/*QRGEN*/", (root / "vendor/qrcode-generator.min.js").read_text(encoding="utf-8"))
    for k, f in (("START", "uebersicht"), ("EVSE", "evse"), ("BAU", "baustelle"), ("ECHECK", "echeck")):
        html = html.replace(f"<!--ICON_{k}-->", "data:image/png;base64," + b64(f"{f}/icon-180.png"))
    for w in (400, 700, 800):
        html = html.replace(f"<!--F{w}-->", b64(f"vendor/fonts/manrope-latin-{w}-normal.woff2"))
    for w in (400, 500, 600, 700):   # Systemschrift der Geräte-Simulation (Inter, SIL OFL)
        html = html.replace(f"<!--I{w}-->", b64(f"vendor/fonts/inter-latin-{w}-normal.woff2"))
    (root / name).mkdir(exist_ok=True)
    (root / name / "index.html").write_text(html, encoding="utf-8")
    print(f"{name}/index.html: {len(html)} Zeichen")


baue_qr()
baue_vf()
(root / "emulator").mkdir(exist_ok=True)
(root / "emulator" / "geraet.js").write_text((root / "src/emu-geraet.js").read_text(encoding="utf-8"), encoding="utf-8")
baue_vf("emulator")   # Geräte-Emulator zum Testen (/emulator/) – eigene Seite, unabhängig vom Vorführmodus (Max 17.12.2026)

# Elio-Fenster (/elio/): Whiteboard nutzt den Zeichnen-Editor der Notizen – dessen Stil aus der Baustellen-App herausziehen (Max 10.12.2026)
_bs = (root / "src/baustelle.html").read_text(encoding="utf-8").split("\n")
_a = next(i for i, z in enumerate(_bs) if z.startswith("body.zg-offen{overflow:hidden}"))
_b = next(i for i, z in enumerate(_bs) if i > _a and z.startswith("@media (max-width:700px){.zg-flaeche"))
(root / "elio/zeichnen.css").write_text("/* automatisch aus src/baustelle.html (tools/build.py) – nicht von Hand ändern */\n" + "\n".join(_bs[_a:_b + 1]) + "\n", encoding="utf-8")

# Elio-Fenster: Stil und Symbole 1:1 aus der Übersicht (Max 10.12.2026: „einfach in der Übersicht gucken und das in Elio einbauen“)
import re as _re
_ue = (root / "uebersicht/index.html").read_text(encoding="utf-8")
(root / "elio/app.css").write_text("/* automatisch aus uebersicht/index.html (tools/build.py) – nicht von Hand ändern */\n" + "\n".join(_re.findall(r"<style[^>]*>(.*?)</style>", _ue, _re.S)) + "\n", encoding="utf-8")
def _objekt(txt, start):
    i = txt.index(start); j = txt.index("{", i); tiefe = 0; k = j; s = None
    while True:
        c = txt[k]
        if s:
            if c == "\\": k += 2; continue
            if c == s: s = None
        elif c in "\"'`": s = c
        elif c == "{": tiefe += 1
        elif c == "}":
            tiefe -= 1
            if tiefe == 0: return txt[j:k + 1]
        k += 1
_kopf = (root / "src/kopf.js").read_text(encoding="utf-8")
(root / "elio/app-ic.js").write_text("/* automatisch aus der Übersicht (tools/build.py) – nicht von Hand ändern */\n(function(){\n"
    + "var IC=" + _objekt(_ue, "const IC=") + ";\nvar SYNC_P=" + _objekt(_ue, "const SYNC_P=") + ";\nvar SF_IC=" + _objekt(_kopf, "const SF_IC=") + ";\n"
    + "Object.assign(IC," + _objekt((root / "src/profil.js").read_text(encoding="utf-8"), "Object.assign(IC,{einTxt") + ");\n"
    + "window.__APP_IC=IC; window.__SYNC_P=SYNC_P; window.__SF_IC=SF_IC;\n"
    + "window.__appIcon=function(n){ return '<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"'+(IC[n]||'')+'\"/></svg>'; };\n"
    + "window.__sfSvg=function(k){ return '<svg class=\"ic\" viewBox=\"0 0 24 24\" aria-hidden=\"true\"><path d=\"'+(SF_IC[k]||'')+'\"/></svg>'; };\n})();\n", encoding="utf-8")

# Elio-Fenster: Versionsanhang an alle eigenen Dateien, sonst lädt der Browser nach einem Update noch den alten Stand (Max 10.12.2026)
_ver = (root / "VERSION").read_text(encoding="utf-8").strip()
_ei = (root / "elio/index.html").read_text(encoding="utf-8")
_ei2 = _re.sub(r'((?:src|href)="/(?:src|elio)/[^"?]+\.(?:js|css))(?:\?v=[^"]*)?"', lambda m: m.group(1) + "?v=" + _ver + '"', _ei)
if _ei2 != _ei: (root / "elio/index.html").write_text(_ei2, encoding="utf-8")
