import * as React from "react"

import { cn } from "@/lib/utils"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "border-slate-300 file:text-foreground placeholder:text-slate-400 selection:bg-primary selection:text-primary-foreground flex h-10 w-full min-w-0 items-center justify-between rounded-xl border bg-white px-3.5 py-2 text-sm text-slate-900 shadow-xs transition-all outline-none file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 [&::-webkit-date-and-time-value]:text-left [&::-webkit-datetime-edit]:flex-1 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-calendar-picker-indicator]:opacity-60 hover:[&::-webkit-calendar-picker-indicator]:opacity-100",
        "focus-visible:border-blue-600 focus-visible:ring-2 focus-visible:ring-blue-600/20",
        "aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Input }
