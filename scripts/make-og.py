#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
涟光集 · 生成 1200×630 分享封面（v1.3.0 暖纸色版本）
用法：python scripts/make-og.py
输入：assets/img/cyrene/hero.webp、系统字体（微软雅黑）
输出：assets/img/og-cover.jpg
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")

from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 1200, 630
IMG_DIR = os.path.join(ROOT, "assets", "img")

BG = (248, 243, 239)
INK = (43, 34, 51)
INK2 = (81, 70, 91)
MUTED = (138, 125, 143)
ROSE = (143, 63, 98)
LINE = (211, 193, 186)


def find_font(names, size):
    candidates = []
    windir = os.environ.get("WINDIR", r"C:\Windows")
    for n in names:
        candidates.append(os.path.join(windir, "Fonts", n))
    for p in candidates:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()


def main():
    img = Image.new("RGB", (W, H), BG)

    # 右侧淡玫瑰色光晕
    glow = Image.new("RGB", (W, H), BG)
    gd = ImageDraw.Draw(glow)
    for r in range(420, 0, -6):
        a = int(46 * (1 - r / 420) ** 1.6)
        gd.ellipse([970 - r, 280 - r, 970 + r, 280 + r], fill=(BG[0] - 0, BG[1] - a // 6, BG[2] - a // 10))
    glow = glow.filter(ImageFilter.GaussianBlur(30))
    img.paste(glow, (0, 0))

    d = ImageDraw.Draw(img)

    # 左侧细线
    d.rectangle([72, 94, 76, 196], fill=(168, 80, 117))

    # 右侧拱形人像
    hero_path = os.path.join(IMG_DIR, "cyrene", "hero.webp")
    if os.path.exists(hero_path):
        hero = Image.open(hero_path).convert("RGB")
        target_h = 480
        target_w = int(hero.width * target_h / hero.height)
        hero = hero.resize((target_w, target_h), Image.LANCZOS)
        arch = Image.new("L", (target_w, target_h), 0)
        ad = ImageDraw.Draw(arch)
        ad.ellipse([0, 0, target_w, target_w], fill=255)
        ad.rectangle([0, target_w // 2, target_w, target_h], fill=255)
        # 外框浅色描边
        x0 = 1030 - target_w // 2
        y0 = 74
        d.rounded_rectangle([x0 - 12, y0 - 12, x0 + target_w + 12, y0 + target_h + 12], radius=18, fill=(255, 253, 251), outline=LINE, width=2)
        img.paste(hero, (x0, y0), arch)

    # 文字
    f_kicker = find_font(["msyhbd.ttc", "msyh.ttc", "simhei.ttf"], 24)
    f_name = find_font(["msyhbd.ttc", "msyh.ttc", "simhei.ttf"], 76)
    f_tag = find_font(["msyh.ttc", "simhei.ttf"], 29)
    f_small = find_font(["msyh.ttc", "simhei.ttf"], 23)

    d.text((98, 92), "独立开发者", font=f_kicker, fill=ROSE)
    d.text((94, 136), "ManYi（LuLu）", font=f_name, fill=INK)
    d.text((96, 248), "写 Android、Windows 应用，", font=f_tag, fill=INK2)
    d.text((96, 292), "也给 DeepSeek Harness 做插件。", font=f_tag, fill=INK2)
    d.text((96, 336), "自己用得上的小工具，和一点个人记录。", font=f_tag, fill=INK2)
    d.line([(98, 408), (600, 408)], fill=LINE, width=2)
    d.text((98, 430), "10 个公开项目 · 2 个私有项目 · 安装包均可直接下载", font=f_small, fill=MUTED)
    d.text((98, 556), "womanyi.github.io", font=f_small, fill=ROSE)

    out = os.path.join(IMG_DIR, "og-cover.jpg")
    img.save(out, "JPEG", quality=92, optimize=True, progressive=True)
    print("OG 封面已生成：assets/img/og-cover.jpg")


if __name__ == "__main__":
    main()
