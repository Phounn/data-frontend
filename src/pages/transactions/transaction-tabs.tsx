import { Link } from "@/lib/nav"

import { useProviderLabel } from "@/lib/provider"
import { cn } from "@/lib/utils"

const TABS = [
  { value: "ours", label: "Ours" },
  { value: "termdd", provider: "TERMDD" },
  { value: "dano1", provider: "DANO1" },
] as const

export type TransactionTab = (typeof TABS)[number]["value"]

export function TransactionTabs({ tab }: { tab: TransactionTab }) {
  const label = useProviderLabel()
  return (
    <div className="flex gap-2">
      {TABS.map((t) => (
        <Link
          key={t.value}
          href={`/admin/transactions?tab=${t.value}`}
          className={cn(
            "flex-1 rounded-md border px-4 py-2.5 text-center text-sm font-medium md:flex-none",
            t.value === tab
              ? "bg-primary text-primary-foreground"
              : "bg-background hover:bg-accent"
          )}
        >
          {"provider" in t ? label(t.provider) : t.label}
        </Link>
      ))}
    </div>
  )
}
