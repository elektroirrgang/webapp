"""Baut den Dot-Atlas (helm-neo-atlas-v3.webp) aus dem bisherigen Atlas + den neuen Posen aus dem ChatGPT-Paket.
Aufruf: python3 tools/dot_atlas.py <Ordner mit animations.json und frames/> <bisheriger Atlas (webp)>
Neue Bilder (768x832) werden auf die Zellgröße 384x416 halbiert und so verschoben, dass die Fußlinie (unterster
Pixel) und die Mitte zur bisherigen Ruhepose passen – sonst springt Dot beim Wechsel alter/neuer Animationen."""
import json, sys, pathlib
from PIL import Image
paket, alt_atlas = pathlib.Path(sys.argv[1]), sys.argv[2]
root = pathlib.Path(__file__).resolve().parent.parent
F = json.loads((root / "uebersicht/elio/helm-neo-frames.json").read_text(encoding="utf-8"))
A = json.loads((paket / "animations.json").read_text(encoding="utf-8"))
CW, CH, SP = F["cell"]["width"], F["cell"]["height"], 8
alt = Image.open(alt_atlas).convert("RGBA")
assert alt.size == (F["size"]["width"], F["size"]["height"])
r = F["restingPose"]; ref = alt.crop((r["x"], r["y"], r["x"] + r["w"], r["y"] + r["h"])).getbbox()
ref_unten, ref_mitte = ref[3], (ref[0] + ref[2]) / 2
NAMEN = {"idle": "rest", "compact": "compact", "reading": "reading", "listening": "listening", "thinking": "thinking",
         "searchWeb": "search-web", "searchInternal": "search-internal", "waiting": "waiting-cue", "aha": "aha"}
bilder = []
for st, neu in NAMEN.items():
    for f in A["states"][st]["frames"]:
        bilder.append((neu, f))
zeilen = (len(bilder) + SP - 1) // SP
H0 = alt.size[1]; out = Image.new("RGBA", (alt.size[0], H0 + zeilen * CH), (0, 0, 0, 0)); out.paste(alt, (0, 0))
# Versatz einmal aus der neuen Ruhepose bestimmen (alle neuen Bilder teilen laut Paket dieselbe Fußlinie)
ruhe = Image.open(paket / "frames/dot-ruhe.png").convert("RGBA").resize((CW, CH), Image.LANCZOS); bb = ruhe.getbbox()
dx, dy = round(ref_mitte - (bb[0] + bb[2]) / 2), ref_unten - bb[3]
anim = {}
for i, (neu, f) in enumerate(bilder):
    im = Image.open(paket / f["src"]).convert("RGBA").resize((CW, CH), Image.LANCZOS)
    zelle = Image.new("RGBA", (CW, CH), (0, 0, 0, 0)); zelle.paste(im, (dx, dy), im)
    x, y = (i % SP) * CW, H0 + (i // SP) * CH; out.paste(zelle, (x, y))
    a = anim.setdefault(neu, {"loop": A["states"][[k for k, v in NAMEN.items() if v == neu][0]]["loop"], "frames": []})
    a["frames"].append({"x": x, "y": y, "w": CW, "h": CH, "durationMs": f["durationMs"] or 1000})
F["animations"].update(anim)
F["image"] = "/bilder/elio/helm-neo-atlas-v3.webp"; F["size"] = {"width": out.size[0], "height": out.size[1]}
out.save(root / "bilder/elio/helm-neo-atlas-v3.webp", "WEBP", quality=92, method=6)
(root / "uebersicht/elio/helm-neo-frames.json").write_text(json.dumps(F, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print("Atlas", out.size, "neue Animationen", {k: len(v["frames"]) for k, v in anim.items()}, "Versatz", dx, dy)
