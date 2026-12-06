import { useParams } from "react-router"

import { PageHeader } from "@/components/page-header"
import { Query } from "@/components/query"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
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
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Products</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {categories.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center text-muted-foreground">No categories yet.</TableCell>
                    </TableRow>
                  ) : (
                    categories.map((c) => (
                      <TableRow key={c.id}>
                        <TableCell className="font-medium">{c.name}</TableCell>
                        <TableCell>{c._count?.products ?? 0}</TableCell>
                        <TableCell>{new Date(c.createdAt).toLocaleDateString()}</TableCell>
                        <TableCell className="flex justify-end gap-2">
                          <Button size="sm" variant="outline" asChild>
                            <Link href={`/admin/categories/${c.id}/edit`}>Edit</Link>
                          </Button>
                          <DeleteCategoryButton categoryId={c.id} categoryName={c.name} />
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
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
