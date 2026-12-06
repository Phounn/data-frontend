import { useParams } from "react-router"

import { PageHeader } from "@/components/page-header"
import { Query } from "@/components/query"
import { Button } from "@/components/ui/button"
import { ResponsiveTable } from "@/components/responsive-table"
import { Link } from "@/lib/nav"
import { useApi } from "@/lib/use-api"
import type { Category } from "@/lib/types"

import { CategoryForm } from "./category-form"
import { DeleteCategoryButton } from "./delete-category-button"

export function CategoriesPage() {
  const q = useApi<Category[]>("/categories")
  return (
    <>
      <PageHeader title="Categories" action={{ href: "/admin/categories/new", label: "New category" }} />
      <div className="p-4 lg:p-6">
        <Query q={q}>
          {(categories) => (
            <ResponsiveTable
              rows={categories}
              rowKey={(c) => c.id}
              empty="No categories yet."
              columns={[
                { header: "Name", cell: (c) => <span className="font-medium">{c.name}</span> },
                { header: "Products", cell: (c) => c._count?.products ?? 0 },
                { header: "Created", cell: (c) => new Date(c.createdAt).toLocaleDateString(), mobileHidden: true },
              ]}
              actions={(c) => (
                <>
                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/admin/categories/${c.id}/edit`}>Edit</Link>
                  </Button>
                  <DeleteCategoryButton categoryId={c.id} categoryName={c.name} />
                </>
              )}
            />
          )}
        </Query>
      </div>
    </>
  )
}

export function NewCategoryPage() {
  return (
    <>
      <PageHeader title="New category" />
      <div className="mx-auto w-full max-w-2xl p-4 lg:p-6">
        <CategoryForm mode="create" />
      </div>
    </>
  )
}

export function EditCategoryPage() {
  const { id } = useParams()
  const q = useApi<Category>(`/categories/${id}`)
  return (
    <>
      <PageHeader title="Edit category" />
      <div className="mx-auto w-full max-w-2xl p-4 lg:p-6">
        <Query q={q}>{(c) => <CategoryForm mode="edit" initial={{ id: c.id, name: c.name }} />}</Query>
      </div>
    </>
  )
}
