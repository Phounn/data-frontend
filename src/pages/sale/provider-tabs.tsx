import { Link } from "@/lib/nav"

import { useProviderLabel } from "@/lib/provider"
import { cn } from "@/lib/utils"

const PROVIDERS = [
  { value: "TERMDD" },
  { value: "DANO1" },
] as const

const OPERATORS = [
  { value: "LTC", label: "LTC" },
  { value: "UNITEL", label: "Unitel" },
] as const

export function ProviderTabs({
  provider,
  operator,
}: {
  provider: "DANO1" | "TERMDD"
  operator: "LTC" | "UNITEL"
}) {
  const label = useProviderLabel()
  const href = (p: string, o: string) =>
    `/admin/sale?provider=${p}&operator=${o}`

  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">
        {PROVIDERS.map((p) => (
          <Link
            key={p.value}
            href={href(p.value, operator)}
            className={cn(
              "rounded-md border px-4 py-2 text-sm font-medium",
              p.value === provider
                ? "bg-primary text-primary-foreground"
                : "bg-background hover:bg-accent"
            )}
          >
            {label(p.value)}
          </Link>
        ))}
      </div>
      <div className="flex gap-2">
        {OPERATORS.map((o) => (
          <Link
            key={o.value}
            href={href(provider, o.value)}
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
