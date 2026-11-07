import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"
import * as React from "react"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full text-sm font-semibold transition-all duration-150 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 focus-visible:ring-offset-1 active:translate-x-[1px] active:translate-y-[1px] active:scale-[0.99]",
  {
    variants: {
      variant: {
        default:
          "bg-blue-600 text-white shadow-[2px_3px_0_0_#1e3a8a] hover:bg-blue-700 hover:shadow-none active:shadow-none",
        destructive:
          "bg-red-600 text-white shadow-[2px_3px_0_0_#991b1b] hover:bg-red-700 hover:shadow-none active:shadow-none focus-visible:ring-red-600/30",
        outline:
          "border border-slate-300 bg-white text-blue-700 shadow-none hover:bg-slate-50 hover:border-slate-400 active:bg-slate-100",
        secondary:
          "bg-blue-50 text-blue-700 border border-blue-200/60 shadow-none hover:bg-blue-100/80 hover:text-blue-800",
        ghost: "text-slate-600 hover:bg-slate-100/80 hover:text-slate-900 shadow-none",
        link: "text-blue-700 underline-offset-4 hover:underline shadow-none",
      },
      size: {
        default: "h-9 px-5 py-2 has-[>svg]:px-4",
        sm: "h-8 px-4 text-xs has-[>svg]:px-3",
        lg: "h-11 px-7 text-sm has-[>svg]:px-5",
        icon: "size-9 rounded-full",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
