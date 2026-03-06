// src/app/api/checkout/payment-intent/route.ts
import { NextRequest, NextResponse } from "next/server";
import { createPaymentIntent } from "@/lib/stripe";
import { z } from "zod";

const schema = z.object({
  amount: z.number().positive(),
  currency: z.string().default("usd"),
  orderId: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { amount, currency, orderId } = schema.parse(body);

    const paymentIntent = await createPaymentIntent(amount, currency, {
      ...(orderId ? { orderId } : {}),
    });

    return NextResponse.json({
      clientSecret: paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
    });
  } catch (error) {
    console.error("Payment intent error:", error);
    return NextResponse.json({ error: "Failed to create payment intent" }, { status: 500 });
  }
}
