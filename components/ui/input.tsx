import * as React from "react";

import { cn } from "@/lib/utils";

export const Input = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full rounded-2xl border border-tripsync-forest/10 bg-white px-4 text-sm outline-none transition focus:border-tripsync-amber focus:ring-2 focus:ring-tripsync-amber/20",
        className,
      )}
      {...props}
    />
  ),
);

Input.displayName = "Input";
