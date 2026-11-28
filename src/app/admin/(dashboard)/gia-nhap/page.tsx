import type { Metadata } from "next";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { CostTable } from "./cost-table";

export const metadata: Metadata = {
  title: "Giá nhập (nội bộ)",
  robots: { index: false, follow: false },
};

export default async function CostPage() {
  await requireAdmin();

  const products = await prisma.product.findMany({
    include: { category: true, cost: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <h1 className="text-2xl font-semibold text-foreground">Giá nhập</h1>
      <p className="mt-1 text-sm text-muted">
        Thông tin nội bộ, chỉ người đăng nhập quản trị xem được. Khách xem web không thấy.
      </p>
      <CostTable
        rows={products.map((p) => ({
          id: p.id,
          name: p.name,
          category: p.category.name,
          price: p.price,
          costPrice: p.cost?.costPrice ?? null,
          note: p.cost?.note ?? "",
        }))}
      />
    </div>
  );
}
