import { useSearchParams } from "react-router"

import { Query } from "@/components/query"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useApi } from "@/lib/use-api"
import type { Provider, TransactionStatus, UpstreamOrder } from "@/lib/types"

type Result = {
  orders: UpstreamOrder[]
  page: number
  lastPage: number
  total: number
  tracked: Record<string, TransactionStatus>
}

export function ExternalOrders({ provider, page }: { provider: Provider; page: number }) {
  const q = useApi<Result>(`/transactions/external?provider=${provider}&page=${page}`)
  const [, setSp] = useSearchParams()
  const go = (p: number) => setSp({ tab: provider.toLowerCase(), page: String(p) })

  return (
    <Query q={q}>
      {(result) => (
        <div className="space-y-3">
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Created</TableHead>
                  <TableHead>Reference</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead>Qty</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Upstream status</TableHead>
                  <TableHead>In our system</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.orders.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground">No {provider} orders.</TableCell>
                  </TableRow>
                ) : (
                  result.orders.map((o) => {
                    const ours = result.tracked[o.reference]
                    return (
                      <TableRow key={o.reference}>
                        <TableCell>{new Date(o.createdAt).toLocaleString()}</TableCell>
                        <TableCell className="font-mono text-xs">{o.reference}</TableCell>
                        <TableCell>
                          {o.productName ?? "—"}
                          {o.variantName ? <span className="text-muted-foreground"> · {o.variantName}</span> : null}
                        </TableCell>
                        <TableCell>{o.target ?? "—"}</TableCell>
                        <TableCell>{o.quantity}</TableCell>
                        <TableCell>{o.amount ?? "—"}</TableCell>
                        <TableCell><Badge variant="secondary">{o.status}</Badge></TableCell>
                        <TableCell>
                          {ours ? (
                            <Badge variant={ours === "COMPLETED" ? "default" : ours === "FAILED" ? "destructive" : "secondary"}>
                              Tracked · {ours}
                            </Badge>
                          ) : (
                            <Badge variant="outline">Not tracked</Badge>
                          )}
                        </TableCell>
                      </TableRow>
                    )
                  })
                )}
              </TableBody>
            </Table>
          </div>
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              {result.total} order{result.total === 1 ? "" : "s"} · page {result.page} of {result.lastPage}
            </span>
            <div className="flex gap-2">
              <Button size="sm" variant="outline" disabled={result.page <= 1} onClick={() => go(result.page - 1)}>Previous</Button>
              <Button size="sm" variant="outline" disabled={result.page >= result.lastPage} onClick={() => go(result.page + 1)}>Next</Button>
            </div>
          </div>
        </div>
      )}
    </Query>
  )
}
