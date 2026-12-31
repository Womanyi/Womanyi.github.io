#!/usr/bin/env python
# -*- coding: utf-8 -*-
"""
涟光集 · 素材下载与压缩脚本
用法：python scripts/fetch-assets.py [--force]
- 多线程并发、失败重试、校验大小
- 截图/壁纸 → WebP（自动缩放到合适宽度）
- 下载结果记录在 data/assets-manifest.json
"""
import concurrent.futures
import io
import json
import os
import sys
import time
import urllib.request

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG_DIR = os.path.join(ROOT, "assets", "img")
FONT_DIR = os.path.join(ROOT, "assets", "fonts")
RAW = "https://raw.githubusercontent.com/Womanyi"
UA = {"User-Agent": "ManYi-CyreneHome-1.0"}
FORCE = "--force" in sys.argv

# (url, 输出相对路径, 目标格式, 最大宽度)
JOBS = [
    # —— 头像 ——
    ("https://avatars.githubusercontent.com/u/146497749?v=4&s=460", "avatar.webp", "webp", 460),
    # —— 昔涟壁纸（来自 CyreneChatAndroid 仓库内置资源）——
    (f"{RAW}/CyreneChatAndroid/main/app/src/main/assets/cyrene_bg/default_cyrene.jpg", "cyrene/hero.webp", "webp", 1200),
    (f"{RAW}/CyreneChatAndroid/main/app/src/main/assets/cyrene_bg/gallery-night.jpg", "cyrene/night.webp", "webp", 1100),
    (f"{RAW}/CyreneChatAndroid/main/app/src/main/assets/cyrene_bg/gallery-wallpaper.jpg", "cyrene/wallpaper.webp", "webp", 1100),
    (f"{RAW}/CyreneChatAndroid/main/app/src/main/assets/cyrene_bg/gallery-ripples.jpg", "cyrene/ripples.webp", "webp", 1100),
    (f"{RAW}/CyreneChatAndroid/main/app/src/main/assets/cyrene_bg/gallery-chrysos.jpg", "cyrene/chrysos.webp", "webp", 1000),
    (f"{RAW}/CyreneChatAndroid/main/app/src/main/assets/cyrene_bg/gallery-artwork.jpg", "cyrene/artwork.webp", "webp", 1000),
    # —— 涟音 BiliDown ——
    (f"{RAW}/BiliBilidownload-YIMAN/main/Windows/resources/logo-512.png", "icons/bili.webp", "webp", 512),
    (f"{RAW}/BiliBilidownload-YIMAN/main/Windows/docs/screenshots/main-download.png", "bili/main-download.webp", "webp", 1500),
    (f"{RAW}/BiliBilidownload-YIMAN/main/Windows/docs/screenshots/queue.png", "bili/queue.webp", "webp", 1500),
    (f"{RAW}/BiliBilidownload-YIMAN/main/Windows/docs/screenshots/bangumi.png", "bili/bangumi.webp", "webp", 1500),
    (f"{RAW}/BiliBilidownload-YIMAN/main/Windows/docs/screenshots/login.png", "bili/login.webp", "webp", 1500),
    (f"{RAW}/BiliBilidownload-YIMAN/main/Windows/docs/screenshots/library.png", "bili/library.webp", "webp", 1500),
    (f"{RAW}/BiliBilidownload-YIMAN/main/Windows/docs/screenshots/direct-links.png", "bili/direct-links.webp", "webp", 1500),
    (f"{RAW}/BiliBilidownload-YIMAN/main/Windows/docs/screenshots/batch-import.png", "bili/batch-import.webp", "webp", 1500),
    (f"{RAW}/BiliBilidownload-YIMAN/main/Windows/docs/screenshots/preview.png", "bili/preview.webp", "webp", 1500),
    # —— 涟舟 FTP ——
    (f"{RAW}/FPTBrowser/main/docs/screenshots/02-home.png", "ftp/home.webp", "webp", 1000),
    (f"{RAW}/FPTBrowser/main/docs/screenshots/09-file-icons.png", "ftp/file-icons.webp", "webp", 1000),
    (f"{RAW}/FPTBrowser/main/docs/screenshots/05-account-edit.png", "ftp/account-edit.webp", "webp", 1000),
    (f"{RAW}/FPTBrowser/main/docs/screenshots/04-preview-image.png", "ftp/preview-image.webp", "webp", 1000),
    (f"{RAW}/FPTBrowser/main/docs/screenshots/06-transfers.png", "ftp/transfers.webp", "webp", 1000),
    (f"{RAW}/FPTBrowser/main/docs/screenshots/07-settings.png", "ftp/settings.webp", "webp", 1000),
    (f"{RAW}/FPTBrowser/main/docs/screenshots/08-home-dark.png", "ftp/home-dark.webp", "webp", 1000),
    # —— SetupForge ——
    (f"{RAW}/SetUPForge/main/SetupForge.WinUI/Assets/app-icon-512.png", "icons/setupforge.webp", "webp", 512),
    (f"{RAW}/SetUPForge/main/SetupForge.WinUI/docs/tab-basic.png", "setupforge/tab-basic.webp", "webp", 1500),
    (f"{RAW}/SetUPForge/main/SetupForge.WinUI/docs/tab-appearance.png", "setupforge/tab-appearance.webp", "webp", 1500),
    (f"{RAW}/SetUPForge/main/SetupForge.WinUI/docs/tab-registry.png", "setupforge/tab-registry.webp", "webp", 1500),
    (f"{RAW}/SetUPForge/main/SetupForge.WinUI/docs/tab-security.png", "setupforge/tab-security.webp", "webp", 1500),
    (f"{RAW}/SetUPForge/main/SetupForge.WinUI/docs/tab-license.png", "setupforge/tab-license.webp", "webp", 1500),
    (f"{RAW}/SetUPForge/main/SetupForge.WinUI/docs/tab-build.png", "setupforge/tab-build.webp", "webp", 1500),
    (f"{RAW}/SetUPForge/main/SetupForge.WinUI/docs/tab-console.png", "setupforge/tab-console.webp", "webp", 1500),
    # —— GithubUP ——
    (f"{RAW}/GithubUP/main/src/GithubUP.App/Resources/app-icon.png", "icons/githubup.webp", "webp", 256),
    # —— 插件图标（SVG 原样保存）——
    (f"{RAW}/Dsh-Retry/main/icon.svg", "icons/dsh-retry.svg", "raw", 0),
    (f"{RAW}/dsh-prompts-fix/main/icon.svg", "icons/dsh-prompt.svg", "raw", 0),
    # —— PinkNote Pro（v1.4.0 新增）——
    (f"{RAW}/PinkNote-Pro/main/docs/screenshots/20-preview-v101.png", "pinknote/preview-v101.webp", "webp", 820),
    (f"{RAW}/PinkNote-Pro/main/docs/screenshots/15-home-v101.png", "pinknote/home-v101.webp", "webp", 820),
    (f"{RAW}/PinkNote-Pro/main/docs/screenshots/21-release-v101-editor.png", "pinknote/editor-v101.webp", "webp", 820),
    (f"{RAW}/PinkNote-Pro/main/docs/screenshots/17-editor-toolbar-collapsed.png", "pinknote/editor-toolbar-collapsed.webp", "webp", 820),
    (f"{RAW}/PinkNote-Pro/main/docs/screenshots/19-table-sheet-v101.png", "pinknote/table-sheet-v101.webp", "webp", 820),
    (f"{RAW}/PinkNote-Pro/main/docs/screenshots/07-preview-selection-bar.png", "pinknote/preview-selection.webp", "webp", 820),
    # —— DesktopUPsetting（v1.4.0 新增）——
    (f"{RAW}/DesktopUPsetting/main/docs/screenshots/main.png", "desktopup/main.webp", "webp", 1500),
    (f"{RAW}/DesktopUPsetting/main/assets/icon-256.png", "icons/desktopup.webp", "webp", 256),
    # —— AppCertBlocker（v1.4.0 新增）——
    (f"{RAW}/AppCertBlocker/main/docs/screenshots/apps-dark.png", "appcert/apps-dark.webp", "webp", 1500),
    (f"{RAW}/AppCertBlocker/main/docs/screenshots/apps-light.png", "appcert/apps-light.webp", "webp", 1500),
    (f"{RAW}/AppCertBlocker/main/docs/screenshots/certs-dark.png", "appcert/certs-dark.webp", "webp", 1500),
    (f"{RAW}/AppCertBlocker/main/docs/screenshots/settings-dark.png", "appcert/settings-dark.webp", "webp", 1500),
    (f"{RAW}/AppCertBlocker/main/docs/screenshots/logs-dark.png", "appcert/logs-dark.webp", "webp", 1500),
    (f"{RAW}/AppCertBlocker/main/src/AppCertBlocker/Resources/app.png", "icons/appcert.webp", "webp", 256),
    # —— 开源字体（OFL）—— 仅保留标题用的站酷小薇体；手写体 Ma Shan Zheng 已在 v1.3.0 停用
    ("https://raw.githubusercontent.com/google/fonts/main/ofl/zcoolxiaowei/ZCOOLXiaoWei-Regular.ttf", "../fonts/ZCOOLXiaoWei-Regular.ttf", "font", 0),
    ("https://raw.githubusercontent.com/google/fonts/main/ofl/zcoolxiaowei/OFL.txt", "../fonts/OFL-ZCOOLXiaoWei.txt", "raw", 0),
]


def fetch(url, tries=5):
    last = None
    for i in range(1, tries + 1):
        try:
            req = urllib.request.Request(url, headers=UA)
            with urllib.request.urlopen(req, timeout=60) as r:
                data = r.read()
            if not data:
                raise RuntimeError("empty body")
            return data
        except Exception as e:  # noqa: BLE001
            last = e
            time.sleep(1.2 * i)
    raise RuntimeError(f"{url} -> {last}")


def work(job):
    url, rel, fmt, max_w = job
    out = os.path.join(IMG_DIR, rel)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    if os.path.exists(out) and os.path.getsize(out) > 0 and not FORCE:
        try:
            with Image.open(out) as im:
                return {"ok": True, "cached": True, "rel": rel, "w": im.size[0], "h": im.size[1], "bytes": os.path.getsize(out)}
        except Exception:
            pass
    raw = fetch(url)
    if fmt == "raw":
        open(out, "wb").write(raw)
        return {"ok": True, "rel": rel, "bytes": len(raw)}
    if fmt == "font":
        open(out, "wb").write(raw)
        return {"ok": True, "rel": rel, "bytes": len(raw)}
    if fmt == "webp":
        with Image.open(io.BytesIO(raw)) as im:
            im = im.convert("RGBA" if im.mode in ("RGBA", "LA", "P") else "RGB")
            if max_w and im.size[0] > max_w:
                nh = round(im.size[1] * max_w / im.size[0])
                im = im.resize((max_w, nh), Image.LANCZOS)
            buf = io.BytesIO()
            quality = 86 if "cyrene" in rel or "avatar" in rel or "icons" in rel else 82
            im.save(buf, format="WEBP", quality=quality, method=6)
            data = buf.getvalue()
            open(out, "wb").write(data)
            return {"ok": True, "rel": rel, "w": im.size[0], "h": im.size[1], "bytes": len(data), "src_bytes": len(raw)}
    raise ValueError(fmt)


def main():
    os.makedirs(IMG_DIR, exist_ok=True)
    os.makedirs(FONT_DIR, exist_ok=True)
    results = []
    failures = []
    with concurrent.futures.ThreadPoolExecutor(max_workers=8) as ex:
        futs = {ex.submit(work, j): j for j in JOBS}
        for fut in concurrent.futures.as_completed(futs):
            job = futs[fut]
            try:
                res = fut.result()
                results.append(res)
                flag = "cached" if res.get("cached") else "ok"
                dims = f" {res['w']}x{res['h']}" if "w" in res else ""
                print(f"[{flag}] {res['rel']}{dims} {res['bytes']/1024:.0f} KB")
            except Exception as e:  # noqa: BLE001
                failures.append({"rel": job[1], "error": str(e)})
                print(f"[FAIL] {job[1]} -> {e}")
    results.sort(key=lambda r: r["rel"])
    manifest = {"downloadedAt": time.strftime("%Y-%m-%dT%H:%M:%S%z"), "items": results, "failures": failures}
    with open(os.path.join(ROOT, "data", "assets-manifest.json"), "w", encoding="utf-8") as f:
        json.dump(manifest, f, ensure_ascii=False, indent=2)
    print(f"\n完成 {len(results)} 项，失败 {len(failures)} 项")
    if failures:
        sys.exit(1)


if __name__ == "__main__":
    main()
