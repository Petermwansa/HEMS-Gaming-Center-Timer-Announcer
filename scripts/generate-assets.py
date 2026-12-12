"""
Generates the HEMS Gaming Center icons, splash image and alarm chime.

Usage (from the project root, after `npm install`):
    python3 -m venv .venv
    source .venv/bin/activate
    pip install pillow numpy
    python scripts/generate-assets.py
"""
import math
import wave
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ASSETS = ROOT / "assets"
FONT = ROOT / "node_modules/@expo-google-fonts/orbitron/900Black/Orbitron_900Black.ttf"

BG = (5, 5, 10, 255)
GREEN = (57, 255, 136)
CYAN = (0, 229, 255)


def gradient(size, c1, c2):
    """Diagonal gradient image from c1 (top-left) to c2 (bottom-right)."""
    w, h = size
    x = np.linspace(0, 1, w)[None, :]
    y = np.linspace(0, 1, h)[:, None]
    t = (x + y) / 2
    arr = np.zeros((h, w, 4), dtype=np.uint8)
    for i in range(3):
        arr[..., i] = (c1[i] * (1 - t) + c2[i] * t).astype(np.uint8)
    arr[..., 3] = 255
    return Image.fromarray(arr, "RGBA")


def neon_mark(size, scale=1.0, transparent=False, mono=False):
    """Draws the ring + 'H' logo. scale shrinks the mark (adaptive icon safe zone)."""
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0) if transparent else BG)
    s = size * scale
    off = (size - s) / 2
    ring_w = int(s * 0.055)
    box = [off + s * 0.08, off + s * 0.08, off + s * 0.92, off + s * 0.92]

    # Mask for the ring + letter
    mask = Image.new("L", (size, size), 0)
    md = ImageDraw.Draw(mask)
    md.arc(box, start=-60, end=250, fill=255, width=ring_w)  # open ring like a timer
    font = ImageFont.truetype(str(FONT), int(s * 0.5))
    bbox = md.textbbox((0, 0), "H", font=font)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    md.text(((size - tw) / 2 - bbox[0], (size - th) / 2 - bbox[1]), "H", font=font, fill=255)
    # little "dot" at the ring end, like a timer hand
    a = math.radians(-60)
    cx, cy, r = size / 2, size / 2, (box[2] - box[0]) / 2
    px, py = cx + r * math.cos(a), cy + r * math.sin(a)
    md.ellipse([px - ring_w, py - ring_w, px + ring_w, py + ring_w], fill=255)

    if mono:
        white = Image.new("RGBA", (size, size), (255, 255, 255, 255))
        out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
        out.paste(white, (0, 0), mask)
        return out

    colored = gradient((size, size), GREEN, CYAN)
    # Glow
    glow = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    glow.paste(colored, (0, 0), mask)
    glow = glow.filter(ImageFilter.GaussianBlur(size * 0.03))
    img = Image.alpha_composite(img, glow)
    img = Image.alpha_composite(img, glow)
    sharp = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    sharp.paste(colored, (0, 0), mask)
    return Image.alpha_composite(img, sharp)


def make_images():
    neon_mark(1024).save(ASSETS / "icon.png")
    neon_mark(1024, scale=0.62, transparent=True).save(ASSETS / "android-icon-foreground.png")
    neon_mark(1024, scale=0.62, transparent=True, mono=True).save(ASSETS / "android-icon-monochrome.png")
    neon_mark(1024, scale=1.0, transparent=True).save(ASSETS / "splash-icon.png")
    neon_mark(96, scale=1.0, transparent=True, mono=True).save(ASSETS / "notification-icon.png")
    neon_mark(48, scale=1.0).save(ASSETS / "favicon.png")
    make_store_graphics()


def make_store_graphics():
    """Play Store listing images: 512x512 icon and 1024x500 feature graphic."""
    store = ASSETS / "store"
    store.mkdir(exist_ok=True)
    neon_mark(512).save(store / "play-icon-512.png")

    w, h = 1024, 500
    img = Image.new("RGBA", (w, h), BG)
    glow_layer = gradient((w, h), (0, 60, 40), (40, 10, 70))
    img = Image.blend(img, glow_layer, 0.5)
    mark = neon_mark(360, transparent=True)
    img.alpha_composite(mark, (60, 70))
    title = ImageFont.truetype(str(FONT), 96)
    sub = ImageFont.truetype(str(FONT).replace("900Black/Orbitron_900Black", "700Bold/Orbitron_700Bold"), 34)
    text_layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    td = ImageDraw.Draw(text_layer)
    td.text((460, 150), "HEMS", font=title, fill=(255, 255, 255, 255))
    td.text((464, 270), "GAMING CENTER", font=sub, fill=GREEN + (255,))
    td.text((464, 330), "SESSION TIMERS", font=sub, fill=CYAN + (255,))
    blur = text_layer.filter(ImageFilter.GaussianBlur(10))
    img = Image.alpha_composite(img, blur)
    img = Image.alpha_composite(img, text_layer)
    img.convert("RGB").save(store / "feature-graphic-1024x500.png")


def make_alarm():
    """A short 'level-up' arcade arpeggio, played twice."""
    rate = 44100
    notes = [523.25, 659.25, 783.99, 1046.5, 1318.5]  # C5 E5 G5 C6 E6
    note_len = 0.09
    out = []
    for _ in range(2):
        for i, f in enumerate(notes):
            length = note_len if i < len(notes) - 1 else 0.35
            t = np.arange(int(rate * length)) / rate
            # square + a touch of sine = chiptune
            sq = np.sign(np.sin(2 * np.pi * f * t)) * 0.35
            sn = np.sin(2 * np.pi * f * 2 * t) * 0.15
            env = np.minimum(1, t / 0.005) * np.exp(-t * (6 if i == len(notes) - 1 else 18))
            out.append((sq + sn) * env)
        out.append(np.zeros(int(rate * 0.12)))
    audio = np.concatenate(out)
    audio = audio / np.max(np.abs(audio)) * 0.9
    pcm = (audio * 32767).astype(np.int16)
    (ASSETS / "sounds").mkdir(exist_ok=True)
    with wave.open(str(ASSETS / "sounds" / "alarm.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(rate)
        w.writeframes(pcm.tobytes())


if __name__ == "__main__":
    make_images()
    make_alarm()
    print("Assets generated in", ASSETS)