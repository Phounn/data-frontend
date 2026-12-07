import { lazy, Suspense } from "react"
import { Navigate, Outlet, Route, Routes } from "react-router"
import { useQuery } from "@tanstack/react-query"
import { GalleryVerticalEndIcon } from "lucide-react"

import { AppSidebar } from "@/components/app-sidebar"
import { BottomNav } from "@/components/bottom-nav"
import { LoginForm } from "@/components/login-form"
import { RouteFade } from "@/components/route-fade"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"
import { api, ApiError } from "@/lib/api"
import type { Me } from "@/lib/types"

const Dashboard = lazy(() => import("@/pages/dashboard"))
const Reports = lazy(() => import("@/pages/reports"))
const Sale = lazy(() => import("@/pages/sale/page"))
const Settings = lazy(() => import("@/pages/settings"))
const ImportProducts =lazy(() => import("@/pages/import/page"))
const lazyNamed = <T extends Record<string, React.ComponentType>>(
  load: () => Promise<T>,
  name: keyof T
) => lazy(async () => ({ default: (await load())[name] }))

const Categories = lazyNamed(() => import("@/pages/categories/pages"), "CategoriesPage")
const NewCategory = lazyNamed(() => import("@/pages/categories/pages"), "NewCategoryPage")
const EditCategory = lazyNamed(() => import("@/pages/categories/pages"), "EditCategoryPage")
const Users = lazyNamed(() => import("@/pages/users/pages"), "UsersPage")
const NewUser = lazyNamed(() => import("@/pages/users/pages"), "NewUserPage")
const EditUser = lazyNamed(() => import("@/pages/users/pages"), "EditUserPage")
const Products = lazyNamed(() => import("@/pages/products/pages"), "ProductsPage")
const NewProduct = lazyNamed(() => import("@/pages/products/pages"), "NewProductPage")
const EditProduct = lazyNamed(() => import("@/pages/products/pages"), "EditProductPage")
const Transactions = lazyNamed(() => import("@/pages/transactions/pages"), "TransactionsPage")
const TransactionDetail = lazyNamed(() => import("@/pages/transactions/pages"), "TransactionDetailPage")
const NewTransaction = lazyNamed(() => import("@/pages/transactions/pages"), "NewTransactionPage")

function useMe() {
  return useQuery({
    queryKey: ["/me"],
    queryFn: async () => {
      try {
        return await api<Me>("/me")
      } catch (e) {
        if (e instanceof ApiError && e.status === 401) return null
        throw e
      }
    },
  })
}

function AdminLayout() {
  const me = useMe()
  if (me.isPending) return null
  if (me.isError) return <p className="p-6 text-sm text-destructive">{me.error.message}</p>
  if (!me.data) return <Navigate to="/login" replace />

  if (me.data.role !== "ADMIN" && me.data.role !== "SELLER") {
    return (
      <div className="flex min-h-svh flex-col items-center justify-center gap-3">
        <p className="text-sm">Your account doesn&apos;t have access to the admin console.</p>
        <Button variant="outline" onClick={() => api("/auth/logout", { method: "POST" }).then(() => location.assign("/login"))}>
          Sign out
        </Button>
      </div>
    )
  }

  return (
    <SidebarProvider
      style={
        {
          "--sidebar-width": "calc(var(--spacing) * 72)",
          "--header-height": "calc(var(--spacing) * 12)",
        } as React.CSSProperties
      }
    >
      <AppSidebar variant="inset" role={me.data.role} />
      <SidebarInset className="min-w-0 pb-20 md:pb-0">
        <RouteFade>
          <Suspense fallback={null}>
            <Outlet />
          </Suspense>
        </RouteFade>
      </SidebarInset>
      <BottomNav />
    </SidebarProvider>
  )
}

function LoginPage() {
  const me = useMe()
  if (me.data) return <Navigate to="/admin/dashboard" replace />
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <GalleryVerticalEndIcon className="mx-auto size-6" />
        <LoginForm />
      </div>
    </div>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/admin/dashboard" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="sale" element={<Sale />} />
        <Route path="products" element={<Products />} />
        <Route path="products/new" element={<NewProduct />} />
        <Route path="products/import" element={<ImportProducts />} />
        <Route path="products/:id/edit" element={<EditProduct />} />
        <Route path="categories" element={<Categories />} />
        <Route path="categories/new" element={<NewCategory />} />
        <Route path="categories/:id/edit" element={<EditCategory />} />
        <Route path="transactions" element={<Transactions />} />
        <Route path="transactions/new" element={<NewTransaction />} />
        <Route path="transactions/:id" element={<TransactionDetail />} />
        <Route path="reports" element={<Reports />} />
        <Route path="users" element={<Users />} />
        <Route path="users/new" element={<NewUser />} />
        <Route path="users/:id/edit" element={<EditUser />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
    </Routes>
  )
}
