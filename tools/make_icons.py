#!/usr/bin/env python3
"""홈 화면 아이콘(192/512/maskable/apple-touch)을 3D 체리 마스코트 PNG로 만듭니다.

아이콘은 iOS가 투명 픽셀을 검게 칠하기 때문에 배경을 꼭 채웁니다.
    python3 tools/make_icons.py
"""
import pathlib

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = pathlib.Path(__file__).resolve().parents[1]
ICONS = ROOT / 'icons'
SRC = ICONS / 'mascot-cherry.png'

TOP = (255, 247, 250)
BOTTOM = (255, 213, 227)


def background(size: int) -> Image.Image:
    g = np.linspace(0, 1, size)[:, None]
    top = np.array(TOP, dtype=np.float32)
    bot = np.array(BOTTOM, dtype=np.float32)
    grad = top[None, None, :] + (bot - top)[None, None, :] * g[:, :, None]
    img = Image.fromarray(np.repeat(grad, size, axis=1).astype(np.uint8), 'RGB').convert('RGBA')

    glow = Image.new('L', (size, size), 0)
    d = ImageDraw.Draw(glow)
    r = int(size * 0.40)
    d.ellipse((size // 2 - r, int(size * 0.42) - r, size // 2 + r, int(size * 0.42) + r), fill=118)
    glow = glow.filter(ImageFilter.GaussianBlur(size * 0.08))
    white = Image.new('RGBA', (size, size), (255, 255, 255, 255))
    return Image.composite(white, img, glow)


def icon(size: int, scale: float) -> Image.Image:
    base = background(size)
    art = Image.open(SRC).convert('RGBA')
    side = max(1, int(round(size * scale)))
    art = art.resize((side, side), Image.LANCZOS)
    base.alpha_composite(art, ((size - side) // 2, int(round(size * 0.5 - side * 0.5))))
    return base.convert('RGB')


def main() -> None:
    for name, size, scale in [
        ('icon-192.png', 192, 0.80),
        ('icon-512.png', 512, 0.80),
        ('apple-touch-icon.png', 180, 0.78),
        ('maskable-512.png', 512, 0.70),
    ]:
        img = icon(size, scale)
        img.save(ICONS / name, optimize=True)
        print('wrote', name, img.size)


if __name__ == '__main__':
    main()
