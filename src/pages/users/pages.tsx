import { useParams } from "react-router"

import { PageHeader } from "@/components/page-header"
import { Query } from "@/components/query"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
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
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Username</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Created</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={4}
                        className="text-center text-muted-foreground"
                      >
                        No users yet.
                      </TableCell>
                    </TableRow>
                  ) : (
                    users.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell className="font-medium">
                          {u.username}
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary">{u.role}</Badge>
                        </TableCell>
                        <TableCell>
                          {new Date(u.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="flex justify-end gap-2">
                          <Button size="sm" variant="outline" asChild>
                            <Link href={`/admin/users/${u.id}/edit`}>Edit</Link>
                          </Button>
                          <DeleteUserButton
                            userId={u.id}
                            userName={u.username}
                            disabled={u.id === me.data?.id}
                          />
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
