"use client"

import { useState } from "react"
import { useRouter } from "@/lib/nav"
import { RefreshCwIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { refreshCatalogAction } from "@/lib/actions"

export function RefreshButton({
  provider,
  operator,
}: {
  provider: "DANO1" | "TERMDD"
  operator: "LTC" | "UNITEL"
}) {
  const router = useRouter()
  const [pending, setPending] = useState(false)

  async function onRefresh() {
    setPending(true)
    await refreshCatalogAction({ provider, operator })
    router.refresh()
    setPending(false)
  }

  return (
    <Button
      size="sm"
      variant="outline"
      onClick={onRefresh}
      disabled={pending}
    >
      <RefreshCwIcon /> {pending ? "Refreshing..." : "Refresh"}
    </Button>
  )
}
