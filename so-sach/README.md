# Sổ sách khách hàng — Đại Loan Gia

Thư mục này lưu **lâu dài** dữ liệu công nợ khách hàng và các script dựng phiếu.
Để trong repo (không để thư mục tạm) vì thư mục tạm của phiên làm việc bị xoá mỗi
khi máy chủ khởi động lại — đã mất dữ liệu vài lần vì lý do này.

## Cấu trúc

```
so-sach/
├── data/                         ← nguồn dữ liệu, sửa ở đây
│   ├── khach-hang.json           ← tổng hợp công nợ tất cả khách
│   └── anh-chinh-chi-tiet.json   ← 25 dòng hàng của anh Chính
├── build/                        ← script dựng tài liệu
│   ├── build_tonghop.py          ← dựng bảng tổng hợp công nợ (HTML)
│   ├── render.js                 ← HTML → PDF (Chromium)
│   └── pdf2png.py                ← PDF → PNG từng trang
└── out/                          ← tài liệu đã xuất (HTML/PDF/PNG)
```

## Cách dựng lại bảng tổng hợp

Cần một lần cài môi trường (ngoài repo, không commit):

```bash
S=/tmp/scratch && mkdir -p $S && cd $S
python3 -m venv venv && ./venv/bin/pip install pillow pypdf pymupdf
echo '{"dependencies":{"playwright-core":"1.49.1"}}' > package.json && npm install
```

Rồi chạy từ thư mục `so-sach/`:

```bash
$S/venv/bin/python build/build_tonghop.py
ln -sfn $S/node_modules build/node_modules
node build/render.js out/Bang-tong-hop-cong-no-khach-hang.html
rm -f build/node_modules
$S/venv/bin/python build/pdf2png.py out/Bang-tong-hop-cong-no-khach-hang.pdf out/Bang-tong-hop-cong-no 200
```

Chromium có sẵn tại `/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`
(đổi bằng biến môi trường `CHROME_PATH` nếu máy khác).

## Quy ước số liệu

- Tiền tệ VNĐ, dấu chấm ngăn hàng nghìn, dấu phẩy là dấu thập phân (kiểu Việt Nam).
- Số lượng gạch ghi theo m², kèm số thùng/viên trong ngoặc ở tên mặt hàng.
- Mọi dòng đều phải thoả **số lượng × đơn giá = thành tiền**; script kiểm tra lại khi dựng.

## Dữ liệu còn thiếu (cần bổ sung)

Chi tiết từng dòng hàng của các khách sau đã mất khi thư mục tạm bị xoá, hiện chỉ
còn số tổng trong `khach-hang.json`. Khi có lại phiếu gốc thì bổ sung vào `data/`:

- Chị Tình — 104 dòng (14/08–30/11/2026)
- Anh Hoan 1 — 2 dòng (19/10/2026)
- Anh Hoan 2 — 31 dòng (02/11–11/11/2026)
- Hoàng Nhật Khanh — 8 đơn (08–09/2026)
- Hiệp Phát — hoá đơn GTGT 12 dòng (11/2026)
