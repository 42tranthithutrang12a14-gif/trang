import type { FixCode, ReviewCode } from "./common";

// What the app tells the user about a row. The Excel file uses longer texts (FIX_TEXT, REVIEW_TEXT in common.ts);
// the codes are the same, so both say the same thing.

export const FIX_FRIENDLY: Record<FixCode, string> = {
  date: "Chưa có ngày hợp lệ",
  dateOutside: "Ngày không nằm trong năm của sổ",
  group: "Chưa chọn loại",
  groupUnknown: "Loại này không còn trong danh mục",
  fundMissing: "Chưa chọn tiền nằm ở đâu",
  fundUnknown: "Nơi giữ tiền không có trong danh sách",
  both: "Dòng có cả tiền thu và tiền chi",
  notNumber: "Số tiền chưa đúng",
  negative: "Số tiền không được âm",
  vatTooBig: "Tiền thuế lớn hơn số tiền",
  debtNeedsName: "Bán chịu, mua chịu cần ghi tên người",
  debtWrongKind: "Loại này không dùng được cho ghi nợ",
  negativeBalance: "Quỹ bị âm: thiếu một khoản thu, hoặc ghi nhầm quỹ",
  duplicate: "Có thể đã ghi trùng một hóa đơn",
};

export const REVIEW_FRIENDLY: Record<ReviewCode, string> = {
  cash: "Chi tiền mặt từ 5 triệu: có thể không được tính vào chi phí và khấu trừ thuế GTGT",
  docMissing: "Chưa chọn giấy tờ đi kèm",
  docNone: "Chi không có giấy tờ: có thể không được tính vào chi phí",
  invoiceMissing: "Chọn hóa đơn nhưng chưa ghi số hóa đơn",
  revenueNoInvoice: "Bán hàng chưa ghi số hóa đơn",
  vatRate: "Thuế GTGT khác các mức thường gặp: xem lại trên hóa đơn",
  vatIgnored: "Đang tính thuế GTGT trực tiếp, số thuế ghi ở dòng này không được dùng",
  dateOrder: "Ngày sớm hơn dòng trên",
  partnerMissing: "Nên ghi tên khách hoặc người bán để theo dõi công nợ",
};

/** The reasons worth showing on a phone: the date-order hint is only about the Excel file. */
export const HIDDEN_REVIEW: ReviewCode[] = ["dateOrder"];
