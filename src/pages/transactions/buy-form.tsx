"use client"

import { useMemo, useState } from "react"
import { Link } from "@/lib/nav"
import { useRouter } from "@/lib/nav"
import { toast } from "sonner"
import { z } from "zod"

import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"

import { createTransactionAction } from "@/lib/actions"
import { useProviderLabel } from "@/lib/provider"

export type BuyFormProduct = {
  id: string
  name: string
  amount: string
  currency: string
  provider: "DANO1" | "TERMDD"
  upstreamProductId: number
  upstreamVariantId: number
}

const schema = z.object({
  productId: z.string().min(1, "Pick a product"),
  targetUuid: z.string().min(1, "Target UUID is required"),
  quantity: z
    .string()
    .regex(/^\d+$/, "Must be a positive integer")
    .transform((v) => parseInt(v, 10))
    .refine((n) => n >= 1, "Must be at least 1"),
  phoneNumber: z.string().optional(),
  description: z.string().optional(),
})

type FieldErrors = Partial<
  Record<"productId" | "targetUuid" | "quantity", string>
>

export function BuyForm({ products }: { products: BuyFormProduct[] }) {
  const label = useProviderLabel()
  const router = useRouter()
  const [productId, setProductId] = useState(products[0]?.id ?? "")
  const [targetUuid, setTargetUuid] = useState("")
  const [quantity, setQuantity] = useState("1")
  const [phoneNumber, setPhoneNumber] = useState("")
  const [description, setDescription] = useState("")
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitting, setSubmitting] = useState(false)

  const selected = useMemo(
    () => products.find((p) => p.id === productId),
    [products, productId]
  )

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrors({})

    const parsed = schema.safeParse({
      productId,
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
    const result = await createTransactionAction(parsed.data)
    setSubmitting(false)

    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success("Transaction submitted")
    router.push(`/admin/transactions/${result.id}`)
    router.refresh()
  }

  if (products.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No products available</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Create a product first.{" "}
            <Link
              href="/admin/products/new"
              className="underline underline-offset-4"
            >
              Create product
            </Link>
          </p>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Buy</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} noValidate>
          <FieldGroup>
            <Field data-invalid={errors.productId ? true : undefined}>
              <FieldLabel htmlFor="productId">Product</FieldLabel>
              <Select value={productId} onValueChange={setProductId}>
                <SelectTrigger id="productId">
                  <SelectValue placeholder="Pick a product" />
                </SelectTrigger>
                <SelectContent>
                  {products.map((p) => (
                    <SelectItem key={p.id} value={p.id}>
                      {p.name} ({label(p.provider)})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.productId && <FieldError>{errors.productId}</FieldError>}
            </Field>

            {selected && (
              <div className="rounded-md border bg-muted/40 p-3 text-sm">
                <div>
                  <span className="text-muted-foreground">Provider:</span>{" "}
                  {label(selected.provider)}
                </div>
                <div>
                  <span className="text-muted-foreground">Amount:</span>{" "}
                  {selected.amount} {selected.currency}
                </div>
                <div>
                  <span className="text-muted-foreground">Upstream IDs:</span>{" "}
                  product {selected.upstreamProductId}, variant{" "}
                  {selected.upstreamVariantId}
                </div>
              </div>
            )}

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

            <Field orientation="horizontal" className="max-sm:flex-col-reverse max-sm:items-stretch">
              <Button type="submit" disabled={submitting}>
                {submitting ? "Submitting..." : "Submit transaction"}
              </Button>
              <Button type="button" variant="ghost" asChild>
                <Link href="/admin/transactions">Cancel</Link>
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
