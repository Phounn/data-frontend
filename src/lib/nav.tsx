// Small adapter so components written against next/link + next/navigation
// keep working on react-router.
import type { ComponentProps } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { Link as RouterLink, useLocation, useNavigate } from "react-router"

export function Link({
  href,
  ...props
}: Omit<ComponentProps<typeof RouterLink>, "to"> & { href: string }) {
  return <RouterLink to={href} {...props} />
}

export const usePathname = () => useLocation().pathname

export function useRouter() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  return {
    push: (href: string) => void navigate(href),
    replace: (href: string) => void navigate(href, { replace: true }),
    back: () => void navigate(-1),
    // Re-fetch all server data (replaces Next's router.refresh()).
    refresh: () => void queryClient.invalidateQueries(),
  }
}
