import { useState } from "react"
import { useLocation } from "react-router"
import { HomeIcon, PlusIcon, ReceiptIcon, Settings2Icon, ShoppingCartIcon } from "lucide-react"

import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Link } from "@/lib/nav"
import { useApi } from "@/lib/use-api"
import { cn } from "@/lib/utils"
import type { Product } from "@/lib/types"
import { SellDialog, type SaleProduct } from "@/pages/sale/sell-dialog"

const TABS = [
  { name: "Home", icon: HomeIcon, path: "/admin/dashboard" },
  { name: "Sale", icon: ShoppingCartIcon, path: "/admin/sale" },
  null, // the "+" button sits here
  { name: "History", icon: ReceiptIcon, path: "/admin/transactions" },
  { name: "Settings", icon: Settings2Icon, path: "/admin/settings" },
] as const

const OPERATORS = [
  { value: "ALL", label: "All" },
  { value: "LTC", label: "LTC" },
  { value: "UNITEL", label: "Unitel" },
] as const

// Only mounted while open, so /products is fetched on first use.
function PackageList({ onPick }: { onPick: (p: SaleProduct) => void }) {
  const q = useApi<Product[]>("/products")
  const [search, setSearch] = useState("")
  const [operator, setOperator] = useState<(typeof OPERATORS)[number]["value"]>("ALL")

  const term = search.trim().toLowerCase()
  const items = (q.data ?? []).filter(
    (p) =>
      (operator === "ALL" || p.operator === operator) &&
      (!term || p.name.toLowerCase().includes(term) || p.sku?.toLowerCase().includes(term))
  )

  return (
    <div className="space-y-3">
      <Input placeholder="Search package" value={search} onChange={(e) => setSearch(e.target.value)} />
      <div className="flex gap-2">
        {OPERATORS.map((o) => (
          <button
            key={o.value}
            type="button"
            onClick={() => setOperator(o.value)}
            className={cn(
              "rounded-full border px-3 py-1 text-sm",
              o.value === operator ? "border-primary bg-accent" : "hover:bg-accent"
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
      <div className="max-h-[50svh] space-y-2 overflow-y-auto">
        {q.isPending ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : q.isError ? (
          <p className="text-sm text-destructive">{q.error.message}</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground">No packages found.</p>
        ) : (
          items.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onPick(p)}
              className="flex w-full items-center justify-between gap-3 rounded-lg border p-3 text-left active:bg-accent"
            >
              <span className="min-w-0">
                <span className="line-clamp-2 text-sm font-medium">{p.description || p.name}</span>
                <span className="text-xs text-muted-foreground">{p.operator}</span>
              </span>
              <span className="shrink-0 text-sm font-semibold">
                {Number(p.amount).toLocaleString()} {p.currency}
              </span>
            </button>
          ))
        )}
      </div>
    </div>
  )
}

/** Phone-only tab bar. The centre "+" is a shortcut to sell: pick a package, then confirm. */
export function BottomNav() {
  const { pathname } = useLocation()
  const [pickerOpen, setPickerOpen] = useState(false)
  const [picked, setPicked] = useState<SaleProduct | null>(null)

  return (
    <>
      <nav className="fixed inset-x-0 bottom-0 z-30 border-t bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <ul className="mx-auto grid h-16 max-w-md grid-cols-5 items-center">
          {TABS.map((t, i) =>
            t ? (
              <li key={t.name}>
                <Link
                  href={t.path}
                  className={cn(
                    "flex h-16 flex-col items-center justify-center gap-0.5 text-[11px]",
                    pathname.startsWith(t.path) ? "font-medium text-primary" : "text-muted-foreground"
                  )}
                >
                  <t.icon className="size-6" />
                  {t.name}
                </Link>
              </li>
            ) : (
              <li key={i} className="flex justify-center">
                <button
                  type="button"
                  aria-label="Sell a package"
                  onClick={() => setPickerOpen(true)}
                  className="-mt-7 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-4 ring-background active:scale-95"
                >
                  <PlusIcon className="size-7" />
                </button>
              </li>
            )
          )}
        </ul>
      </nav>

      <Dialog open={pickerOpen} onOpenChange={setPickerOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Choose a package</DialogTitle>
            <DialogDescription>Pick what you want to sell.</DialogDescription>
          </DialogHeader>
          <PackageList
            onPick={(p) => {
              setPickerOpen(false)
              setPicked(p)
            }}
          />
        </DialogContent>
      </Dialog>

      {picked && <SellDialog product={picked} open onOpenChange={(o) => !o && setPicked(null)} />}
    </>
  )
}
