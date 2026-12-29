#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
涟光集 · 字体子集化（按实际用字精简约 1,100 字形 → ~250 字形）
用法：python scripts/subset-fonts.py [pydeps 目录]
- 标题字体 ZCOOL XiaoWei：只保留展示型文字（标题、项目名、导航品牌等）
- 手写字体 Ma Shan Zheng：只保留引语、速览标语与落款
- 未收录的极少数文字会由 CSS 回退到系统宋体，不影响阅读
"""
import os
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if len(sys.argv) > 1:
    sys.path.insert(0, sys.argv[1])
else:
    sys.path.insert(0, os.path.join(os.path.dirname(ROOT), ".research-homepage", "pydeps"))

from fontTools.ttLib import TTFont
from fontTools.subset import Subsetter, Options

FONT_DIR = os.path.join(ROOT, "assets", "fonts")

BASE = (
    "".join(chr(c) for c in range(32, 127))
    + "，。、；：？！“”‘’（）《》〈〉【】「」『』…—–·～％＋－×÷←→↑↓↗↘、✦✧♪"
)

# 使用 --font-display 的展示型文字
DISPLAY_TEXT = """
把灵感酿成握得住的星光
涟光集 Cyrene Home
在代码与星光之间，做一个温柔的手艺人
七颗小星星，各自发着光
靠近一点，看看它们的模样
每一次更新，都是时间留下的涟漪
愿你今天，也有一束光
你好呀，我是 ManYi（LuLu）。
关于这个作品 亮点 图文预览 下载最新版 版本记录 共 个版本
Chatsuper（昔涟） GithubUP 涟音 BiliDown 涟舟 FTP SetupForge Dsh-Retry 自动重试 系统提示词编辑器
用户协议 · 与你的小小约定 免责声明 · 把边界说清楚 开源许可 · 与第三方的星光
协议范围与接受 站点服务内容 下载与第三方平台 知识产权与素材声明 用户行为规范 开源许可 免责与责任限制 协议变更、法律适用与联系
非官方声明 内容与数据来源 软件下载与使用风险 第三方链接与服务 隐私与数据说明 素材与版权 其他
本站源码许可（GPL-3.0-or-later） 展示的开源项目及其许可 开源字体（SIL OFL 1.1） 图片、图标与素材来源 第三方平台与运行环境 获取完整许可文本与联系
这一页飘进了星海的缝隙
还有两颗星，安静地藏在匣子里
番茄书阁 · Windows 版
番茄书阁 · Android 版
获取安装包 获取方式 仓库状态 私有仓库
0123456789
"""

# 使用 --font-script 的手写体文字
SCRIPT_TEXT = """
把复杂的事理清楚，把小小的愿望慢慢变成现实。
把喜欢的画面与声音，轻轻收进记忆里♪
把远方的文件，轻轻带到手边。
把任意程序目录，装进一只精致的礼盒
星光会记得来时的路 —— ManYi（LuLu）
把找书、看书、听书与收藏，装进一扇桌面书窗
把整座书阁，轻轻放进口袋里
"""


def subset(src_url, src_name, dst_name, text):
    src = os.path.join(FONT_DIR, src_name)
    dst = os.path.join(FONT_DIR, dst_name)
    if not os.path.exists(src):
        import urllib.request
        print("下载原始字体", src_name)
        req = urllib.request.Request(src_url, headers={"User-Agent": "ManYi-CyreneHome-1.4"})
        with urllib.request.urlopen(req, timeout=120) as r, open(src, "wb") as f:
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
    mashan = BASE + "".join(sorted(set(SCRIPT_TEXT)))
    print(f"展示字体字符 {len(set(zcool))} 个 / 手写字体字符 {len(set(mashan))} 个")
    subset("https://raw.githubusercontent.com/google/fonts/main/ofl/zcoolxiaowei/ZCOOLXiaoWei-Regular.ttf", "ZCOOLXiaoWei-Regular.ttf", "ZCOOLXiaoWei-Subset.woff2", zcool)
    subset("https://raw.githubusercontent.com/google/fonts/main/ofl/mashanzheng/MaShanZheng-Regular.ttf", "MaShanZheng-Regular.ttf", "MaShanZheng-Subset.woff2", mashan)
    for name in ("ZCOOLXiaoWei-Regular.ttf", "MaShanZheng-Regular.ttf"):
        p = os.path.join(FONT_DIR, name)
        if os.path.exists(p):
            os.remove(p)
            print("已移除原始字体", name)


if __name__ == "__main__":
    main()
