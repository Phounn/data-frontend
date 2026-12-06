import { Link } from "@/lib/nav"

import { cn } from "@/lib/utils"

type Tabs = { provider: "DANO1" | "TERMDD"; operator: "LTC" | "UNITEL" }

const PROVIDERS: { value: Tabs["provider"]; label: string }[] = [
  { value: "DANO1", label: "Dano1" },
  { value: "TERMDD", label: "TermDD" },
]
const OPERATORS: { value: Tabs["operator"]; label: string }[] = [
  { value: "LTC", label: "LTC" },
  { value: "UNITEL", label: "Unitel" },
]

export function CatalogTabs({ provider, operator }: Tabs) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        {PROVIDERS.map((p) => (
          <Link
            key={p.value}
            href={`/admin/products/import?provider=${p.value}&operator=${operator}`}
            className={cn(
              "rounded-md border px-4 py-2 text-sm font-medium",
              p.value === provider
                ? "bg-primary text-primary-foreground"
                : "bg-background hover:bg-accent"
            )}
          >
            {p.label}
          </Link>
        ))}
      </div>
      <div className="flex gap-2">
        {OPERATORS.map((o) => (
          <Link
            key={o.value}
            href={`/admin/products/import?provider=${provider}&operator=${o.value}`}
            className={cn(
              "rounded-md border px-3 py-1 text-sm",
              o.value === operator
                ? "border-primary bg-accent"
                : "bg-background hover:bg-accent"
            )}
          >
            {o.label}
          </Link>
        ))}
      </div>
    </div>
  )
}
