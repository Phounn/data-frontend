import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardFooter } from "@/components/ui/card"

import { SellDialog, type SaleProduct } from "./sell-dialog"

export function SaleCard({ product }: { product: SaleProduct }) {
  return (
    <Card className="flex flex-col">
      <CardContent className="flex-1 space-y-1.5 px-3 pt-4 sm:px-6">
        <p className="line-clamp-2 font-medium">{product.description || product.name}</p>
        <Badge variant="secondary">{product.operator}</Badge>
        {product.sku && (
          <p className="font-mono text-xs text-muted-foreground">
            {product.sku}
          </p>
        )}
        <p className="text-base font-semibold">
          {Number(product.amount).toLocaleString()} {product.currency}
        </p>
      </CardContent>
      <CardFooter className="px-3 sm:px-6">
        <SellDialog product={product} />
      </CardFooter>
    </Card>
  )
}
