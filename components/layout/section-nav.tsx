"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/utils";

export function SectionNav({ links }: { links: { href: string; label: string }[] }) {
  const pathname = usePathname();

  return (
    <div className="glass-card flex flex-wrap gap-2 p-2">
      {links.map((link) => (
        <Link
          className={cn(
            "rounded-full px-4 py-2 text-sm font-medium text-tripsync-forest transition hover:bg-tripsync-forest/5",
            pathname === link.href && "bg-tripsync-forest text-tripsync-ivory hover:bg-tripsync-forest",
          )}
          href={link.href}
          key={link.href}
        >
          {link.label}
        </Link>
      ))}
    </div>
  );
}
