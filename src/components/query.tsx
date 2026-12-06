import type { ReactNode } from "react"
import type { UseQueryResult } from "@tanstack/react-query"

export function Query<T>({
  q,
  children,
}: {
  q: UseQueryResult<T>
  children: (data: T) => ReactNode
}) {
  if (q.isPending) {
    return <p className="p-4 text-sm text-muted-foreground lg:p-6">Loading…</p>
  }
  if (q.isError) {
    return (
      <div className="m-4 rounded-md border border-destructive/50 bg-destructive/5 p-4 text-sm text-destructive lg:m-6">
        {q.error.message}
      </div>
    )
  }
  return <>{children(q.data)}</>
}
