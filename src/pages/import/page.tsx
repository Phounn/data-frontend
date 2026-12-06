import { useSearchParams } from "react-router"

import { PageHeader } from "@/components/page-header"
import { useApi } from "@/lib/use-api"
import type { ImportableProduct } from "@/lib/types"

import { CatalogTabs } from "./catalog-tabs"
import { ProductCard } from "./product-card"
import { RefreshButton } from "./refresh-button"

type Catalog = { items: ImportableProduct[]; imported: string[] }

export default function ImportProductsPage() {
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
          <RefreshButton provider={provider} operator={operator} />
        </div>
        {q.isPending ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : q.isError ? (
          <div className="rounded-md border border-destructive/50 p-6 text-center">
            <p className="text-sm text-destructive">{q.error.message}</p>
            <p className="mt-1 text-xs text-muted-foreground">Use Refresh to retry.</p>
          </div>
        ) : q.data.items.length > 0 ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {q.data.items.map((p) => {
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
