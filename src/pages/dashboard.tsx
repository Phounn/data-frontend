import { PageHeader } from "@/components/page-header"
import { Query } from "@/components/query"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { ResponsiveTable } from "@/components/responsive-table"
import { useApi } from "@/lib/use-api"
import type { PerUserSales, SalesPeriod } from "@/lib/types"

type Dashboard = {
  summary: { today: SalesPeriod; month: SalesPeriod }
  perUser: PerUserSales[]
  isAdmin: boolean
}

const formatLak = (total: string) => `${Number(total).toLocaleString()} LAK`

function StatCard({ label, value, hint }: { label: string; value: string; hint: string }) {
  return (
    <Card>
      <CardHeader>
        <CardDescription>{label}</CardDescription>
        <CardTitle className="text-xl tabular-nums sm:text-3xl">{value}</CardTitle>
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
        {({ summary, perUser, isAdmin }) => (
          <div className="space-y-6 p-4 lg:p-6">
            <p className="text-sm text-muted-foreground">
              {isAdmin ? "All sellers" : "Your sales"} · completed sales
            </p>
            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
              <StatCard label="Sales today" value={summary.today.count.toLocaleString()} hint="Completed orders today" />
              <StatCard label="Revenue today" value={formatLak(summary.today.total)} hint="Total sold today" />
              <StatCard label="Sales this month" value={summary.month.count.toLocaleString()} hint="Completed orders this month" />
              <StatCard label="Revenue this month" value={formatLak(summary.month.total)} hint="Total sold this month" />
            </div>
            {isAdmin ? (
              <div className="space-y-2">
                <h2 className="text-sm font-medium">Sales by seller</h2>
                <ResponsiveTable
                  rows={perUser}
                  rowKey={(r) => r.userId}
                  empty="No sales yet this month."
                  columns={[
                    { header: "Seller", cell: (r) => <span className="font-medium">{r.username}</span> },
                    { header: "Today", right: true, cell: (r) => r.today.count },
                    { header: "Today (LAK)", right: true, cell: (r) => Number(r.today.total).toLocaleString() },
                    { header: "Month", right: true, cell: (r) => r.month.count },
                    { header: "Month (LAK)", right: true, cell: (r) => Number(r.month.total).toLocaleString() },
                  ]}
                />
              </div>
            ) : null}
          </div>
        )}
      </Query>
    </>
  )
}
