# -*- coding: utf-8 -*-
"""把 assets/gear/*.png 压成 WebP（长边 800，≤80KB），供页面使用。

用法：
    python tools/optimize-images.py
"""
import glob
import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DIRS = [os.path.join(ROOT, "assets", "gear"), os.path.join(ROOT, "assets", "action")]
LIMIT = 80 * 1024
MAX_EDGE = 800


def convert(src):
    name = os.path.splitext(os.path.basename(src))[0]
    dst = os.path.join(os.path.dirname(src), name + ".webp")
    img = Image.open(src).convert("RGB")

    scale = min(1.0, MAX_EDGE / max(img.size))
    if scale < 1.0:
        img = img.resize((int(img.width * scale), int(img.height * scale)), Image.LANCZOS)

    for q in (82, 74, 66, 58, 50):
        img.save(dst, "WEBP", quality=q, method=6)
        size = os.path.getsize(dst)
        if size <= LIMIT:
            return dst, size, q
    return dst, os.path.getsize(dst), 50


def main():
    files = []
    for d in DIRS:
        for ext in ("*.png", "*.jpg", "*.jpeg"):
            files.extend(glob.glob(os.path.join(d, ext)))
    files = sorted(files)
    if not files:
        print("assets/gear 与 assets/action 里都没有图片")
        return 1
    for f in files:
        dst, size, q = convert(f)
        flag = "OK " if size <= LIMIT else "OVER"
        print(f"{flag} {os.path.basename(os.path.dirname(f))}/{os.path.basename(dst):38s} {size // 1024:4d} KB  q={q}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
