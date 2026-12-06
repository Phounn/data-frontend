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
import { Textarea } from "@/components/ui/textarea"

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
}

const schema = z.object({
  targetUuid: z.string().min(1, "Target UUID is required"),
  quantity: z
    .string()
    .regex(/^\d+$/, "Must be a positive integer")
    .transform((v) => parseInt(v, 10))
    .refine((n) => n >= 1, "Must be at least 1"),
  phoneNumber: z.string().optional(),
  description: z.string().optional(),
})

type FieldErrors = Partial<Record<"targetUuid" | "quantity", string>>

export function SellDialog({ product }: { product: SaleProduct }) {
  const label = useProviderLabel()
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [targetUuid, setTargetUuid] = useState("")
  const [quantity, setQuantity] = useState("1")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [description, setDescription] = useState("")
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrors({})

    const parsed = schema.safeParse({
      targetUuid,
      quantity,
      phoneNumber,
      description,
    })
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
      <DialogTrigger asChild>
        <Button size="sm" className="w-full">
          Sell
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Sell {product.name}</DialogTitle>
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
            <Field data-invalid={errors.quantity ? true : undefined}>
              <FieldLabel htmlFor="quantity">Quantity</FieldLabel>
              <Input
                id="quantity"
                inputMode="numeric"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
              {errors.quantity && <FieldError>{errors.quantity}</FieldError>}
            </Field>
            <Field>
              <FieldLabel htmlFor="phoneNumber">
                Phone number (optional)
              </FieldLabel>
              <Input
                id="phoneNumber"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="description">
                Description (optional)
              </FieldLabel>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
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
