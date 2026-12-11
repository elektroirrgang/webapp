"""Elio-Stil: Desktop und Mobil sind getrennte Oberflächen (Max 11.12.2026).
src/elio/gemeinsam.css  – nur @keyframes/@font-face (für beide)
src/elio/mobil.css      – Oberfläche Handy und iPad (alles, was NICHT im Elio-Fenster gilt)
src/elio/desktop.css    – Oberfläche Elio-Fenster am PC (html.elio-popout)
Der Build setzt vor jede Regel einen Bereich ohne Spezifität (:where), damit eine Regel aus mobil.css
den Desktop nie trifft und umgekehrt. Die Dateien selbst bleiben normal lesbar."""
import re

def _split_top(sel):
    out, depth, cur = [], 0, ""
    for ch in sel:
        if ch in "([": depth += 1
        elif ch in ")]": depth -= 1
        if ch == "," and depth == 0: out.append(cur); cur = ""
        else: cur += ch
    out.append(cur); return out

def _prefix_sel(sel, cond):
    s = sel.strip()
    if not s: return sel
    if ".elio-popout" in s: return sel   # .elio-popout sitzt selbst am html – solche Regeln sind schon eindeutig
    m = re.match(r"^(html|:root)((?:[.:\[#][^\s>+~]*)?)(.*)$", s, re.S)
    if m:   # Bedingung in das html-Glied einbauen
        return m.group(1) + ":where(" + cond + ")" + m.group(2) + m.group(3)
    return ":where(html" + cond + ") " + s

def _blocks(css):
    out, cur, depth, i, n = [], "", 0, 0, len(css)
    while i < n:
        if css.startswith("/*", i):
            j = css.index("*/", i) + 2; cur += css[i:j]; i = j; continue
        c = css[i]
        if c in "\"'":
            j = i + 1
            while css[j] != c: j += 2 if css[j] == "\\" else 1
            cur += css[i:j + 1]; i = j + 1; continue
        cur += c
        if c == "{": depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0: out.append(cur); cur = ""
        i += 1
    if cur.strip(): out.append(cur)
    return out

def prefix(css, cond):
    res = []
    for bl in _blocks(css):
        k = bl.find("{")
        if k < 0: res.append(bl); continue
        head, body = bl[:k], bl[k:]
        lead = re.match(r"^(\s*(?:/\*.*?\*/\s*)*)", head, re.S).group(1); h = head[len(lead):]
        if h.strip().startswith("@keyframes") or h.strip().startswith("@font-face"):
            res.append(bl); continue
        if h.strip().startswith("@"):
            inner = body[1:body.rfind("}")]
            res.append(lead + h + "{" + prefix(inner, cond) + "}"); continue
        res.append(lead + ",".join(_prefix_sel(x, cond) for x in _split_top(h)) + " " + body)
    return "".join(res)

def baue(root):
    g = (root / "src/elio/gemeinsam.css").read_text(encoding="utf-8")
    m = (root / "src/elio/mobil.css").read_text(encoding="utf-8")
    d = (root / "src/elio/desktop.css").read_text(encoding="utf-8")
    css = g + "\n/* ---- Mobil ---- */\n" + prefix(m, ":not(.elio-popout)") + "\n/* ---- Desktop ---- */\n" + prefix(d, ".elio-popout")
    return css.replace("\\", "\\\\").replace("`", "\\`").replace("${", "\\${")
