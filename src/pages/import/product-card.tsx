import { Card, CardContent, CardFooter } from "@/components/ui/card"
import type { ImportableProduct } from "@/lib/types"

import { AddButton } from "./add-button"

export function ProductCard({
  product,
  alreadyImported,
}: {
  product: ImportableProduct
  alreadyImported: boolean
}) {
  return (
    <Card className="flex flex-col">
      <CardContent className="flex-1 space-y-1 pt-4">
        <p className="font-medium">{product.name}</p>
        {product.description && (
          <p className="text-sm text-muted-foreground">
            {product.description}
          </p>
        )}
        {product.sku && (
          <p className="font-mono text-xs text-muted-foreground">
            {product.sku}
          </p>
        )}
        <p className="text-sm font-semibold">
          {Number(product.amount).toLocaleString()} {product.currency}
        </p>
      </CardContent>
      <CardFooter>
        <AddButton product={product} alreadyImported={alreadyImported} />
      </CardFooter>
    </Card>
  )
}
