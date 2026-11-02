#!/usr/bin/env python3
"""Haalt de afbeeldingen die nog op Wix staan op, bewaart ze in /images
en past alle HTML-pagina's aan zodat ze naar de eigen kopie verwijzen.

Wordt normaal uitgevoerd via GitHub: Actions > "Afbeeldingen van Wix ophalen" > Run workflow.
Lokaal kan het ook: python3 scripts/afbeeldingen-ophalen.py
"""
import json
import sys
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = "https://www.dediliehoeve.be"
MANIFEST = ROOT / "images" / "wix-afbeeldingen.json"

if not MANIFEST.exists():
    print("Niets te doen: alle afbeeldingen staan al in de repository.")
    sys.exit(0)

images = json.loads(MANIFEST.read_text(encoding="utf-8"))

for name, url in images.items():
    target = ROOT / "images" / name
    print(f"Ophalen: {name}")
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    with urllib.request.urlopen(req, timeout=60) as resp:
        target.write_bytes(resp.read())

pages = list(ROOT.rglob("*.html"))
for page in pages:
    text = page.read_text(encoding="utf-8")
    original = text
    for name, url in images.items():
        # Socialemedia-voorbeelden hebben een volledig adres nodig
        text = text.replace(f'content="{url}"', f'content="{SITE}/images/{name}"')
        text = text.replace(url, f"/images/{name}")
    if text != original:
        page.write_text(text, encoding="utf-8")
        print(f"Aangepast: {page.relative_to(ROOT)}")

MANIFEST.unlink()
print("Klaar: alle afbeeldingen staan nu in je eigen repository.")
