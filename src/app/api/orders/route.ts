// src/app/api/orders/route.ts
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { generateOrderNumber } from "@/lib/utils";
import { auth } from "@/lib/auth";
import { z } from "zod";

const createOrderSchema = z.object({
  email: z.string().email(),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  phone: z.string().optional(),
  shippingAddress: z.object({
    line1: z.string().min(1),
    line2: z.string().optional(),
    city: z.string().min(1),
    state: z.string().min(1),
    postalCode: z.string().min(1),
    country: z.string().min(1),
  }),
  billingAddress: z.object({
    line1: z.string().min(1),
    line2: z.string().optional(),
    city: z.string().min(1),
    state: z.string().min(1),
    postalCode: z.string().min(1),
    country: z.string().min(1),
  }),
  shippingMethodId: z.string(),
  items: z.array(z.object({
    productId: z.string(),
    variantId: z.string().optional(),
    quantity: z.number().int().positive(),
  })),
  promoCode: z.string().optional(),
  paymentIntentId: z.string(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    const body = await req.json();
    const data = createOrderSchema.parse(body);

    // Fetch products for pricing
    const productIds = data.items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      include: { images: { take: 1 }, variants: true },
    });

    // Calculate totals
    let subtotal = 0;
    const orderItems = data.items.map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) throw new Error(`Product ${item.productId} not found`);

      const variant = item.variantId
        ? product.variants.find((v) => v.id === item.variantId)
        : null;

      const unitPrice = Number(variant?.priceOverride ?? product.price);
      const lineTotal = unitPrice * item.quantity;
      subtotal += lineTotal;

      return {
        productId: item.productId,
        variantId: item.variantId ?? null,
        name: product.name,
        sku: variant?.sku ?? product.sku ?? product.id,
        quantity: item.quantity,
        unitPrice,
        lineTotal,
        imageUrl: product.images[0]?.url ?? null,
        optionsJson: variant ? (variant.optionsJson as Record<string, string>) : null,
      };
    });

    // Fetch shipping method
    const shippingMethod = await prisma.shippingMethod.findUnique({
      where: { id: data.shippingMethodId },
    });
    const shippingCost = Number(shippingMethod?.price ?? 0);

    // Promo
    let discountAmount = 0;
    let promotion = null;
    if (data.promoCode) {
      promotion = await prisma.promotion.findUnique({ where: { code: data.promoCode } });
      if (promotion && promotion.status === "ACTIVE") {
        if (promotion.type === "PERCENTAGE") {
          discountAmount = subtotal * (Number(promotion.value) / 100);
        } else if (promotion.type === "FIXED_AMOUNT") {
          discountAmount = Math.min(subtotal, Number(promotion.value));
        } else if (promotion.type === "FREE_SHIPPING") {
          discountAmount = shippingCost;
        }
      }
    }

    const taxRate = 0.08; // 8% — in production this should be calculated properly
    const taxableAmount = subtotal - discountAmount;
    const tax = taxableAmount * taxRate;
    const total = taxableAmount + tax + shippingCost - (promotion?.type === "FREE_SHIPPING" ? shippingCost : 0);

    // Create order in transaction
    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          orderNumber: generateOrderNumber(),
          userId: session?.user.id ?? null,
          guestEmail: session ? null : data.email,
          status: "CONFIRMED",
          paymentStatus: "PAID",
          subtotal,
          discountAmount,
          tax,
          shippingCost,
          total,
          promotionId: promotion?.id ?? null,
          promoCode: data.promoCode,
          items: { create: orderItems },
          addresses: {
            create: [
              {
                type: "SHIPPING",
                firstName: data.firstName,
                lastName: data.lastName,
                phone: data.phone,
                ...data.shippingAddress,
              },
              {
                type: "BILLING",
                firstName: data.firstName,
                lastName: data.lastName,
                ...data.billingAddress,
              },
            ],
          },
          payments: {
            create: {
              transactionId: data.paymentIntentId,
              amount: total,
              status: "PAID",
              provider: "stripe",
            },
          },
        },
      });

      // Decrement inventory
      for (const item of orderItems) {
        if (item.variantId) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { inventoryQuantity: { decrement: item.quantity } },
          });
        } else {
          await tx.product.update({
            where: { id: item.productId },
            data: { inventoryQuantity: { decrement: item.quantity } },
          });
        }

        await tx.inventoryAdjustment.create({
          data: {
            productId: item.productId,
            variantId: item.variantId ?? null,
            sku: item.sku,
            changeAmount: -item.quantity,
            reason: "SALE",
            userId: session?.user.id ?? "system",
            notes: `Order ${newOrder.orderNumber}`,
          },
        });
      }

      // Update promotion usage
      if (promotion) {
        await tx.promotion.update({
          where: { id: promotion.id },
          data: { usageCount: { increment: 1 } },
        });
      }

      return newOrder;
    });

    return NextResponse.json({ data: order }, { status: 201 });
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
