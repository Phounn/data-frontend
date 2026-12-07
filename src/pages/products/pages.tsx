import { useParams } from "react-router"

import { PageHeader } from "@/components/page-header"
import { Query } from "@/components/query"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ResponsiveTable } from "@/components/responsive-table"
import { Link } from "@/lib/nav"
import { useApi } from "@/lib/use-api"
import type { Category, Product } from "@/lib/types"

import { DeleteProductButton } from "./delete-product-button"
import { ProductForm } from "./product-form"

export function ProductsPage() {
  const q = useApi<Product[]>("/products")
  return (
    <>
      <PageHeader title="Products" action={{ href: "/admin/products/new", label: "New product" }} />
      <div className="p-4 lg:p-6">
        <Query q={q}>
          {(products) => (
            <ResponsiveTable
              rows={products}
              rowKey={(p) => p.id}
              empty="No products yet."
              columns={[
                { header: "Name", cell: (p) => <span className="font-medium">{p.name}</span> },
                { header: "Category", cell: (p) => p.category?.name },
                { header: "Provider", cell: (p) => <Badge variant="secondary">{p.provider}</Badge> },
                { header: "Operator", cell: (p) => <Badge variant="outline">{p.operator}</Badge> },
                { header: "Amount", cell: (p) => `${p.amount} ${p.currency}`, className: "tabular-nums" },
                { header: "Created", cell: (p) => new Date(p.createdAt).toLocaleDateString(), mobileHidden: true },
              ]}
              actions={(p) => (
                <>
                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/admin/products/${p.id}/edit`}>Edit</Link>
                  </Button>
                  <DeleteProductButton productId={p.id} productName={p.name} />
                </>
              )}
            />
          )}
        </Query>
      </div>
    </>
  )
}

export function NewProductPage() {
  const q = useApi<Category[]>("/categories")
  return (
    <>
      <PageHeader title="New product" />
      <div className="mx-auto w-full max-w-2xl p-4 lg:p-6">
        <Query q={q}>{(cs) => <ProductForm mode="create" categories={cs} />}</Query>
      </div>
    </>
  )
}

export function EditProductPage() {
  const { id } = useParams()
  const product = useApi<Product>(`/products/${id}`)
  const cats = useApi<Category[]>("/categories")
  return (
    <>
      <PageHeader title="Edit product" />
      <div className="mx-auto w-full max-w-2xl p-4 lg:p-6">
        <Query q={product}>
          {(p) => (
            <Query q={cats}>
              {(cs) => (
                <ProductForm
                  mode="edit"
                  categories={cs}
                  initial={{
                    id: p.id,
                    name: p.name,
                    amount: p.amount,
                    currency: p.currency,
                    categoryId: p.categoryId,
                    provider: p.provider,
                    operator: p.operator,
                    upstreamProductId: p.upstreamProductId,
                    upstreamVariantId: p.upstreamVariantId,
                  }}
                />
              )}
            </Query>
          )}
        </Query>
      </div>
    </>
  )
}
