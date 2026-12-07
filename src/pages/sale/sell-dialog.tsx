"use client"

import { useState } from "react"
import { useRouter } from "@/lib/nav"
import { toast } from "sonner"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

import { createTransactionAction } from "@/lib/actions"
import { useProviderLabel } from "@/lib/provider"

export type SaleProduct = {
  id: string
  name: string
  amount: string
  currency: string
  provider: "DANO1" | "TERMDD"
  operator: "LTC" | "UNITEL"
  sku: string | null
  description?: string | null
}

const schema = z.object({
  targetUuid: z.string().min(1, "Target UUID is required"),
})

type FieldErrors = Partial<Record<"targetUuid", string>>

export function SellDialog({
  product,
  open: controlledOpen,
  onOpenChange,
}: {
  product: SaleProduct
  open?: boolean // controlled mode (no trigger button), used by the bottom-nav "+" flow
  onOpenChange?: (open: boolean) => void
}) {
  const label = useProviderLabel()
  const router = useRouter()
  const [innerOpen, setInnerOpen] = useState(false)
  const open = controlledOpen ?? innerOpen
  const setOpen = onOpenChange ?? setInnerOpen
  const [targetUuid, setTargetUuid] = useState("")
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrors({})

    const parsed = schema.safeParse({ targetUuid })
    if (!parsed.success) {
      const next: FieldErrors = {}
      for (const issue of parsed.error.issues) {
        const key = issue.path[0] as keyof FieldErrors
        if (!next[key]) next[key] = issue.message
      }
      setErrors(next)
      return
    }

    setSubmitting(true)
    const result = await createTransactionAction({
      productId: product.id,
      ...parsed.data,
      quantity: 1,
    })
    setSubmitting(false)

    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success("Sale submitted")
    setOpen(false)
    router.push(`/admin/transactions/${result.id}`)
    router.refresh()
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {controlledOpen === undefined && (
        <DialogTrigger asChild>
          <Button size="sm" className="w-full">
            Sell
          </Button>
        </DialogTrigger>
      )}
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Sell {product.description || product.name}</DialogTitle>
          <DialogDescription>
            {Number(product.amount).toLocaleString()} {product.currency} ·{" "}
            {label(product.provider)} · {product.operator}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} noValidate>
          <FieldGroup>
            <Field data-invalid={errors.targetUuid ? true : undefined}>
              <FieldLabel htmlFor="targetUuid">Target UUID</FieldLabel>
              <Input
                id="targetUuid"
                value={targetUuid}
                onChange={(e) => setTargetUuid(e.target.value)}
                placeholder="e.g. 2056368825"
                required
              />
              {errors.targetUuid && (
                <FieldError>{errors.targetUuid}</FieldError>
              )}
            </Field>
          </FieldGroup>
          <DialogFooter className="mt-4">
            <Button type="submit" disabled={submitting}>
              {submitting ? "Submitting..." : "Confirm sale"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
