import { useState } from "react"
import { useQuery } from "@tanstack/react-query"

import { PageHeader } from "@/components/page-header"
import { Query } from "@/components/query"
import { Input } from "@/components/ui/input"
import {
  Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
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
        <div className="flex flex-wrap items-end gap-3">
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
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Seller</TableHead>
                      {COLUMNS.map((c) => (
                        <TableHead key={c} className="text-right capitalize">{c}</TableHead>
                      ))}
                      <TableHead className="text-right">Revenue (LAK)</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {rows.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={COLUMNS.length + 2} className="text-center text-muted-foreground">
                          No transactions in this range.
                        </TableCell>
                      </TableRow>
                    ) : (
                      rows.map((row) => (
                        <TableRow key={row.userId}>
                          <TableCell className="font-medium">{row.username}</TableCell>
                          {COLUMNS.map((c) => (
                            <TableCell key={c} className="text-right tabular-nums">{row[c]}</TableCell>
                          ))}
                          <TableCell className="text-right tabular-nums">{Number(row.revenue).toLocaleString()}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                  {rows.length > 0 ? (
                    <TableFooter>
                      <TableRow>
                        <TableCell>Total</TableCell>
                        {COLUMNS.map((c) => (
                          <TableCell key={c} className="text-right tabular-nums">
                            {rows.reduce((n, r) => n + r[c], 0)}
                          </TableCell>
                        ))}
                        <TableCell className="text-right tabular-nums">
                          {rows.reduce((n, r) => n + Number(r.revenue), 0).toLocaleString()}
                        </TableCell>
                      </TableRow>
                    </TableFooter>
                  ) : null}
                </Table>
              </div>
            )}
          </Query>
        )}
      </div>
    </>
  )
}
