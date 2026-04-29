import { clsx, type ClassValue } from "clsx";
import { formatDistanceToNow } from "date-fns";
import { twMerge } from "tailwind-merge";

import { defaultSiteUrl } from "@/lib/auth-constants";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/['".,]/g, "")
    .replace(/&/g, "and")
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-+/g, "-");
}

export function titleFromSlug(slug: string) {
  return slug
    .split("-")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function formatCurrencyLabel(value: string) {
  const normalized = normalizeCostLabel(value);
  return normalized === "Free" ? normalized : `~ ${normalized}`;
}

export function normalizeCostLabel(value: string) {
  const normalized = value.trim();

  const map: Record<string, string> = {
    "Under $5": "Under ₹500",
    "$5–$15": "₹500–₹1,500",
    "$15–$30": "₹1,500–₹3,000",
    "$30+": "₹3,000+",
    "$5-15": "₹500-₹1,500",
    "$15-30": "₹1,500-₹3,000",
  };

  return map[normalized] || normalized.replace(/\$/g, "₹");
}

export function formatCompactNumber(value: number) {
  return new Intl.NumberFormat("en", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

export function formatRelativeTime(date: string | Date) {
  return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function buildQueryString(searchParams: Record<string, string | string[] | undefined>) {
  const params = new URLSearchParams();

  Object.entries(searchParams).forEach(([key, value]) => {
    if (!value || (Array.isArray(value) && value.length === 0)) {
      return;
    }

    if (Array.isArray(value)) {
      value.forEach((item) => params.append(key, item));
      return;
    }

    params.set(key, value);
  });

  return params.toString();
}

export function safeJsonParse<T>(value: string, fallback: T): T {
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

export function initialsFromName(name?: string | null) {
  if (!name) {
    return "TS";
  }

  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((chunk) => chunk[0]?.toUpperCase())
    .join("");
}

export function absoluteUrl(path = "") {
  return new URL(path, defaultSiteUrl).toString();
}

export function getScoreAfterApproval(currentScore: number) {
  return currentScore + 10;
}
