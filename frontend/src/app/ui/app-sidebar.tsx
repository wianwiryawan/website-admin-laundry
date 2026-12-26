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
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <TeamSwitcher teams={data.teams} />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={data.navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}