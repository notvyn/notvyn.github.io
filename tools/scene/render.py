"""Renders every picture of the piano scene into public/. Needs Python 3.13 and:  pip install bpy opencv-python pillow numpy
   python render.py          everything (an hour or two)
   python render.py desk     only the desk (also: stage, flight, phone)
stage.py is the 3D scene. Seen from the seats the piano is bare and its lid is up. During the scroll the lid comes down, then the laptop, the coffee and the photo are lowered onto it.
photo.py lays photo.png into the frame at full sharpness.
light.py adds the beam and the dark sides of the hall."""
import os, subprocess, sys
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); public = os.path.join(here, "..", "..", "public"); temp = os.path.join(here, "temp"); os.makedirs(temp, exist_ok=True)
what = sys.argv[1:] or ["desk", "stage", "flight", "phone"]
def one(to, quality, at=31, **settings):
    """at: where the scroll is, in steps from 0 to 31. The lid is down at 9 and everything has landed at 17"""
    raw, done = os.path.join(temp, "raw.png"), os.path.join(temp, "done.png"); shut = min(1, at / 9)
    settings = {"OUT": raw, "AT": at, "T": at / 31, "OPEN": 1 - shut * shut * (3 - 2 * shut), **settings}
    subprocess.run([sys.executable, os.path.join(here, "stage.py")], env={**os.environ, **{k: str(v) for k, v in settings.items()}}, check=True)
    subprocess.run([sys.executable, os.path.join(here, "photo.py"), raw, done], check=True)
    if settings.get("VIEW") == "stage": subprocess.run([sys.executable, os.path.join(here, "light.py"), done, done], check=True)
    Image.open(done).convert("RGB").save(os.path.join(public, to), quality=quality, method=6); print(to)
if "desk" in what: one("scene/desk.webp", 86, W=2400, SPP=72); one("flight/phone/desk.webp", 82, PH=1, W=1050, SPP=64)
if "stage" in what: one("scene/stage.webp", 84, 0, VIEW="stage", W=3888, SPP=36)
# two pictures for every step while things move, then one. scripts/dom.ts counts them the same way
for i, at in enumerate([k / 2 for k in range(36)] + list(range(18, 32))):
    if "flight" in what: one(f"flight/{i:02}.webp", 80, at, W=1280, SPP=20)
    if "phone" in what: one(f"flight/phone/{i:02}.webp", 78, at, PH=1, W=560, SPP=22)
