import { useState } from "react"
import { useSearchParams } from "react-router"

import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { useApi } from "@/lib/use-api"
import type { ImportableProduct, Product } from "@/lib/types"
import { DeleteProductButton } from "@/pages/products/delete-product-button"

import { CatalogTabs } from "./catalog-tabs"
import { ProductCard } from "./product-card"
import { RefreshButton } from "./refresh-button"

type Catalog = { items: ImportableProduct[]; imported: string[]; stale: Product[] }
type Sort = "default" | "asc" | "desc"

export default function ImportProductsPage() {
  const [sort, setSort] = useState<Sort>("default")
  const [sp] = useSearchParams()
  const provider = sp.get("provider") === "TERMDD" ? "TERMDD" : "DANO1"
  const operator = sp.get("operator") === "UNITEL" ? "UNITEL" : "LTC"
  const q = useApi<Catalog>(`/products/import/catalog?provider=${provider}&operator=${operator}`)

  return (
    <>
      <PageHeader title="Import products" />
      <div className="space-y-6 p-4 lg:p-6">
        <div className="flex items-start justify-between gap-4">
          <CatalogTabs provider={provider} operator={operator} />
          <div className="flex flex-wrap justify-end gap-2">
            {(
              [
                ["asc", "Price: low → high"],
                ["desc", "Price: high → low"],
              ] as const
            ).map(([value, label]) => (
              <Button
                key={value}
                size="sm"
                variant={sort === value ? "default" : "outline"}
                onClick={() => setSort(sort === value ? "default" : value)}
              >
                {label}
              </Button>
            ))}
            <RefreshButton provider={provider} operator={operator} />
          </div>
        </div>
        {q.data && q.data.stale.length > 0 && (
          <div className="space-y-2 rounded-md border border-destructive/50 p-4">
            <p className="text-sm font-medium">No longer offered by the provider</p>
            <p className="text-xs text-muted-foreground">
              These products are in our system but missing from the provider&apos;s catalog (ids may have changed).
            </p>
            {q.data.stale.map((p) => (
              <div key={p.id} className="flex items-center justify-between gap-3 text-sm">
                <span>
                  {p.name} · {Number(p.amount).toLocaleString()} {p.currency}
                </span>
                <DeleteProductButton productId={p.id} productName={p.name} />
              </div>
            ))}
          </div>
        )}
        {q.isPending ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : q.isError ? (
          <div className="rounded-md border border-destructive/50 p-6 text-center">
            <p className="text-sm text-destructive">{q.error.message}</p>
            <p className="mt-1 text-xs text-muted-foreground">Use Refresh to retry.</p>
          </div>
        ) : q.data.items.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {(sort === "default"
              ? q.data.items
              : [...q.data.items].sort((a, b) => (sort === "asc" ? 1 : -1) * (Number(a.amount) - Number(b.amount)))
            ).map((p) => {
              const key = `${p.upstreamProductId}:${p.upstreamVariantId}`
              return (
                <ProductCard key={key} product={p} alreadyImported={q.data.imported.includes(key)} />
              )
            })}
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">No active packages found for this selection.</p>
        )}
      </div>
    </>
  )
}
