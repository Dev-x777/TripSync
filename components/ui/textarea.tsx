import * as React from "react";

import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement>>(
  ({ className, ...props }, ref) => (
    <textarea
      ref={ref}
      className={cn(
        "min-h-[120px] w-full rounded-[24px] border border-tripsync-forest/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-tripsync-amber focus:ring-2 focus:ring-tripsync-amber/20",
        className,
      )}
      {...props}
    />
  ),
);

Textarea.displayName = "Textarea";
