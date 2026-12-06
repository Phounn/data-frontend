import { useParams, useSearchParams } from "react-router"

import { PageHeader } from "@/components/page-header"
import { Query } from "@/components/query"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Link } from "@/lib/nav"
import { useProviderLabel } from "@/lib/provider"
import { useApi } from "@/lib/use-api"
import type { Product, Provider, Transaction } from "@/lib/types"

import { BuyForm } from "./buy-form"
import { ExternalOrders } from "./external-orders"
import { InlineStatusSelect } from "./inline-status-select"
import { StatusEditor } from "./status-editor"
import { TransactionTabs, type TransactionTab } from "./transaction-tabs"

export function TransactionsPage() {
  const [sp] = useSearchParams()
  const t = sp.get("tab")
  const tab: TransactionTab = t === "dano1" || t === "termdd" ? t : "ours"
  const n = Number(sp.get("page"))
  const page = Number.isInteger(n) && n > 0 ? n : 1

  return (
    <>
      <PageHeader title="Transactions" action={{ href: "/admin/transactions/new", label: "New transaction" }} />
      <div className="space-y-6 p-4 lg:p-6">
        <TransactionTabs tab={tab} />
        {tab === "ours" ? (
          <OurTransactions />
        ) : (
          <ExternalOrders provider={(tab === "dano1" ? "DANO1" : "TERMDD") as Provider} page={page} />
        )}
      </div>
    </>
  )
}

function OurTransactions() {
  const label = useProviderLabel()
  const q = useApi<Transaction[]>("/transactions")
  return (
    <Query q={q}>
      {(transactions) => (
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Created</TableHead>
                <TableHead>User</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Provider</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Reference</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center text-muted-foreground">No transactions yet.</TableCell>
                </TableRow>
              ) : (
                transactions.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell>{new Date(t.createdAt).toLocaleString()}</TableCell>
                    <TableCell>{t.user.username}</TableCell>
                    <TableCell>{t.product?.name ?? "—"}</TableCell>
                    <TableCell><Badge variant="secondary">{label(t.provider)}</Badge></TableCell>
                    <TableCell>{t.type}</TableCell>
                    <TableCell><InlineStatusSelect id={t.id} status={t.status} /></TableCell>
                    <TableCell>{t.amount} {t.currency}</TableCell>
                    <TableCell className="font-mono text-xs">{t.upstreamReference ?? "—"}</TableCell>
                    <TableCell className="flex justify-end gap-2">
                      <Button size="sm" variant="outline" asChild>
                        <Link href={`/admin/transactions/${t.id}`}>View</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}
    </Query>
  )
}

export function TransactionDetailPage() {
  const label = useProviderLabel()
  const { id } = useParams()
  const q = useApi<Transaction>(`/transactions/${id}`)
  return (
    <>
      <PageHeader title="Transaction" />
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 p-4 lg:p-6">
        <Query q={q}>
          {(tx) => {
            const rows: Array<[string, React.ReactNode]> = [
              ["ID", <span key="id" className="font-mono text-xs">{tx.id}</span>],
              ["Created", new Date(tx.createdAt).toLocaleString()],
              ["Updated", new Date(tx.updatedAt).toLocaleString()],
              ["User", tx.user.username],
              ["Product", tx.product?.name ?? "—"],
              ["Provider", <Badge key="p" variant="secondary">{label(tx.provider)}</Badge>],
              ["Target UUID", tx.targetUuid],
              ["Quantity", String(tx.quantity)],
              ["Phone number", tx.phoneNumber ?? "—"],
              ["Type", tx.type],
              ["Status", <StatusEditor key="s" id={tx.id} status={tx.status} hasReference={Boolean(tx.upstreamReference)} />],
              ["Amount", `${tx.amount} ${tx.currency}`],
              [
                "Upstream reference",
                tx.upstreamReference ? <span className="font-mono text-xs">{tx.upstreamReference}</span> : "—",
              ],
              ["Description", tx.description ?? "—"],
            ]
            return (
              <>
                <Card>
                  <CardHeader><CardTitle>Details</CardTitle></CardHeader>
                  <CardContent>
                    <dl className="grid grid-cols-[12rem_1fr] gap-y-2">
                      {rows.map(([label, value]) => (
                        <div key={label} className="contents">
                          <dt className="text-muted-foreground">{label}</dt>
                          <dd>{value}</dd>
                        </div>
                      ))}
                    </dl>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle>Metadata</CardTitle></CardHeader>
                  <CardContent>
                    <pre className="overflow-auto rounded-md bg-muted p-3 text-xs">
                      {JSON.stringify(tx.metadata ?? null, null, 2)}
                    </pre>
                  </CardContent>
                </Card>
              </>
            )
          }}
        </Query>
      </div>
    </>
  )
}

export function NewTransactionPage() {
  const q = useApi<Product[]>("/products")
  return (
    <>
      <PageHeader title="New transaction" />
      <div className="mx-auto w-full max-w-2xl p-4 lg:p-6">
        <Query q={q}>{(products) => <BuyForm products={products} />}</Query>
      </div>
    </>
  )
}
