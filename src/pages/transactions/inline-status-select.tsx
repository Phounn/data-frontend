"use client"

import { useState, useTransition } from "react"
import { useRouter } from "@/lib/nav"
import { toast } from "sonner"

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"

import { updateTransactionStatusAction } from "@/lib/actions"

const STATUSES = [
  "PENDING",
  "COMPLETED",
  "FAILED",
  "REFUNDED",
  "CANCELLED",
] as const

type Status = (typeof STATUSES)[number]

const TRIGGER_TONE: Record<Status, string> = {
  COMPLETED: "text-emerald-600 dark:text-emerald-400",
  FAILED: "text-destructive",
  PENDING: "",
  REFUNDED: "",
  CANCELLED: "text-muted-foreground",
}

/** Status dropdown that persists immediately on change (no Save button). */
export function InlineStatusSelect({
  id,
  status,
}: {
  id: string
  status: Status
}) {
  const router = useRouter()
  const [value, setValue] = useState<Status>(status)
  const [pending, startTransition] = useTransition()

  function onChange(next: Status) {
    if (next === value) return
    const prev = value
    setValue(next) // optimistic
    startTransition(async () => {
      const result = await updateTransactionStatusAction({ id, status: next })
      if (!result.ok) {
        setValue(prev) // revert
        toast.error(result.error)
        return
      }
      toast.success(`Status set to ${result.status}`)
      router.refresh()
    })
  }

  return (
    <Select value={value} onValueChange={onChange} disabled={pending}>
      <SelectTrigger
        size="sm"
        className={cn("w-36", TRIGGER_TONE[value], pending && "opacity-60")}
      >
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
  )
}
