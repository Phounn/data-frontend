export type Provider = "DANO1" | "TERMDD"
export type Operator = "LTC" | "UNITEL"
export type TransactionStatus =
  | "PENDING"
  | "COMPLETED"
  | "FAILED"
  | "REFUNDED"
  | "CANCELLED"

export type ImportableProduct = {
  provider: Provider
  operator: Operator
  upstreamProductId: number
  upstreamVariantId: number
  name: string
  sku: string | null
  description: string | null
  amount: string
  currency: string
}

export type Role = "ADMIN" | "SELLER"

export type Me = {
  id: string
  username: string
  role: Role
  isAdmin: boolean
}

// Row shapes returned by the API (Decimal -> string, Date -> ISO string).
export type Category = { id: string; name: string; createdAt: string; _count?: { products: number } }
export type User = { id: string; username: string; role: Role; createdAt: string }
export type Product = {
  id: string
  name: string
  amount: string
  currency: string
  provider: Provider
  operator: Operator
  sku: string | null
  description?: string | null
  categoryId: string
  upstreamProductId: number
  upstreamVariantId: number
  createdAt: string
  category?: { name: string }
}
export type Transaction = {
  id: string
  createdAt: string
  updatedAt: string
  amount: string
  currency: string
  type: string
  status: TransactionStatus
  description: string | null
  upstreamReference: string | null
  metadata: unknown
  provider: Provider
  targetUuid: string
  quantity: number
  phoneNumber: string | null
  userId: string
  user: { username: string }
  product: { name: string } | null
}
export type UpstreamOrder = {
  reference: string
  status: string
  productName: string | null
  variantName: string | null
  quantity: number
  amount: string | null
  target: string | null
  createdAt: string
  mappedStatus: TransactionStatus | null
}
export type SalesPeriod = { count: number; total: string }
export type PerUserSales = {
  userId: string
  username: string
  today: SalesPeriod
  month: SalesPeriod
}
