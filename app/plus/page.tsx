import {
  Sparkles,
  MapPinned,
  Globe,
  Languages,
  Zap,
  ShieldCheck,
  CheckCircle2,
  Star,
  BadgeCheck,
} from "lucide-react";
import { RazorpayCheckoutButton } from "@/components/payment/razorpay-checkout-button";

export const dynamic = "force-dynamic";

const PLUS_FEATURES = [
  {
    icon: Sparkles,
    title: "AI Itinerary Generation",
    desc: "Generate unlimited AI-curated itineraries for any city in the world.",
  },
  {
    icon: MapPinned,
    title: "Hidden Gems Unlocked",
    desc: "Access the full members-only map layer of community-verified secret spots.",
  },
  {
    icon: Globe,
    title: "Global Travel Intel",
    desc: "Live hotel, transport & weather data for every place on Earth.",
  },
  {
    icon: Languages,
    title: "Local Phrase Sheets",
    desc: "20+ language phrase guides from Tamil to Korean — with native script.",
  },
  {
    icon: Zap,
    title: "Priority Submissions",
    desc: "Your submitted places go straight to priority admin review.",
  },
  {
    icon: ShieldCheck,
    title: "No Ads, Ever",
    desc: "An entirely clean, ad-free experience across the whole platform.",
  },
];

const TESTIMONIALS = [
  {
    name: "Priya S.",
    city: "Chennai",
    text: "The Telugu and Tamil phrase sheets saved me so many awkward moments in Hyderabad!",
    stars: 5,
  },
  {
    name: "Rahul M.",
    city: "Bengaluru",
    text: "Generated my complete Santorini itinerary in 30 seconds. Absolutely worth it.",
    stars: 5,
  },
  {
    name: "Aisha K.",
    city: "Hyderabad",
    text: "The hidden gems layer in Marrakech was unlike anything I found on Google.",
    stars: 5,
  },
];

export default function PlusPage() {
  return (
    <div className="min-h-screen bg-tripsync-ivory">
      {/* Hero */}
      <div className="relative overflow-hidden bg-tripsync-forest">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(245,158,11,0.18),transparent_60%),radial-gradient(circle_at_80%_20%,rgba(253,246,236,0.06),transparent_50%)]" />
        <div className="shell relative py-20 text-center">
          <div className="mx-auto flex w-fit items-center gap-2 rounded-full border border-tripsync-amber/30 bg-tripsync-amber/10 px-4 py-2 text-sm font-medium text-tripsync-amber">
            <Sparkles className="h-4 w-4" />
            TripSync Plus
          </div>
          <h1 className="font-display mt-6 text-5xl text-tripsync-ivory md:text-6xl">
            Travel smarter.<br />
            <span className="text-tripsync-amber">Discover deeper.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-lg text-tripsync-ivory/70">
            Unlock unlimited AI itineraries, hidden gem maps, global travel intel, and local language phrase sheets for any destination in the world.
          </p>

          {/* Pricing cards */}
          <div className="mx-auto mt-12 grid max-w-2xl gap-5 sm:grid-cols-2">
            {/* Monthly */}
            <div className="rounded-[28px] border border-tripsync-ivory/10 bg-white/8 p-6 text-left backdrop-blur">
              <p className="text-xs uppercase tracking-[0.2em] text-tripsync-ivory/50">Monthly</p>
              <p className="mt-3 font-display text-5xl text-tripsync-ivory">₹199</p>
              <p className="mt-1 text-sm text-tripsync-ivory/60">per month · cancel anytime</p>
              <div className="mt-6">
                <RazorpayCheckoutButton
                  plan="monthly"
                  label="Start Monthly Plan — ₹199"
                  className="flex w-full items-center justify-center gap-2 rounded-full border border-tripsync-ivory/20 bg-white/10 px-5 py-3 text-sm font-semibold text-tripsync-ivory backdrop-blur transition hover:bg-white/20"
                />
              </div>
            </div>

            {/* Yearly — highlighted */}
            <div className="relative rounded-[28px] border border-tripsync-amber/40 bg-tripsync-amber/15 p-6 text-left backdrop-blur">
              <div className="absolute -top-3 right-5 rounded-full bg-tripsync-amber px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-tripsync-forest">
                Best value
              </div>
              <p className="text-xs uppercase tracking-[0.2em] text-tripsync-ivory/60">Yearly</p>
              <p className="mt-3 font-display text-5xl text-tripsync-ivory">₹1,499</p>
              <p className="mt-1 text-sm text-tripsync-ivory/60">
                per year ·{" "}
                <span className="text-tripsync-amber font-medium">Save ₹889</span>
              </p>
              <div className="mt-6">
                <RazorpayCheckoutButton
                  plan="yearly"
                  label="Get Plus Yearly — ₹1,499"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-tripsync-amber px-5 py-3 text-sm font-bold text-tripsync-forest transition hover:bg-tripsync-amber/80 hover:shadow-lg"
                />
              </div>
            </div>
          </div>

          <p className="mt-5 text-xs text-tripsync-ivory/40">
            Powered by Razorpay · UPI, Cards, Netbanking · Demo keys active
          </p>
        </div>
      </div>

      {/* Features grid */}
      <div className="shell py-20">
        <div className="mb-12 text-center">
          <p className="eyebrow">Everything included</p>
          <h2 className="mt-2 font-display text-4xl">What you get with Plus</h2>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {PLUS_FEATURES.map((feature) => (
            <div
              className="flex gap-4 rounded-[26px] border border-tripsync-forest/10 bg-white p-6 transition hover:border-tripsync-amber/30 hover:shadow-sm"
              key={feature.title}
            >
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-tripsync-forest/8 text-tripsync-forest">
                <feature.icon className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold text-tripsync-forest">{feature.title}</p>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{feature.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Testimonials */}
      <div className="bg-tripsync-forest/5 py-16">
        <div className="shell">
          <h2 className="mb-10 text-center font-display text-3xl">Loved by travelers</h2>
          <div className="grid gap-5 sm:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <div className="rounded-[26px] bg-white p-6 shadow-soft" key={t.name}>
                <div className="flex gap-0.5">
                  {Array.from({ length: t.stars }).map((_, i) => (
                    <Star className="h-4 w-4 fill-tripsync-amber text-tripsync-amber" key={i} />
                  ))}
                </div>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">&ldquo;{t.text}&rdquo;</p>
                <div className="mt-4 flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4 text-tripsync-forest" />
                  <p className="text-sm font-semibold text-tripsync-forest">
                    {t.name} · {t.city}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="shell py-20 text-center">
        <div className="mx-auto max-w-lg space-y-6">
          <h2 className="font-display text-4xl">Ready to explore more?</h2>
          <p className="text-muted-foreground">
            Join thousands of travelers using TripSync Plus to discover the world&apos;s hidden layers.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <RazorpayCheckoutButton plan="yearly" label="✨  Get Plus Yearly — ₹1,499" />
            <RazorpayCheckoutButton
              plan="monthly"
              label="Try Monthly — ₹199"
              className="flex items-center justify-center gap-2 rounded-full border border-tripsync-forest/20 px-6 py-3 text-sm font-semibold text-tripsync-forest transition hover:bg-tripsync-forest/5"
            />
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-muted-foreground">
            {[
              "Secure Razorpay checkout",
              "UPI • Cards • Netbanking",
              "Cancel anytime",
              "Instant activation",
            ].map((item) => (
              <span className="flex items-center gap-1.5" key={item}>
                <CheckCircle2 className="h-3.5 w-3.5 text-tripsync-forest" />
                {item}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
