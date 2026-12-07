// Mutations. Same names/shapes the old Next server actions had, so forms keep
// their `{ ok, error }` handling; the transport is now the Hono API.
import { api } from "@/lib/api"
import type { Role, TransactionStatus } from "@/lib/types"

export type ActionResult = { ok: true } | { ok: false; error: string }
export type ImportResult = ActionResult

async function run<T extends object = object>(
  fn: () => Promise<T | void>
): Promise<({ ok: true } & T) | { ok: false; error: string }> {
  try {
    return { ok: true, ...((await fn()) ?? {}) } as { ok: true } & T
  } catch (e) {
    return { ok: false, error: e instanceof Error ? e.message : "Something went wrong" }
  }
}

const send = (method: string, path: string, body?: unknown) => () =>
  api(path, { method, body }).then(() => undefined)

export const changePasswordAction = (input: { currentPassword: string; newPassword: string }) =>
  run(send("POST", "/auth/password", input))

// categories
export const createCategoryAction = (input: { name: string }) =>
  run(send("POST", "/categories", input))
export const updateCategoryAction = (id: string, input: { name: string }) =>
  run(send("PUT", `/categories/${id}`, input))
export const deleteCategoryAction = (id: string) => run(send("DELETE", `/categories/${id}`))

// products
export const createProductAction = (input: unknown) => run(send("POST", "/products", input))
export const updateProductAction = (id: string, input: unknown) =>
  run(send("PUT", `/products/${id}`, input))
export const deleteProductAction = (id: string) => run(send("DELETE", `/products/${id}`))
export const importProductAction = (input: unknown): Promise<ImportResult> =>
  run(send("POST", "/products/import", input))
export const refreshCatalogAction = (input: unknown) =>
  run(send("POST", "/products/import/refresh", input))

// users
export const createUserAction = (input: {
  username: string
  password: string
  role: Role
}) => run(send("POST", "/users", input))
export const updateUserAction = (
  id: string,
  input: { username: string; role: Role }
) => run(send("PUT", `/users/${id}`, input))
export const deleteUserAction = (id: string) => run(send("DELETE", `/users/${id}`))

// transactions
export const createTransactionAction = (input: unknown) =>
  run(async () => ({ id: (await api<{ id: string }>("/transactions", { method: "POST", body: input })).id }))
export const updateTransactionStatusAction = (input: { id: string; status: TransactionStatus }) =>
  run(async () => ({
    status: (
      await api<{ status: TransactionStatus }>(`/transactions/${input.id}/status`, {
        method: "PATCH",
        body: { status: input.status },
      })
    ).status,
  }))
export const syncTransactionStatusAction = (input: { id: string }) =>
  run(async () => ({
    status: (
      await api<{ status: TransactionStatus }>(`/transactions/${input.id}/sync`, { method: "POST" })
    ).status,
  }))
