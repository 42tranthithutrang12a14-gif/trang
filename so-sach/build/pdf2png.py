# Tách PDF thành từng trang PNG. Dùng: python pdf2png.py <file.pdf> <tiền-tố> [dpi]
import sys, pymupdf
pdf, base = sys.argv[1], sys.argv[2]
dpi = int(sys.argv[3]) if len(sys.argv) > 3 else 200
doc = pymupdf.open(pdf)
for i, page in enumerate(doc, 1):
    f = f'{base}-trang{i}.png'
    page.get_pixmap(dpi=dpi).save(f)
    print(f)
