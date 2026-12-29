# Kế hoạch "dễ dùng cho người bình thường" (phiên chính, 2026-12-29)

File này do phiên chính viết. Hai agent Nghiên cứu và Biên tập chỉ đọc, không sửa.

## Vì sao làm

Chủ dự án nhận xét: app "chưa thực sự dễ dùng cho một người bình thường", và giao phiên chính tự quyết cách làm, tự lập thêm agent nếu cần.

Đo trên điện thoại (màn hình rộng 390 px), trước khi sửa:

- Trang chủ dài 4.678 px, 782 chữ. Trang "Từ 0 - đến 1" dài 10.461 px, 2.354 chữ. Trang Công cụ dài 5.267 px.
- Khung đỏ "Nội dung mẫu chưa xác minh" và đoạn miễn trừ dài chiếm cả màn hình đầu của gần mọi trang.
- Sổ thu chi là file Excel 13 trang. Muốn ghi một khoản bán hàng phải tải file, mở Excel, tìm đúng trang, đúng cột.
- Trang chủ hứa "khám 23 câu" về pháp lý. Chủ tiệm nhỏ vào để ghi sổ thì không thấy lối.
- Footer và vài trang ghi "đã được kế toán viên rà soát" trong khi nội dung còn là bản nháp. Đây là câu nói sai sự thật.

## Điều người mới kinh doanh gặp (khảo sát nhanh, chưa kiểm chứng)

Một agent tìm kiếm trên web, chỉ lấy ý, không lấy số liệu. Các con số phần trăm trong kết quả tìm kiếm chưa mở nguồn gốc nên không dùng trong app. Ý rút ra:

- Không biết mình lãi thật bao nhiêu. Nhớ doanh thu nhưng quên chi phí, công nợ, tiền nhập hàng.
- Lẫn tiền nhà với tiền cửa hàng. Tiền nằm ở nhiều chỗ: tiền mặt, ngân hàng, ví điện tử, sàn.
- Quên ghi, ghi dồn cuối tuần. Bán chịu thì quên ai nợ bao nhiêu.
- Sợ không hiểu quy định: hóa đơn, khoản chi nào được trừ, thuế GTGT.
- Công cụ đang dùng: sổ tay, Excel, Zalo, vài app ghi chi tiêu nhỏ, phần mềm bán hàng. Chưa thấy chỗ nào miễn phí, nói thật chỗ chưa chắc, và nối được sổ với "việc cần làm".

## Quyết định

1. **Sổ thu chi chạy ngay trong trình duyệt** (`/so-thu-chi`). Ghi một khoản trong 3 chạm. Hai nút lớn "Bán hàng" và "Chi tiền". Dữ liệu chỉ nằm trên máy người dùng (`localStorage`); không có tài khoản, không có máy chủ lưu. Có sao lưu, khôi phục bằng file JSON. Excel vẫn là đường xuất: máy chủ dựng file rồi trả về, không lưu, không ghi log.
2. **Một bộ luật tính, hai nơi hiển thị.** `src/lib/so-thu-chi/engine.ts` tính sổ bằng TypeScript theo đúng luật của công thức trong file Excel. Test cho LibreOffice tính lại file Excel rồi so từng dòng và 12 tháng với engine. Sửa luật ở một chỗ thì test báo ngay chỗ kia lệch.
3. **Trang chủ theo tình huống.** "Bạn đang ở đâu?" (chưa có công ty / vừa có giấy phép / đang kinh doanh), "Bạn bán gì?" (dẫn tới `/cach-ghi`), thẻ "Sổ của bạn" khi đã có số liệu. Bỏ phần đòi người dùng đọc nhiều trước khi làm.
4. **Điều hướng kiểu ứng dụng.** Thanh dưới cho điện thoại (Trang chủ, Sổ thu chi, Việc cần làm, Thêm). Trang `/them` gom mọi mục còn lại.
5. **Nhãn nháp gọn.** Một dòng mảnh thay khung đỏ cả màn hình. Nhãn "MẪU – CHƯA XÁC MINH" vẫn gắn trên từng mục nội dung.
6. **Nói thật.** Bỏ các câu "đã được kế toán viên rà soát" ở `mien-tru`, `dieu-khoan`, `thu-vien`, `ket-qua`, footer và mô tả site; thay bằng "chưa được người có chứng chỉ hành nghề rà soát". Chủ dự án có thể đảo lại nếu thực sự đã có kế toán rà soát; nên ghi tên người, ngày.
7. **Không viết luật trong code giao diện.** Nội dung pháp lý chỉ nằm trong JSON (`src/content/*.json`) có trạng thái và nguồn. Code chỉ tính, và nói rõ đã tính theo quy tắc nào (ví dụ "đã giảm 20% tỷ lệ, áp dụng đến hết 2026").

## Đã làm

- Sổ thu chi trên web: ghi nhanh 13 việc (bán thu ngay, bán chịu, khách trả nợ, thu khác, góp vốn, nhập hàng, chi phí, lương, trả người bán, nộp thuế, mua tài sản, rút vốn, chuyển quỹ), Tổng quan theo tháng, Nhật ký có tìm và lọc, Công nợ từng người (trả nợ, nhắc nợ), Chốt ngày (đếm tiền so với sổ), Cài đặt, sao lưu, xuất Excel.
- Kết quả nghiên cứu NC-047 đến NC-055 (agent Nghiên cứu đọc văn bản gốc ngày 2026-12-29) đã đưa vào sổ:
  - tỷ lệ cho thuê tài sản (GTGT 5%, TNDN 4%); ăn uống thuộc nhóm dịch vụ gắn hàng hóa (3%, 1,2%);
  - bán chịu, đặt cọc, thu trước dịch vụ, trả hàng, bán qua sàn (doanh thu tính lúc giao hàng);
  - giảm 20% tỷ lệ GTGT trực tiếp đến hết 2026, cột "được giảm" theo từng nhóm; nhắc dòng còn thuế 8% từ năm 2027;
  - nhắc Bảng kê thu mua khi mua không hóa đơn; hàng hủy, hao hụt, tài sản cố định 30 triệu;
  - mua dịch vụ nước ngoài: nhắc rủi ro cao, nên hỏi cơ quan thuế hoặc kế toán.
  Mọi mục vẫn "draft". Không mục nào đặt `verified_against_original: true` ở phiên này.
- Lộ trình: hỏi "có thuê nhân viên không?" để ẩn hai việc chỉ dành cho công ty có nhân viên; thẻ "Ghi sổ hôm nay" ở giai đoạn đang kinh doanh.
- Test: 120+ test, gồm 13 test cho app (`tests/so-thu-chi-ung-dung.test.ts`), so sánh từng dòng engine với LibreOffice (TL12), kịch bản giảm 20% và nhắc thuế 8% (TL4, TL4b, TL4c).

## Chưa làm, đừng nhầm là xong

- Mẫu sổ S1 đến S4 trong file Excel vẫn để trống, chưa tự điền từ nhật ký.
- Công nợ đầu kỳ theo từng khách: chỉ nhập được tổng, chưa nhập từng người.
- Hộ kinh doanh (NC-053, NC-054: ngưỡng 1 tỷ, sổ S1a đến S3a, thông báo doanh thu): app chưa có trang. Sổ này viết cho công ty. Cần chủ dự án quyết có mở rộng sang hộ không.
- Chưa mở file Excel xuất ra bằng Microsoft Excel thật, chỉ bằng LibreOffice. Chưa thử trên Zalo/iOS Safari thật.
- Chưa có nhắc việc, chưa có PWA, chưa có "Sang năm mới" (chuyển số dư cuối năm sang sổ năm sau).
- Toàn bộ nội dung pháp lý vẫn là bản nháp. Ngày 31/12/2026 hết hạn mức giảm GTGT 8%, giảm 20% tỷ lệ trực tiếp và Thông tư 45/2013 (tài sản cố định): cần tra lại đầu năm 2027, rồi sửa hằng số `VAT_CUT_LAST_YEAR` trong `src/lib/so-thu-chi/common.ts` và các lưu ý về thuế trong `so-ke-toan.json`.

## Cấu trúc code (để agent sau tiếp tục)

| Phần | File |
| --- | --- |
| Hằng số, kiểu, câu báo lỗi dùng chung (không có exceljs, chạy được trong trình duyệt) | `src/lib/so-thu-chi/common.ts` |
| Bộ tính sổ | `src/lib/so-thu-chi/engine.ts` |
| Sổ của người dùng, kiểm tra dữ liệu nhập | `src/lib/so-thu-chi/book.ts` |
| 13 việc ghi sổ, kiểm tra form, đổi thành dòng nhật ký | `src/lib/so-thu-chi/events.ts` |
| Lưu trong trình duyệt, nhắc sao lưu | `src/lib/so-thu-chi/store.ts` |
| Câu báo lỗi nói bằng lời thường | `src/lib/so-thu-chi/friendly.ts` |
| Dựng file Excel có sẵn các dòng đã ghi (máy chủ) | `src/lib/so-thu-chi/workbook.ts`, `src/app/api/so-thu-chi/xlsx/route.ts` |
| File Excel trống 13 trang | `src/lib/so-ke-toan.ts`, nội dung ở `src/content/so-ke-toan.json` |
| Giao diện sổ | `src/app/(public)/so-thu-chi/` (LedgerApp, AddSheet, Overview, Journal, Debts, Settings, DayClose, ui) |
| Trang chủ, menu, cách ghi theo nghề | `src/app/(public)/page.tsx`, `them/page.tsx`, `cach-ghi/page.tsx`; `src/components/{bottom-nav,stage-tiles,today-card,draft-banner}.tsx` |

Quy tắc khi sửa:

- Đổi luật tính (công thức Excel) thì đổi cả `engine.ts` và chạy `tests/so-ke-toan-tinh-lai.test.ts`. Hai bên lệch thì test đỏ.
- Thêm việc ghi sổ ở `events.ts`: chỉ dùng nhóm có trong `so-ke-toan.json` (test UD1 kiểm tên nhóm).
- Thêm câu báo lỗi: thêm mã vào `FIX_TEXT` hoặc `REVIEW_TEXT` (`common.ts`), câu thường ở `friendly.ts`, và một dòng trong bảng lỗi cố ý `tests/helpers/ledger-scenarios.ts`.
- Giao diện không được chép nội dung luật. Cần câu giải thích thì đặt vào `legal_notes` hoặc `notes` trong JSON.
- Không thu thập mật khẩu ngân hàng, số CCCD, thông tin thẻ. Cột số căn cước của Mẫu 02/TNDN (Bảng kê thu mua) vì thế chưa đưa vào app (xem todo của sổ).

## Người dùng thử

Sau khi dựng xong, phiên chính cho ba agent đóng vai người dùng thật dùng thử trên điện thoại (Playwright, màn hình 390 px): chủ tiệm tạp hóa, người bán hàng online, người vừa lập công ty. Kết quả và việc đã sửa ghi ở cuối file này.
