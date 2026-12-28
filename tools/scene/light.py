"""Finishes the wide stage picture: darker sides and a soft beam from above. The middle is left alone, so it still joins the scroll."""
import sys, numpy as np
from PIL import Image
im = Image.open(sys.argv[1]).convert("RGB"); W, H = im.size; a = np.asarray(im).astype(np.float32) / 255
y, x = np.mgrid[0:H, 0:W].astype(np.float32); x = x / W * 2160; y = y / H * 900
s = lambda v, lo, hi: (lambda t: t * t * (3 - 2 * t))(np.clip((v - lo) / (hi - lo), 0, 1))
dark = 1 - .86 * s(np.abs(x - 1080), 300, 960); dark *= 1 - .45 * (1 - s(y, 0, 330)) * s(np.abs(x - 1080), 120, 700)
half = 26 + y * .30; beam = (1 - s(np.abs(x - 1080), half * .15, half)) * (1 - s(y, 60, 455)) * .15
out = a * dark[..., None] + beam[..., None] * np.float32([1, .52, .24]) * (1 - a)
out += np.random.default_rng(1).normal(0, .0035, out.shape[:2])[..., None]          # a little grain, so the dark areas don't show bands
Image.fromarray((np.clip(out, 0, 1) * 255).astype(np.uint8)).save(sys.argv[2])
