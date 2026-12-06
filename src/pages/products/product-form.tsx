"use client"

import { useState } from "react"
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

import {
  createProductAction,
  updateProductAction,
} from "@/lib/actions"

const schema = z.object({
  name: z.string().min(1, "Name is required"),
  amount: z
    .string()
    .min(1, "Amount is required")
    .regex(/^\d+(\.\d{1,2})?$/, "Up to 2 decimals"),
  currency: z.string().length(3, "3-letter code"),
  categoryId: z.string().min(1, "Pick a category"),
  provider: z.enum(["DANO1", "TERMDD"]),
  operator: z.enum(["LTC", "UNITEL"]),
  upstreamProductId: z
    .string()
    .min(1, "Required")
    .regex(/^\d+$/, "Must be an integer"),
  upstreamVariantId: z
    .string()
    .min(1, "Required")
    .regex(/^\d+$/, "Must be an integer"),
})

type FieldErrors = Partial<
  Record<
    | "name"
    | "amount"
    | "currency"
    | "categoryId"
    | "provider"
    | "operator"
    | "upstreamProductId"
    | "upstreamVariantId",
    string
  >
>

export type ProductFormCategory = { id: string; name: string }

export type ProductFormProps = {
  mode: "create" | "edit"
  categories: ProductFormCategory[]
  initial?: {
    id: string
    name: string
    amount: string
    currency: string
    categoryId: string
    provider: "DANO1" | "TERMDD"
    operator: "LTC" | "UNITEL"
    upstreamProductId: number
    upstreamVariantId: number
  }
}

export function ProductForm({ mode, categories, initial }: ProductFormProps) {
  const router = useRouter()
  const [name, setName] = useState(initial?.name ?? "")
  const [amount, setAmount] = useState(initial?.amount ?? "")
  const [currency, setCurrency] = useState(initial?.currency ?? "LAK")
  const [categoryId, setCategoryId] = useState(
    initial?.categoryId ?? categories[0]?.id ?? ""
  )
  const [provider, setProvider] = useState<"DANO1" | "TERMDD">(
    initial?.provider ?? "DANO1"
  )
  const [operator, setOperator] = useState<"LTC" | "UNITEL">(
    initial?.operator ?? "LTC"
  )
  const [upstreamProductId, setUpstreamProductId] = useState(
    initial?.upstreamProductId.toString() ?? ""
  )
  const [upstreamVariantId, setUpstreamVariantId] = useState(
    initial?.upstreamVariantId.toString() ?? ""
  )
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrors({})

    const parsed = schema.safeParse({
      name,
      amount,
      currency,
      categoryId,
      provider,
      operator,
      upstreamProductId,
      upstreamVariantId,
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

    const payload = {
      name: parsed.data.name,
      amount: parsed.data.amount,
      currency: parsed.data.currency,
      categoryId: parsed.data.categoryId,
      provider: parsed.data.provider,
      operator: parsed.data.operator,
      upstreamProductId: parseInt(parsed.data.upstreamProductId, 10),
      upstreamVariantId: parseInt(parsed.data.upstreamVariantId, 10),
    }

    setSubmitting(true)
    const result =
      mode === "create"
        ? await createProductAction(payload)
        : await updateProductAction(initial!.id, payload)
    setSubmitting(false)

    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success(mode === "create" ? "Product created" : "Product updated")
    router.push("/admin/products")
    router.refresh()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {mode === "create" ? "Create product" : "Edit product"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} noValidate>
          <FieldGroup>
            <Field data-invalid={errors.name ? true : undefined}>
              <FieldLabel htmlFor="name">Name</FieldLabel>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              {errors.name && <FieldError>{errors.name}</FieldError>}
            </Field>
            <Field data-invalid={errors.amount ? true : undefined}>
              <FieldLabel htmlFor="amount">Amount</FieldLabel>
              <Input
                id="amount"
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
              {errors.amount && <FieldError>{errors.amount}</FieldError>}
            </Field>
            <Field data-invalid={errors.currency ? true : undefined}>
              <FieldLabel htmlFor="currency">Currency</FieldLabel>
              <Input
                id="currency"
                value={currency}
                onChange={(e) =>
                  setCurrency(e.target.value.toUpperCase().slice(0, 3))
                }
                maxLength={3}
                required
              />
              {errors.currency && <FieldError>{errors.currency}</FieldError>}
            </Field>
            <Field data-invalid={errors.categoryId ? true : undefined}>
              <FieldLabel htmlFor="categoryId">Category</FieldLabel>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger id="categoryId">
                  <SelectValue placeholder="Pick a category" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.categoryId && (
                <FieldError>{errors.categoryId}</FieldError>
              )}
            </Field>
            <Field data-invalid={errors.provider ? true : undefined}>
              <FieldLabel htmlFor="provider">Provider</FieldLabel>
              <Select
                value={provider}
                onValueChange={(v) => setProvider(v as "DANO1" | "TERMDD")}
              >
                <SelectTrigger id="provider">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DANO1">Dano1</SelectItem>
                  <SelectItem value="TERMDD">TermDD</SelectItem>
                </SelectContent>
              </Select>
              {errors.provider && <FieldError>{errors.provider}</FieldError>}
            </Field>
            <Field data-invalid={errors.operator ? true : undefined}>
              <FieldLabel htmlFor="operator">Operator</FieldLabel>
              <Select
                value={operator}
                onValueChange={(v) => setOperator(v as "LTC" | "UNITEL")}
              >
                <SelectTrigger id="operator">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="LTC">LTC</SelectItem>
                  <SelectItem value="UNITEL">Unitel</SelectItem>
                </SelectContent>
              </Select>
              {errors.operator && <FieldError>{errors.operator}</FieldError>}
            </Field>
            <Field data-invalid={errors.upstreamProductId ? true : undefined}>
              <FieldLabel htmlFor="upstreamProductId">
                Upstream product ID
              </FieldLabel>
              <Input
                id="upstreamProductId"
                inputMode="numeric"
                value={upstreamProductId}
                onChange={(e) => setUpstreamProductId(e.target.value)}
                required
              />
              {errors.upstreamProductId && (
                <FieldError>{errors.upstreamProductId}</FieldError>
              )}
            </Field>
            <Field data-invalid={errors.upstreamVariantId ? true : undefined}>
              <FieldLabel htmlFor="upstreamVariantId">
                Upstream variant ID
              </FieldLabel>
              <Input
                id="upstreamVariantId"
                inputMode="numeric"
                value={upstreamVariantId}
                onChange={(e) => setUpstreamVariantId(e.target.value)}
                required
              />
              {errors.upstreamVariantId && (
                <FieldError>{errors.upstreamVariantId}</FieldError>
              )}
            </Field>
            <Field orientation="horizontal" className="max-sm:flex-col-reverse max-sm:items-stretch">
              <Button type="submit" disabled={submitting}>
                {submitting
                  ? "Saving..."
                  : mode === "create"
                    ? "Create product"
                    : "Save changes"}
              </Button>
              <Button type="button" variant="ghost" asChild>
                <Link href="/admin/products">Cancel</Link>
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
