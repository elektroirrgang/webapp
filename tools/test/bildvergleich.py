"""Vergleicht gleichnamige PNGs zweier Ordner pixelgenau.
Aufruf: python3 tools/test/bildvergleich.py <vorher> <nachher> [--bilder <ordner>]
Mit --bilder werden abweichende Bilder als vorher|nachher nebeneinander gespeichert. Hinweis: wechselnde Platzhaltertexte,
Abgleich-Punkt oder ein einzelnes Pixel können Zufall sein – dann den Test einmal wiederholen."""
import sys, os
from PIL import Image, ImageChops
a, b = sys.argv[1], sys.argv[2]
aus = sys.argv[sys.argv.index("--bilder") + 1] if "--bilder" in sys.argv else None
if aus: os.makedirs(aus, exist_ok=True)
gleich = abw = 0
for n in sorted(os.listdir(b)):
    if not n.endswith(".png"): continue
    pa = os.path.join(a, n)
    if not os.path.exists(pa): print("fehlt vorher:", n); continue
    x, y = Image.open(pa).convert("RGB"), Image.open(os.path.join(b, n)).convert("RGB")
    box = None if x.size != y.size else ImageChops.difference(x, y).getbbox()
    if x.size != y.size or box:
        abw += 1; print("ABWEICHUNG", n, box or "Größe")
        if aus:
            c = Image.new("RGB", (x.width + y.width + 12, max(x.height, y.height)), "#ff00ff"); c.paste(x, (0, 0)); c.paste(y, (x.width + 12, 0)); c.save(os.path.join(aus, n))
    else: gleich += 1
print(f"{gleich + abw} verglichen, {abw} abweichend")
sys.exit(1 if abw else 0)
