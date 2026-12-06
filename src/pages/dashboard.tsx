import { PageHeader } from "@/components/page-header"
import { Query } from "@/components/query"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table"
import { useApi } from "@/lib/use-api"
import type { PerUserSales, SalesPeriod } from "@/lib/types"

type Dashboard = {
  summary: { today: SalesPeriod; month: SalesPeriod }
  perUser: PerUserSales[]
  isSuperAdmin: boolean
}

const formatLak = (total: string) => `${Number(total).toLocaleString()} LAK`

function StatCard({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-3xl tabular-nums">{value}</CardTitle>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground">{hint}</CardContent>
    </Card>
  )
}

export default function DashboardPage() {
  const q = useApi<Dashboard>("/dashboard")
  return (
    <>
      <PageHeader title="Dashboard" />
      <Query q={q}>
        {({ summary, perUser, isSuperAdmin }) => (
          <div className="space-y-6 p-4 lg:p-6">
            <p className="text-sm text-muted-foreground">
              {isSuperAdmin ? "All sellers" : "Your sales"} · completed sales
            </p>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard label="Sales today" value={summary.today.count.toLocaleString()} hint="Completed orders today" />
              <StatCard label="Revenue today" value={formatLak(summary.today.total)} hint="Total sold today" />
              <StatCard label="Sales this month" value={summary.month.count.toLocaleString()} hint="Completed orders this month" />
              <StatCard label="Revenue this month" value={formatLak(summary.month.total)} hint="Total sold this month" />
            </div>
            {isSuperAdmin ? (
              <div className="space-y-2">
                <h2 className="text-sm font-medium">Sales by seller</h2>
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Seller</TableHead>
                        <TableHead className="text-right">Today</TableHead>
                        <TableHead className="text-right">Today (LAK)</TableHead>
                        <TableHead className="text-right">Month</TableHead>
                        <TableHead className="text-right">Month (LAK)</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {perUser.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={5} className="text-center text-muted-foreground">
                            No sales yet this month.
                          </TableCell>
                        </TableRow>
                      ) : (
                        perUser.map((row) => (
                          <TableRow key={row.userId}>
                            <TableCell>
                              <div className="font-medium">{row.username}</div>
                            </TableCell>
                            <TableCell className="text-right tabular-nums">{row.today.count}</TableCell>
                            <TableCell className="text-right tabular-nums">{Number(row.today.total).toLocaleString()}</TableCell>
                            <TableCell className="text-right tabular-nums">{row.month.count}</TableCell>
                            <TableCell className="text-right tabular-nums">{Number(row.month.total).toLocaleString()}</TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </div>
            ) : null}
          </div>
        )}
      </Query>
    </>
  )
}
