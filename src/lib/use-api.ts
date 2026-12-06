import { useQuery } from "@tanstack/react-query"

import { api } from "@/lib/api"

/** GET `path` and unwrap `{ data }`. The path is the cache key, so router.refresh() refetches it. */
export const useApi = <T,>(path: string) =>
  useQuery({ queryKey: [path], queryFn: () => api<T>(path) })
