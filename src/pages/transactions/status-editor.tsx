"use client"

import { useState } from "react"
import { useRouter } from "@/lib/nav"
import { toast } from "sonner"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import {
  syncTransactionStatusAction,
  updateTransactionStatusAction,
} from "@/lib/actions"

const STATUSES = [
  "PENDING",
  "COMPLETED",
  "FAILED",
  "REFUNDED",
  "CANCELLED",
] as const

type Status = (typeof STATUSES)[number]

export function StatusEditor({
  id,
  status,
  hasReference,
}: {
  id: string
  status: Status
  hasReference: boolean
}) {
  const router = useRouter()
  const [value, setValue] = useState<Status>(status)
  const [saving, setSaving] = useState(false)
  const [syncing, setSyncing] = useState(false)

  async function onSave() {
    setSaving(true)
    const result = await updateTransactionStatusAction({ id, status: value })
    setSaving(false)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success(`Status set to ${result.status}`)
    router.refresh()
  }

  async function onSync() {
    setSyncing(true)
    const result = await syncTransactionStatusAction({ id })
    setSyncing(false)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    setValue(result.status)
    toast.success(`Synced from upstream: ${result.status}`)
    router.refresh()
  }

  const busy = saving || syncing

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select
        value={value}
        onValueChange={(v) => setValue(v as Status)}
        disabled={busy}
      >
        <SelectTrigger className="w-44">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {STATUSES.map((s) => (
            <SelectItem key={s} value={s}>
              {s}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button size="sm" onClick={onSave} disabled={busy || value === status}>
        {saving ? "Saving..." : "Save"}
      </Button>
      <Button
        size="sm"
        variant="outline"
        onClick={onSync}
        disabled={busy || !hasReference}
        title={
          hasReference
            ? "Look up the real status from the provider"
            : "No upstream reference to sync"
        }
      >
        {syncing ? "Syncing..." : "Sync from upstream"}
      </Button>
    </div>
  )
}
