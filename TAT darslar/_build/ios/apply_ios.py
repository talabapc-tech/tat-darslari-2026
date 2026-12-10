# -*- coding: utf-8 -*-
"""Generatori yo'q (qo'lda yozilgan yoki eksport qilingan) sahifalarga iOS qatlamini joylash.

    python _build/ios/apply_ios.py            # ro'yxatdagi hamma sahifa
    python _build/ios/apply_ios.py 5 test     # yo'lida "5" yoki "test" bo'lgan sahifalar

Qayta ishga tushirsa bo'ladi: eski <!-- TAT_IOS_START -->...<!-- TAT_IOS_END --> bloki almashtiriladi.
Generatorli sahifalar (11, 12-18, 19-25, WORD 6) o'z generatorida inject() qiladi, bu yerda yo'q.
"""
import os
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
TAT = HERE.parent.parent
sys.path.insert(0, str(HERE))
from ios import inject  # noqa: E402

# yo'l (TAT darslar/ ga nisbatan) -> (kichik yozuv, katta sarlavha, qo'shimcha sozlamalar)
# noFix: sahifaning o'z kunduzgi palitrasi bor (1-5), ios.js rang tuzatgichi ishlamaydi
# test: ?test rejimida ko'rsatiladigan test bo'limi tanlovchisi (True: butun sahifa test); testClick: avval bosiladigan tab
# pal: eski palitra nomi, ios.css shu nom bo'yicha o'zgaruvchilarni iOS tokenlariga bog'laydi
PAGES = {
    "1. Axborot/offline/1-dars.html": ("1-dars", "Axborot haqida tushuncha", {"noFix": True, "test": "main > :first-child", "testClick": "#tab-quiz-btn"}),
    "2. Sanoq sistemalari/offline/2-dars.html": ("2-dars", "Sanoq sistemalari va xavfsizlik", {"noFix": True, "test": "main > :first-child", "testClick": "#tab-quiz-btn"}),
    "3. Avtomatlashtirish/offline/3-dars.html": ("3-dars", "Tibbiyotda ishchi o‘rinlarini avtomatlashtirish", {"noFix": True, "test": "main > :first-child", "testClick": "#tab-quiz-btn"}),
    "4-dars/offline/4-dars.html": ("4-dars", "Klaviatura va sichqoncha asoslari", {"noFix": True, "test": "main > :first-child", "testClick": "text:Bilimni sinash"}),
    "5. Kompyuter va uning qurilmalari/dars.html": ("5-dars", "Kompyuter va uning qurilmalari", {"noFix": True, "pal": "slate", "testBox": ".quiz-container", "testPage": "test-5.html"}),
    "5. Kompyuter va uning qurilmalari/test-5.html": ("5-dars testi", "Kompyuter va uning qurilmalari", {"back": "dars.html", "backLabel": "5-dars", "pal": "slate", "test": True}),
    "6. Windows operatsion tizimi/dars.html": ("6-dars", "Windows operatsion tizimi va unda ishlash asoslari", {}),
    "6. Windows operatsion tizimi/test.html": ("6-dars testi", "Windows operatsion tizimi", {"back": "dars.html", "backLabel": "6-dars", "test": True}),
    "7. Fayllar va arxivlash/dars.html": ("7-dars", "Fayllar, papkalar va arxivlash", {}),
    "7. Fayllar va arxivlash/test.html": ("7-dars testi", "Fayllar, papkalar va arxivlash", {"back": "dars.html", "backLabel": "7-dars", "test": True}),
    "8. MS Office va Word/office.html": ("8-dars", "Microsoft Office dasturlari", {"test": "#sec-quiz", "icon": "office"}),
    "8. MS Office va Word/dars.html": ("8-dars", "Word matn muharriri bilan tanishuv", {"color": ["#60a5fa", "#1d4ed8"]}),
    "9. Matn kiritish va rasmiy hujjatlar/dars.html": ("9-dars", "Word’da matn kiritish va rasmiy hujjat talablari", {}),
    "10. MS Word tezkor tugmalari va sichqoncha amallari/dars.html": ("10-dars", "Word: tezkor klavishlar va sichqoncha amallari", {}),
    "10. MS Word tezkor tugmalari va sichqoncha amallari/test.html": ("10-dars testi", "Tezkor klavishlar va sichqoncha", {"back": "dars.html", "backLabel": "10-dars", "test": True}),
    "Avtomatlashtirish sistemalari testi/index.html": ("Test tayyorgarlik", "Avtomatlashtirish sistemalari", {}),
    "Avtomatlashtirish sistemalari testi/shpargalka.html": ("Shpargalka", "Avtomatlashtirish sistemalari", {"back": "index.html", "backLabel": "Test"}),
}


def back_to_menu(rel):
    depth = len(Path(rel).parent.parts)
    return "../" * depth + "index.html"


def main(filters):
    n = 0
    for rel, (num, title, extra) in PAGES.items():
        if filters and not any(f in rel for f in filters):
            continue
        p = TAT / rel
        if not p.exists():
            print("YO'Q:", rel)
            continue
        cfg = dict(extra)
        cfg.setdefault("back", back_to_menu(rel))
        raw = p.read_bytes()
        crlf = b"\r\n" in raw[:4000]
        html = raw.decode("utf-8").replace("\r\n", "\n")
        out = inject(html, num=num, title=title, **cfg)
        if crlf:
            out = out.replace("\n", "\r\n")
        p.write_bytes(out.encode("utf-8"))
        n += 1
        print("ok", rel)
    print(n, "ta sahifa")


if __name__ == "__main__":
    main(sys.argv[1:])
