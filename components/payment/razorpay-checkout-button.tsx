"use client";

import { useState } from "react";
import { Loader2, Sparkles, CheckCircle2, AlertCircle } from "lucide-react";

declare global {
  interface Window {
    Razorpay: any;
  }
}

type Props = {
  plan: "monthly" | "yearly";
  label?: string;
  className?: string;
};

function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.Razorpay) { resolve(true); return; }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function RazorpayCheckoutButton({ plan, label, className }: Props) {
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handlePayment() {
    setLoading(true);
    setStatus("idle");
    setMessage("");

    // 1. Load Razorpay SDK
    const sdkLoaded = await loadRazorpayScript();
    if (!sdkLoaded) {
      setStatus("error");
      setMessage("Could not load payment SDK. Check your internet connection.");
      setLoading(false);
      return;
    }

    // 2. Create order via our API
    let orderData: any;
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ plan }),
      });
      orderData = await res.json();
      if (!res.ok) throw new Error(orderData.error || "Order creation failed");
    } catch (err: any) {
      setStatus("error");
      setMessage(err.message);
      setLoading(false);
      return;
    }

    // 3. Open Razorpay checkout modal
    const options = {
      key: orderData.keyId,
      amount: orderData.amount,
      currency: orderData.currency,
      name: "TripSync",
      description: orderData.planName,
      order_id: orderData.orderId,
      image: "https://images.unsplash.com/photo-1513407030348-c983a97b98d8?auto=format&fit=crop&w=80&h=80&q=80",
      theme: { color: "#1B4332" },
      prefill: { name: "", email: "", contact: "" },
      modal: {
        ondismiss: () => { setLoading(false); },
      },
      handler: async function (response: {
        razorpay_payment_id: string;
        razorpay_order_id: string;
        razorpay_signature: string;
      }) {
        // 4. Verify payment on server
        try {
          const verifyRes = await fetch("/api/verify-payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });
          const verifyData = await verifyRes.json();
          if (verifyData.success) {
            setStatus("success");
            setMessage(`Payment verified! ID: ${response.razorpay_payment_id}`);
          } else {
            throw new Error(verifyData.error || "Verification failed");
          }
        } catch (err: any) {
          setStatus("error");
          setMessage(err.message);
        }
        setLoading(false);
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", (resp: any) => {
      setStatus("error");
      setMessage(resp.error?.description || "Payment failed.");
      setLoading(false);
    });
    rzp.open();
  }

  if (status === "success") {
    return (
      <div className="flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white">
        <CheckCircle2 className="h-4 w-4" />
        {message}
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <button
        className={
          className ||
          "group flex w-full items-center justify-center gap-2 rounded-full bg-tripsync-forest px-6 py-3 text-sm font-semibold text-tripsync-ivory transition-all hover:bg-tripsync-forest/80 hover:shadow-lg disabled:opacity-60"
        }
        disabled={loading}
        onClick={handlePayment}
      >
        {loading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <Sparkles className="h-4 w-4" />
        )}
        {label || "Get TripSync Plus"}
      </button>
      {status === "error" && (
        <div className="flex items-center gap-1.5 text-xs text-red-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{message}</span>
        </div>
      )}
    </div>
  );
}
