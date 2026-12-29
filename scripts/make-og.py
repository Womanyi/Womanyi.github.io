#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
涟光集 · 生成 1200×630 Open Graph 分享封面
用法：python scripts/make-og.py [pydeps 目录]
输入：assets/img/cyrene/hero.webp、assets/fonts/*-Subset.woff2
输出：assets/img/og-cover.jpg
"""
import io
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if len(sys.argv) > 1:
    sys.path.insert(0, sys.argv[1])
else:
    sys.path.insert(0, os.path.join(os.path.dirname(ROOT), ".research-homepage", "pydeps"))

from PIL import Image, ImageDraw, ImageFont, ImageFilter

if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

W, H = 1200, 630
FONT_DIR = os.path.join(ROOT, "assets", "fonts")
IMG_DIR = os.path.join(ROOT, "assets", "img")


def load_font(woff2_name, size):
    """用 fontTools 把 woff2 子集解成内存中的 ttf 供 Pillow 使用。"""
    from fontTools.ttLib import TTFont
    src = os.path.join(FONT_DIR, woff2_name)
    tmp = TTFont(src)
    tmp.flavor = None
    buf = io.BytesIO()
    tmp.save(buf)
    buf.seek(0)
    return ImageFont.truetype(buf, size)


def vertical_gradient(w, h, top, bottom):
    base = Image.new("RGB", (1, h))
    px = base.load()
    for y in range(h):
        t = y / max(1, h - 1)
        px[0, y] = tuple(round(top[i] * (1 - t) + bottom[i] * t) for i in range(3))
    return base.resize((w, h))


def radial_glow(size, color, opacity):
    g = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(g)
    steps = 42
    for i in range(steps, 0, -1):
        r = size / 2 * i / steps
        a = int(255 * opacity * (1 - i / steps) ** 1.8)
        d.ellipse([size / 2 - r, size / 2 - r, size / 2 + r, size / 2 + r], fill=color + (a,))
    return g.filter(ImageFilter.GaussianBlur(18))


def gradient_text(img_mask, gradient, xy, text, font, letter_spacing=0):
    mask = Image.new("L", (W, H), 0)
    d = ImageDraw.Draw(mask)
    x, y = xy
    for ch in text:
        d.text((x, y), ch, font=font, fill=255)
        x += d.textlength(ch, font=font) + letter_spacing
    full = gradient.resize((W, H)).convert("RGBA")
    full.putalpha(mask)
    img_mask.alpha_composite(full)


def main():
    # 1. 背景渐变
    bg = vertical_gradient(W, H, (9, 6, 22), (27, 16, 54)).convert("RGBA")

    # 2. 柔光斑
    bg.alpha_composite(radial_glow(640, (255, 120, 195), 0.42), (-160, -180))
    bg.alpha_composite(radial_glow(560, (140, 110, 255), 0.38), (-60, 160))
    bg.alpha_composite(radial_glow(620, (110, 190, 255), 0.3), (740, -140))

    # 3. 右侧人物主视觉（来自仓库内置壁纸）
    hero_path = os.path.join(IMG_DIR, "cyrene", "hero.webp")
    if os.path.exists(hero_path):
        hero = Image.open(hero_path).convert("RGB")
        target_h = 760
        target_w = int(hero.width * target_h / hero.height)
        hero = hero.resize((target_w, target_h), Image.LANCZOS)
        # 裁成拱形（圆角矩形 + 半圆顶）
        arch = Image.new("L", (target_w, target_h), 0)
        ad = ImageDraw.Draw(arch)
        ad.ellipse([0, 0, target_w, target_w], fill=255)
        ad.rectangle([0, target_w // 2, target_w, target_h], fill=255)
        # 左侧渐变淡出
        fade = Image.new("L", (target_w, target_h), 0)
        fp = fade.load()
        for x in range(target_w):
            a = int(255 * min(1, max(0, (x - target_w * 0.18) / (target_w * 0.32))))
            for y in range(target_h):
                fp[x, y] = a
        arch = Image.composite(fade, Image.new("L", (target_w, target_h), 0), arch) if False else arch
        # 简单遮罩：拱形内且左侧淡入
        arch_px = arch.load()
        fade_px = fade.load()
        for y in range(target_h):
            for x in range(target_w):
                arch_px[x, y] = int(min(arch_px[x, y], fade_px[x, y]))
        hero_rgba = hero.convert("RGBA")
        hero_rgba.putalpha(arch)
        # 柔和底部淡出
        bottom_fade = Image.new("L", (target_w, target_h), 255)
        bf = bottom_fade.load()
        for y in range(target_h):
            t = max(0.0, (y - target_h * 0.72) / (target_h * 0.28))
            v = int(255 * (1 - t * 0.92))
            for x in range(target_w):
                bf[x, y] = min(bf[x, y], v)
        a = hero_rgba.getchannel("A")
        from PIL import ImageChops
        hero_rgba.putalpha(ImageChops.multiply(a, bottom_fade))
        bg.alpha_composite(hero_rgba, (735, 30))
        # 拱形描边
        border = Image.new("RGBA", (target_w, target_h), (0, 0, 0, 0))
        bd = ImageDraw.Draw(border)
        for w_in, alpha in ((4, 120), (2, 70)):
            bd.arc([w_in, w_in, target_w - w_in, target_w - w_in], 180, 360, fill=(255, 220, 238, alpha), width=3)
        border.putalpha(ImageChops.multiply(border.getchannel("A"), bottom_fade))
        bg.alpha_composite(border, (735, 30))

    # 4. 星点
    d = ImageDraw.Draw(bg)
    import random
    random.seed(20261229)
    for _ in range(110):
        x, y = random.randint(0, W), random.randint(0, H)
        r = random.choice([1, 1, 1, 2, 2, 3])
        a = random.randint(70, 190)
        col = random.choice([(255, 255, 255), (255, 200, 230), (200, 190, 255), (170, 220, 255)])
        d.ellipse([x - r, y - r, x + r, y + r], fill=col + (a,))
    # 四角星点缀
    def spark(x, y, s, color=(255, 220, 170, 230)):
        d.ellipse([x - s, y - s, x + s, y + s], fill=color)
        d.polygon([(x, y - s * 3), (x + s * 0.6, y - s * 0.6), (x + s * 3, y), (x + s * 0.6, y + s * 0.6), (x, y + s * 3), (x - s * 0.6, y + s * 0.6), (x - s * 3, y), (x - s * 0.6, y - s * 0.6)], fill=color)
    spark(92, 92, 3, (255, 225, 185, 235))
    spark(705, 170, 2.4, (255, 200, 232, 225))
    spark(1100, 110, 2.6, (255, 225, 185, 235))
    spark(660, 520, 2, (190, 220, 255, 215))

    # 5. 文字（使用子集字体）
    f_brand = load_font("ZCOOLXiaoWei-Subset.woff2", 150)
    f_title = load_font("ZCOOLXiaoWei-Subset.woff2", 60)
    f_sub = load_font("ZCOOLXiaoWei-Subset.woff2", 40)
    f_eyebrow = load_font("ZCOOLXiaoWei-Subset.woff2", 22)
    f_small = load_font("ZCOOLXiaoWei-Subset.woff2", 26)
    f_en = load_font("ZCOOLXiaoWei-Subset.woff2", 30)

    # 顶部小标签
    tag = "MANYI (LULU) · PORTFOLIO"
    tw = d.textlength(tag, font=f_eyebrow)
    tag_x, tag_y = 76, 62
    d.rounded_rectangle([tag_x - 18, tag_y - 10, tag_x + tw + 18, tag_y + 34], radius=22, fill=(255, 255, 255, 18), outline=(255, 210, 235, 90), width=1)
    d.ellipse([tag_x - 2, tag_y + 8, tag_x + 8, tag_y + 18], fill=(255, 176, 212, 255))
    d.text((tag_x + 22, tag_y), tag, font=f_eyebrow, fill=(240, 226, 250, 230))

    # 主标题渐变字
    grad = Image.new("RGB", (W, H))
    gpx = grad.load()
    c1, c2, c3 = (255, 188, 220), (205, 172, 255), (146, 214, 255)
    for x in range(W):
        t = x / W
        if t < 0.5:
            u = t / 0.5
            col = tuple(round(c1[i] + (c2[i] - c1[i]) * u) for i in range(3))
        else:
            u = (t - 0.5) / 0.5
            col = tuple(round(c2[i] + (c3[i] - c2[i]) * u) for i in range(3))
        for y in range(H):
            gpx[x, y] = col
    gradient_text(bg, grad, (74, 128), "涟光集", f_brand, letter_spacing=6)

    # 英文副标
    d = ImageDraw.Draw(bg)
    d.text((82, 304), "Cyrene Home", font=f_en, fill=(226, 206, 248, 225))

    # 中文副标
    d.text((80, 362), "把灵感酿成握得住的星光", font=f_sub, fill=(255, 243, 251, 244))

    # 细分割线
    d.line([(80, 438), (560, 438)], fill=(255, 200, 230, 80), width=2)

    # 作者信息
    d.text((80, 462), "ManYi（LuLu）", font=f_title, fill=(255, 255, 255, 248))
    d.text((80, 536), "个人作品集 / Cyrene Home", font=f_small, fill=(213, 199, 238, 225))

    # 底部右侧网址
    url = "womanyi.github.io"
    ew = d.textlength(url, font=f_en)
    d.text((1120 - ew, 556), url, font=f_en, fill=(255, 200, 230, 235))

    # 6. 外框与输出
    out = bg.convert("RGB")
    out.save(os.path.join(IMG_DIR, "og-cover.jpg"), "JPEG", quality=90, optimize=True, progressive=True)
    print("OG 封面已生成：assets/img/og-cover.jpg")


if __name__ == "__main__":
    main()
