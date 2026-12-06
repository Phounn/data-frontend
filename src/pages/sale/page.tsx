import { useSearchParams } from "react-router"

import { PageHeader } from "@/components/page-header"
import { Query } from "@/components/query"
import { useApi } from "@/lib/use-api"
import type { Product } from "@/lib/types"

import { ProviderTabs } from "./provider-tabs"
import { SaleCard } from "./sale-card"

export default function SalePage() {
  const [sp] = useSearchParams()
  const provider = sp.get("provider") === "DANO1" ? "DANO1" : "TERMDD"
  const operator = sp.get("operator") === "UNITEL" ? "UNITEL" : "LTC"
  const q = useApi<Product[]>(`/products?provider=${provider}&operator=${operator}`)

  return (
    <>
      <PageHeader title="Sale" />
      <div className="space-y-6 p-4 lg:p-6">
        <ProviderTabs provider={provider} operator={operator} />
        <Query q={q}>
          {(products) =>
            products.length > 0 ? (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((p) => (
                  <SaleCard key={p.id} product={p} />
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No {operator} products for this provider yet.
              </p>
            )
          }
        </Query>
      </div>
    </>
  )
}
