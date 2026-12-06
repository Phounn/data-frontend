import { useState } from "react"
import { useQuery } from "@tanstack/react-query"

import { PageHeader } from "@/components/page-header"
import { Query } from "@/components/query"
import { Input } from "@/components/ui/input"
import { ResponsiveTable } from "@/components/responsive-table"
import { api } from "@/lib/api"

type SellerRow = {
  userId: string
  username: string
  revenue: string
  completed: number
  pending: number
  failed: number
  refunded: number
  cancelled: number
}

const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`

const COLUMNS = ["completed", "pending", "failed", "refunded", "cancelled"] as const
const TOTAL = "__total"

/** Appends a totals row so it renders as the last table row / card. */
function withTotal(rows: SellerRow[]): SellerRow[] {
  if (rows.length === 0) return rows
  const t: SellerRow = { userId: TOTAL, username: "Total", revenue: "0", completed: 0, pending: 0, failed: 0, refunded: 0, cancelled: 0 }
  let revenue = 0
  for (const r of rows) {
    for (const c of COLUMNS) t[c] += r[c]
    revenue += Number(r.revenue)
  }
  t.revenue = String(revenue)
  return [...rows, t]
}

export default function ReportsPage() {
  const now = new Date()
  const [from, setFrom] = useState(iso(new Date(now.getFullYear(), now.getMonth(), 1)))
  const [to, setTo] = useState(iso(now))

  // Local midnight bounds; `to` is inclusive in the UI, so send the start of the next day (exclusive).
  const valid = from !== "" && to !== "" && from <= to
  const start = new Date(`${from}T00:00:00`)
  const end = new Date(`${to}T00:00:00`)
  end.setDate(end.getDate() + 1)
  const path = `/reports/sellers?from=${encodeURIComponent(start.toISOString())}&to=${encodeURIComponent(end.toISOString())}`
  const q = useQuery({ queryKey: [path], queryFn: () => api<SellerRow[]>(path), enabled: valid })

  return (
    <>
      <PageHeader title="Seller report" />
      <div className="space-y-4 p-4 lg:p-6">
        <div className="grid grid-cols-2 gap-3 sm:flex sm:items-end">
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">From</span>
            <Input type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} />
          </label>
          <label className="space-y-1 text-sm">
            <span className="text-muted-foreground">To</span>
            <Input type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} />
          </label>
        </div>
        {!valid ? (
          <p className="text-sm text-destructive">Pick a valid date range.</p>
        ) : (
          <Query q={q}>
            {(rows) => (
              <ResponsiveTable
                rows={withTotal(rows)}
                rowKey={(r) => r.userId}
                rowClassName={(r) => (r.userId === TOTAL ? "bg-muted/50 font-semibold" : undefined)}
                empty="No transactions in this range."
                columns={[
                  { header: "Seller", cell: (r) => r.username, className: "font-medium" },
                  ...COLUMNS.map((c) => ({
                    header: c[0]!.toUpperCase() + c.slice(1),
                    right: true,
                    cell: (r: SellerRow) => r[c],
                  })),
                  { header: "Revenue (LAK)", right: true, cell: (r) => Number(r.revenue).toLocaleString() },
                ]}
              />
            )}
          </Query>
        )}
      </div>
    </>
  )
}
