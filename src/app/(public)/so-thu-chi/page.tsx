import type { Metadata } from "next";
import ledgerJson from "@/content/so-ke-toan.json";
import { isVisible } from "@/lib/bat-dau";
import { CONTENT_PREVIEW } from "@/lib/content/preview";
import type { LedgerSpec } from "@/lib/so-ke-toan";
import { VAT_METHOD_HELP, type LedgerCore } from "@/lib/so-thu-chi/common";
import { LedgerApp } from "./LedgerApp";

export const metadata: Metadata = {
  title: "Sổ thu chi",
  description: "Ghi tiền bán hàng, tiền chi, công nợ ngay trên điện thoại. Miễn phí, dữ liệu nằm trên máy bạn.",
};

const SPEC = ledgerJson as LedgerSpec;

export default function SoThuChiPage() {
  if (!isVisible(SPEC.status, CONTENT_PREVIEW)) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="text-base font-semibold text-foreground">Nội dung đang được kiểm duyệt</p>
      </div>
    );
  }
  const core: LedgerCore = { income_groups: SPEC.income_groups, expense_groups: SPEC.expense_groups, funds: SPEC.funds };
  return (
    <LedgerApp
      core={core}
      meta={{
        title: SPEC.title,
        draftNotice: SPEC.status !== "published" ? (SPEC.sample_notice ?? "") : "",
        methodHelp: VAT_METHOD_HELP,
        legalNotes: SPEC.legal_notes,
        fileName: SPEC.file_name,
      }}
    />
  );
}
