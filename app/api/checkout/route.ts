import { NextResponse } from "next/server";
import Razorpay from "razorpay";

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

// POST /api/checkout — create a Razorpay order
export async function POST(request: Request) {
  try {
    const { plan } = await request.json();

    const PLANS: Record<string, { amount: number; name: string }> = {
      monthly: { amount: 19900, name: "TripSync Plus – Monthly" },   // ₹199
      yearly:  { amount: 149900, name: "TripSync Plus – Yearly" },   // ₹1,499
    };

    const selected = PLANS[plan] ?? PLANS.monthly;

    const order = await razorpay.orders.create({
      amount: selected.amount,          // paise
      currency: "INR",
      receipt: `ts_${Date.now()}_${plan}`,
      notes: { plan, product: selected.name },
    });

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId: process.env.RAZORPAY_KEY_ID,
      planName: selected.name,
    });
  } catch (error: any) {
    console.error("Razorpay order error:", error);
    return NextResponse.json({ error: error.message || "Order creation failed" }, { status: 500 });
  }
}
