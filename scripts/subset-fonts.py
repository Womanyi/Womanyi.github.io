#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
涟光集 · 标题字体子集化（仅站酷小薇体 ZCOOL XiaoWei）
用法：python scripts/subset-fonts.py [pydeps 目录]
v1.3.0 起：
  - 手写体 Ma Shan Zheng 已从站点移除（不再需要，减少文件与加载）
  - 标题字只保留页面标题、项目名、栏目名、按钮标签等展示用字
  - 未收录的个别文字会由 CSS 回退到系统宋体 / 衬线体，不影响阅读
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if len(sys.argv) > 1:
    sys.path.insert(0, sys.argv[1])
else:
    sys.path.insert(0, os.path.join(os.path.dirname(ROOT), ".research-redesign", "pydeps"))

from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter, Options

FONT_DIR = os.path.join(ROOT, "assets", "fonts")

BASE = "".join(chr(c) for c in range(32, 127)) + "，。、；：？！“”‘’（）《》〈〉【】「」『』…—–·～％＋－×÷←→↑↓↗↘✦"

# 使用 --font-display 的展示型文字（v1.3.0 新文案）
DISPLAY_TEXT = """
涟光集
你好，我是 ManYi（LuLu）。
写一些小工具，也记录一点过程。
写点自己用得上的工具。
公开项目
源码在私有仓库，安装包可以下载
更新记录
想聊点什么，直接发邮件就好。
项目说明 主要功能 截图与图片 下载 历史版本 共 个版本
关于 作品 私有项目 更新 联系
Chatsuper（昔涟） GithubUP 涟音 BiliDown 涟舟 FTP SetupForge Dsh-Retry 自动重试 系统提示词编辑器
番茄书阁 · Windows 版 番茄书阁 · Android 版
PinkNote Pro AppCertBlocker DesktopUPsetting · 星启
用户协议 免责声明 开源许可与第三方声明
页面不存在
0123456789
"""


def subset(src_url, src_name, dst_name, text):
    src = os.path.join(FONT_DIR, src_name)
    dst = os.path.join(FONT_DIR, dst_name)
    if not os.path.exists(src):
        import urllib.request
        print("下载原始字体", src_name)
        req = urllib.request.Request(src_url, headers={"User-Agent": "ManYi-CreeneHome-1.3"})
        with urllib.request.urlopen(req, timeout=180) as r, open(src, "wb") as f:
            f.write(r.read())
    font = TTFont(src)
    opts = Options()
    opts.flavor = "woff2"
    opts.with_zopfli = False
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.name_legacy = True
    opts.name_languages = ["*"]
    opts.notdef_outline = True
    opts.recommended_glyphs = True
    opts.drop_tables += ["EBDT", "EBLC", "SVG ", "sbix", "CBDT", "CBLC"]
    ss = Subsetter(options=opts)
    ss.populate(text=text)
    ss.subset(font)
    font.save(dst)
    print(f"  {dst_name}: {os.path.getsize(dst)/1024:.1f} KB ({len(font.getGlyphOrder())} glyphs)")


def main():
    zcool = BASE + "".join(sorted(set(DISPLAY_TEXT)))
    print(f"展示字体字符 {len(set(zcool))} 个")
    subset(
        "https://raw.githubusercontent.com/google/fonts/main/ofl/zcoolxiaowei/ZCOOLXiaoWei-Regular.ttf",
        "ZCOOLXiaoWei-Regular.ttf",
        "ZCOOLXiaoWei-Subset.woff2",
        zcool,
    )
    for name in ("ZCOOLXiaoWei-Regular.ttf", "MaShanZheng-Regular.ttf"):
        p = os.path.join(FONT_DIR, name)
        if os.path.exists(p):
            os.remove(p)
            print("已移除原始字体", name)
    # 移除不再使用的手写体子集与许可文本
    for name in ("MaShanZheng-Subset.woff2", "OFL-MaShanZheng.txt"):
        p = os.path.join(FONT_DIR, name)
        if os.path.exists(p):
            os.remove(p)
            print("已移除不再使用的字体文件", name)


if __name__ == "__main__":
    main()
