import ledgerJson from "@/content/so-ke-toan.json";
import { isVisible } from "@/lib/bat-dau";
import { CONTENT_PREVIEW } from "@/lib/content/preview";
import type { LedgerSpec } from "@/lib/so-ke-toan";
import { parseBook } from "@/lib/so-thu-chi/book";
import { buildBookWorkbook } from "@/lib/so-thu-chi/workbook";

const SPEC = ledgerJson as LedgerSpec;
const MAX_BYTES = 3_000_000;

// Builds the Excel file from the book the app sends. The book is only read to make the file:
// nothing is stored, nothing is logged.
export async function POST(request: Request) {
  if (!isVisible(SPEC.status, CONTENT_PREVIEW)) return new Response("Không tìm thấy", { status: 404 });
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES) return new Response("Sổ quá lớn", { status: 413 });
  const raw = await request.text();
  if (raw.length > MAX_BYTES) return new Response("Sổ quá lớn", { status: 413 });
  const book = parseBook(raw, SPEC);
  if (!book) return new Response("Dữ liệu không đúng dạng sổ thu chi", { status: 400 });
  const workbook = buildBookWorkbook(SPEC, book);
  const buffer = await workbook.xlsx.writeBuffer();
  return new Response(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="${SPEC.file_name}"`,
      "Cache-Control": "no-store",
    },
  });
}
