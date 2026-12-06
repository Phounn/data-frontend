import { useApi } from "@/lib/use-api"
import type { Me, Provider } from "@/lib/types"

const NAMES: Record<Provider, string> = { TERMDD: "TermDD", DANO1: "Dano1" }
const ALIASES: Record<Provider, string> = { TERMDD: "Provider1", DANO1: "Provider2" }

/** Real supplier names for admins; neutral aliases for sellers. Display only: the API still returns the real value. */
export function useProviderLabel() {
  const me = useApi<Me>("/me")
  // Until /me resolves, show the alias so a seller never sees the real name flash.
  const admin = me.data?.isAdmin === true
  return (p: Provider) => (admin ? NAMES : ALIASES)[p]
}
