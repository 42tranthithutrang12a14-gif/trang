"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";

export async function saveCost(productId: number, formData: FormData) {
  await requireAdmin();

  const digits = String(formData.get("costPrice") ?? "").replace(/[^\d]/g, "");
  const costPrice = digits ? Number(digits) : null;
  const note = String(formData.get("note") ?? "").trim();

  await prisma.productCost.upsert({
    where: { productId },
    update: { costPrice, note },
    create: { productId, costPrice, note },
  });

  revalidatePath("/admin/gia-nhap");
}
