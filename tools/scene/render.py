"""Renders every picture of the piano scene into public/. Needs Python 3.13 and:  pip install bpy opencv-python pillow numpy
   python render.py          everything (an hour or two)
   python render.py desk     only the desk (also: stage, flight, phone)
stage.py is the 3D scene. Seen from the seats the piano is bare and its lid is up. The lid comes down in pictures 0 to 9 of the scroll, then the laptop, photo and coffee fade in up to 17.
photo.py lays photo.png into the frame at full sharpness.
light.py adds the beam and the dark sides of the hall."""
import json, os, subprocess, sys
from PIL import Image
here = os.path.dirname(os.path.abspath(__file__)); public = os.path.join(here, "..", "..", "public"); temp = os.path.join(here, "temp"); os.makedirs(temp, exist_ok=True)
what = sys.argv[1:] or ["desk", "stage", "flight", "phone"]
def smooth(x):
    x = min(1, max(0, x)); return x * x * (3 - 2 * x)
def arrive(empty, full, shown, raw):
    """the laptop comes first, then the photo and the coffee. The photo's corners say where one ends and the other starts"""
    w, h = full.size; xs = [p[0] * w for p in json.load(open(raw + ".json"))]; wide = max(xs) - min(xs); edge = max(xs) + wide * .5
    amount = Image.new("L", (w, 1))
    for x in range(w):
        right = min(1, max(0, (x - edge) / (wide * .1))); amount.putpixel((x, 0), round(255 * (smooth((shown * 9 - 1) / 4) * right + smooth((shown * 9 - 4) / 4) * (1 - right))))
    return Image.composite(full, empty, amount.resize((w, h)))
def one(to, quality, shown=1, **settings):
    """shown: how much of the things on the piano can be seen, from 0 to 1"""
    raw, done = os.path.join(temp, "raw.png"), os.path.join(temp, "done.png")
    def shoot(**more):
        subprocess.run([sys.executable, os.path.join(here, "stage.py")], env={**os.environ, "OUT": raw, **{k: str(v) for k, v in {**settings, **more}.items()}}, check=True)
        subprocess.run([sys.executable, os.path.join(here, "photo.py"), raw, done], check=True)
        return Image.open(done).convert("RGB")
    picture = shoot(BARE=1) if shown < 1 else shoot()
    if 0 < shown < 1: picture = arrive(picture, shoot(), shown, raw)
    picture.save(done)
    if settings.get("VIEW") == "stage": subprocess.run([sys.executable, os.path.join(here, "light.py"), done, done], check=True)
    Image.open(done).convert("RGB").save(os.path.join(public, to), quality=quality, method=6); print(to)
if "desk" in what: one("scene/desk.webp", 86, T=1, W=2400, SPP=72); one("flight/phone/desk.webp", 82, PH=1, T=1, W=1050, SPP=64)
if "stage" in what: one("scene/stage.webp", 84, 0, OPEN=1, FOLD=1, VIEW="stage", T=0, W=3888, SPP=36)
for i in range(32):
    s = min(1, max(0, (i - 8) / 9)); lid = dict(OPEN=1 - smooth(i / 8), FOLD=1 - smooth((i - 3) / 6))
    if "flight" in what: one(f"flight/{i:02}.webp", 80, s, **lid, T=i / 31, W=1280, SPP=20)
    if "phone" in what: one(f"flight/phone/{i:02}.webp", 78, s, **lid, PH=1, T=i / 31, W=560, SPP=22)
