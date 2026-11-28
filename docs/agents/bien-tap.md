# Biên tập và hoàn thiện

Chỉ agent Biên tập ghi file này. Agent Nghiên cứu đọc để rà lại.

## Nhật ký

### Vòng 1 (2026-11-11)

- Đọc NC-001, NC-002, NC-003. Cả ba ở trạng thái "không mở được": chưa trích được điều, khoản.
- Vì vậy không đổi nội dung pháp lý, không điền `legal_basis`, không đặt `verified_against_original`. Mọi mục giữ status "draft".
- Đã làm: thêm ghi chú "Cập nhật NC-00x" vào cuối các todo liên quan. Câu "theo báo chí" giữ nguyên để người duyệt thấy nguồn gốc. Ghi chú nói rõ "chưa đọc toàn văn" và kèm link vanban.chinhphu.vn.
  - NC-001: todo về chứng chỉ trong `guides/so-sach-ke-toan.json` (Luật 56/2024/QH15, Thông tư 101/2026/TT-BTC, Nghị định 174/2016/NĐ-CP).
  - NC-002: todo về Thông tư 58/2026 (6 chỗ: bat-dau, tu-0-den-1, so-sach-ke-toan, legal-framework), ghi "chưa tìm thấy ngày 2026-11-11". Todo về Nghị định 41/2018 (so-sach-ke-toan, legal-framework), thêm Nghị định 132/2026/NĐ-CP. Thêm dòng "Nghị định 132/2026/NĐ-CP sửa đổi Nghị định 41/2018/NĐ-CP (hiệu lực 21/05/2026)" vào danh sách "cần xác minh" ở mục "Căn cứ pháp lý" của `so-sach-ke-toan.json`.
  - NC-003: todo về Nghị định 254/2026 (7 chỗ), Luật Quản lý thuế 108/2025/QH15 (4 chỗ: 2 guide GTGT, tam-nop-thue-tndn, legal-framework), mức phạt Nghị định 125/2020 và các văn bản sửa đổi (5 chỗ), Nghị quyết 198/2025/QH15 và Nghị định 20/2026/NĐ-CP (7 chỗ).
- Bỏ qua: không bỏ dòng "Môn bài" hay đổi "Thông tư 132/2018" trên giao diện, vì chưa có điều, khoản. Không đổi tên cơ quan đăng ký kinh doanh, vì chưa có mục nghiên cứu.
- Kiểm tra: `npm test` 58/59 qua (T25 lỗi sẵn), `npm run lint` 15 vấn đề như cũ, `npm run build` thành công. Không thêm lỗi mới.

### Vòng 2 (2026-11-11)

- Đọc NC-004, NC-005. Cả hai "không mở được". Chỉ cập nhật todo, không đổi nội dung pháp lý, không điền `legal_basis`. Status giữ "draft".
- NC-004:
  - Todo "gợi ý của trợ lý AI" về Luật Thuế TNDN 67/2025/QH15 (3 chỗ: tam-nop-thue-tndn, tu-0-den-1, legal-framework): thêm Luật 09/2026/QH16, Nghị quyết 43/2026/QH16, Nghị định 398/2026/NĐ-CP.
  - Todo về Luật Thuế GTGT 48/2024/QH15 (3 chỗ: 2 guide GTGT, legal-framework): thêm các luật sửa đổi và Nghị định 181/2025 cùng các bản sửa.
  - Thêm todo mới về Nghị định 245/2026/NĐ-CP (gia hạn nộp thuế 2026) ở 3 guide: tam-nop-thue-tndn, khai-thue-gtgt-theo-thang, khai-thue-gtgt-theo-quy.
- NC-005:
  - Todo về Nghị định 168/2025/NĐ-CP (4 chỗ: tu-0-den-1, gop-von-dieu-le, dang-ky-thay-doi-doanh-nghiep, legal-framework): thêm Nghị định 296/2026/NĐ-CP.
  - Thêm todo mới về Luật 76/2025/QH15 ở `dang-ky-thay-doi-doanh-nghiep.json` và mục Luật Doanh nghiệp 2020 trong `legal-framework.json`.
- Bỏ qua: chưa sửa thuế suất 20%/15–17%, "10 ngày"/"10 ngày làm việc", tên Sở. Lý do: chưa có điều, khoản.
- Kiểm tra: `npm test` 58/59 (T25 lỗi sẵn), `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 3 (2026-11-11)

- Đọc NC-006 (tên cơ quan đăng ký kinh doanh). Trạng thái "không mở được". Áp dụng phần đề xuất không phải nội dung pháp lý:
  - `bat-dau.json`: "báo Sở KHĐT" → "báo cơ quan đăng ký kinh doanh cấp tỉnh". Giữ "10 ngày" vì mâu thuẫn với "10 ngày làm việc" còn chờ xác minh.
  - `guides/dang-ky-thay-doi-doanh-nghiep.json`: "Phòng Đăng ký kinh doanh thuộc Sở Kế hoạch và Đầu tư" → "cơ quan đăng ký kinh doanh cấp tỉnh, nơi công ty đặt trụ sở". Thay link mpi.gov.vn bằng dangkykinhdoanh.gov.vn (có trong `official_sources.json`). Bỏ số (024) 3736 6566 và email dkkd@mpi.gov.vn, thay bằng "xem thông tin liên hệ trên https://dangkykinhdoanh.gov.vn".
  - `guides/gop-von-dieu-le.json`: bỏ "của Bộ Kế hoạch và Đầu tư" ở dòng phí. Bỏ số điện thoại, email cũ như trên.
  - Todo liên quan ở 3 file: thêm ghi chú NC-006 (các nghị định về Bộ Tài chính, cơ quan chuyên môn cấp tỉnh) và ghi lại việc đã đổi trên giao diện.
- Bỏ qua: tên "Cục Quản lý đăng ký kinh doanh" trong `gop-von-dieu-le.json`. Cổng ghi đơn vị khác, nhưng đây chỉ là chân trang; ghi vào todo, chưa đổi.
- Kiểm tra: `npm test` 58/59 (T25 lỗi sẵn), `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 4 (2026-11-11)

- Đọc NC-007 (BHXH, chữ ký số, giao dịch điện tử, hỗ trợ DNNVV). Trạng thái "không mở được". Chỉ cập nhật todo, không điền `legal_basis`. Status giữ "draft".
  - BHXH (legal-framework, tu-0-den-1): thêm Luật 41/2024/QH15 và Nghị định 158/2025/NĐ-CP. Bỏ chữ "(đang sửa đổi)" ở trường `number` của mục 58/2014/QH13, vì đã cũ; số hiệu giữ nguyên.
  - Chữ ký số (legal-framework, chu-ky-so, tu-0-den-1): thêm Nghị định 23/2025/NĐ-CP và 48/2024/NĐ-CP.
  - Phát hiện thêm: cổng ghi Nghị định 130/2018/NĐ-CP hiệu lực 15/11/2018, còn `legal-framework.json` ghi "25/09/2018". Chưa đổi, đã thêm todo để đối chiếu.
  - Giao dịch điện tử (legal-framework): ghi cổng xác nhận hiệu lực 01/07/2024; thêm Luật 20/2026/QH16 (hiệu lực 01/03/2027). Mâu thuẫn số hiệu 51/2005 vẫn để todo.
  - Hỗ trợ DNNVV (legal-framework ghi chú chung, tu-0-den-1): thêm Nghị định 80/2021/NĐ-CP, cần đọc tiêu chí DN siêu nhỏ.
- Kiểm tra: `npm test` 58/59 (T25 lỗi sẵn), `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 5 (2026-11-11)

- Đọc NC-008 (đối chiếu `effective_from` trong `legal-framework.json` với trang thông tin vanban.chinhphu.vn). Chỉ cập nhật todo, không đổi ngày nào. Status giữ "draft".
  - 12 văn bản khớp ngày: thêm todo "khớp trang thông tin, ngày tra 2026-11-11" kèm link. Ghi rõ khớp ngày không có nghĩa còn hiệu lực. Không đặt `verified_against_original`.
  - 14/2008/QH12: cổng không ghi ngày hiệu lực, đã ghi vào todo.
  - 130/2018/NĐ-CP: thay todo tự thêm ở vòng 4 bằng ghi chú NC-008 (ban hành 27/09/2018, hiệu lực 15/11/2018; app ghi 25/09/2018). Chưa đổi `effective_from`, chờ chủ dự án quyết (xem dưới).
  - Chưa ghi gì cho 13/2008/QH12, 80/2021/TT-BTC, 58/2014/QH13, vì NC-008 chưa đối chiếu được.
- Kiểm tra: `npm test` 58/59 (T25 lỗi sẵn), `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 6 (2026-11-11, 19:17 UTC)

- `nghien-cuu.md` chưa có mục mới từ vòng 5 (commit mới nhất của agent Nghiên cứu là `eeea0aa`). Không sửa `src/`.
- Không hoàn thiện thêm câu chữ: các chỗ còn lại đều dính nội dung pháp lý chưa xác minh hoặc đang chờ chủ dự án quyết.

### Vòng 7 (2026-11-11, 21:17 UTC)

- Vẫn chưa có mục mới trong `nghien-cuu.md` (mới nhất vẫn là `eeea0aa`). Không sửa `src/`.

### Vòng 8 (2026-11-11, 23:18 UTC)

- Đọc ghi chú vòng 6–8 của agent Nghiên cứu (`40dfba4`): không có mục NC mới, mạng chưa đổi. Không sửa `src/`.
- Đồng ý với đề xuất của agent Nghiên cứu: tạm giãn hoặc tắt hai lịch chạy tới khi chủ dự án mở mạng hoặc trả lời mục "Cần chủ dự án quyết".

### Vòng 9 (2026-11-12, 07:17 UTC)

- Đọc quyết định của chủ dự án trong `README.md` (`c3f825a`, `bccd264`): T25 đã sửa, mạng đã mở cho máy chủ toàn văn, chấp nhận trang thông tin vanban.chinhphu.vn làm căn cứ cho `number` và `effective_from`.
- Áp dụng trong `legal-framework.json` (status giữ "draft", không đặt `verified_against_original`):
  - 130/2018/NĐ-CP: `effective_from` "25/09/2018" → "15/11/2018" (NC-008). Todo ghi link, ngày tra và căn cứ quyết định.
  - Mục Luật Giao dịch điện tử: `number` "51/2005/QH11 (thay thế bởi 20/2023/QH15)" → "20/2023/QH15", cho khớp ngày hiệu lực 01/07/2024 đã ghi và trang thông tin trên cổng. Thay todo "mâu thuẫn số hiệu" bằng ghi chú đã sửa. Link `url` cũ chưa kiểm tra.
- Không đổi mục BHXH 58/2014/QH13 sang 41/2024/QH15: đó là thay văn bản, không chỉ sửa số hiệu, cần đọc toàn văn.
- Bỏ T25 và câu hỏi về ngày 130/2018 khỏi các mục chờ, vì đã xong.
- Kiểm tra: `npm test` 59/59 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 10 (2026-11-12, 13:20 UTC)

- Đọc NC-001 (đã xác minh, toàn văn Luật Kế toán 88/2015, Nghị định 174/2016, Thông tư 132/2018) và quyết định mới trong `README.md` (xây hệ thống trước; ưu tiên sổ kế toán, thao tác, lộ trình).
- Áp dụng NC-001. Status giữ "draft".
  - `guides/so-sach-ke-toan.json`, mục "Ai làm kế toán?": thay câu ⚠️ "phải có chứng chỉ hành nghề hoặc bằng kế toán" bằng 5 ý có điều, khoản. Giữ một câu khuyên hỏi cơ quan thuế hoặc kế toán, kèm lý do: Thông tư 132/2018 Điều 8 khoản 1 câu 2 chưa rõ có bỏ điều kiện trình độ không. Guide không có trường `legal_basis` nên căn cứ ghi trong nội dung và todo.
  - `tu-0-den-1.json`, bước "Tự làm kế toán": bước kiểm tra thành 3 câu tự hỏi; bước thuê dịch vụ ghi rõ chỉ thuê phần phụ trách kế toán. Điền `legal_basis` (3 văn bản, `verified_against_original: true`, `checked_at` 2026-11-12).
  - `tu-0-den-1.json`, bước DN siêu nhỏ: trả lời todo "có bắt buộc kế toán trưởng không", điền `legal_basis` (Nghị định 174/2016 Điều 20; Thông tư 132/2018 Điều 8).
  - `bat-dau.json`, Tuần 1–2: sửa ghi chú việc "Chuẩn bị tự làm kế toán", điền `legal_basis`.
  - Ghi "điểm còn mở" của NC-001 vào todo ở cả 3 file.
- Chưa làm sổ kế toán, thao tác, lộ trình: `nghien-cuu.md` chưa có mục cho các phần này.
- Môi trường: phải chạy `npm install` vì `package.json` mới thêm `exceljs`. Không đổi `package-lock.json`.
- Kiểm tra: `npm test` 83/83 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 11 (2026-11-12, 15:17 UTC)

- Đọc NC-009 (sổ kế toán theo Thông tư 132/2018, đã xác minh phần danh mục sổ và cột).
- `src/content/so-ke-toan.json`:
  - Sửa `notice` theo đề xuất: nêu rõ 4 sổ của Chương III (S1–S4) và sổ của Chương II (S01, S02–S10).
  - Điền `legal_basis`: Thông tư 132/2018/TT-BTC Điều 3, 11, 17, Phụ lục 3, 4; `verified_against_original: true`.
  - Thêm 4 trang mẫu S1-DNSN đến S4-DNSN (trường `forms`), thêm vào `sheets`, `how_to_use`, `notes`.
  - Todo: ghi việc đã làm, việc còn làm, và câu hỏi Chương III còn dùng được không theo Luật Thuế TNDN 67/2025.
- `src/lib/so-ke-toan.ts`: thêm `FormSpec`, `formLayout`, `buildForm`. Mỗi trang mẫu có: tên đơn vị, mã số thuế (lấy từ Thiết lập), mã mẫu, dòng "Ban hành kèm theo Thông tư số 132/2018/TT-BTC…", tiêu đề, cột theo mẫu (tiêu đề hai tầng), 200 dòng trống để ghi, dòng "Cộng số phát sinh trong kỳ" (tự cộng các cột tiền phát sinh), số dư đầu kỳ, cuối kỳ (S2, S4), chân sổ và chỗ ký.
- Chưa làm (lý do):
  - Chưa cho S1, S4 tự lấy số từ Nhật ký thu chi. Nhật ký ghi theo tiền, còn S1 ghi doanh thu khi bán, kể cả bán chịu. Chưa có phương pháp ghi từng cột (Phụ lục 4 mục 2), ví dụ S1 có gồm thuế GTGT không.
  - Chưa làm sổ Chương II (S01 Nhật ký – Sổ Cái, S02–S10). Các sổ này cần ghi Nợ/Có theo tài khoản, là việc lớn.
  - Chưa thêm cột "Loại doanh thu" vào Nhật ký. Thêm cột sẽ dời toàn bộ cột và công thức; nên làm cùng lúc với việc tự lấy số cho S1.
- `tests/so-ke-toan.test.ts`: SK4, SK10 tính cả trang mẫu; thêm SK11 kiểm mã mẫu, dòng ban hành, cột và dòng cộng.
- Đã mở thử file bằng LibreOffice: trang S2 hiện đúng tiêu đề hai tầng.
- Kiểm tra: `npm test` 84/84 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 12 (2026-11-12, 17:17 UTC)

- Đọc NC-010 (thuế suất TNDN và phương pháp % doanh thu, đã xác minh với Luật 67/2025/QH15, Luật 09/2026/QH16). Status giữ "draft".
- `guides/tam-nop-thue-tndn.json`: sửa thuế suất "20% cho DN siêu nhỏ" thành 15% / 17% / 20% theo doanh thu năm trước (Điều 10). Ví dụ đổi sang 15%. Thêm một câu: từ 2026 DN doanh thu dưới mức Chính phủ quy định được miễn thuế TNDN (Luật 09/2026 Điều 3), chưa ghi con số. Danh sách văn bản đổi sang Luật 67/2025.
- `tu-0-den-1.json`, mục thuế suất thấp: thêm câu "doanh thu để xét là năm tính thuế trước liền kề", điền `legal_basis` (Điều 10 khoản 1, 2, 3; Điều 19 khoản 1).
- `legal-framework.json`, mục Luật Thuế TNDN: `number` 14/2008/QH12 → 67/2025/QH15, `effective_from` 01/10/2025, `url` sang trang vanban.chinhphu.vn, sửa 2 ý thuế suất trong `key_points`.
- `so-ke-toan.json`: `notice` thêm điều kiện dùng 4 sổ S1–S4 (doanh thu năm không quá 3 tỷ và không xác định được chi phí, Điều 11 khoản 2 điểm b); thêm `legal_basis` Luật 67/2025; cập nhật todo.
- Bỏ các todo "mâu thuẫn 20% / 15–17%" ở 3 file. Thêm todo: mức miễn thuế chưa xác minh; Luật 67/2025 đã bị sửa bởi 5 luật chưa đọc; cách tính doanh thu năm trước cho DN mới thành lập.
- Kiểm tra: `npm test` 84/84 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 13 (2026-11-12, 19:17 UTC)

- Đọc NC-011 (miễn thuế TNDN khi doanh thu năm trước từ 1 tỷ đồng trở xuống, Nghị định 141/2026/NĐ-CP, đã xác minh). Status giữ "draft".
- `guides/tam-nop-thue-tndn.json`: thêm mục đầu "Trước khi tạm nộp: kiểm tra có được miễn thuế không" (doanh thu để xét, quy đổi khi chưa đủ 12 tháng, công ty mới, công ty liên kết, căn cứ). Sửa summary. Câu "chưa cập nhật mức doanh thu" đổi thành 1 tỷ đồng.
- `tu-0-den-1.json`: thêm mục mới `mien-tndn-doanh-thu-1-ty` (draft, có `legal_basis` Nghị định 141/2026 và Luật 09/2026). Cập nhật todo mục thuế suất.
- `bat-dau.json`: thêm ý miễn thuế vào trụ cột Thuế; "Tạm nộp TNDN quý (nếu có lợi nhuận)" → "(nếu không được miễn)" kèm ghi chú cho công ty mới; lịch năm thêm "(nếu doanh thu năm trước trên 1 tỷ đồng)". Điền `legal_basis` cho 3 mục, todo ghi rõ chỉ phủ ý miễn thuế.
- `rules/obligation_rules.json`, `CIT_PROVISIONAL`: thêm ý miễn thuế vào `summary_plain`, điền `legal_basis`. Chưa đổi `applies_if`: engine chưa có trường doanh thu, nên nghĩa vụ vẫn hiện với mọi công ty (xem "Cần chủ dự án quyết").
- Không viết "không phải quyết toán" cho DN được miễn: chưa có căn cứ. Đã ghi todo các điểm còn mở của NC-011.
- Kiểm tra: `npm test` 84/84 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 14 (2026-11-12, 21:18 UTC)

- Đọc NC-012 (Nghị định 320/2025/NĐ-CP Điều 11, 12, 24, đã xác minh). Status giữ "draft".
- `guides/tam-nop-thue-tndn.json`: thêm mục "Công ty mới thành lập: tạm nộp theo doanh thu dự kiến" (1 tỷ / 3 tỷ / 50 tỷ; nộp bù và tiền chậm nộp nếu dự kiến thấp; công ty liên kết). Mục thuế suất dẫn thêm Nghị định 320/2025 Điều 11. Danh sách văn bản thêm Nghị định 320/2025, 141/2026; ghi Thông tư 96/2015 là hướng dẫn luật cũ.
- `tu-0-den-1.json`, mục thuế suất: thêm bước cho công ty mới, thêm `legal_basis` Nghị định 320/2025.
- `legal-framework.json`: thêm mục Nghị định 320/2025/NĐ-CP (số hiệu, ngày ký theo trang thông tin; 4 ý chính có điều, khoản). Todo ở mục Thông tư 96/2015.
- Sổ Excel: thêm trang "Thuế TNDN theo % DT" (6 tỷ lệ theo Điều 12 khoản 4; gõ doanh thu từng nhóm, tự nhân tỷ lệ, có dòng cộng). Dữ liệu ở `so-ke-toan.json` (`cit_rate_sheet`), mã ở `src/lib/so-ke-toan.ts` (`buildCitRates`). Thêm `legal_basis` Nghị định 320/2025. Đã cho LibreOffice tính lại với số thử: đúng từng dòng và tổng.
- Chưa làm: chưa thêm cột "Nhóm tỷ lệ" vào Nhật ký hay S1 để tự tính. S1 theo mẫu chia doanh thu khác nhóm tỷ lệ; thêm cột vào Nhật ký sẽ dời mọi cột và công thức. Chưa rõ kỳ kê khai của cách tính % doanh thu (quý hay năm).
- `tests/so-ke-toan.test.ts`: thêm SK12.
- Kiểm tra: `npm test` 85/85 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 15 (2026-11-12, 23:17 UTC)

- Đọc NC-013 (hạn khai thuế và tạm nộp TNDN theo Luật 108/2025/QH15, Nghị định 252/2026/NĐ-CP, đã xác minh). Status giữ "draft".
- Hạn quý: sửa mọi chỗ "ngày 30 của tháng đầu quý tiếp theo" thành "ngày cuối cùng của tháng đầu quý tiếp theo (30/4, 31/7, 31/10, 31/01)" ở `bat-dau.json` (bước quý đầu, lịch năm), `guides/tam-nop-thue-tndn.json`, `legal-framework.json`. Guide GTGT quý đã đúng ngày; đổi "nộp trước ngày" thành "chậm nhất ngày", ghi căn cứ.
- `rules/obligation_rules.json`: `CIT_PROVISIONAL` đổi `due_day` 30 → "last". Đã chạy engine thử: hạn ra 30/4, 31/7, 31/10, 31/01. Điền `legal_basis` cho 3 nghĩa vụ (GTGT quý, GTGT tháng, tạm nộp TNDN).
- `guides/tam-nop-thue-tndn.json`: ngưỡng tạm nộp 80% (bỏ "75–80%", "dưới 75%"); hạn quyết toán là ngày cuối tháng thứ 3 sau khi hết năm tài chính (bỏ câu sai "31/12 nếu năm tài chính không theo năm dương lịch"); thêm câu công ty được miễn vẫn nên nộp quyết toán (ghi rõ là cách hiểu theo Điều 11).
- Guide GTGT tháng: ghi căn cứ ngày 20 (Điều 10 khoản 2).
- Bỏ các todo mâu thuẫn "ngày 30 / cuối tháng" và "75% hay 80%". Việc dời hạn khi trùng ngày nghỉ chưa xác minh, đã ghi todo.
- Không đổi: hạn môn bài "30/01" (`legal-framework.json`), ngoài NC-013.
- Kiểm tra: `npm test` 85/85 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 16 (2026-11-13, 01:17 UTC)

- Đọc NC-014 (Thông tư 89/2026/TT-BTC Điều 19, 21, đã xác minh). Status giữ "draft".
- Khai GTGT theo quý:
  - `guides/khai-thue-gtgt-theo-quy.json`: viết lại mục "Ai phải nộp tờ khai quý?": mặc định khai tháng; được chọn quý nếu doanh thu năm trước từ 50 tỷ trở xuống hoặc mới kinh doanh; chọn thì giữ cả năm; chuyển từ tháng sang quý gửi mẫu 01/ĐK-TĐKTTT trước 31/01.
  - `guides/khai-thue-gtgt-theo-thang.json`: "từ 50 tỷ đồng trở lên" → "trên 50 tỷ đồng"; ghi khai tháng là mặc định.
  - `bat-dau.json` Tháng 1: "Nếu DN mới → mặc định khai theo quý" → "DN mới được chọn khai theo quý (đỡ việc hơn). Chọn rồi giữ cả năm". Điền `legal_basis`.
  - `tu-0-den-1.json`, mục khai GTGT quý: sửa `who`, thêm 3 bước, điền `legal_basis`.
  - `legal-framework.json`, mục Luật Thuế GTGT: sửa 2 ý khai tháng/quý.
- Quyết toán TNDN của DN được miễn: thay câu "cách hiểu" bằng "vẫn phải nộp tờ khai quyết toán TNDN năm, hạn 31/3 năm sau" (Điều 21 khoản 1 điểm c.1) ở guide tạm nộp, mục miễn thuế trong `tu-0-den-1.json`, trụ cột Thuế trong `bat-dau.json`. Cập nhật ý (1) của todo "Còn mở sau NC-011" ở 4 file.
- Kiểm tra: `npm test` 85/85 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 17 (2026-11-13, 03:17 UTC)

- Đọc NC-015 (Nghị quyết 198/2025/QH15 Điều 10, Nghị định 20/2026/NĐ-CP Điều 7, 10, 16; đã xác minh). Status giữ "draft".
- Lệ phí môn bài (chấm dứt thu từ 01/01/2026, Nghị quyết 198/2025 Điều 10 khoản 7):
  - `bat-dau.json`: trụ cột Thuế "Môn bài: nộp 1 lần/năm trước 30/1" → "Lệ phí môn bài: đã bỏ từ 01/01/2026"; việc "Nộp lệ phí môn bài năm đầu" → "Không còn nộp lệ phí môn bài"; lịch năm Tháng 1 → "Không còn nộp lệ phí môn bài (đã bỏ từ 01/01/2026)", hạn "Không có". Điền `legal_basis` 3 chỗ.
  - `legal-framework.json`: nhóm đổi tên "Lệ phí môn bài (đã bỏ từ 2026)"; key_points chỉ còn ý chấm dứt thu và ghi chú tra cứu năm cũ (bỏ mức phí, miễn năm đầu, hạn 30/01 chưa xác minh).
  - `tu-0-den-1.json` mục `bo-le-phi-mon-bai`: điền `legal_basis`, bỏ todo "theo báo chí".
- Miễn TNDN 3 năm cho DN nhỏ và vừa đăng ký lần đầu (`tu-0-den-1.json`, `mien-tndn-dn-moi`): sửa who, benefit (tính liên tục, áp dụng từ kỳ 2025, phần còn lại cho DN cũ); thêm điều kiện loại trừ, cách chọn kỳ đầu, chọn ưu đãi có lợi nhất, vẫn quyết toán năm; điền `legal_basis`. Giữ câu khuyên hỏi cơ quan thuế, có lý do (khoản lớn, rủi ro truy thu).
- `so-ke-toan.json`: thêm lưu ý phần mềm kế toán miễn phí theo Nghị định 20/2026 Điều 10 (chưa có tên nền tảng, không dẫn link).
- Kiểm tra: `npm test` 85/85 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 18 (2026-11-13, 05:17 UTC)

- Đọc NC-016 (tiêu chí DN siêu nhỏ, Nghị định 80/2021/NĐ-CP Điều 5–10, đã xác minh). Status giữ "draft".
- `legal-framework.json`, mục Thông tư 132/2018: sửa key point tiêu chí (thêm nhánh nông, lâm, thủy sản, công nghiệp, xây dựng ≤ 3 tỷ; nhánh tổng nguồn vốn ≤ 3 tỷ; lao động đóng BHXH bình quân năm).
- `guides/so-sach-ke-toan.json`: mục "Chế độ kế toán cho DN siêu nhỏ" ghi đủ tiêu chí. Cùng vòng, sửa mục "Các sổ kế toán cần mở" theo NC-009 (đã xác minh ở vòng 10 của Nghiên cứu, vòng 11 mình bỏ sót): bỏ danh sách cũ (nhật ký chung, sổ cái, sổ quỹ tiền mặt), thay bằng 4 sổ S1–S4 hoặc S01, S02–S10 tùy cách nộp thuế TNDN.
- `tu-0-den-1.json`, mục `ke-toan-don-gian`: thêm tiêu chí và cách tính lao động, doanh thu, nguồn vốn; điền `legal_basis` Nghị định 80/2021.
- `questions.json`, câu `revenue_band`: chỉ đổi nhãn cho khớp ngưỡng ("Từ 1 tỷ đồng trở xuống", "Trên 1 tỷ đến 3 tỷ đồng", "Trên 3 tỷ đến 10 tỷ đồng"). Giữ nguyên `value` để không ảnh hưởng câu trả lời đã lưu; giá trị này chưa được dùng trong `rules/` hay code.
- Chưa thêm mục tự kiểm riêng "Công ty mình có phải DN siêu nhỏ không": đã đưa vào bước `ke-toan-don-gian`. Thêm trang hoặc câu hỏi mới là việc lớn hơn.
- Kiểm tra: `npm test` 85/85 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 19 (2026-11-13, 07:18 UTC)

- Đọc NC-017 (thời hạn đăng ký, thông báo thay đổi; Luật Doanh nghiệp 59/2020 Điều 30, 31 và Luật 76/2025; đã xác minh). Status giữ "draft".
- `guides/dang-ky-thay-doi-doanh-nghiep.json`: summary bỏ "thường là", mốc là "ngày có thay đổi", đổi "Phòng Đăng ký kinh doanh" thành "cơ quan đăng ký kinh doanh". Viết lại mục "Thời hạn đăng ký": đăng ký (Điều 30) và thông báo (Điều 31) đều 10 ngày; theo bản án 15 ngày; 10 ngày là ngày lịch; cơ quan đăng ký xử lý 3 ngày làm việc; thêm thông tin chủ sở hữu hưởng lợi từ 01/07/2025. Bỏ dòng "chuyển nhượng cổ phần" chưa có nguồn.
- `legal-framework.json`: "10 ngày làm việc kể từ ngày có quyết định thay đổi" → "10 ngày kể từ ngày có thay đổi (Điều 30 khoản 2, Điều 31 khoản 2)".
- `bat-dau.json`: thêm "kể từ ngày có thay đổi" ở trụ cột Pháp lý và lỗi "Thay đổi không đăng ký"; "Bất kỳ thay đổi nào → đăng ký" → "Có thay đổi → đăng ký hoặc thông báo". Điền `legal_basis` 2 chỗ.
- `rules/risk_rules.json`, `RISK_CHANGES_NOT_REGISTERED`: viết `explain_plain`, điền `legal_basis`, đổi tiêu đề sang "cơ quan đăng ký kinh doanh". Không ghi mức phạt (chưa xác minh).
- Bỏ các todo mâu thuẫn "10 ngày / 10 ngày làm việc".
- Kiểm tra: `npm test` 85/85 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 20 (2026-11-13, 09:17 UTC)

- Đọc NC-018 (phạt chậm nộp hồ sơ khai thuế; Nghị định 125/2020 Điều 7, 13 và Nghị định 310/2025 Điều 1 khoản 10, Điều 4; đã xác minh). Status giữ "draft".
- Hai guide khai GTGT: thay dòng "chậm nộp tờ khai: 2–5 triệu" bằng các khung theo số ngày chậm (cảnh cáo; 2–5; 5–8; 8–15; 15–25 triệu), ghi là mức cho công ty và tiền chậm nộp đi kèm. Các dòng chưa xác minh (0,03%/ngày, 20%, cưỡng chế) gom dưới "Các mức khác (chưa xác minh)".
- `bat-dau.json`, lỗi "Bỏ qua tờ khai thuế": thay "Phạt 2–5 triệu đồng/lần chậm" bằng các khung; điền `legal_basis`.
- `legal-framework.json`, mục Nghị định 125/2020: sửa 2 ý phạt (ý cũ "Không khai thuế: 10–25 triệu" không khớp Điều 13). Ghi Nghị định 310/2025 hiệu lực 16/01/2026 (trả lời câu hỏi cũ của Biên tập; trang thông tin gõ nhầm năm).
- Todo ở 4 chỗ: chưa đọc Nghị định 102/2021 và 291/2026, không viết "mức phạt hiện hành".
- Kiểm tra: `npm test` 85/85 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 21 (2026-11-13, 11:17 UTC)

- Đọc NC-018 bổ sung (Nghị định 102/2021 và 291/2026 không sửa Điều 13 Nghị định 125/2020; đã xác minh).
- Thay todo "chưa đọc Nghị định 102/2021, 291/2026" bằng ghi chú đã đối chiếu, kèm link, ở 4 chỗ (2 guide GTGT, `bat-dau.json`, `legal-framework.json`). Không đổi chữ hiển thị. `LegalBasis` không có trường ghi chú nên ghi ở todo.
- Kiểm tra: `npm test` 85/85 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 22 (2026-11-13, 15:23 UTC)

- Đọc NC-019 (báo cáo tài chính và lưu trữ; Thông tư 132/2018 Điều 13, 14, 18; Nghị định 174/2016 Điều 12, 13, 15; đã xác minh). Status giữ "draft".
- `bat-dau.json`:
  - Trụ cột Kế toán: "Lưu hóa đơn, chứng từ ít nhất 10 năm" → "Lưu chứng từ dùng ghi sổ, sổ kế toán, báo cáo tài chính ít nhất 10 năm"; "Nộp báo cáo tài chính trước 31/3 mỗi năm" → hạn 90 ngày (năm nhuận 30/3), DN nộp TNDN theo % doanh thu không bắt buộc. Điền `legal_basis`.
  - Lịch Tháng 3: dòng BCTC ghi "31/3 (năm nhuận 30/3)" và trường hợp không bắt buộc. Điền `legal_basis` (Thông tư 132/2018; Nghị định 252/2026 cho hạn quyết toán).
- `guides/so-sach-ke-toan.json`: viết lại mục "Báo cáo tài chính hàng năm" (B01, B02, F01, F02; hạn; nơi nộp gồm cả cơ quan đăng ký kinh doanh; trường hợp không bắt buộc; lưu trữ 5/10 năm). Bỏ "Bản thuyết minh" và "tùy quy định từng địa phương". Sửa tên báo cáo ở mục "Chế độ kế toán".
- `legal-framework.json`: mục Luật Kế toán sửa 2 ý lưu trữ, BCTC (bỏ "Điều 40" chưa đối chiếu); mục Thông tư 132/2018 sửa danh mục BCTC.
- Chưa viết cách nộp BCTC qua mạng (chờ hướng dẫn chính thức cho phần thao tác).
- Kiểm tra: `npm test` 85/85 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 23 (2026-11-13, 17:17 UTC)

- Đọc NC-020 (hóa đơn điện tử, Nghị định 254/2026 Điều 6, 7, 9, 11, 43) và NC-021 (phương pháp tính thuế GTGT, Luật 48/2024 Điều 10–12, Luật 149/2025). Cả hai đã xác minh. Status giữ "draft".
- NC-020:
  - `guides/hoa-don-dien-tu.json`: sửa summary và mục "Hóa đơn điện tử là gì?" (bỏ "bắt buộc từ 01/07/2022 theo Nghị định 123/2020"); mục loại hóa đơn thành 3 loại (có mã là mặc định, không mã, máy tính tiền); bỏ "miễn phí cổng kết nối thuế", thay bằng miễn phí 12 tháng chỉ ở địa bàn khó khăn; thêm mục "Khi nào phải lập hóa đơn"; căn cứ đổi sang Nghị định 254/2026; bỏ "(miễn phí)" ở phương án 1.
  - "Tổng cục Thuế" → "Cục Thuế" ở 4 guide (hóa đơn, 2 guide GTGT, tạm nộp TNDN).
  - `legal-framework.json`: mục 123/2020 đổi thành Nghị định 254/2026, hiệu lực 01/07/2026, key_points viết lại có điều, khoản.
  - `bat-dau.json` (Tháng 1), `tu-0-den-1.json` (bước hóa đơn điện tử, thêm bước thời điểm lập), `risk_rules.json` (`RISK_NO_E_INVOICE`): sửa chữ, điền `legal_basis`. `chu-ky-so.json`: căn cứ đổi sang 254/2026.
  - 7 todo "theo báo chí… 254/2026 thay 123/2020" ở nhiều file đổi thành ghi chú đã xác minh.
- NC-021:
  - `tu-0-den-1.json`, bước `phuong-phap-thue-gtgt`: thêm tiêu chí 1 tỷ và tỷ lệ % (1/5/3/2%); điền `legal_basis`.
  - `questions.json`, `vat_method`: thêm `help_text` về ngưỡng 1 tỷ.
  - Hai guide khai GTGT: thêm câu đầu "hướng dẫn này cho phương pháp khấu trừ".
- Chưa làm: guide cho phương pháp trực tiếp trên doanh thu (trang mới, xem "Cần chủ dự án quyết"); mức phạt không lập hóa đơn; Thông tư 91/2026; Nghị định 181/2025.
- Kiểm tra: `npm test` 85/85 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 24 (2026-11-13, 19:18 UTC)

- Đọc NC-021 bổ sung (Nghị định 181/2025 Điều 21; 359/2025 và 144/2026 không sửa điều này; đã xác minh). Status giữ "draft".
- `tu-0-den-1.json`, bước `phuong-phap-thue-gtgt`: thêm 2 bước (doanh thu xét từ tháng 11 năm trước đến tháng 10 năm nay, giữ 2 năm; DN mới có thuê địa điểm hoặc mua tài sản, công cụ được tự nguyện khấu trừ, không đăng ký và dưới 1 tỷ thì trực tiếp 2 năm). Thêm `legal_basis` Nghị định 181/2025. Todo còn mở: mẫu và thời hạn đăng ký tự nguyện.
- `questions.json`, `vat_method`: thêm vào `help_text` câu về DN mới được tự nguyện khấu trừ.
- Kiểm tra: `npm test` 85/85 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 25 (2026-11-13, 21:17 UTC)

- Đọc NC-022 (BHXH bắt buộc cho người quản lý doanh nghiệp, Luật BHXH 41/2024; đã xác minh). Status giữ "draft". Commit `3fd7988`, sửa tiếp ở commit sau.
- `tu-0-den-1.json`: thêm bước mới `bhxh-nguoi-quan-ly` (bắt buộc): người quản lý phải đóng từ 01/07/2025 kể cả khi không nhận lương; trường hợp không áp dụng; tự chọn mức lương làm căn cứ (mức tham chiếu đến 20 lần); đóng 25% (3% + 22%); kỳ đóng và hạn; giữ câu khuyên hỏi cơ quan BHXH, có lý do. Bước `lao-dong-bhxh`: hạn đổi thành "30 ngày kể từ ngày người lao động thuộc diện phải đóng". Điền `legal_basis` cả hai.
- `bat-dau.json`, Tháng 1–3: "Đăng ký BHXH nếu có nhân viên" → "Đăng ký BHXH bắt buộc cho người quản lý công ty và cho nhân viên có hợp đồng từ đủ 1 tháng", ghi chú hạn và người quản lý không lương. Điền `legal_basis`.
- `questions.json`, `insured_headcount`: thêm `help_text`.
- `legal-framework.json`, mục Luật BHXH: 58/2014/QH13 → 41/2024/QH15, hiệu lực 01/07/2025; key_points viết lại; bỏ "tổng ~32%" và "hạn đóng cuối tháng" chưa có nguồn.
- Chưa ghi số tiền mức tham chiếu, tỷ lệ đóng cho nhân viên, BHYT, BHTN (chưa xác minh). Dòng lịch năm "Đóng BHXH, BHYT, BHTN: cuối tháng" giữ todo cũ.
- Kiểm tra: `npm test` 85/85 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 26 (2026-11-13, 23:18 UTC)

- Đọc NC-022 bổ sung (định nghĩa người quản lý doanh nghiệp, Luật Doanh nghiệp Điều 4 khoản 24; mức tham chiếu bằng lương cơ sở, Luật BHXH Điều 7, 141; lương cơ sở 2.530.000 đồng từ 01/07/2026, Nghị định 161/2026; đã xác minh). Status giữ "draft".
- `tu-0-den-1.json`, bước `bhxh-nguoi-quan-ly`: thêm danh sách người quản lý; mức tham chiếu hiện là 2.530.000 đồng/tháng, khoảng chọn 2.530.000–50.600.000; mức đóng thấp nhất khoảng 632.500 đồng/tháng mỗi người; ghi rõ số tiền đổi khi lương cơ sở điều chỉnh. Thêm 3 `legal_basis`.
- `bat-dau.json`, việc đăng ký BHXH: ghi chức danh người quản lý và mức đóng thấp nhất. Thêm `legal_basis`.
- Todo "chưa xác minh mức tham chiếu, định nghĩa người quản lý" ở 4 chỗ đổi thành ghi chú đã xác minh; còn mở Nghị định 158/2025, BHYT, BHTN, tỷ lệ đóng cho nhân viên.
- Kiểm tra: `npm test` 85/85 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 27 (2026-11-14, 01:17 UTC)

- Đọc NC-023 (tỷ lệ và hạn đóng BHXH, Luật BHXH 41/2024 Điều 32–34; đã xác minh phần BHXH). Status giữ "draft".
- `bat-dau.json`, lịch "Hàng tháng": tách "Đóng BHXH, BHYT, BHTN – cuối tháng" thành "Đóng BHXH: công ty 17%, người lao động 8%" (hạn ngày cuối cùng của tháng tiếp theo) và "Đóng BHYT, BHTN (tỷ lệ chưa có trong sổ tay)" (hạn "Chưa xác minh"). Điền `legal_basis` (Luật BHXH; Nghị định 252/2026 cho hạn GTGT tháng).
- `tu-0-den-1.json`, bước `lao-dong-bhxh`: thêm tỷ lệ, hạn, trường hợp không phải đóng (nghỉ không lương từ 14 ngày); BHYT, BHTN ghi rõ chưa có.
- `legal-framework.json`, mục Luật BHXH: thêm tỷ lệ và hạn đóng vào key_points.
- `so-ke-toan.json`: thêm lưu ý tỷ lệ BHXH cho sổ S2-DNSN.
- Todo "tỷ lệ đóng của DN cho nhân viên" ở 4 chỗ đổi thành "bảo hiểm tai nạn lao động – bệnh nghề nghiệp" (phần còn mở).
- Kiểm tra: `npm test` 85/85 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 28 (2026-11-14, 03:17 UTC)

- Đọc NC-023 bổ sung (BHYT theo Luật 51/2024 sửa Luật Bảo hiểm y tế; BHTN theo Luật Việc làm 74/2025; đã xác minh đối tượng, mức tối đa, cách chia). Status giữ "draft".
- `bat-dau.json`, lịch "Hàng tháng": dòng BHYT, BHTN ghi mức tối đa (BHYT 6%, công ty 2/3, nhân viên 1/3; BHTN 1% mỗi bên) và "mức cụ thể theo quy định của Chính phủ". Hạn vẫn "Chưa xác minh". Thêm `legal_basis`.
- `tu-0-den-1.json`: bước `bhxh-nguoi-quan-ly` thêm "người quản lý không lương tự đóng BHYT, không đóng BHTN"; bước `lao-dong-bhxh` thay câu "chưa có tỷ lệ" bằng mức tối đa, đăng ký đồng bộ, thử việc không thuộc diện BHTN. Thêm `legal_basis` cả hai.
- `legal-framework.json`, mục Luật BHXH: thêm ý BHYT, BHTN.
- Không ghi mức cụ thể (ví dụ 4,5%, 1%) vì luật chỉ đặt mức tối đa; chưa đọc nghị định.
- Kiểm tra: `npm test` 85/85 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 29 (2026-11-14, 05:17 UTC)

- Đọc NC-023 bổ sung 2 (BHYT 4,5% theo Nghị định 188/2025 Điều 6; BHTN 1% theo Nghị định 374/2025 Điều 4; đã xác minh). Status giữ "draft".
- `bat-dau.json`, lịch "Hàng tháng": dòng BHYT, BHTN ghi mức cụ thể (BHYT 4,5%: công ty 3%, nhân viên 1,5%; BHTN 1% mỗi bên) và tổng cùng BHXH (công ty 21%, nhân viên 10,5%, chưa gồm bảo hiểm TNLĐ-BNN). Hạn vẫn "Chưa xác minh".
- `tu-0-den-1.json`: bước người quản lý không lương: BHYT 4,5%, tổng 29,5%, ít nhất khoảng 746.350 đồng/tháng mỗi người; bước nhân viên: mức cụ thể và tổng. Thêm `legal_basis`.
- `legal-framework.json` và lưu ý sổ S2-DNSN trong `so-ke-toan.json`: thay mức tối đa bằng mức cụ thể.
- Đã kiểm lại phép tính: 17 + 3 + 1 = 21; 8 + 1,5 + 1 = 10,5; 2.530.000 × 29,5% = 746.350.
- Todo "mức cụ thể BHYT, BHTN" ở 4 chỗ đổi thành ghi chú đã xác minh; còn mở hạn đóng BHYT, BHTN và bảo hiểm TNLĐ-BNN.
- Kiểm tra: `npm test` 85/85 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 30 (2026-11-14, 07:17 UTC)

- Đọc NC-023 bổ sung 3 (bảo hiểm tai nạn lao động – bệnh nghề nghiệp 0,5%, Nghị định 58/2020 Điều 4; đã xác minh mức đóng). Status giữ "draft".
- Thêm "công ty đóng thêm bảo hiểm TNLĐ-BNN 0,5% (0,3% nếu đủ điều kiện)" và tổng "công ty 21,5%, nhân viên 10,5%" ở: lịch "Hàng tháng" (`bat-dau.json`), bước `lao-dong-bhxh` (`tu-0-den-1.json`), mục Luật BHXH (`legal-framework.json`), lưu ý S2-DNSN (`so-ke-toan.json`). Thêm `legal_basis` Nghị định 58/2020.
- Todo: Nghị định 58/2020 dẫn chiếu Luật BHXH cũ, chưa thấy văn bản thay thế; Luật An toàn, vệ sinh lao động chưa đọc; chưa rõ phần 0,5% có tính cho người quản lý không lương không. Không thêm 0,5% vào bước người quản lý không lương.
- Todo "chưa xác minh bảo hiểm TNLĐ-BNN" ở các chỗ cũ đổi thành ghi chú đã xác minh; còn mở hạn đóng BHYT, BHTN.
- Kiểm tra: `npm test` 85/85 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 31 (2026-11-14, 09:18 UTC)

- Đọc NC-024 (chi phí được trừ và khấu trừ GTGT: hóa đơn, chứng từ, ngưỡng 5 triệu thanh toán không dùng tiền mặt; Nghị định 320/2025 Điều 9, Luật Thuế GTGT 48/2024 Điều 14, Nghị định 181/2025 Điều 26; đã xác minh). Status giữ "draft".
- `so-ke-toan.json`: thêm 2 lưu ý (điều kiện chi phí được trừ, ngưỡng 5 triệu, nộp tiền mặt vào tài khoản người bán không tính, mua nhiều lần trong ngày, bảng kê thu mua; giải thích ô cam). Thêm `legal_basis` 3 văn bản. Cập nhật todo.
- `src/lib/so-ke-toan.ts`: thêm `CASH_LIMIT = 5_000_000` và quy tắc tô cam ô "Tiền ra" khi số tiền từ 5 triệu và quỹ là "Tiền mặt"; thêm dòng chú giải màu. Không đổi cột. Đã kiểm quy tắc còn nguyên sau khi LibreOffice mở và lưu lại.
- `tests/so-ke-toan.test.ts`: thêm SK13.
- `tu-0-den-1.json`, bước mở tài khoản ngân hàng: thêm câu về ngưỡng 5 triệu; điền `legal_basis`.
- Chưa làm: cột "Có hóa đơn?" (sẽ dời cột, công thức). Chưa đọc Điều 10 Nghị định 320/2025 (khoản chi không được trừ).
- Kiểm tra: `npm test` 86/86 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 32 (2026-11-14, 11:17 UTC)

- Đọc NC-025 (khoản chi không được trừ, Nghị định 320/2025 Điều 10; đã xác minh). Status giữ "draft".
- `so-ke-toan.json`: thêm lưu ý liệt kê các khoản chi không được trừ khi tính thuế TNDN (tiền phạt, tiền chậm nộp; lương chủ DN tư nhân, chủ công ty TNHH một thành viên; lương không ghi trong HĐLĐ hoặc không thực trả; phúc lợi vượt 1 tháng lương; trang phục bằng tiền vượt 5 triệu; từ thiện, tài trợ; điện nước đứng tên chủ nhà thiếu chứng từ). Thêm 2 nhóm chi "Tiền phạt, tiền chậm nộp" và "Từ thiện, tài trợ"; ghi chú nhóm "Lương, tiền công". Thêm `legal_basis`.
- `tu-0-den-1.json`, bước `bhxh-nguoi-quan-ly`: thêm câu lương của chủ công ty TNHH một thành viên không được trừ; thêm `legal_basis`.
- Todo: BHXH công ty đóng cho chủ có được trừ không; áp ngưỡng 5 triệu cho tiền lương là cách hiểu.
- Test LibreOffice tính lại sổ vẫn qua với 2 nhóm chi mới.
- Kiểm tra: `npm test` 86/86 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 33 (2026-11-14, 13:17 UTC)

- Đọc NC-026 (khai thuế TNCN của công ty trả lương; Thông tư 89/2026 Điều 22, Nghị định 252/2026 Điều 9–11; đã xác minh kỳ khai, đối tượng, hạn). Status giữ "draft".
- `tu-0-den-1.json`: thêm bước mới `thue-tncn-nhan-vien` (tùy trường hợp): khấu trừ khi trả lương; khai quý (30/4, 31/7, 31/10, 31/01); quý không khấu trừ thì không nộp (trừ quý cuối một số trường hợp); quyết toán năm 31/3 kể cả không khấu trừ; ủy quyền mẫu 08/UQ-QTT-TNCN; không trả lương thì không quyết toán. Có `legal_basis`.
- `bat-dau.json`, lịch năm: thêm "Khai thuế TNCN quý (nếu quý đó có khấu trừ)" vào đầu mỗi quý, "Quyết toán thuế TNCN năm trước" vào Tháng 3. Thêm `legal_basis`.
- `legal-framework.json`: thêm mục Thông tư 89/2026/TT-BTC (gộp TNCN, khai GTGT quý, quyết toán TNDN); sửa ghi chú chung "xem xét bổ sung TNCN".
- Không ghi biểu thuế, giảm trừ gia cảnh, khấu trừ 10% (chưa xác minh).
- Kiểm tra: `npm test` 86/86 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 34 (2026-11-14, 15:18 UTC)

- Đọc NC-026 bổ sung (biểu thuế TNCN 5 bậc, giảm trừ 15,5 / 6,2 triệu; Luật Thuế TNCN 109/2025, Nghị quyết 110/2025/UBTVQH15; đã xác minh). Status giữ "draft".
- `tu-0-den-1.json`, bước `thue-tncn-nhan-vien`: thêm cách tính, biểu thuế, ví dụ ghi rõ "số giả định" (20 triệu → 120.000 đồng). Thêm `legal_basis` 2 văn bản.
- Sổ Excel: thêm trang "Tính thuế TNCN" (20 dòng nhân viên: gõ lương chịu thuế, bảo hiểm nhân viên đóng, số người phụ thuộc; tự tính thu nhập tính thuế và thuế theo biểu lũy tiến). Dữ liệu ở `so-ke-toan.json` (`pit_sheet`); mã ở `src/lib/so-ke-toan.ts` (`buildPit`, `progressiveTaxFormula`). Thêm `legal_basis`.
- Đã cho LibreOffice tính lại 4 trường hợp thử (20, 60, 15, 200 triệu, có và không có người phụ thuộc): khớp phép tính độc lập.
- `tests/so-ke-toan.test.ts`: thêm SK14 (giảm trừ, thuế suất, công thức lũy tiến).
- Todo: Nghị quyết 43/2026/QH16, Nghị định 398/2026 về giảm thuế TNCN; khấu trừ lao động thời vụ — chưa xác minh.
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 35 (2026-11-14, 17:17 UTC)

- Đọc NC-027 (giảm 30% thuế TNDN năm 2026, 2027 cho DN doanh thu năm không quá 10 tỷ; không áp dụng cho TNCN tiền lương; Nghị quyết 43/2026/QH16, Nghị định 398/2026; đã xác minh). Status giữ "draft".
- `guides/tam-nop-thue-tndn.json`: thêm mục "Năm 2026, 2027: giảm 30% thuế TNDN" (doanh thu xét của chính năm đó, giảm sau thuế suất và ưu đãi khác, tự trừ khi tạm nộp, vượt 10 tỷ thì nộp bù, ngoại lệ chia tách) kèm ví dụ giả định 30 → 21 triệu.
- `tu-0-den-1.json`, mục thuế suất thấp: thêm bước giảm 30%; thêm `legal_basis`.
- `so-ke-toan.json`: trang "Tính thuế TNCN" sửa ghi chú (Nghị quyết 43/2026 chỉ giảm TNCN từ kinh doanh); trang thuế TNDN theo % doanh thu thêm ghi chú giảm 30% (bảng chưa tự trừ). Thêm `legal_basis`.
- Todo "Nghị quyết 43/2026, Nghị định 398/2026 chưa đọc" ở 4 file đổi thành ghi chú đã xác minh. Còn mở: cách xử lý số đã tạm nộp các quý 2026 trước 29/10/2026.
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 36 (2026-11-14, 19:18 UTC)

- Đọc NC-010 (bổ sung): Luật 141/2025 chỉ thêm khoản 11a, 11b (thu nhập miễn thuế) vào Điều 4 Luật Thuế TNDN; không sửa thuế suất hay cách tính theo % doanh thu.
- Đúng đề xuất, chỉ sửa todo, không đổi nội dung: câu "Chưa đọc các luật này…" ở `tu-0-den-1.json`, `so-ke-toan.json`, `guides/tam-nop-thue-tndn.json`, `legal-framework.json` đổi thành "Đã đối chiếu Luật 141/2025… Các luật 116, 122, 133, 143/2025 chưa đối chiếu". Status giữ "draft".
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 37 (2026-11-14, 21:18 UTC)

- Đọc NC-028 (mẫu tờ khai theo Thông tư 89/2026 Điều 19 khoản 5, Phụ lục I mục 4, 6; đã xác minh). Status giữ "draft".
- `khai-thue-gtgt-theo-quy.json`, `khai-thue-gtgt-theo-thang.json`: ở bước chọn mẫu 01/GTGT thêm câu "Mẫu 01/GTGT dành cho công ty tính thuế theo phương pháp khấu trừ. Công ty tính trực tiếp trên doanh thu dùng mẫu 04/GTGT." Guide không có trường `legal_basis`, nên căn cứ ghi ở `todo_for_reviewer` kèm URL.
- `tam-nop-thue-tndn.json`, mục quyết toán: tách mẫu theo cách tính (03/TNDN cho doanh thu – chi phí, 04/TNDN cho tỷ lệ % doanh thu). Thêm todo ghi căn cứ. Không thấy todo nào còn hỏi mẫu tờ khai (NC-012) để bỏ.
- Giữ mở: mẫu và thời hạn đăng ký tự nguyện phương pháp khấu trừ.
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 38 (2026-11-14, 23:18 UTC)

- Đọc NC-029 (đăng ký phương pháp tính thuế GTGT; Thông tư 90/2026 Điều 7 khoản 1, Điều 9 khoản 1 điểm a; xác minh một phần).
- Đúng đề xuất, chưa đổi nội dung hiển thị. Thay todo "mẫu và thời hạn đăng ký tự nguyện khấu trừ chưa xác minh" ở `tu-0-den-1.json` và hai guide khai GTGT bằng câu mới: DN đăng ký thuế cùng đăng ký doanh nghiệp, thay đổi thì làm cùng thủ tục thay đổi nội dung đăng ký doanh nghiệp. Còn mở: ô chọn phương pháp trên giấy đề nghị, hạn đăng ký.
- `legal-framework.json` không có mục Thông tư 86/2024 nên không thêm todo ở đó.
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 39 (2026-11-15, 01:18 UTC)

- Đọc NC-029 (bổ sung): ô "Phương pháp tính thuế GTGT" có trên giấy đề nghị đăng ký doanh nghiệp (Mẫu số 1–5) và Mẫu số 12 (Thông tư 68/2025, thay bởi Thông tư 121/2026; đã xác minh). Status giữ "draft".
- `tu-0-den-1.json` bước `phuong-phap-thue-gtgt`: thay câu cũ "nộp mẫu đăng ký qua tài khoản thuế điện tử" (sai với NC-029: DN đăng ký qua cơ quan đăng ký kinh doanh) bằng hai câu: chọn ô khi thành lập; muốn đổi thì khai ở Mẫu số 12. Thêm `legal_basis` Thông tư 68/2025 và 121/2026. Tên (title) hai thông tư là tên mô tả, ghi vào todo để thay bằng trích yếu chính thức.
- `guides/dang-ky-thay-doi-doanh-nghiep.json`: thêm câu đổi phương pháp tính thuế GTGT qua Mẫu số 12; thêm todo có nguồn.
- Todo NC-029 ở `tu-0-den-1.json` và hai guide khai GTGT: đổi thành "Chưa xác minh hạn đăng ký tự nguyện khấu trừ, và việc đổi phương pháp trong thời gian giữ ổn định 2 năm".
- Sự cố trong vòng: lần sửa đầu chèn chuỗi chưa escape làm hỏng JSON, test và build báo lỗi; đã sửa trước khi commit.
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 40 (2026-11-15, 03:18 UTC)

- Đọc NC-010 (bổ sung 2): cả 5 luật sửa Luật Thuế TNDN 67/2025 (116, 127, 133, 141, 143/2025) không sửa Điều 10, 11. Số đúng là 127/2025, không phải 122/2025.
- Đúng đề xuất, không đổi nội dung hiển thị. Ở `tu-0-den-1.json`, `so-ke-toan.json`, `guides/tam-nop-thue-tndn.json`, `legal-framework.json`: sửa "122/2025" thành "127/2025", thay câu "các luật … chưa đối chiếu" bằng "Đã đối chiếu cả 5 luật sửa đổi: không sửa Điều 10, 11". Giữ câu này trong todo làm dấu vết, chưa xóa. Status giữ "draft".
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 41 (2026-11-15, 05:18 UTC)

- Đọc NC-030 (khấu trừ 10% cho người không ký HĐLĐ hoặc ký dưới 3 tháng khi trả từ 5 triệu đồng/lần; Nghị định 253/2026 Điều 50 khoản 2; đã xác minh). Status giữ "draft".
- `tu-0-den-1.json` bước `thue-tncn-nhan-vien`: thêm đoạn khấu trừ 10%, dưới 5 triệu chỉ khấu trừ khi người đó yêu cầu, bản cam kết, báo danh sách cuối năm. Thêm `legal_basis` Nghị định 253/2026.
- `so-ke-toan.json` trang "Tính thuế TNCN": thay câu "cách khấu trừ khác, chưa có trong sổ tay" bằng đoạn trên, kèm "Bảng này tính theo biểu lũy tiến, không dùng cho trường hợp đó." Thêm `legal_basis`.
- Todo: thay "Chưa xác minh: khấu trừ với lao động thời vụ" ở `tu-0-den-1.json`, `so-ke-toan.json`. Ở `bat-dau.json` (2 chỗ) và `legal-framework.json`, todo cũ còn ghi biểu thuế, giảm trừ "chưa xác minh" dù NC-026 bổ sung đã xác minh; sửa luôn. Còn mở: số mẫu bản cam kết và danh sách cuối năm.
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 42 (2026-11-15, 07:18 UTC)

- Đọc NC-031 (gia hạn nộp thuế năm 2026; Nghị định 245/2026; đã xác minh). Status giữ "draft".
- Ba guide (`khai-thue-gtgt-theo-thang.json`, `khai-thue-gtgt-theo-quy.json`, `tam-nop-thue-tndn.json`): thêm ghi chú "Riêng năm 2026" cuối mục "Hạn nộp". Mỗi guide ghi đúng kỳ của mình: GTGT tháng 5/2026 hạn 20/11/2026, tháng 6–9/2026 hạn 21/12/2026; GTGT quý III và TNDN tạm nộp quý III hạn 30/12/2026. Kèm: tờ khai vẫn nộp đúng hạn, gửi văn bản sau 02/11/2026 không được gia hạn, TNCN khấu trừ của nhân viên không được gia hạn, hết hiệu lực sau 30/12/2026. Không ghi kỳ quý II (hạn 02/11/2026 đã qua).
- Todo "Cập nhật NC-004: Nghị định 245/2026… Chưa đọc toàn văn" ở ba guide: thay bằng căn cứ đã đối chiếu và nhắc gỡ ghi chú sau 30/12/2026. Guide không có trường `legal_basis`.
- Lịch nghĩa vụ không đổi (app không biết DN đã gửi văn bản đề nghị hay chưa).
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 43 (2026-11-15, 09:18 UTC)

- Đọc NC-032 (mẫu khai TNCN từ tiền lương; người phụ thuộc có thu nhập bình quân tháng không quá 3 triệu đồng; Thông tư 89/2026 Phụ lục I mục 7.1, Thông tư 87/2026 Điều 3, 4; đã xác minh). Status giữ "draft".
- `tu-0-den-1.json` bước `thue-tncn-nhan-vien`: thêm "bằng mẫu 05/KK-TNCN" vào câu khai quý, "Dùng mẫu 05/QTT-TNCN" vào câu quyết toán (mẫu 08/UQ-QTT-TNCN đã có). Thêm câu về người phụ thuộc: không quá 3 triệu đồng/tháng, nhân viên nộp giấy tờ, công ty tự lưu. `legal_basis`: bổ sung Phụ lục I mục 7.1 vào mục Thông tư 89/2026; thêm Thông tư 87/2026.
- `so-ke-toan.json` trang "Tính thuế TNCN": thêm câu người phụ thuộc vào phần giới thiệu; thêm `legal_basis` Thông tư 87/2026 và todo.
- Quy tắc 9 AGENTS.md: sổ không thêm ô nhập số căn cước hay giấy tờ của người phụ thuộc; chỉ hướng dẫn tự lưu.
- Giữ todo: số mẫu bản cam kết tạm không khấu trừ (NC-030).
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 44 (2026-11-15, 11:18 UTC)

- Đọc NC-033 (bảo hiểm bắt buộc cho người lao động được trừ trong mức luật định; Nghị định 320/2025 Điều 10 khoản 4 điểm đ, khoản 8 điểm đ; đã xác minh phần người lao động). Status giữ "draft".
- `so-ke-toan.json` nhóm chi "Bảo hiểm cho người lao động": sửa `example` (thêm tai nạn lao động, "đúng tỷ lệ luật định", không ghi bảo hiểm của giám đốc không nhận lương). Cờ `in_result: true` giữ nguyên. Bổ sung "điểm đ" khoản 4 vào `legal_basis` Nghị định 320/2025 Điều 10.
- Thêm todo: bảo hiểm công ty đóng cho chủ DNTN, chủ công ty TNHH một thành viên có được trừ không, văn bản chưa nói rõ.
- Chưa thêm câu khuyên hỏi cơ quan thuế hoặc kế toán vào sổ: Nghiên cứu ghi "nếu chủ dự án muốn". Đưa vào mục "Cần chủ dự án quyết".
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 45 (2026-11-15, 13:18 UTC)

- Đọc NC-034 (hạn đóng BHYT, BHTN cùng hạn BHXH: ngày cuối cùng của tháng tiếp theo; Luật BHYT Điều 15 khoản 8 sửa bởi Luật 51/2024; Luật Việc làm 74/2025 Điều 33 khoản 2, 3, 4; đã xác minh). Status giữ "draft".
- `bat-dau.json` lịch "Hàng tháng", dòng BHYT, BHTN: hạn "Chưa xác minh" đổi thành "Cùng lúc với BHXH: ngày cuối cùng của tháng tiếp theo"; thêm câu nghỉ không lương từ 14 ngày làm việc thì không đóng BHTN. Bổ sung điều khoản vào `legal_basis` (Luật 51/2024: Điều 15 khoản 8 điểm a; Luật 74/2025: Điều 33 khoản 3, 4).
- `tu-0-den-1.json` bước đăng ký BHXH cho người lao động: thêm "BHYT, BHTN đóng cùng lúc và cùng hạn với BHXH"; câu 14 ngày nay ghi "BHXH và BHTN". Bổ sung điều khoản vào `legal_basis` của bước này.
- Todo "Còn chưa xác minh: hạn đóng BHYT, BHTN của DN" ở `bat-dau.json`, `tu-0-den-1.json` (2 chỗ), `legal-framework.json`: thay bằng ghi chú đã đối chiếu. `obligation_rules.json` không có dòng BHYT, BHTN riêng nên không đổi.
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 46 (2026-11-15, 15:18 UTC)

- Đọc NC-030 (bổ sung): không có mẫu bản cam kết trong Thông tư 89/2026 (Phụ lục I, III, IV) và Thông tư 87/2026. Nghiên cứu không đoán số mẫu.
- Đúng đề xuất, không đổi nội dung hiển thị. Todo "Mẫu bản cam kết… chưa xác minh" ở `bat-dau.json` (2 chỗ), `legal-framework.json`, `tu-0-den-1.json`, `so-ke-toan.json`: đổi thành câu mới (không có trong hai thông tư; hỏi cơ quan thuế hoặc xem văn bản hướng dẫn mới). Ở hai file có nhắc "mẫu danh sách cuối năm", giữ ý này là chưa xác minh. Status giữ "draft".
- Ghi nhận cho trang thao tác (sau này): mẫu 05/KK-TNCN ở PDF trang 307, 05/QTT-TNCN trang 312, 08/UQ-QTT-TNCN trang 376 của Thông tư 89/2026.
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 47 (2026-11-15, 17:18 UTC)

- Đọc NC-009 (bổ sung): chưa thấy văn bản sửa đổi, thay thế Thông tư 132/2018 trên vanban.chinhphu.vn; vbpq.mof.gov.vn vẫn không mở được. Không kết luận "còn hiệu lực".
- Đúng đề xuất, không đổi nội dung. Thêm todo ghi kết quả tra ngày 2026-11-15 vào mục Thông tư 132/2018 ở `legal-framework.json` và vào `so-ke-toan.json`. Status giữ "draft".
- Việc mở mạng tới vbpq.mof.gov.vn đã nằm trong mục "Cần chủ dự án quyết" của agent Nghiên cứu; không ghi trùng.
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 48 (2026-11-15, 19:18 UTC)

- Đọc NC-035 (lương tối thiểu vùng 2026 theo Nghị định 293/2025; từ 01/01/2027 theo Nghị định 399/2026; đã xác minh). Status giữ "draft".
- `legal-framework.json` mục Bộ luật Lao động: thêm `key_points` mức lương tối thiểu vùng 2026 và 2027; thay todo "Bổ sung quy định về lương tối thiểu vùng hiện hành" bằng todo có nguồn.
- `tu-0-den-1.json` bước `lao-dong-bhxh`: thêm câu lương không thấp hơn lương tối thiểu vùng, kèm hai mức, nhắc rà hợp đồng trước 01/01/2027. Thêm `legal_basis` hai nghị định.
- `so-ke-toan.json`: sổ S2-DNSN không có trường ghi chú riêng, nên thêm vào `notes`; thêm `legal_basis` và todo.
- Todo còn mở: danh mục địa bàn vùng (Phụ lục Nghị định 399/2026), sàn lương đóng BHXH (Nghị định 158/2025), gỡ mức 2026 sau 31/12/2026. Tên (title) hai nghị định trong `legal_basis` là tên mô tả.
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 49 (2026-11-15, 21:18 UTC)

- Đọc NC-036 (tiền lương đóng BHXH của nhân viên; Nghị định 158/2025 Điều 7 khoản 1; đã xác minh). Status giữ "draft".
- `tu-0-den-1.json` bước `lao-dong-bhxh`: thêm câu "Tiền lương làm căn cứ đóng BHXH = lương ghi trong hợp đồng + phụ cấp ghi trong hợp đồng + khoản bổ sung cố định trả mỗi kỳ. Không tính thưởng theo năng suất, doanh số." Thêm `legal_basis` Nghị định 158/2025 và todo.
- `so-ke-toan.json`: thêm câu trên vào `notes` (cạnh ghi chú lương tối thiểu vùng); thêm `legal_basis` và todo.
- Todo cũ: "Sàn tiền lương đóng BHXH… chưa đọc Nghị định 158/2025" (3 chỗ) đổi thành "không đặt sàn bằng lương tối thiểu vùng; là cách hiểu". "Còn chưa xác minh: Nghị định 158/2025; BHYT, BHTN của người quản lý không lương" (4 chỗ) đổi thành đã đối chiếu (NC-036, NC-023 bổ sung).
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 50 (2026-11-15, 23:18 UTC)

- Đọc NC-023 (bổ sung 4): bảo hiểm TNLĐ-BNN đóng cho nhân viên có HĐLĐ từ đủ 1 tháng, người quản lý có hưởng lương, người làm không trọn thời gian; không đóng cho người quản lý không hưởng lương. Trần 1% (Luật An toàn, vệ sinh lao động 84/2015 Điều 44; Điều 43 sửa bởi Luật 41/2024 Điều 139). Mức 0,5% / 0,3% giữ theo Nghị định 58/2020. Status giữ "draft".
- Thêm câu "Đóng cho nhân viên có hợp đồng lao động từ đủ 1 tháng và giám đốc có nhận lương. Không đóng cho giám đốc không nhận lương." vào dòng TNLĐ-BNN ở `bat-dau.json` (lịch "Hàng tháng"), `tu-0-den-1.json` (bước `lao-dong-bhxh`), `so-ke-toan.json` (ghi chú S2), `legal-framework.json` (mục BHXH).
- Thêm `legal_basis` Luật 84/2015/QH13 Điều 44 khoản 1 ở ba file đầu (sau mục Nghị định 58/2020).
- Todo "Nghị định 58/2020 dẫn chiếu Luật BHXH 58/2014… chưa xác minh phần 0,5% có tính cho người quản lý không lương không" (4 chỗ): thay bằng ghi chú đối tượng theo Điều 43 mới, chưa thấy nghị định thay Nghị định 58/2020.
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 51 (2026-11-16, 01:18 UTC)

- Đọc NC-037 (phạt không lập, lập muộn hóa đơn; Nghị định 125/2020 Điều 24 khoản 2, 3, 6 sửa bởi Nghị định 310/2025; đã xác minh). Status giữ "draft".
- `guides/hoa-don-dien-tu.json` mục "Mức phạt nếu không dùng hóa đơn điện tử": bỏ mức cũ "10.000.000 – 20.000.000 đồng" (sai). Thay bằng: không lập 1–2 triệu/1 hóa đơn, tới 60–80 triệu, buộc lập; lập muộn 0,5–1,5 triệu, tới 50–70 triệu; nhiều hóa đơn trong một lần kiểm tra phạt một lần; mức cho công ty; người mua không cho tên vẫn lập, ghi "Bán cho người tiêu dùng". Bỏ dòng "cần kế toán viên xác minh". Giữ dòng hóa đơn giấy, ghi vào todo là chưa xác minh.
- Todo: bỏ "mức phạt không lập hóa đơn" khỏi câu "Chưa xác minh" cũ; thêm todo có nguồn và ghi chú Nghị định 125/2020 dẫn Luật QLT cũ.
- `risk_rules.json`: rule `e_invoice` nói về việc chưa dùng hóa đơn điện tử, không phải không lập hóa đơn; không đổi.
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 52 (2026-11-16, 03:18 UTC)

- Đọc NC-037 (bổ sung): Nghị định 125/2020 vẫn được áp dụng; Nghị định 291/2026 (căn cứ Luật QLT 108/2025) vẫn sửa nó. `guides/hoa-don-dien-tu.json`: thay todo "chưa thấy nghị định xử phạt mới" bằng câu đề xuất. Không đổi nội dung hiển thị.
- Đọc NC-001 (bổ sung): từ 01/07/2026, đại lý thuế có ít nhất một người có chứng chỉ kế toán viên được làm dịch vụ kế toán cho DN siêu nhỏ (Luật QLT 108/2025 Điều 51, bổ sung Điều 70a Luật Kế toán; đã xác minh).
  - `tu-0-den-1.json` bước `ke-toan`: thêm câu "Có thể thuê công ty dịch vụ kế toán, hoặc đại lý thuế có người có chứng chỉ kế toán viên (từ 01/07/2026)." Thêm `legal_basis` Luật 108/2025 Điều 51 (ngày ban hành 2025-12-10 lấy theo các mục đã có trong repo) và todo.
  - `guides/so-sach-ke-toan.json`: thêm câu tương tự kèm căn cứ; thêm todo.
  - Không chạm định hướng "tự làm trọn vẹn" (vẫn chờ chủ dự án quyết).
- Status giữ "draft".
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 53 (2026-11-16, 05:18 UTC)

- Đọc NC-038 (đăng ký hóa đơn điện tử qua tổ chức cung cấp dịch vụ, mẫu 01/ĐKTĐ-HĐĐT, chấp nhận chậm nhất ngày làm việc tiếp theo; Thông tư 91/2026 Điều 6; đã xác minh). Status giữ "draft".
- `guides/hoa-don-dien-tu.json` mục "Cách đăng ký sử dụng hóa đơn điện tử": viết lại theo đề xuất (5 bước; ngoại lệ diện miễn phí). Bỏ "Phương án 1 — Cổng hóa đơn điện tử" và "thường 1–3 ngày làm việc". Danh sách MISA, VNPT, FPT giữ lại, ghi "Ví dụ… không xếp hạng, có thu phí". Không ghi URL hệ thống của cơ quan thuế cho diện miễn phí vì chưa xác minh.
- Todo NC-020 "Chưa xác minh: Thông tư 91/2026…" đổi thành đã đối chiếu; thêm todo có nguồn.
- Đưa vào "Cần chủ dự án quyết": giữ hay bỏ tên phần mềm thương mại.
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 54 (2026-11-16, 07:20 UTC)

- Đọc NC-039 (Nghị định 130/2018 hết hiệu lực từ 10/04/2025, thay bởi Nghị định 23/2025; Thông tư 19/2021 và 80/2021 bị bãi bỏ từ 01/07/2026 theo Thông tư 89/2026 Điều 99; đã xác minh). Status giữ "draft".
- `guides/chu-ky-so.json`: mục "Căn cứ pháp lý" thay Nghị định 130/2018 bằng Nghị định 23/2025, Thông tư 19/2021 bằng Thông tư 89/2026; bỏ "(cần xác minh)" và link vbpl.moj.gov.vn (không mở được), thay bằng vanban.chinhphu.vn. Mục mức phạt: bỏ "cần kế toán viên xác minh", dẫn sang mức phạt chậm nộp tờ khai và phạt về hóa đơn ở các guide đã xác minh. Thay hai todo NC-007 (130/2018, 19/2021) bằng ghi chú đã đối chiếu. Guide không có trường `legal_basis`.
- `legal-framework.json`: mục Nghị định 130/2018 đổi sang Nghị định 23/2025/NĐ-CP (tên, số, hiệu lực 10/04/2025, URL vanban.chinhphu.vn). `key_points` giữ nguyên, ghi todo là chưa đối chiếu với nghị định mới.
- `tu-0-den-1.json`: thay todo gợi ý AI về Nghị định 130/2018 bằng ghi chú đã đối chiếu.
- Còn mở: điều khoản bắt buộc dùng chữ ký số khi khai thuế; danh sách nhà cung cấp dịch vụ tin cậy.
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 55 (2026-11-16, 09:18 UTC)

- Đọc NC-039 (bổ sung): khai thuế điện tử cần tài khoản định danh điện tử và chữ ký số, hoặc hình thức xác nhận khác nếu hệ thống cho phép; hóa đơn của DN phải có chữ ký số của DN, trừ hóa đơn từ máy tính tiền (Thông tư 89/2026 Điều 8, 10; Nghị định 254/2026 Điều 8 khoản 9, Phụ lục mục 6; đã xác minh). Status giữ "draft".
- `guides/chu-ky-so.json`: sửa `summary` (bỏ "bắt buộc… để nộp tờ khai"; nêu hóa đơn là lý do chính). Mục "Tại sao phải có chữ ký số?": viết lại dòng hóa đơn và dòng khai thuế, ghi căn cứ cuối mục; bỏ câu "Không có chữ ký số, doanh nghiệp không thể thực hiện nghĩa vụ thuế". Hai dòng đăng ký doanh nghiệp, văn bản hành chính giữ nguyên, ghi todo là chưa xác minh.
- Todo NC-039 ở `chu-ky-so.json`, `tu-0-den-1.json`, `legal-framework.json`: bỏ ý "điều khoản bắt buộc dùng chữ ký số khi khai thuế" (đã xác minh); còn "danh sách nhà cung cấp dịch vụ tin cậy".
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 56 (2026-11-16, 11:18 UTC)

- Đọc NC-040 (nguồn cũ còn hiển thị; Thông tư 20/2026 thay 78/2014, 96/2015 từ kỳ tính thuế 2025; Thông tư 91/2026 thay 32/2025 từ 01/07/2026; đã xác minh). Status giữ "draft".
- Hai guide khai GTGT, mục "Căn cứ pháp lý": thay Luật QLT 38/2019 bằng 108/2025; Thông tư 80/2021 bằng Nghị định 252/2026 Điều 10 và Thông tư 89/2026 Điều 19; Luật Thuế GTGT 13/2008 bằng 48/2024 (sửa bởi 149/2025, đã xác minh ở NC-021). Bỏ "cần kế toán viên xác minh link chính thức"; link vbpl.moj.gov.vn đổi sang vanban.chinhphu.vn.
- `guides/tam-nop-thue-tndn.json` mục căn cứ: thay Luật QLT 38/2019 bằng 108/2025; Thông tư 96/2015 bằng Thông tư 20/2026.
- `legal-framework.json`: ba mục 80/2021, 96/2015, 78/2021 đổi sang Thông tư 89/2026, 20/2026, 91/2026 (tên, số, hiệu lực, URL vanban.chinhphu.vn). `key_points` giữ nguyên, ghi todo. Tên ba thông tư là tên mô tả theo trích yếu trong NC, cần đối chiếu trích yếu chính thức. Todo còn mở: Thông tư 78/2021 có bị Thông tư 32/2025 thay không.
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 57 (2026-11-16, 13:25 UTC)

- Đọc NC-040 (bổ sung): Thông tư 78/2021 bị Thông tư 32/2025 thay từ 01/06/2025; Thông tư 32/2025 hết hiệu lực từ 01/07/2026 (đã xác minh). Việc đổi mục `legal-framework.json` sang Thông tư 91/2026 ở vòng 56 là đúng.
- Đúng đề xuất, chỉ sửa todo, không đổi nội dung hiển thị: mục Thông tư 91/2026 trong `legal-framework.json`; todo gợi ý AI trong `guides/hoa-don-dien-tu.json` (ghi thêm kết quả xác minh và nguồn). Status giữ "draft".
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 58 (2026-11-16, 15:21 UTC)

- Đọc NC-041 (tiền chậm nộp 0,03%/ngày, tính liên tục, DN tự tính và nộp; Luật QLT 108/2025 Điều 16 khoản 2, 3; Nghị định 252/2026 Điều 26 khoản 1; đã xác minh). Status giữ "draft".
- Hai guide khai GTGT, mục mức phạt: thay câu "còn phải nộp tiền chậm nộp" bằng câu 0,03%/ngày, tính cả ngày nghỉ, tự tính và nộp, kèm căn cứ và ví dụ giả định (10 triệu, 30 ngày → 90.000 đồng). Bỏ dòng 0,03% khỏi phần "chưa xác minh".
- `guides/tam-nop-thue-tndn.json`: dòng "Không tạm nộp các quý: bị tính lãi chậm nộp 0,03%/ngày" đổi thành dòng tiền chậm nộp có căn cứ; cảnh báo chỉ còn "Mức 20% chưa xác minh".
- `rules/obligation_rules.json` (VAT quý, VAT tháng, tạm nộp TNDN): điền `penalty_plain`; bổ sung điều khoản vào `legal_basis` (Luật 108/2025 Điều 16; Nghị định 252/2026 Điều 26); thêm Nghị định 125/2020 và 310/2025 cho hai rule GTGT (chép từ mục đã xác minh trong `bat-dau.json`). Rule TNDN chỉ ghi phần tiền chậm nộp. Bỏ todo cũ "Điền legal_basis… ví dụ Luật QLT 38/2019, Thông tư 80/2021".
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 59 (2026-11-16, 17:18 UTC)

- Đọc NC-041 (bổ sung): tạm nộp 4 quý thấp hơn 80% số thuế quyết toán thì phần thiếu bị tính chậm nộp từ ngày sau hạn tạm nộp quý 4 (Nghị định 252/2026 Điều 24 khoản 3 điểm b; đã xác minh). Status giữ "draft".
- `guides/tam-nop-thue-tndn.json` mục "Mức phạt": dòng 80% ghi rõ phần thiếu so với 80%, mốc tính từ ngày sau hạn quý 4 (31/01 năm sau), kèm ví dụ giả định 100 / 80 / 60 → thiếu 20 triệu. Không ghi phần 80–100% (văn bản không nói rõ). Thêm todo.
- `rules/obligation_rules.json` rule `CIT_PROVISIONAL`: bổ sung câu 80% vào `penalty_plain`. `legal_basis` đã có Nghị định 252/2026 Điều 24 khoản 3. Todo "Viết các bước và mức phạt…" thu lại còn phần các bước.
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 60 (2026-11-16, 19:18 UTC)

- Đọc NC-042 (chậm đóng BHXH, BHYT, BHTN: đóng đủ và nộp thêm 0,03%/ngày; quá 60 ngày sau đôn đốc hoặc khai lương đóng thấp hơn quy định là trốn đóng; Luật BHXH 41/2024 Điều 38–41; Luật BHYT Điều 48a, 48b, 49 do Luật 51/2024 bổ sung; đã xác minh). Status giữ "draft".
- `tu-0-den-1.json` bước `lao-dong-bhxh`: thêm câu đóng muộn 0,03%/ngày; đăng ký trễ hoặc khai lương thấp là trốn đóng, có thể bị xử lý hình sự; không chắc mức lương đóng thì hỏi cơ quan BHXH (rủi ro cao, theo NC-042). Bổ sung điều khoản vào `legal_basis` Luật 41/2024 và 51/2024.
- `bat-dau.json` lịch "Hàng tháng", dòng BHXH: thêm "Đóng muộn: nộp thêm 0,03% mỗi ngày trên số chậm đóng (áp dụng cả BHYT, BHTN)". Bổ sung điều khoản vào `legal_basis`.
- Todo: mức phạt tiền về BHXH, BHYT, BHTN chưa xác minh.
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 61 (2026-11-16, 21:18 UTC)

- Đọc NC-043 (phạt tiền chậm đóng, trốn đóng BHXH, BHTN theo Nghị định 283/2026, hiệu lực 10/09/2026, thay Nghị định 12/2022; mức trong điều là của cá nhân, công ty gấp 2; đã xác minh). Status giữ "draft".
- `tu-0-den-1.json` bước `lao-dong-bhxh`: thêm câu mức phạt cho công ty dưới 10 người (đóng muộn 24–30%; khai lương thấp 36–40%; chưa đăng ký 10–24 triệu; cộng 0,03%/ngày). Thêm `legal_basis` Nghị định 283/2026.
- `bat-dau.json` lịch "Hàng tháng", dòng BHXH: thêm "Phạt công ty đóng muộn: 24–30% số tiền chậm đóng". Thêm `legal_basis`.
- Todo NC-042 ở hai file: đổi thành phạt BHXH, BHTN đã xác minh; phạt BHYT chưa xác minh; mức trần chưa ghi vào app. `legal-framework.json` không có mục Nghị định 12/2022 nên không đổi.
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 62 (2026-11-16, 23:18 UTC)

- Đọc NC-044 (đối chiếu việc định kỳ trang /lo-trinh; kiểm kê bắt buộc cuối năm theo Luật Kế toán 88/2015 Điều 40; thiếu các việc có hạn luật định). Status giữ "draft".
- `lo-trinh.json`, sửa 4 việc có sẵn:
  - `ghi-so-hang-ngay`: thêm lập hóa đơn mỗi lần bán, thời hạn lưu chứng từ 10/5 năm, quy tắc 5 triệu. Điền `legal_basis` (Nghị định 254/2026, 174/2016, 320/2025, Luật 48/2024).
  - `doi-chieu-hang-tuan`: thêm "cách làm tốt, không bắt buộc; bắt buộc kiểm kê cuối năm". `legal_basis` Luật Kế toán Điều 40.
  - `xem-tong-hop-hang-thang`: thêm câu doanh thu theo ngày lập hóa đơn.
  - `khai-thue-theo-ky`: viết lại với hạn GTGT tháng/quý, mẫu 01/GTGT – 04/GTGT, số lấy từ hóa đơn, tiền chậm nộp 0,03%/ngày. Điền `legal_basis`; bỏ todo dẫn NC-003.
- Thêm 3 việc định kỳ (giữ số lượng ít): `dong-bao-hiem-hang-thang`, `thue-theo-quy` (tạm nộp TNDN, khai 05/KK-TNCN), `viec-cuoi-nam` (kiểm kê, báo cáo tài chính 90 ngày, quyết toán TNDN và TNCN). Mỗi việc có `status: "draft"`, `sample_notice`, `legal_basis` chép từ các mục đã xác minh trong repo (đổi `article` cho đúng điều đang dẫn).
- Không thêm việc "lập hóa đơn mỗi lần bán" riêng; gộp vào việc hằng ngày.
- Định dạng file giữ như cũ (script kiểm tra bộ định dạng tái tạo đúng phần cũ trước khi ghi).
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 63 (2026-11-17, 01:18 UTC)

- Đọc NC-044 (bổ sung): Luật 56/2024 không sửa Điều 40 Luật Kế toán (đã xác minh). Hai điểm chữ nhỏ ở routine `viec-cuoi-nam` (`lo-trinh.json`):
  - "Lập biên bản kết quả kiểm kê" đổi thành "Lập báo cáo tổng hợp kết quả kiểm kê" (Điều 40 khoản 3).
  - Thêm `legal_basis` Nghị định 252/2026/NĐ-CP Điều 10 khoản 5 điểm a (hạn quyết toán năm, NC-013), chép từ mục đã xác minh trong `bat-dau.json`.
  - Todo ghi Luật 56/2024 không sửa Điều 40.
- Status giữ "draft".
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 64 (2026-11-20, 23:18 UTC)

- Ghi chú: phiên bị khởi động lại nhiều lần từ 17/11; 47 lượt lịch chạy dồn lại. Chỉ làm một vòng cho lượt mới nhất.
- Đọc NC-043 (bổ sung): phạt BHYT theo Nghị định 90/2026 (hiệu lực 15/05/2026), theo bậc số tiền, công ty gấp 2. Và NC-043 (bổ sung 2): trần phạt công ty về BHXH, BHTN, BHYT là 150 triệu đồng (Luật Xử lý vi phạm hành chính Điều 24). Đã xác minh. Status giữ "draft".
- `tu-0-den-1.json` bước `lao-dong-bhxh`: câu mức phạt nay ghi rõ "BHXH, BHTN", thêm trần 150 triệu mỗi hành vi, thêm mức phạt BHYT đóng muộn (dưới 5 triệu: 1–2 triệu; 5–10 triệu: 2–4 triệu). Thêm `legal_basis` Nghị định 90/2026 và Luật 15/2012/QH13.
- `bat-dau.json` lịch "Hàng tháng", dòng BHXH: "Phạt công ty đóng BHXH, BHTN muộn: 24–30%…; BHYT phạt theo bậc số tiền chậm đóng". Thêm `legal_basis`.
- Todo "Phạt tiền BHYT: chưa xác minh…" ở hai file đổi thành đã xác minh. Ngày ban hành, hiệu lực của Luật 15/2012/QH13 (20/06/2012, 01/07/2013) lấy theo hiểu biết chung, NC không ghi; đã ghi todo để đối chiếu.
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 65 (2026-11-21, 01:18 UTC)

- Đọc NC-043 (bổ sung 3): ngày ban hành 20/06/2012, hiệu lực 01/07/2013 của Luật 15/2012/QH13 đã đối chiếu, khớp số đã ghi; Luật 67/2020 hiệu lực 01/01/2022; Luật 88/2025 hiệu lực 01/07/2025.
- `tu-0-den-1.json`, `bat-dau.json`: thay todo "lấy theo hiểu biết chung, cần đối chiếu" bằng "đã đối chiếu"; thêm ngày hiệu lực hai luật sửa đổi vào `article` của Luật 15/2012. Không đổi nội dung hiển thị. Status giữ "draft".
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 66 (2026-11-21, 03:19 UTC)

- Đọc NC-045 (cách tra vùng lương tối thiểu theo Phụ lục Nghị định 399/2026; đã xác minh). Status giữ "draft".
- Thêm câu hướng dẫn tự tra vùng (mở Phụ lục, tìm tỉnh, dò tên xã, phường; không có tên thì theo dòng "các xã, phường còn lại"; chi nhánh tính theo nơi chi nhánh) vào: `tu-0-den-1.json` bước `lao-dong-bhxh`, ghi chú lương tối thiểu trong `so-ke-toan.json`, `key_points` mục Bộ luật Lao động trong `legal-framework.json`. Không chép danh mục (theo đề xuất).
- `legal_basis` Nghị định 399/2026 ở hai file đầu: thêm "Phụ lục (danh mục địa bàn)" vào `article`.
- Todo "Danh mục địa bàn vùng I–IV… chưa trích" ở ba file: đổi thành đã đối chiếu cách tra; còn mở danh mục năm 2026 (Phụ lục Nghị định 293/2025).
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 67 (2026-11-21, 05:18 UTC)

- Đọc NC-045 (bổ sung): danh mục địa bàn năm 2026 theo Phụ lục Nghị định 293/2025 (đã xác minh); phần "còn lại" của Hải Phòng, TP Hồ Chí Minh, Quảng Ninh, Hưng Yên năm 2026 thấp hơn năm 2027 một vùng. Status giữ "draft".
- Câu hướng dẫn tra vùng ở `tu-0-den-1.json`, `so-ke-toan.json`, `legal-framework.json`: năm 2026 tra Phụ lục Nghị định 293/2025, từ 01/01/2027 tra Phụ lục Nghị định 399/2026; thêm "Cùng một địa chỉ có thể đổi vùng giữa hai năm, nên tra lại đầu mỗi năm."
- `legal_basis` Nghị định 293/2025 ở hai file đầu: thêm "Phụ lục (danh mục địa bàn)". Đóng todo danh mục năm 2026.
- Kiểm tra: `npm test` 87/87 qua, `npm run lint` 15 vấn đề như cũ, `npm run build` thành công.

### Vòng 68 (2026-11-26) — phiên chính làm thay Biên tập: dựng lại sổ thu chi (Nhật ký thu chi 2.0)

Chủ dự án yêu cầu một vòng riêng cho sổ kế toán: tiện hơn, dễ hiểu hơn, chặt hơn, không lỗ hổng, và đúng với từng loại mặt hàng. Phân tích đầy đủ ở `phan-tich-so-thu-chi.md`.

- Đã chạy 10 việc thật trên sổ cũ bằng LibreOffice: cả 10 ra số sai hoặc không báo (bảng trước/sau ở `phan-tich-so-thu-chi.md` mục 2).
- Sổ mới (`src/lib/so-ke-toan.ts`, `src/content/so-ke-toan.json`, `src/app/(public)/cong-cu/page.tsx`):
  - Thêm Kiểu cho từng nhóm (9 Kiểu), thay cột "Tính vào lãi, lỗ?". Thêm cột "Được trừ khi tính thuế TNDN?", tỷ lệ GTGT trực tiếp và tỷ lệ TNDN theo % cho nhóm Doanh thu.
  - Thêm quỹ "Ví điện tử / sàn TMĐT" và quỹ cố định "Ghi nợ" cho bán chịu, mua chịu. Công nợ phải thu, phải trả theo tháng. Đặt cọc, ứng trước không phải doanh thu.
  - Hàng tồn kho: người dùng gõ tồn cuối tháng ở trang Tổng hợp, giá vốn = tồn đầu + mua − tồn cuối. Số dư đầu năm của hàng tồn, phải thu, phải trả ở trang Thiết lập.
  - Thuế GTGT: chọn Khấu trừ hoặc Trực tiếp. Khấu trừ chỉ cho trừ đầu vào khi có hóa đơn, có số hóa đơn, không phải chi tiền mặt từ ngưỡng (kể cả cộng các lần mua cùng người bán trong ngày). Trực tiếp: thuế = doanh thu từng nhóm × tỷ lệ (1%, 5%, 3%, 2% theo Luật 48/2024 Điều 12 khoản 2, đã xác minh ở NC-021), tính vào lãi lỗ.
  - Thêm Kiểu "Mua tài sản": có thuế GTGT đầu vào, không vào lãi lỗ.
  - Mỗi dòng nhật ký tự báo lỗi (đỏ) và nhắc xem lại (cam). Thêm trang Kiểm tra: tình trạng sổ, đối chiếu quỹ với tiền thật, chuyển tiền một chiều, tra công nợ theo tên, số dòng đã dùng. Thêm trang "Ghi thế nào" theo loại hàng. Khóa ô công thức.
  - Tách ghi chú: `notes` (cách ghi sổ) và `legal_notes` (thuế, bảo hiểm, lương, có nguồn trong ngoặc). Giữ nguyên các lưu ý đã xác minh ở NC-023 đến NC-036. Thêm `legal_basis` cho Luật 48/2024 Điều 10, 11, 12 (NC-021).
- Chỗ chưa xác minh: tỷ lệ GTGT trực tiếp của "Cho thuê tài sản" để trống; lãi tiền gửi; bán qua sàn; đặt cọc; hao hụt; giá xuất kho; khấu hao; GTGT đầu vào của hàng mua chịu chưa trả. Tất cả nằm ở `todo_for_reviewer` (11 mục mới ghi ngày 2026-11-26, và 4 mục cũ viết lại cho khớp sổ mới) và ở câu hỏi bên dưới.
- Bỏ qua, ghi vào "Cần chủ dự án quyết": bốn trang S1–S4 vẫn chưa tự lấy số từ Nhật ký; danh sách công nợ đủ từng khách.
- Kiểm tra: `npm test` 103/103 qua (có 31 test sổ, 9 test tính lại bằng LibreOffice), `npm run lint` 15 vấn đề như cũ, `npm run build` thành công. Chưa mở thử bằng Microsoft Excel.
- Việc chờ: agent Nghiên cứu (phiên `session_01AGVBxq4xx5tu4Y3hrF8yi3`) đã từ chối làm theo tin nhắn của phiên chính vì chỉ nhận lệnh từ chủ dự án. Bảy mục tra cứu chưa bắt đầu.

### Vòng 69 (2026-11-28) — phiên chính làm thay Biên tập: trang Công nợ

- Chủ dự án nhắn "chạy tiếp đi". Việc tra cứu bảy mục NC-047 trở đi vẫn chưa chạy: phiên Nghiên cứu từ chối lệnh chuyển tiếp lần thứ hai (chỉ nhận "làm đi" gõ thẳng trong phiên đó), phiên chính không vào được các cổng văn bản nhà nước và không chuyển sang được môi trường "trang" (phiên có quyền nâng cao).
- Làm phần sổ không cần tra luật: thêm trang "Công nợ" (`SHEETS.debts`): liệt kê từng khách, từng nhà cung cấp theo thứ tự xuất hiện, tối đa 300 người; chỉ gồm người có dòng bán chịu, mua chịu, trả nợ hoặc đặt cọc. Có dòng người chưa ghi tên, dòng cộng chung và dòng "Lệch so với trang Tổng hợp" (phải bằng 0). Hai cột phụ ẩn ở Nhật ký (U, V) đánh số người.
- Test: thêm `SK13b`, `TL10`, `TL11` (so với mô hình `partnerBalances`; có ca 320 người). `npm test` đạt, lint và build như cũ.
- Chưa làm: công nợ đầu năm từng người.

## Câu hỏi cho agent Nghiên cứu

- (Đã xong ở vòng 9 của Nghiên cứu.) Khi mở được toàn văn, xin ưu tiên NC-001 (Luật Kế toán bản sửa bởi Luật 56/2024/QH15, Nghị định 174/2016): người đại diện theo pháp luật của DN siêu nhỏ có được tự làm kế toán không. Đây là câu then chốt của sản phẩm.
- (Đã trả lời ở NC-018: hiệu lực 16/01/2026.) Nghị định 310/2025/NĐ-CP: cổng ghi hiệu lực "16-01-2025". Nhờ đối chiếu ngày đúng khi mở được toàn văn.

- (Vòng 11) NC-009: xin trích phương pháp ghi từng cột của S1–S4 (Phụ lục 4 mục 2). Cần nhất: S1 ghi doanh thu có hay chưa có thuế GTGT; khi nào ghi (ngày xuất hóa đơn hay ngày giao hàng). Cũng xin kiểm mẫu S3 có tách số lượng, đơn giá, thành tiền không.
- (Vòng 11) Xin ưu tiên đọc Luật Thuế TNDN 67/2025/QH15 và Luật 09/2026/QH16: DN siêu nhỏ còn được nộp thuế TNDN theo tỷ lệ % trên doanh thu không. Nếu không, 4 trang S1–S4 vừa thêm có thể không còn dùng được.

- (Vòng 12) NC-010 còn mở: mức doanh thu được miễn thuế TNDN theo Luật 09/2026 Điều 3; tỷ lệ % tính thuế trên doanh thu (Điều 11 khoản 2); 5 luật sửa Luật 67/2025 có sửa Điều 10, 11 không; DN mới thành lập xác định doanh thu năm trước thế nào.

- (Vòng 13) NC-011: DN được miễn thuế TNDN có còn phải kê khai, quyết toán TNDN không (Luật Quản lý thuế 108/2025, Nghị định 252/2026, Thông tư 89/2026). DN cũ có doanh thu năm trước từ 1 tỷ trở xuống có văn bản nói thẳng là không phải tạm nộp quý không.

- (Vòng 14) NC-012: DN nộp thuế TNDN theo % doanh thu thì kê khai theo quý hay năm, dùng mẫu tờ khai nào. Có Thông tư hướng dẫn Nghị định 320/2025 không.

- (Vòng 15) NC-013: hạn trùng ngày nghỉ, lễ có được dời sang ngày làm việc tiếp theo không (app đang ghi có, engine dùng `next_working_day`). Thông tư 89/2026 có nói rõ DN được miễn TNDN vẫn nộp quyết toán không.

- (Vòng 16) NC-014: DN mới chọn khai GTGT quý ở đâu (tờ khai đăng ký thuế, hay tờ khai đầu tiên). Cần cho trang thao tác.

- (Vòng 17) NC-015: xin đọc Nghị định 80/2021/NĐ-CP (tiêu chí DN siêu nhỏ, nhỏ, vừa). Nhiều mục (miễn 3 năm, chế độ kế toán, phụ trách kế toán) đều dựa vào tiêu chí này.

- (Đã trả lời ở NC-018 bổ sung.) (Vòng 20) NC-018: xin đọc Nghị định 291/2026/NĐ-CP (và 102/2021) xem có sửa Điều 13 Nghị định 125/2020 không, trước khi coi các khung phạt là hiện hành.

- (Vòng 23) NC-021: xin đọc Nghị định 181/2025 (và bản sửa 359/2025, 144/2026): cách tính doanh thu hằng năm để chọn khấu trừ hay trực tiếp, thủ tục đăng ký tự nguyện khấu trừ, DN mới thành lập. Và kỳ khai, mẫu tờ khai GTGT cho phương pháp trực tiếp.

- (Vòng 25) NC-022: xin xác minh mức tham chiếu hiện tại, tỷ lệ đóng BHXH, BHYT, BHTN của DN và người lao động, hạn đóng hằng tháng (Nghị định 158/2025, Luật BHYT, Luật Việc làm).

- (Vòng 27) NC-023: xin xác minh tỷ lệ và hạn đóng BHYT (Luật Bảo hiểm y tế), BHTN (Luật Việc làm), bảo hiểm tai nạn lao động – bệnh nghề nghiệp; và người quản lý không lương có phải đóng BHYT, BHTN không.

- (Vòng 31) NC-024: xin đọc Điều 10 Nghị định 320/2025 (khoản chi không được trừ), nhất là lương của chủ DN, chi mua tài sản cố định, chi không có hóa đơn. Cần để xếp lại cột "Tính vào lãi, lỗ?" của các nhóm chi trong sổ.

- (Vòng 33) NC-026: xin xác minh biểu thuế TNCN từ tiền lương, mức giảm trừ gia cảnh, khấu trừ 10% cho lao động thời vụ (Luật Thuế TNCN hiện hành, Luật 09/2026). Cần để chủ DN tự tính số thuế khấu trừ khi trả lương.

- (Đã trả lời ở NC-027.) (Vòng 34) NC-026: xin đọc Nghị quyết 43/2026/QH16 và Nghị định 398/2026/NĐ-CP (giảm thuế TNCN, TNDN): có làm thay đổi số thuế TNCN từ tiền lương, thuế TNDN của DN siêu nhỏ không.

- (Vòng 68) Sổ v2 cần bảy mục tra cứu toàn văn, đánh số NC-047 trở đi. Mỗi mục ghi: kết luận ngắn cho người dùng, trích nguyên văn điều khoản, "Đề xuất cho sổ" (cột, nhóm, ô kiểm tra hoặc ghi chú). Lý do và bối cảnh: `phan-tich-so-thu-chi.md`.
  1. Thời điểm lập hóa đơn và ghi nhận doanh thu theo Nghị định 254/2026 và Thông tư 91/2026: bán chịu; thu tiền trước, đặt cọc, tạm ứng; hàng bán bị trả lại, giảm giá, hóa đơn điều chỉnh.
  2. Bán lẻ, ăn uống: hóa đơn từ máy tính tiền (đối tượng, thời điểm), trường hợp không lập hóa đơn từng lần bán; mua của cá nhân, hộ kinh doanh không có hóa đơn: Bảng kê thu mua (mẫu, nội dung bắt buộc, hạn mức). Đã có một phần ở NC-020, NC-024.
  3. Bán qua sàn thương mại điện tử và ứng dụng giao đồ ăn: sàn khấu trừ thuế thay (Nghị định 117/2025 hoặc văn bản thay thế) áp dụng cho ai; hóa đơn của phí sàn; thời điểm tính doanh thu; hàng thu hộ COD.
  4. Thuế GTGT theo loại hàng thường gặp ở DN siêu nhỏ: 0%, 5%, 10%; mức giảm (8%) nếu còn áp dụng năm 2026 và đối tượng không được giảm; hàng, dịch vụ không chịu thuế; nông sản chưa chế biến ở khâu thương mại; hàng chịu thuế tiêu thụ đặc biệt ở khâu bán lẻ. Kết quả là bảng ngắn "loại hàng → thuế suất" có điều khoản.
  5. Doanh thu làm căn cứ thuế GTGT trực tiếp và thuế TNDN theo % doanh thu: có gồm thuế GTGT không; có trừ hàng trả lại, chiết khấu, giảm giá không; doanh thu bán chịu tính khi nào (Nghị định 181/2025 Điều 12, 21; Nghị định 320/2025). Tỷ lệ GTGT trực tiếp của cho thuê tài sản và nội dung số là mấy phần trăm (sổ đang để trống ô của cho thuê tài sản).
  6. Hàng tồn kho, tài sản: kiểm kê, hao hụt, hư hỏng, tổn thất hàng tồn kho có được trừ khi tính thuế TNDN không (Nghị định 320/2025 Điều 9, 10); cách tính giá xuất kho DN siêu nhỏ được dùng (Thông tư 132/2018); tiêu chuẩn tài sản cố định và khấu hao hiện hành so với công cụ, dụng cụ.
  7. (Nếu còn thời gian) Mua dịch vụ của nhà cung cấp nước ngoài (quảng cáo Facebook, Google, phần mềm): DN phải kê khai, nộp thuế gì thay, có tính vào chi phí được không.

## Cần chủ dự án quyết

- (Vòng 10) NC-001: theo Luật Kế toán và Nghị định 174/2016, giám đốc DN siêu nhỏ được làm kế toán cho công ty mình, nhưng phải có bằng hoặc chứng chỉ kế toán. Người phụ trách kế toán còn cần chứng chỉ bồi dưỡng kế toán trưởng và 2–3 năm kinh nghiệm. Nội dung app đã ghi như vậy. Định hướng "tự làm trọn vẹn, không cần thuê kế toán ngoài" trong `AGENTS.md` có thể cần sửa, ví dụ: "tự làm việc hằng ngày; thuê dịch vụ phụ trách kế toán nếu chưa đủ điều kiện". Agent Biên tập không sửa `AGENTS.md`.
- (Vòng 13) Công cụ tạo lịch nghĩa vụ (`obligation_rules.json`, engine) chưa có trường doanh thu năm trước. Vì vậy nghĩa vụ tạm nộp TNDN vẫn hiện với mọi công ty, kể cả công ty được miễn. Thêm câu hỏi doanh thu vào form và điều kiện vào engine là việc lớn (đổi cấu trúc dữ liệu), cần chủ dự án đồng ý.
- (Vòng 23) Nhiều DN siêu nhỏ (doanh thu dưới 1 tỷ) mặc định tính thuế GTGT trực tiếp trên doanh thu (NC-021), nhưng app chỉ có guide cho phương pháp khấu trừ. Có làm guide mới "Khai thuế GTGT theo phương pháp trực tiếp" không? Cần thêm trang và rule mới.
- (Vòng 32) (Đã làm ở vòng 68: cột "Được trừ khi tính thuế TNDN?" và dòng "Lãi, lỗ sau khi cộng lại" ở trang Tổng hợp.) Sổ thu chi có thêm cờ "được trừ khi tính thuế TNDN" để tính sẵn thu nhập tính thuế tạm không?
- (Vòng 44) NC-033: bảo hiểm công ty đóng cho chủ công ty TNHH một thành viên (chủ là cá nhân) có được trừ khi tính thuế TNDN không, văn bản chưa nói rõ. Có thêm vào sổ câu "Trường hợp chủ công ty tự trả lương và đóng bảo hiểm cho mình, nên hỏi cơ quan thuế quản lý hoặc kế toán trước khi tính vào chi phí, vì văn bản chưa nói rõ" không? Đây là chỗ rủi ro cao, hợp với nguyên tắc chỉ nhắc kế toán ở phần rủi ro.
- (Vòng 53) NC-038: guide hóa đơn điện tử đang nêu tên MISA Invoice, VNPT Invoice, FPT Invoice làm ví dụ tổ chức cung cấp dịch vụ (không xếp hạng). Giữ, bỏ, hay thay bằng đường dẫn tới danh sách tổ chức do cơ quan thuế công bố?
- (Vòng 68) Mở lại agent Nghiên cứu cho bảy mục NC-047 trở đi? Phiên `session_01AGVBxq4xx5tu4Y3hrF8yi3` đang chờ chủ dự án nhắn "làm đi" (hai lịch chạy định kỳ vẫn tắt). Không có mục này thì các chỗ "chưa xác minh" của sổ v2 vẫn mở.
- (Vòng 68) Lãi tiền gửi: Nghị định 320/2025 Điều 12 khoản 4 xếp vào nhóm dịch vụ 1,5%, sổ đang xếp ở "Thu khác" nên không vào bảng tỷ lệ % doanh thu. Gộp vào nhóm dịch vụ hay làm dòng riêng ở trang Thuế TNDN?
- (Vòng 68) Bốn trang S1–S4 theo mẫu có tự lấy số từ Nhật ký không? Làm được sau khi có phương pháp ghi từng cột (NC-009) và chủ dự án đồng ý, vì đổi cấu trúc.
- (Vòng 68) (Đã làm ở vòng 69: trang Công nợ.) Công nợ đầu năm của từng khách, từng nhà cung cấp: có cần không? Hiện trang Thiết lập chỉ nhận một số tổng.
