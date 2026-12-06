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

import { createUserAction, updateUserAction } from "@/lib/actions"
import type { Role } from "@/lib/types"

const ROLES: Role[] = ["ADMIN", "SELLER"]

export type UserFormProps = {
  mode: "create" | "edit"
  initial?: {
    id: string
    username: string
    role: Role
  }
}

const baseSchema = z.object({
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(32, "Username is too long")
    .regex(/^[a-z0-9_.-]+$/, "Use lowercase letters, numbers, . _ -"),
  role: z.enum(["ADMIN", "SELLER"]),
})

const createSchema = baseSchema.extend({
  password: z.string().min(8, "Password must be at least 8 characters"),
})

type FieldErrors = Partial<Record<"username" | "password" | "role", string>>

export function UserForm({ mode, initial }: UserFormProps) {
  const router = useRouter()
  const [username, setUsername] = useState(initial?.username ?? "")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState<Role>(initial?.role ?? "SELLER")
  const [errors, setErrors] = useState<FieldErrors>({})
  const [submitting, setSubmitting] = useState(false)

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setErrors({})

    const parsed =
      mode === "create"
        ? createSchema.safeParse({ username, password, role })
        : baseSchema.safeParse({ username, role })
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
    const result =
      mode === "create"
        ? await createUserAction(parsed.data as z.infer<typeof createSchema>)
        : await updateUserAction(initial!.id, parsed.data)
    setSubmitting(false)

    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success(mode === "create" ? "User created" : "User updated")
    router.push("/admin/users")
    router.refresh()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{mode === "create" ? "Create user" : "Edit user"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={onSubmit} noValidate>
          <FieldGroup>
            <Field data-invalid={errors.username ? true : undefined}>
              <FieldLabel htmlFor="username">Username</FieldLabel>
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value.toLowerCase())}
                autoComplete="off"
                required
              />
              {errors.username && <FieldError>{errors.username}</FieldError>}
            </Field>
            {mode === "create" && (
              <Field data-invalid={errors.password ? true : undefined}>
                <FieldLabel htmlFor="password">Password</FieldLabel>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                  required
                />
                {errors.password && <FieldError>{errors.password}</FieldError>}
              </Field>
            )}
            <Field data-invalid={errors.role ? true : undefined}>
              <FieldLabel htmlFor="role">Role</FieldLabel>
              <Select value={role} onValueChange={(v) => setRole(v as Role)}>
                <SelectTrigger id="role">
                  <SelectValue placeholder="Pick a role" />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.role && <FieldError>{errors.role}</FieldError>}
            </Field>
            <Field orientation="horizontal" className="max-sm:flex-col-reverse max-sm:items-stretch">
              <Button type="submit" disabled={submitting}>
                {submitting
                  ? "Saving..."
                  : mode === "create"
                    ? "Create user"
                    : "Save changes"}
              </Button>
              <Button type="button" variant="ghost" asChild>
                <Link href="/admin/users">Cancel</Link>
              </Button>
            </Field>
          </FieldGroup>
        </form>
      </CardContent>
    </Card>
  )
}
