import Link from "next/link";
import {
  ArrowLeft,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ChevronRight,
  CreditCard,
  IndianRupee,
  Lock,
  ShieldCheck,
  Smartphone,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

export const dynamic = "force-dynamic";

const paymentMethods = [
  {
    icon: Smartphone,
    label: "UPI",
    detail: "Pay with any UPI app instantly",
    active: true,
  },
  {
    icon: CreditCard,
    label: "Cards",
    detail: "Visa, Mastercard, RuPay, Amex",
    active: false,
  },
  {
    icon: Building2,
    label: "Netbanking",
    detail: "Major Indian banks supported",
    active: false,
  },
];

export default function PaymentPage() {
  return (
    <div className="relative min-h-[calc(100vh-5rem)] overflow-hidden bg-[#eef4ff]">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(0,102,255,0.18),transparent_28%),radial-gradient(circle_at_bottom_right,rgba(31,81,255,0.14),transparent_24%)]" />
      <div className="absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-[#0f4cd7] via-[#1b62ff] to-transparent" />

      <div className="shell relative py-10 lg:py-14">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4 text-white">
            <Link className="inline-flex items-center gap-2 text-sm font-medium text-white/90 transition hover:text-white" href="/">
              <ArrowLeft className="h-4 w-4" />
              Back to TripSync
            </Link>
            <Badge className="bg-white/15 text-white ring-0 backdrop-blur" variant="ivory">
              Hosted-style checkout preview
            </Badge>
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.15fr,0.85fr]">
            <Card className="overflow-hidden border-0 bg-white/95 shadow-[0_30px_80px_rgba(11,35,95,0.2)] backdrop-blur">
              <div className="bg-gradient-to-r from-[#0d49d7] via-[#2563ff] to-[#4f7cff] px-6 py-6 text-white">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
                        <IndianRupee className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm uppercase tracking-[0.22em] text-white/70">TripSync Pay</p>
                        <h1 className="font-display text-4xl text-white">Complete your payment</h1>
                      </div>
                    </div>
                    <p className="max-w-2xl text-sm leading-7 text-white/80">
                      A Razorpay-style checkout experience for TripSync memberships, premium itineraries, or city packs. This page is visual only for now.
                    </p>
                  </div>

                  <div className="rounded-[28px] border border-white/15 bg-white/10 px-5 py-4 text-right backdrop-blur">
                    <p className="text-xs uppercase tracking-[0.22em] text-white/70">Amount payable</p>
                    <p className="mt-2 font-display text-5xl text-white">₹1,499</p>
                    <p className="mt-2 text-sm text-white/75">TripSync Premium City Pass</p>
                  </div>
                </div>
              </div>

              <CardContent className="space-y-6 p-6 lg:p-8">
                <div className="grid gap-3 md:grid-cols-3">
                  {paymentMethods.map((method) => (
                    <div
                      className={`rounded-[28px] border p-4 transition ${
                        method.active
                          ? "border-[#2563ff]/25 bg-[#2563ff]/5 shadow-[0_18px_40px_rgba(37,99,255,0.08)]"
                          : "border-slate-200 bg-white"
                      }`}
                      key={method.label}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className={`flex h-11 w-11 items-center justify-center rounded-2xl ${method.active ? "bg-[#2563ff] text-white" : "bg-slate-100 text-slate-600"}`}>
                          <method.icon className="h-5 w-5" />
                        </div>
                        {method.active ? <CheckCircle2 className="h-5 w-5 text-[#2563ff]" /> : null}
                      </div>
                      <p className="mt-4 text-lg font-semibold text-slate-900">{method.label}</p>
                      <p className="mt-1 text-sm leading-6 text-slate-500">{method.detail}</p>
                    </div>
                  ))}
                </div>

                <div className="grid gap-5 lg:grid-cols-[1fr,0.9fr]">
                  <div className="space-y-5 rounded-[30px] border border-slate-200 bg-slate-50/80 p-5">
                    <div className="space-y-1">
                      <p className="text-sm uppercase tracking-[0.22em] text-slate-500">UPI payment</p>
                      <h2 className="text-3xl text-slate-900">Pay using any UPI app</h2>
                    </div>

                    <div className="space-y-3">
                      <label className="text-sm font-medium text-slate-700">UPI ID</label>
                      <Input className="h-12 rounded-[20px] border-slate-200 bg-white" placeholder="yourname@upi" />
                    </div>

                    <div className="rounded-[24px] border border-dashed border-[#2563ff]/30 bg-white px-4 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e9f0ff] text-[#2563ff]">
                          <Smartphone className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="font-semibold text-slate-900">Scan QR or pay from UPI app</p>
                          <p className="text-sm text-slate-500">Google Pay, PhonePe, Paytm, BHIM and more</p>
                        </div>
                      </div>
                    </div>

                    <a href="https://razorpay.com" rel="noreferrer" target="_blank">
                      <Button className="h-12 w-full rounded-[20px] bg-[#2563ff] text-white hover:bg-[#174cd5]" size="lg">
                        Proceed to Pay ₹1,499
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </a>

                    <div className="flex items-center justify-center gap-2 text-xs uppercase tracking-[0.18em] text-slate-500">
                      <Lock className="h-3.5 w-3.5" />
                      Secure checkout preview
                    </div>
                  </div>

                  <div className="space-y-5 rounded-[30px] border border-slate-200 bg-white p-5">
                    <div className="space-y-1">
                      <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Alternate methods</p>
                      <h3 className="text-2xl text-slate-900">Card and bank details</h3>
                    </div>

                    <div className="space-y-3">
                      <label className="text-sm font-medium text-slate-700">Card number</label>
                      <Input className="h-12 rounded-[20px] border-slate-200 bg-slate-50" placeholder="1234 5678 9012 3456" />
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <div className="space-y-3">
                        <label className="text-sm font-medium text-slate-700">Expiry</label>
                        <Input className="h-12 rounded-[20px] border-slate-200 bg-slate-50" placeholder="MM / YY" />
                      </div>
                      <div className="space-y-3">
                        <label className="text-sm font-medium text-slate-700">CVV</label>
                        <Input className="h-12 rounded-[20px] border-slate-200 bg-slate-50" placeholder="123" />
                      </div>
                    </div>

                    <div className="space-y-3">
                      <label className="text-sm font-medium text-slate-700">Cardholder name</label>
                      <Input className="h-12 rounded-[20px] border-slate-200 bg-slate-50" placeholder="Name on card" />
                    </div>

                    <div className="rounded-[24px] bg-slate-50 p-4 text-sm text-slate-500">
                      Payment form is for design preview only. No money will be charged.
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="space-y-6">
              <Card className="border-0 bg-[#0f172a] text-white shadow-[0_30px_70px_rgba(15,23,42,0.22)]">
                <CardContent className="space-y-5 p-6">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm uppercase tracking-[0.22em] text-white/60">Order summary</p>
                      <h2 className="mt-2 text-3xl text-white">TripSync Premium</h2>
                    </div>
                    <Badge className="bg-white/10 text-white ring-0" variant="ivory">
                      1 Year
                    </Badge>
                  </div>

                  <div className="space-y-3 rounded-[28px] bg-white/5 p-4">
                    {[
                      ["Premium city itineraries", "₹999"],
                      ["Members-only hidden gems pack", "₹350"],
                      ["Convenience fee", "₹150"],
                    ].map(([label, value]) => (
                      <div className="flex items-center justify-between text-sm" key={label}>
                        <span className="text-white/75">{label}</span>
                        <span className="font-medium text-white">{value}</span>
                      </div>
                    ))}
                    <div className="my-2 h-px bg-white/10" />
                    <div className="flex items-center justify-between">
                      <span className="text-sm uppercase tracking-[0.18em] text-white/60">Total</span>
                      <span className="font-display text-4xl text-white">₹1,499</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    {[
                      "Instant access after successful payment",
                      "Protected with hosted checkout styling",
                      "No real transaction logic connected yet",
                    ].map((item) => (
                      <div className="flex items-start gap-3 text-sm text-white/75" key={item}>
                        <BadgeCheck className="mt-0.5 h-4 w-4 text-[#60a5fa]" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="border border-slate-200 bg-white/90">
                <CardContent className="space-y-5 p-6">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
                      <ShieldCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm uppercase tracking-[0.22em] text-slate-500">Trust markers</p>
                      <h3 className="text-2xl text-slate-900">Secure-style design</h3>
                    </div>
                  </div>

                  <div className="grid gap-3">
                    {[
                      "256-bit encryption style layout",
                      "UPI, cards, and netbanking visual options",
                      "Hosted checkout-inspired split screen",
                    ].map((item) => (
                      <div className="rounded-[22px] border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-600" key={item}>
                        {item}
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-3">
                    <Link href="/">
                      <Button variant="secondary">Back Home</Button>
                    </Link>
                    <Link href="/account">
                      <Button variant="outline">Go to Account</Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
