// src/app/api/inventory/adjust/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { z } from "zod";

const adjustSchema = z.object({
  productId: z.string(),
  variantId: z.string().optional(),
  changeAmount: z.number().int(),
  reason: z.enum(["SALE", "RETURN", "CORRECTION", "DAMAGE", "LOSS", "RESTOCK", "POS_SYNC"]),
  notes: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session || session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const data = adjustSchema.parse(body);

    // Get current product/variant
    const product = await prisma.product.findUnique({ where: { id: data.productId } });
    if (!product) return NextResponse.json({ error: "Product not found" }, { status: 404 });

    const sku = product.sku ?? data.productId;

    await prisma.$transaction([
      // Create adjustment record
      prisma.inventoryAdjustment.create({
        data: {
          productId: data.productId,
          variantId: data.variantId ?? null,
          sku,
          changeAmount: data.changeAmount,
          reason: data.reason,
          notes: data.notes,
          userId: session.user.id,
        },
      }),
      // Update inventory
      ...(data.variantId
        ? [prisma.productVariant.update({
            where: { id: data.variantId },
            data: { inventoryQuantity: { increment: data.changeAmount } },
          })]
        : [prisma.product.update({
            where: { id: data.productId },
            data: { inventoryQuantity: { increment: data.changeAmount } },
          })]),
    ]);

    return NextResponse.json({ data: { message: "Inventory adjusted" } });
  } catch (error) {
    console.error("POST /api/inventory/adjust error:", error);
    return NextResponse.json({ error: "Failed to adjust inventory" }, { status: 500 });
  }
}
