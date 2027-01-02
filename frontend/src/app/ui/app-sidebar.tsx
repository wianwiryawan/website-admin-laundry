"use client"

import * as React from "react"
import { GalleryVerticalEnd, SquareTerminal } from "lucide-react"

import { NavMain } from "@/app/ui/nav-main"
import { NavUser } from "@/app/ui/nav-user"
import { TeamSwitcher } from "@/app/ui/team-switcher"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/app/ui/sidebar"

import { api } from "@/lib/api"

const data = {
  teams: [{ name: "Wijaya Laundry", logo: GalleryVerticalEnd, plan: "Express" }],
  navMain: [
    {
      title: "Laundry",
      url: "#",
      icon: SquareTerminal,
      isActive: true,
      items: [
        { title: "Dashboard", url: "/dashboard" },
        { title: "Transactions", url: "/dashboard/transactions" },
        { title: "Services", url: "/dashboard/services" },
        { title: "Reports", url: "/dashboard/reports" },
        { title: "Customers", url: "/dashboard/customers" },
      ],
    },
  ],
}

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  const [isAdmin, setIsAdmin] = React.useState(false)

  React.useEffect(() => {
    api("/api/users/me").then((me) => setIsAdmin(me.role === 0)).catch(() => setIsAdmin(false))
  }, [])

  const navMain = data.navMain.map((group) => ({
    ...group,
    items: isAdmin ? [...group.items, { title: "Accounts", url: "/dashboard/accounts" }] : group.items,
  }))
  
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}