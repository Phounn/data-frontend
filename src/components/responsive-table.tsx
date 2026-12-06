import type { ReactNode } from "react"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { cn } from "@/lib/utils"

export type Column<T> = {
  header: string
  cell: (row: T) => ReactNode
  /** Right-align (numbers). */
  right?: boolean
  /** Desktop cell classes. */
  className?: string
  /** Card heading on mobile. Defaults to the first column. */
  title?: boolean
  /** Left out of the mobile card to keep it short. */
  mobileHidden?: boolean
}

/** A table from md up; a stack of cards (title, label/value rows, full-width actions) below it. */
export function ResponsiveTable<T>({
  rows,
  columns,
  rowKey,
  empty,
  actions,
  rowClassName,
}: {
  rows: T[]
  columns: Column<T>[]
  rowKey: (row: T) => string
  empty: string
  /** Buttons/links for a row; return null for none. */
  actions?: (row: T) => ReactNode
  rowClassName?: (row: T) => string | undefined
}) {
  const titleCol = columns.find((c) => c.title) ?? columns[0]
  const details = columns.filter((c) => c !== titleCol && !c.mobileHidden)

  return (
    <>
      <div className="hidden rounded-md border lg:block">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((c) => (
                <TableHead key={c.header} className={cn(c.right && "text-right")}>{c.header}</TableHead>
              ))}
              {actions ? <TableHead className="text-right">Actions</TableHead> : null}
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={columns.length + (actions ? 1 : 0)} className="text-center text-muted-foreground">
                  {empty}
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row) => (
                <TableRow key={rowKey(row)} className={rowClassName?.(row)}>
                  {columns.map((c) => (
                    <TableCell key={c.header} className={cn(c.right && "text-right tabular-nums", c.className)}>
                      {c.cell(row)}
                    </TableCell>
                  ))}
                  {actions ? (
                    <TableCell>
                      <div className="flex justify-end gap-2">{actions(row)}</div>
                    </TableCell>
                  ) : null}
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <ul className="space-y-3 lg:hidden">
        {rows.length === 0 ? (
          <li className="rounded-xl border p-6 text-center text-sm text-muted-foreground">{empty}</li>
        ) : (
          rows.map((row) => {
            const a = actions?.(row)
            return (
              <li key={rowKey(row)} className={cn("space-y-3 rounded-xl border bg-card p-4", rowClassName?.(row))}>
                <div className="break-words text-base font-medium">{titleCol.cell(row)}</div>
                <dl className="space-y-2 text-sm">
                  {details.map((c) => (
                    <div key={c.header} className="flex items-center justify-between gap-4">
                      <dt className="shrink-0 text-muted-foreground">{c.header}</dt>
                      <dd className="min-w-0 break-words text-right">{c.cell(row)}</dd>
                    </div>
                  ))}
                </dl>
                {a ? <div className="flex gap-2 border-t pt-3 *:flex-1">{a}</div> : null}
              </li>
            )
          })
        )}
      </ul>
    </>
  )
}
