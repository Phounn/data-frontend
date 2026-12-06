import { useState } from "react"
import { useSearchParams } from "react-router"
import { toast } from "sonner"

import { Query } from "@/components/query"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ResponsiveTable } from "@/components/responsive-table"
import { syncTransactionStatusAction } from "@/lib/actions"
import { useRouter } from "@/lib/nav"
import { useProviderLabel } from "@/lib/provider"
import { cn } from "@/lib/utils"
import { useApi } from "@/lib/use-api"
import type {
  Provider,
  TransactionStatus,
  UpstreamOrder,
} from "@/lib/types"

type Tracked = { id: string; status: TransactionStatus }

type Result = {
  orders: UpstreamOrder[]
  page: number
  lastPage: number
  total: number
  tracked: Record<string, Tracked>
}

/** Our record exists but disagrees with what the provider says. */
function mismatchOf(o: UpstreamOrder, tracked?: Tracked) {
  return tracked && o.mappedStatus && tracked.status !== o.mappedStatus
    ? tracked
    : null
}

export function ExternalOrders({
  provider,
  page,
}: {
  provider: Provider
  page: number
}) {
  const label = useProviderLabel()
  const q = useApi<Result>(
    `/transactions/external?provider=${provider}&page=${page}`
  )
  const router = useRouter()
  const [, setSp] = useSearchParams()
  const [onlyMismatch, setOnlyMismatch] = useState(false)
  const [busy, setBusy] = useState<string | null>(null) // order reference, or "all"

  const go = (p: number) =>
    setSp({ tab: provider.toLowerCase(), page: String(p) })

  async function update(ids: string[], key: string) {
    setBusy(key)
    let ok = 0
    let failed = 0
    for (const id of ids) {
      const r = await syncTransactionStatusAction({ id })
      if (r.ok) ok++
      else {
        failed++
        toast.error(r.error)
      }
    }
    setBusy(null)
    if (ok) toast.success(`Updated ${ok} transaction${ok === 1 ? "" : "s"}`)
    router.refresh()
    return failed
  }

  return (
    <Query q={q}>
      {(result) => {
        const rows = result.orders.map((o) => ({
          o,
          tracked: result.tracked[o.reference],
          diff: mismatchOf(o, result.tracked[o.reference]),
        }))
        const mismatches = rows.filter((r) => r.diff)
        const shown = onlyMismatch ? mismatches : rows

        return (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm text-muted-foreground">
                {mismatches.length > 0
                  ? `${mismatches.length} order${mismatches.length === 1 ? "" : "s"} on this page differ from our system.`
                  : "Everything tracked on this page matches the provider."}
              </p>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant={onlyMismatch ? "default" : "outline"}
                  onClick={() => setOnlyMismatch((v) => !v)}
                >
                  Only mismatches
                </Button>
                <Button
                  size="sm"
                  disabled={mismatches.length === 0 || busy !== null}
                  onClick={() =>
                    update(
                      mismatches.map((m) => m.diff!.id),
                      "all"
                    )
                  }
                >
                  {busy === "all" ? "Updating..." : "Update all"}
                </Button>
              </div>
            </div>

            <ResponsiveTable
              rows={shown}
              rowKey={({ o }) => o.reference}
              rowClassName={({ diff }) => (diff ? "bg-amber-500/10" : undefined)}
              empty={onlyMismatch ? "No mismatches." : `No ${label(provider)} orders.`}
              columns={[
                { header: "Created", cell: ({ o }) => new Date(o.createdAt).toLocaleString() },
                { header: "Reference", cell: ({ o }) => o.reference, className: "font-mono text-xs" },
                {
                  header: "Product",
                  title: true,
                  cell: ({ o }) => (
                    <>
                      {o.productName ?? "—"}
                      {o.variantName ? <span className="text-muted-foreground"> · {o.variantName}</span> : null}
                    </>
                  ),
                },
                { header: "Target", cell: ({ o }) => o.target ?? "—" },
                { header: "Qty", cell: ({ o }) => o.quantity, mobileHidden: true },
                { header: "Amount", cell: ({ o }) => o.amount ?? "—" },
                { header: "Provider status", cell: ({ o }) => <Badge variant="secondary">{o.status}</Badge> },
                {
                  header: "In our system",
                  cell: ({ tracked, diff }) =>
                    tracked ? (
                      <Badge variant={diff ? "destructive" : tracked.status === "COMPLETED" ? "default" : "secondary"}>
                        {tracked.status}
                        {diff ? " · differs" : ""}
                      </Badge>
                    ) : (
                      <Badge variant="outline">Not tracked</Badge>
                    ),
                },
              ]}
              actions={({ o, diff }) =>
                diff ? (
                  <Button size="sm" disabled={busy !== null} onClick={() => update([diff.id], o.reference)}>
                    {busy === o.reference ? "Updating..." : `Set to ${o.mappedStatus}`}
                  </Button>
                ) : null
              }
            />

            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>
                {result.total} order{result.total === 1 ? "" : "s"} · page{" "}
                {result.page} of {result.lastPage}
              </span>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={result.page <= 1}
                  onClick={() => go(result.page - 1)}
                >
                  Previous
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  disabled={result.page >= result.lastPage}
                  onClick={() => go(result.page + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          </div>
        )
      }}
    </Query>
  )
}
