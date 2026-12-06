import { Link } from "@/lib/nav"

import { cn } from "@/lib/utils"

const TABS = [
  { value: "ours", label: "Ours" },
  { value: "termdd", label: "TermDD" },
  { value: "dano1", label: "Dano1" },
] as const

export type TransactionTab = (typeof TABS)[number]["value"]

export function TransactionTabs({ tab }: { tab: TransactionTab }) {
  return (
    <div className="flex gap-2">
      {TABS.map((t) => (
        <Link
          key={t.value}
          href={`/admin/transactions?tab=${t.value}`}
          className={cn(
            "rounded-md border px-4 py-2 text-sm font-medium",
            t.value === tab
              ? "bg-primary text-primary-foreground"
              : "bg-background hover:bg-accent"
          )}
        >
          {t.label}
        </Link>
      ))}
    </div>
  )
}
