import { useState } from "react"
import { toast } from "sonner"
import { z } from "zod"

import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { changePasswordAction } from "@/lib/actions"

const schema = z
  .object({
    currentPassword: z.string().min(1, "Enter your current password"),
    newPassword: z.string().min(8, "Password must be at least 8 characters"),
    confirm: z.string(),
  })
  .refine((v) => v.newPassword === v.confirm, { path: ["confirm"], message: "Passwords don't match" })

type Errors = Partial<Record<"currentPassword" | "newPassword" | "confirm", string>>

export default function SettingsPage() {
  const [values, setValues] = useState({ currentPassword: "", newPassword: "", confirm: "" })
  const [errors, setErrors] = useState<Errors>({})
  const [submitting, setSubmitting] = useState(false)

  const set = (k: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setValues((v) => ({ ...v, [k]: e.target.value }))

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    const parsed = schema.safeParse(values)
    if (!parsed.success) {
      const next: Errors = {}
      for (const i of parsed.error.issues) next[i.path[0] as keyof Errors] ??= i.message
      setErrors(next)
      return
    }
    setErrors({})
    setSubmitting(true)
    const result = await changePasswordAction({
      currentPassword: values.currentPassword,
      newPassword: values.newPassword,
    })
    setSubmitting(false)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success("Password changed")
    setValues({ currentPassword: "", newPassword: "", confirm: "" })
  }

  const fields = [
    ["currentPassword", "Current password", "current-password"],
    ["newPassword", "New password", "new-password"],
    ["confirm", "Confirm new password", "new-password"],
  ] as const

  return (
    <>
      <PageHeader title="Settings" />
      <div className="mx-auto w-full max-w-2xl p-4 lg:p-6">
        <Card>
          <CardHeader>
            <CardTitle>Change password</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={onSubmit} noValidate>
              <FieldGroup>
                {fields.map(([key, label, autoComplete]) => (
                  <Field key={key} data-invalid={errors[key] ? true : undefined}>
                    <FieldLabel htmlFor={key}>{label}</FieldLabel>
                    <Input
                      id={key}
                      type="password"
                      value={values[key]}
                      onChange={set(key)}
                      autoComplete={autoComplete}
                    />
                    {errors[key] && <FieldError>{errors[key]}</FieldError>}
                  </Field>
                ))}
                <Field orientation="horizontal">
                  <Button type="submit" disabled={submitting}>
                    {submitting ? "Saving..." : "Change password"}
                  </Button>
                </Field>
              </FieldGroup>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  )
}
