import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-full text-sm font-semibold transition-all disabled:pointer-events-none disabled:opacity-60",
  {
    variants: {
      variant: {
        primary: "bg-tripsync-forest px-5 py-3 text-tripsync-ivory hover:bg-tripsync-moss",
        secondary: "bg-white px-5 py-3 text-tripsync-forest ring-1 ring-tripsync-forest/10 hover:bg-tripsync-ivory",
        accent: "bg-tripsync-amber px-5 py-3 text-tripsync-forest hover:brightness-95",
        ghost: "px-4 py-2 text-tripsync-forest hover:bg-tripsync-forest/5",
        outline: "px-4 py-2 ring-1 ring-tripsync-forest/15 hover:bg-white",
      },
      size: {
        sm: "h-9 px-4 text-xs",
        md: "h-11 px-5",
        lg: "h-12 px-6 text-base",
        icon: "h-11 w-11 rounded-full",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "md",
    },
  },
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, ...props }, ref) => (
  <button className={cn(buttonVariants({ variant, size }), className)} ref={ref} {...props} />
));

Button.displayName = "Button";

export { Button, buttonVariants };
