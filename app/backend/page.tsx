import Link from "next/link";

import { Button } from "@/components/ui/button";

const backendFeatures = [
  {
    title: "Language",
    description: "TypeScript route handlers running inside the Next.js App Router.",
  },
  {
    title: "Hosting",
    description: "Deployed on Vercel as serverless backend endpoints.",
  },
  {
    title: "Current Demo API",
    description: "A simple health endpoint is live so the backend can be shown instantly.",
  },
];

const backendLinks = [
  {
    label: "Health Check JSON",
    href: "/api/health",
  },
  {
    label: "Cities API",
    href: "/api/cities",
  },
  {
    label: "Location Suggestions API",
    href: "/api/location-suggestions?q=mumbai&mode=any",
  },
];

export default function BackendPage() {
  return (
    <main className="min-h-screen bg-[var(--color-ivory)] px-6 py-20 text-[var(--color-slate)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-10">
        <div className="space-y-5 rounded-[2rem] border border-[rgba(27,67,50,0.12)] bg-white/85 p-8 shadow-[0_24px_80px_rgba(27,67,50,0.08)] backdrop-blur">
          <span className="inline-flex w-fit items-center rounded-full bg-[rgba(245,158,11,0.14)] px-4 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-[var(--color-forest)]">
            TripSync Backend
          </span>
          <div className="space-y-3">
            <h1 className="font-display text-4xl text-[var(--color-forest)] md:text-6xl">
              Basic backend, ready to show.
            </h1>
            <p className="max-w-3xl text-base leading-7 text-[rgba(55,65,81,0.82)] md:text-lg">
              TripSync uses a TypeScript backend built with Next.js API routes and deployed on Vercel.
              This page is a simple overview you can open in the browser while showing the project.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href="/api/health" target="_blank">
              <Button variant="accent">Open Live Health API</Button>
            </Link>
            <Link href="/" prefetch={false}>
              <Button variant="secondary">Back to Homepage</Button>
            </Link>
          </div>
        </div>

        <section className="grid gap-4 md:grid-cols-3">
          {backendFeatures.map((feature) => (
            <article
              key={feature.title}
              className="rounded-[1.75rem] border border-[rgba(27,67,50,0.12)] bg-white p-6 shadow-[0_18px_50px_rgba(27,67,50,0.06)]"
            >
              <h2 className="font-display text-2xl text-[var(--color-forest)]">{feature.title}</h2>
              <p className="mt-3 text-sm leading-7 text-[rgba(55,65,81,0.82)]">{feature.description}</p>
            </article>
          ))}
        </section>

        <section className="rounded-[2rem] border border-[rgba(27,67,50,0.12)] bg-[linear-gradient(135deg,rgba(27,67,50,0.96),rgba(15,23,42,0.94))] p-8 text-white shadow-[0_24px_80px_rgba(15,23,42,0.16)]">
          <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
            <div className="space-y-3">
              <h2 className="font-display text-3xl">Backend endpoints you can open right now</h2>
              <p className="max-w-2xl text-sm leading-7 text-white/72">
                These are simple, public demo endpoints that make it easy to show the backend working
                in the browser during a quick walkthrough.
              </p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/8 px-5 py-4 text-sm text-white/80">
              Runtime: Node.js on Vercel
            </div>
          </div>

          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {backendLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                target="_blank"
                className="rounded-[1.5rem] border border-white/12 bg-white/8 p-5 transition hover:-translate-y-1 hover:bg-white/12"
              >
                <div className="text-sm font-semibold uppercase tracking-[0.22em] text-[rgba(253,246,236,0.72)]">
                  API Link
                </div>
                <div className="mt-3 font-display text-2xl">{link.label}</div>
                <div className="mt-4 break-all text-sm text-white/68">{link.href}</div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
