import { useParams } from "react-router"

import { PageHeader } from "@/components/page-header"
import { Query } from "@/components/query"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Provider</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Currency</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {products.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center text-muted-foreground">No products yet.</TableCell>
                    </TableRow>
                  ) : (
                    products.map((p) => (
                      <TableRow key={p.id}>
                        <TableCell className="font-medium">{p.name}</TableCell>
                        <TableCell>{p.category?.name}</TableCell>
                        <TableCell><Badge variant="secondary">{p.provider}</Badge></TableCell>
                        <TableCell>{p.amount}</TableCell>
                        <TableCell>{p.currency}</TableCell>
                        <TableCell>{new Date(p.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell className="flex justify-end gap-2">
                          <Button size="sm" variant="outline" asChild>
                            <Link href={`/admin/products/${p.id}/edit`}>Edit</Link>
                          </Button>
                          <DeleteProductButton productId={p.id} productName={p.name} />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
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
