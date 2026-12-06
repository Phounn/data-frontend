import { useParams } from "react-router"

import { PageHeader } from "@/components/page-header"
import { Query } from "@/components/query"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ResponsiveTable } from "@/components/responsive-table"
import { Link } from "@/lib/nav"
import { useApi } from "@/lib/use-api"
import type { Me, User } from "@/lib/types"

import { DeleteUserButton } from "./delete-user-button"
import { UserForm } from "./user-form"

export function UsersPage() {
  const q = useApi<User[]>("/users")
  const me = useApi<Me>("/me")
  return (
    <>
      <PageHeader
        title="Users"
        action={{ href: "/admin/users/new", label: "New user" }}
      />
      <div className="p-4 lg:p-6">
        <Query q={q}>
          {(users) => (
            <ResponsiveTable
              rows={users}
              rowKey={(u) => u.id}
              empty="No users yet."
              columns={[
                { header: "Username", cell: (u) => <span className="font-medium">{u.username}</span> },
                { header: "Role", cell: (u) => <Badge variant="secondary">{u.role}</Badge> },
                { header: "Created", cell: (u) => new Date(u.createdAt).toLocaleDateString() },
              ]}
              actions={(u) => (
                <>
                  <Button size="sm" variant="outline" asChild>
                    <Link href={`/admin/users/${u.id}/edit`}>Edit</Link>
                  </Button>
                  <DeleteUserButton userId={u.id} userName={u.username} disabled={u.id === me.data?.id} />
                </>
              )}
            />
          )}
        </Query>
      </div>
    </>
  )
}

export function NewUserPage() {
  return (
    <>
      <PageHeader title="New user" />
      <div className="mx-auto w-full max-w-2xl p-4 lg:p-6">
        <UserForm mode="create" />
      </div>
    </>
  )
}

export function EditUserPage() {
  const { id } = useParams()
  const user = useApi<User>(`/users/${id}`)
  return (
    <>
      <PageHeader title="Edit user" />
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4 lg:p-6">
        <Query q={user}>
          {(u) => (
            <>
              <UserForm
                mode="edit"
                initial={{ id: u.id, username: u.username, role: u.role }}
              />
            </>
          )}
        </Query>
      </div>
    </>
  )
}
