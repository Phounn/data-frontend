"use client"

import * as React from "react"
import { useLocation } from "react-router"
import { Link } from "@/lib/nav"

import { NavDocuments } from "@/components/nav-documents"
import { NavMain } from "@/components/nav-main"
import { NavSecondary } from "@/components/nav-secondary"
import { NavUser } from "@/components/nav-user"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar"
import {
  LayoutDashboardIcon,
  ListIcon,
  ChartBarIcon,
  FolderIcon,
  UsersIcon,
  CameraIcon,
  FileTextIcon,
  Settings2Icon,
  CircleHelpIcon,
  SearchIcon,
  DatabaseIcon,
  FileChartColumnIcon,
  FileIcon,
  CommandIcon,
  ShieldIcon,
  PackageIcon,
  ReceiptIcon,
  DownloadIcon,
  ShoppingCartIcon,
} from "lucide-react"

const data = {
  navMain: [
    {
      title: "Dashboard",
      url: "/admin/dashboard",
      icon: <LayoutDashboardIcon />,
    },
  ],
  navClouds: [
    {
      title: "Capture",
      icon: <CameraIcon />,
      isActive: true,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
    {
      title: "Proposal",
      icon: <FileTextIcon />,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
    {
      title: "Prompts",
      icon: <FileTextIcon />,
      url: "#",
      items: [
        {
          title: "Active Proposals",
          url: "#",
        },
        {
          title: "Archived",
          url: "#",
        },
      ],
    },
  ],
  navSecondary: [
    {
      title: "Settings",
      url: "/admin/settings",
      icon: <Settings2Icon />,
    },
    {
      title: "Get Help",
      url: "#",
      icon: <CircleHelpIcon />,
    },
  ],
}

type NavItem = { name: string; icon: React.ReactNode; path: string }
type NavGroup = { title: string; items: NavItem[] }

function getNavGroups(isSuperAdmin: boolean): NavGroup[] {
  const commerce: NavItem[] = [
    { name: "Sale", icon: <ShoppingCartIcon />, path: "/admin/sale" },
    ...(isSuperAdmin
      ? [
          {
            name: "Categories",
            icon: <FolderIcon />,
            path: "/admin/categories",
          },
          { name: "Products", icon: <PackageIcon />, path: "/admin/products" },
          {
            name: "Import products",
            icon: <DownloadIcon />,
            path: "/admin/products/import",
          },
        ]
      : []),
    { name: "Transactions", icon: <ReceiptIcon />, path: "/admin/transactions" },
  ]

  return [
    { title: "Commerce", items: commerce },
    ...(isSuperAdmin
      ? [
          {
            title: "Administration",
            items: [
              { name: "Users", icon: <UsersIcon />, path: "/admin/users" },
              { name: "Seller report", icon: <ChartBarIcon />, path: "/admin/reports" },
            ],
          },
        ]
      : []),
  ]
}

export function AppSidebar({
  role,
  ...props
}: React.ComponentProps<typeof Sidebar> & { role?: string }) {
  const navItems = getNavGroups(role === "ADMIN")
  // Phones: the menu is a sheet over the page, so close it once a link navigates.
  const { setOpenMobile } = useSidebar()
  const { pathname } = useLocation()
  React.useEffect(() => setOpenMobile(false), [pathname, setOpenMobile])
  return (
    <Sidebar collapsible="offcanvas" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              asChild
              className="data-[slot=sidebar-menu-button]:p-1.5!"
            >
              <a href="#">
                <CommandIcon className="size-5!" />
                <span className="text-base font-semibold">Data Service</span>
              </a>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
        {navItems.map((parent, index) => (
          <SidebarGroup key={`${parent.title}-${index}`}>
            <SidebarGroupLabel>{parent.title}</SidebarGroupLabel>
            <SidebarMenu>
              {parent.items.map((e, index) => (
                <SidebarMenuItem key={`${e.name}-${index}`}>
                  <SidebarMenuButton asChild tooltip="Users">
                    <Link href={e.path}>
                      {e.icon}
                      <span>{e.name}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        ))}
        <NavSecondary items={data.navSecondary} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
    </Sidebar>
  )
}
