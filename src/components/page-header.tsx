import { Link } from "@/lib/nav"

import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Button } from "@/components/ui/button"

export function PageHeader({
  title,
  action,
}: {
  title: string
  action?: { href: string; label: string }
}) {
  return (
    <header className="sticky top-0 z-10 flex h-(--header-height) shrink-0 items-center gap-2 border-b bg-background/90 backdrop-blur">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1 max-md:hidden" />
        <Separator
          orientation="vertical"
          className="mx-2 data-[orientation=vertical]:h-4 max-md:hidden"
        />
        <h1 className="min-w-0 truncate text-base font-medium">{title}</h1>
        {action && (
          <div className="ml-auto shrink-0 pl-2">
            <Button asChild size="sm">
              <Link href={action.href}>{action.label}</Link>
            </Button>
          </div>
        )}
      </div>
    </header>
  )
}
