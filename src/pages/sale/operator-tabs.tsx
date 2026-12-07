import { Link } from "@/lib/nav"

import { cn } from "@/lib/utils"

const OPERATORS = [
  { value: "LTC", label: "LTC" },
  { value: "UNITEL", label: "Unitel" },
] as const

export function OperatorTabs({ operator }: { operator: "LTC" | "UNITEL" }) {
  return (
    <div className="flex gap-2">
      {OPERATORS.map((o) => (
        <Link
          key={o.value}
          href={`/admin/sale?operator=${o.value}`}
          className={cn(
            "flex-1 rounded-md border px-3 py-2 text-center text-sm md:flex-none md:py-1",
            o.value === operator ? "border-primary bg-accent" : "bg-background hover:bg-accent"
          )}
        >
          {o.label}
        </Link>
      ))}
    </div>
  )
}
