# -*- coding: utf-8 -*-
"""在器械照片上叠加「操作步骤」编号标注，输出动作指引图。

用法：
    python tools/annotate-images.py            # 全部
    python tools/annotate-images.py lat-pulldown
"""
import json
import os
import sys

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONF = os.path.join(ROOT, "assets", "prompts", "annotations.json")
OUT_DIR = os.path.join(ROOT, "assets", "action")
FONT_PATH = r"C:\Windows\Fonts\msyh.ttc"

ACCENT = (79, 99, 232)
WHITE = (255, 255, 255)
INK = (23, 32, 54)


def font(size):
    try:
        return ImageFont.truetype(FONT_PATH, size)
    except Exception:
        return ImageFont.load_default()


def draw_badge(d, x, y, r, n, f):
    d.ellipse([x - r, y - r, x + r, y + r], fill=ACCENT, outline=WHITE, width=max(2, r // 6))
    text = str(n)
    tw = d.textlength(text, font=f)
    d.text((x - tw / 2, y - f.size * 0.62), text, font=f, fill=WHITE)


def draw_label(d, x, y, text, f):
    pad = 8
    tw = d.textlength(text, font=f)
    th = f.size + pad
    box = [x, y, x + tw + pad * 2, y + th]
    d.rounded_rectangle(box, radius=8, fill=(255, 255, 255), outline=(214, 221, 235), width=2)
    d.text((x + pad, y + pad / 2), text, font=f, fill=INK)


def arrow(d, p1, p2, width):
    d.line([p1, p2], fill=ACCENT, width=width)
    # 箭头头部
    import math
    ang = math.atan2(p2[1] - p1[1], p2[0] - p1[0])
    L = width * 4.5
    for delta in (0.45, -0.45):
        d.line([p2, (p2[0] - L * math.cos(ang - delta), p2[1] - L * math.sin(ang - delta))],
               fill=ACCENT, width=width)


def render(item):
    src = os.path.join(ROOT, item["photo"])
    if not os.path.exists(src):
        print("跳过（缺图）:", item["photo"])
        return None
    img = Image.open(src).convert("RGB")
    W = 1200
    img = img.resize((W, int(img.height * W / img.width)), Image.LANCZOS)
    H = img.height
    d = ImageDraw.Draw(img)
    f_num = font(int(W * 0.026))
    f_lab = font(int(W * 0.022))
    r = int(W * 0.016)
    lw = max(3, int(W * 0.005))

    for a in item.get("arrows", []):
        (x1, y1), (x2, y2) = a
        arrow(d, (x1 * W, y1 * H), (x2 * W, y2 * H), lw)

    for s in item["steps"]:
        x, y = s["at"][0] * W, s["at"][1] * H
        draw_badge(d, x, y, r, s["n"], f_num)

    os.makedirs(OUT_DIR, exist_ok=True)
    out = os.path.join(OUT_DIR, item["id"] + "-guide.webp")
    img.save(out, "WEBP", quality=86, method=6)
    print("OK", os.path.basename(out), os.path.getsize(out) // 1024, "KB")
    return out


def main():
    conf = json.load(open(CONF, encoding="utf-8-sig"))
    only = sys.argv[1] if len(sys.argv) > 1 else ""
    for item in conf:
        if only and item["id"] != only:
            continue
        render(item)
    return 0


if __name__ == "__main__":
    sys.exit(main())
