"use client"

import { usePathname } from "@/lib/nav"

export function RouteFade({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  return (
    <div
      key={pathname}
      className="m-3 animate-in duration-500 ease-out fill-mode-forwards fade-in slide-in-from-bottom-4"
    >
      {children}
    </div>
  )
}
