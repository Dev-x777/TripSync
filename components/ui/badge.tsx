import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva("inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold", {
  variants: {
    variant: {
      forest: "bg-tripsync-forest/10 text-tripsync-forest",
      amber: "bg-tripsync-amber/15 text-amber-900",
      ivory: "bg-white text-tripsync-forest ring-1 ring-tripsync-forest/10",
      slate: "bg-slate-100 text-slate-700",
    },
  },
  defaultVariants: {
    variant: "forest",
  },
});

export function Badge({
  className,
  variant,
  ...props
}: React.HTMLAttributes<HTMLSpanElement> & VariantProps<typeof badgeVariants>) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
