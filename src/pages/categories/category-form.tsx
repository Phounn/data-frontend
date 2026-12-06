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
  createCategoryAction,
  updateCategoryAction,
} from "@/lib/actions"

const schema = z.object({
  name: z.string().min(1, "Name is required"),
})

export type CategoryFormProps = {
  mode: "create" | "edit"
  initial?: { id: string; name: string }
}

export function CategoryForm({ mode, initial }: CategoryFormProps) {
  const router = useRouter()
  const [name, setName] = useState(initial?.name ?? "")
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)

    const parsed = schema.safeParse({ name })
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Invalid input")
      return
    }

    setSubmitting(true)
    const result =
      mode === "create"
        ? await createCategoryAction(parsed.data)
        : await updateCategoryAction(initial!.id, parsed.data)
    setSubmitting(false)

    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success(mode === "create" ? "Category created" : "Category updated")
    router.push("/admin/categories")
    router.refresh()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {mode === "create" ? "Create category" : "Edit category"}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} noValidate>
          <FieldGroup>
            <Field data-invalid={error ? true : undefined}>
              <FieldLabel htmlFor="name">Name</FieldLabel>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
              {error && <FieldError>{error}</FieldError>}
            </Field>
            <Field orientation="horizontal" className="max-sm:flex-col-reverse max-sm:items-stretch">
              <Button type="submit" disabled={submitting}>
                {submitting
                  ? "Saving..."
                  : mode === "create"
                    ? "Create category"
                    : "Save changes"}
              </Button>
              <Button type="button" variant="ghost" asChild>
                <Link href="/admin/categories">Cancel</Link>
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
