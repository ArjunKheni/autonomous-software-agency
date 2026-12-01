#!/usr/bin/env python3
"""Place the app's REAL screenshots (rendered by ScreenshotTest) inside phone frames on a soft backdrop.
   python3 compose_phones.py <screenshots-dir>   ->  hero.html / hero-dark.html (render to JPG with the repo's render-assets script)"""
import sys
from pathlib import Path

shots = Path(sys.argv[1]).resolve()
out = Path(__file__).resolve().parent
FONT = "Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"


def phone(img, w, x, y, rot, z, dark):
    h = w * 2340 / 1079
    bez = "#0d0d10" if dark else "#17171a"
    return ('<div style="position:absolute;left:%dpx;top:%dpx;width:%dpx;height:%dpx;transform:rotate(%sdeg);z-index:%d;border-radius:%dpx;background:%s;padding:%dpx;'
            'box-shadow:0 50px 90px rgba(20,12,40,.38),0 18px 36px rgba(20,12,40,.28),inset 0 0 0 2px rgba(255,255,255,.10)">'
            '<img src="file://%s" style="width:100%%;height:100%%;border-radius:%dpx;display:block;object-fit:cover">'
            '<i style="position:absolute;left:50%%;top:%dpx;width:%dpx;height:%dpx;margin-left:-%dpx;border-radius:50%%;background:#050506"></i></div>'
            % (x, y, w + 2 * (w // 26), h + 2 * (w // 26), rot, z, w // 7, bez, w // 26, img, w // 8 + 2, w // 26 + w // 45, w // 24, w // 24, w // 48))


def page(name, dark, files, headline, sub):
    bg = ("radial-gradient(900px 700px at 15% 10%,rgba(91,76,200,.55),transparent 60%),radial-gradient(900px 700px at 90% 90%,rgba(32,150,110,.35),transparent 60%),#0f1418" if dark
          else "radial-gradient(1000px 700px at 10% 0%,rgba(255,196,140,.75),transparent 60%),radial-gradient(900px 700px at 95% 100%,rgba(130,224,94,.55),transparent 60%),#FFF6EC")
    tc, sc = ("#F1F7FB", "#A6B5BD") if dark else ("#2D2A32", "#5C5663")
    ph = "".join([phone(files[0], 310, 760, 170, -7, 1, dark), phone(files[2], 310, 1290, 170, 7, 1, dark), phone(files[1], 360, 1040, 100, 0, 3, dark)])
    html = ('<!doctype html><meta charset="utf-8"><style>html,body{margin:0;width:1920px;height:1080px;overflow:hidden;font-family:%s}</style>'
            '<body style="background:%s;position:relative">'
            '<div style="position:absolute;left:100px;top:320px;width:560px"><div style="font-size:64px;font-weight:800;letter-spacing:-2.5px;line-height:1.02;color:%s">%s</div>'
            '<div style="font-size:28px;line-height:1.4;margin-top:26px;color:%s">%s</div>'
            '<div style="margin-top:34px;display:flex;gap:12px;flex-wrap:wrap">%s</div></div>%s</body>'
            % (FONT, bg, tc, headline, sc, sub, "".join('<span style="padding:9px 18px;border-radius:99px;font-size:20px;font-weight:700;background:%s;color:%s;border:1px solid %s">%s</span>' % ("rgba(255,255,255,.08)" if dark else "#fff", tc, "rgba(255,255,255,.18)" if dark else "#E5D9CC", t) for t in ("0 permissions", "100% offline", "no account")), ph))
    (out / name).write_text(html, encoding="utf-8")


page("hero.html", False, [shots / "home-light.png", shots / "orchard-light.png", shots / "progress-light.png"], "Keep a habit.<br>Grow an orchard.", "Everything stays on your phone.")
page("hero-dark.html", True, [shots / "home-dark.png", shots / "orchard-dark.png", shots / "progress-dark.png"], "Quiet by day.<br>Calm at night.", "Light and dark, both fully accessible.")
print("wrote hero.html, hero-dark.html")
