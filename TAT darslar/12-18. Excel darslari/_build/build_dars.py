"""Excel darslari (12-18) uchun dars.html generatori.

Ishga tushirish (papkadan):   python _build/build_dars.py 13        (bitta dars)
                              python _build/build_dars.py           (13-18, 12 ham)

Har dars:  lessons/lNN.py  (TITLE, KICKER, ... BODY, JS)  ->  NN-dars. .../dars.html
12-dars:   l12/body.html + l12/lesson.js (eski, qo'lda yozilgan)

<head> va asosiy CSS 11-dars sahifasidan olinadi (dizayn bir xil), ranglar Excel yashiliga almashtiriladi,
common.css qo'shiladi.  Skrinshotlar: shots/*.ps1 (haqiqiy Excel, COM + CopyFromScreen).
"""
import importlib
import re
import sys
import urllib.parse
from pathlib import Path

HERE = Path(__file__).resolve().parent
EXC = HERE.parent
ROOT = EXC.parent
sys.path.insert(0, str(HERE))
sys.path.insert(0, str(ROOT / "_build" / "ios"))
from ios import inject  # noqa: E402  (iOS qatlami: _build/ios)

SRC11 = ROOT / "11. Rasmlar, shakllar, WordArt va kolontitul" / "dars.html"

FOLDERS = {12: "12-dars. Tanishuv", 13: "13-dars. Formatlash", 14: "14-dars. Sodda formulalar",
           15: "15-dars. Funksiyalar", 16: "16-dars. Filtr va saralash", 17: "17-dars. Diagrammalar",
           18: "18-dars. Yakuniy ish"}

COVER = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 300" fill="none" stroke="#22c55e" stroke-width="3" '
         'stroke-linecap="round" stroke-linejoin="round">{inner}</svg>')
COVER_GRID = ('<rect x="40" y="30" width="320" height="240" rx="14"/><line x1="40" y1="80" x2="360" y2="80"/>'
              '<line x1="40" y1="130" x2="360" y2="130"/><line x1="40" y1="180" x2="360" y2="180"/>'
              '<line x1="40" y1="225" x2="360" y2="225"/><line x1="100" y1="30" x2="100" y2="270"/>'
              '<line x1="190" y1="30" x2="190" y2="270"/><line x1="280" y1="30" x2="280" y2="270"/>'
              '<rect x="190" y="130" width="90" height="50" stroke-width="7"/>'
              '<rect x="273" y="173" width="14" height="14" fill="#22c55e"/>')
LOGO = ('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect x="14" y="6" width="30" height="36" rx="3" fill="#21a366"/>'
        '<rect x="14" y="6" width="30" height="12" rx="3" fill="#33c481"/><rect x="29" y="18" width="15" height="12" fill="#107c41"/>'
        '<rect x="14" y="30" width="15" height="12" fill="#185c37"/><rect x="4" y="13" width="22" height="22" rx="3" fill="#107c41"/>'
        '<path d="M9.5 18.5h3.4l2.1 3.8 2.2-3.8h3.3l-3.7 5.5 3.8 5.5h-3.4l-2.2-3.9-2.2 3.9H9.4l3.8-5.5z" fill="#fff"/></svg>')
RECOLOR = [("#41a5ee", "#33c481"), ("#2b7cd3", "#21a366"), ("#185abd", "#107c41"), ("#7cc0f5", "#86efac"),
           ("43, 124, 211", "33, 163, 102"), ("65, 165, 238", "51, 196, 129"), ("#a3e635", "#22c55e"),
           ("163, 230, 53", "34, 197, 94")]


def make_head(title, desc, cover_inner=COVER_GRID):
    src = re.sub(r"<!-- TAT_IOS_START -->.*?<!-- TAT_IOS_END -->\n?", "", SRC11.read_text(encoding="utf-8"), flags=re.S)
    end = "<!-- TAT_COVER_THEME_END -->"
    head = src[:src.index(end) + len(end)]
    assert "</head>" not in head
    head = re.sub(r"<title>.*?</title>", f"<title>{title} — Tibbiyotda Axborot Texnologiyalari</title>", head, count=1)
    head = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{desc}">', head, count=1)
    head = head.replace('href="./images/logos/word.svg"', 'href="./images/excel.svg"')
    ci = head.index("<!-- TAT_COVER_THEME_START -->")
    enc = urllib.parse.quote(COVER.format(inner=cover_inner), safe="")
    tail, n = re.subn(r'url\("data:image/svg\+xml,[^"]*"\)', lambda m: 'url("data:image/svg+xml,' + enc + '")', head[ci:], count=1)
    assert n == 1
    head = head[:ci] + tail
    for a, b in RECOLOR:
        head = head.replace(a, b)
    return head


def build(n):
    folder = EXC / FOLDERS[n]
    css = (HERE / "common.css").read_text(encoding="utf-8")
    if n == 12:
        body = (HERE / "l12" / "body.html").read_text(encoding="utf-8")
        js = (HERE / "l12" / "lesson.js").read_text(encoding="utf-8")
        body = body.replace('<script src="./dars.js"></script>', "<script>\n" + js + "\n  </script>")
        head = make_head("12-Dars: Excel bilan tanishuv — interfeys va ma’lumot kiritish",
                         "Excel bilan tanishuv: oyna qismlari, katak manzili, matn, son va sana, avtoto‘ldirish, varaq nomi va saqlash.")
    else:
        mod = importlib.import_module(f"lessons.l{n}")
        importlib.reload(mod)
        import kit
        body = kit.page(mod)
        head = make_head(mod.TITLE, mod.DESC, getattr(mod, "COVER", COVER_GRID))
    out = head + "\n" + css + "\n</head>\n" + body
    title = re.sub(r"^\d+-Dars:\s*", "", re.search(r"<title>(.*?) — Tibbiyotda", out).group(1))
    out = inject(out, num=f"{n}-dars", title=title, back="../../index.html", test="#sec-train")
    (folder / "images").mkdir(parents=True, exist_ok=True)
    (folder / "dars.html").write_text(out, encoding="utf-8", newline="\n")
    (folder / "images" / "excel.svg").write_text(LOGO, encoding="utf-8")
    print(f"{n}-dars: {len(out)//1024} KB -> {folder.name}/dars.html")


if __name__ == "__main__":
    nums = [int(a) for a in sys.argv[1:]] or [12, 13, 14, 15, 16, 17, 18]
    for k in nums:
        try:
            build(k)
        except ModuleNotFoundError as e:
            print(f"{k}-dars: o'tkazib yuborildi ({e})")
