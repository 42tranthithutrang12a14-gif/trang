# Phân tích sổ thu chi theo loại hàng (vòng sổ v2, 2026-11-26)

Người viết: phiên chính. Đây là phân tích cách ghi sổ, không phải nghiên cứu pháp lý. Chỗ nào cần văn bản gốc thì ghi "chưa tra", đã đưa vào `todo_for_reviewer` của `src/content/so-ke-toan.json` và vào câu hỏi gửi agent Nghiên cứu (mục 5).

## 1. Cách làm

1. Cho bản sổ cũ ghi 10 việc thật (A–J), để LibreOffice tính lại, đọc số ra. Mười việc đều ra số sai hoặc không báo gì.
2. Xếp các việc đó theo loại hàng: bán lẻ, ăn uống, dịch vụ, sản xuất, vật liệu xây dựng, bán online, hàng đặc thù. Mỗi loại hỏi: tiền đi vào ra thế nào, cái gì phải nhớ ngoài tiền (công nợ, hàng tồn, cọc), chứng từ nào hay thiếu.
3. Dựng lại sổ (Nhật ký thu chi 2.0), chạy lại đúng 10 việc đó, rồi thêm kịch bản cả năm so với một mô hình tính độc lập (`tests/helpers/ledger-recalc.ts`).

## 2. Mười lỗ hổng của sổ cũ: trước và sau

Số đo bằng LibreOffice, đồng. "Trước" là bản sổ ở commit trước vòng này.

| Việc | Sổ cũ | Sổ mới |
| --- | --- | --- |
| A. Nhập 80tr hàng, bán 20tr, còn 64tr trong kho | Lỗ 60tr, không nhắc (coi mọi tiền mua hàng là chi phí) | Chưa kiểm kê: vẫn lỗ 60tr nhưng báo "tháng có mua hàng chưa gõ hàng tồn". Gõ tồn 64tr: lãi 4tr |
| B. Bán chịu 55tr (thuế 5tr), 10 ngày sau khách trả | Doanh thu 105tr (tính hai lần), không có công nợ | Doanh thu 50tr, thuế đầu ra 5tr, khách còn nợ 55tr đến khi ghi dòng "Khách trả nợ" |
| C. Khách đặt cọc 10tr | Doanh thu +10tr | Doanh thu 0, công nợ khách −10tr (tiền ứng trước) |
| D. Lương 8,5tr, thuế TNCN nộp thay 0,3tr, bảo hiểm 2,15tr | Chi phí 10,65tr (thuế TNCN bị xếp "Nộp thuế", không tính chi phí) | Chi phí 10,95tr (ba nhóm riêng) |
| E. Công ty tính GTGT trực tiếp, bán 300tr | Không có cách này: thuế GTGT 0, lãi 300tr | Chọn "Trực tiếp": thuế 1% × 300tr = 3tr, tính vào lãi lỗ, lãi 297tr |
| F. Mua 11tr (thuế 1tr) trả tiền mặt | Vẫn khấu trừ 1tr, không nhắc | Không khấu trừ, thuế 1tr vào "chưa được khấu trừ", dòng tô cam |
| G. Đổi tên một nhóm đã có dòng | Chi theo nhóm = 0 so với tổng chi 5tr, không báo | Dòng báo lỗi "Nhóm không có trong danh mục", tình trạng sổ ✗ |
| H. Chi tiền mặt khi két chưa có tiền | Tồn quỹ −5tr, không báo | Dòng báo lỗi "Tồn quỹ âm" |
| I. Nhập trùng một hóa đơn | Tính hai lần, không báo | Cả hai dòng báo "Nghi nhập trùng" |
| J. Gõ nhầm thuế GTGT 10tr trên hóa đơn 1tr | Doanh thu −9tr, không báo | Báo lỗi "Thuế GTGT lớn hơn số tiền" |

## 3. Mỗi loại hàng gây vấn đề gì cho sổ

| Loại | Việc khó | Sổ v2 làm | Còn hở, chưa tra |
| --- | --- | --- | --- |
| Bán lẻ (tạp hóa, quần áo, mỹ phẩm, điện thoại, thuốc) | Hàng trăm đơn nhỏ mỗi ngày. Hàng tồn lớn, hao hụt, hết hạn. Nhiều mức thuế GTGT trong một ngày. Mua của người bán nhỏ không hóa đơn, trả tiền mặt nhiều lần | Ghi gộp theo ngày. Kiểm kê cuối tháng thành giá vốn. Mỗi mức thuế một dòng. Cộng các lần mua tiền mặt cùng người bán trong ngày để nhắc ngưỡng 5 triệu | Không theo số lượng từng mặt hàng. Hao hụt có được trừ khi tính thuế, cách tính giá xuất kho, hóa đơn từ máy tính tiền |
| Ăn uống | Nguyên liệu mua hằng ngày ở chợ, hay không hóa đơn. Tiền từ ứng dụng giao đồ ăn về ví sau khi trừ hoa hồng. Lương theo ca. Nguyên liệu hư | Quỹ "Ví điện tử / sàn TMĐT". Ghi đủ tiền khách trả, hoa hồng ghi dòng Chi riêng. Bảng kê thu mua. Nhắc cách khấu trừ 10% cho lao động thời vụ | Quán ăn thuộc nhóm tỷ lệ thuế nào. Hóa đơn của ứng dụng |
| Dịch vụ (sửa chữa, tư vấn, làm đẹp, dạy học) | Thu trước, đặt cọc, thu theo đợt. Xuất hóa đơn khi làm xong. Gần như không có hàng tồn | Nhóm "Khách trả nợ, đặt cọc, ứng trước": không phải doanh thu, công nợ ra số âm. Khi ghi bán chịu, phần đã cọc tự trừ | Thời điểm xuất hóa đơn và tính doanh thu cho khoản cọc |
| Sản xuất, gia công | Nguyên liệu, sản phẩm dở dang, thành phẩm đều là hàng tồn. Lương công nhân nằm trong giá thành. Nhận nguyên liệu của khách | Hàng tồn là một tổng giá trị. Lương ghi vào chi phí kỳ. Ghi rõ không đếm nguyên liệu của khách vào tồn | Không tính giá thành từng sản phẩm. Không tách ba loại tồn. Thuế cho gia công |
| Vật liệu xây dựng (sắt thép, xi măng, gạch, sơn, gỗ) | Bán chịu nhiều khách, nhập chịu nhiều nhà cung cấp, tiền lớn, trả dần. Đặt cọc, giảm giá, trả hàng. Giá nhập đổi liên tục | Quỹ "Ghi nợ" cho bán chịu, mua chịu. Công nợ cuối tháng ở trang Tổng hợp. Trang Công nợ liệt kê từng khách, từng nhà cung cấp (tối đa 300 người). Ô tra công nợ theo tên ở trang Kiểm tra. Giảm giá, trả hàng ở cột đối diện. Chi tiền mặt từ 5 triệu bị nhắc | Công nợ đầu năm từng khách. Bù trừ công nợ hai chiều. Cách tính giá khi giá nhập đổi. Thuế GTGT đầu vào của hàng mua chịu chưa trả |
| Bán online (Shopee, TikTok Shop, Lazada, Facebook, Zalo) | Sàn giữ tiền rồi mới chuyển, đã trừ phí. Đơn hoàn, đơn hủy. Thu hộ COD. Quảng cáo trừ vào ví | Quỹ ví. Ghi tổng tiền hàng của kỳ đối soát và phí ở dòng riêng. Đơn hoàn ở cột Chi. COD ghi vào ngân hàng | Sàn có khấu trừ thuế thay không. Doanh thu tính lúc giao hay lúc sàn chuyển tiền. Hóa đơn của phí sàn |
| Hàng đặc thù (nhiều thuế suất, nông sản, xăng dầu, rượu bia, ký gửi, đại lý) | Thuế suất khác nhau. Thuế tiêu thụ đặc biệt. Hàng ký gửi: tiền hàng thu hộ không phải doanh thu | Mức thuế suất thường gặp để bắt gõ nhầm. Ký gửi, đại lý ghi "chưa ghi được" trong bảng Ghi thế nào | Bảng loại hàng và thuế suất. Cách ghi ký gửi, đại lý |

## 4. Sổ v2 hoạt động thế nào

- **Kiểu của nhóm** quyết định mọi công thức. Có 9 Kiểu: Doanh thu, Thu khác, Khách trả nợ / đặt cọc, Vốn / vay / nội bộ, Mua hàng, Chi phí, Mua tài sản, Trả nợ / đặt cọc cho NCC, Không tính chi phí. Người dùng thêm nhóm mới chỉ cần chọn Kiểu.
- **Quỹ**: tiền mặt, ngân hàng, ví điện tử, thêm một quỹ tùy ý, và quỹ cố định "Ghi nợ" (không phải tiền). Ghi nợ dùng cho bán chịu, mua chịu.
- **Công nợ**: phải thu = đầu năm + bán chịu − tiền khách trả hoặc đặt cọc. Phải trả = đầu năm + mua chịu − tiền trả hoặc ứng trước nhà cung cấp. Trang "Công nợ" chia theo từng người (tối đa 300), có dòng người chưa ghi tên và dòng đối chiếu với trang Tổng hợp (phải bằng 0).
- **Giá vốn** theo kiểm kê định kỳ: tồn đầu + mua − tồn cuối. Tháng bỏ trống ô tồn thì lấy tồn tháng trước và trang Kiểm tra nhắc.
- **GTGT**: chọn Khấu trừ hoặc Trực tiếp. Khấu trừ: đầu vào chỉ được tính khi có hóa đơn, số hóa đơn, và không phải chi tiền mặt từ ngưỡng. Trực tiếp: thuế = doanh thu từng nhóm × tỷ lệ của nhóm, tính vào lãi lỗ.
- **Mỗi dòng nhật ký tự kiểm tra**: lỗi (nền đỏ) và nhắc xem lại (nền cam), có lời nhắc bằng chữ. Trang Kiểm tra gom lại, kèm đối chiếu quỹ với tiền thật, chuyển tiền một chiều, tra công nợ theo tên, số dòng đã dùng.
- **Khóa**: ô công thức bị khóa (không mật khẩu), ô người dùng gõ thì mở.
- Trang "Ghi thế nào" trong file, và mục cùng tên trên trang `/cong-cu`, chỉ từng việc cụ thể theo loại hàng: nhóm nào, thu hay chi, quỹ nào. Không nêu điều luật.

## 5. Việc chưa làm và câu hỏi pháp lý (đã chuyển cho agent Nghiên cứu)

Bảy mục tra cứu, đánh số NC-047 trở đi khi làm, đã ghi ở mục "Câu hỏi cho agent Nghiên cứu" của `bien-tap.md`:

1. Thời điểm lập hóa đơn, ghi doanh thu: bán chịu, đặt cọc, hàng trả lại, hóa đơn điều chỉnh.
2. Bán lẻ, ăn uống: hóa đơn từ máy tính tiền, Bảng kê thu mua.
3. Sàn thương mại điện tử, ứng dụng giao đồ ăn: khấu trừ thuế thay, hóa đơn phí sàn, COD.
4. Bảng loại hàng và thuế suất GTGT (0%, 5%, 10%, mức giảm, không chịu thuế, tiêu thụ đặc biệt).
5. Doanh thu làm căn cứ thuế GTGT trực tiếp và thuế TNDN theo %: gồm thuế GTGT không, trừ hàng trả lại không. Tỷ lệ cho thuê tài sản, nội dung số.
6. Hàng tồn kho, hao hụt, giá xuất kho, tài sản cố định, khấu hao.
7. Mua dịch vụ của nhà cung cấp nước ngoài (quảng cáo Facebook, Google).

Việc sổ chưa làm được:

- Bốn trang S1–S4 theo mẫu vẫn để trống: cần phương pháp ghi từng cột (NC-009).
- Công nợ đầu năm của từng khách, từng nhà cung cấp (trang Thiết lập chỉ nhận một số tổng).
- Khấu hao, ngoại tệ, số lượng hàng, bù trừ công nợ, hàng ký gửi, đại lý, gia công.
- Lãi tiền gửi: sổ xếp ở "Thu khác" nên không vào bảng tỷ lệ % doanh thu.
- Chưa mở thử bằng Microsoft Excel. Công thức chỉ dùng hàm từ Excel 2007 (SUMIFS, COUNTIFS, IFERROR, SUMPRODUCT, INDEX, MATCH). Kiểm tra bằng LibreOffice.

## 6. Kiểm tra

`npm test` có hai file cho sổ:

- `tests/so-ke-toan.test.ts`: cấu trúc file, nhóm, Kiểu, danh sách chọn, khóa ô, công thức không dùng hàm mới, nguồn pháp lý, mục Ghi thế nào không trích luật.
- `tests/so-ke-toan-tinh-lai.test.ts`: điền sổ, cho LibreOffice tính lại, so với mô hình trong `tests/helpers/ledger-recalc.ts` ở cả 12 tháng và cả năm (kịch bản trong `tests/helpers/ledger-scenarios.ts`). Có năm GTGT khấu trừ, năm GTGT trực tiếp, bảng 25 lỗi cố ý, lỗi trang Thiết lập, trang Công nợ (kể cả quá 300 người) và một năm 2.900 dòng. Một số con số được tính tay ghi sẵn trong test để mô hình không phải là người phán xét duy nhất.
- Thêm Kiểu, cột, công thức mới thì thêm kịch bản và phép so tương ứng.
