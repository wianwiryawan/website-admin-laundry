"use client"

import * as React from "react"
import {
  AudioWaveform,
  BookOpen,
  Bot,
  Command,
  Frame,
  GalleryVerticalEnd,
  Map,
  PieChart,
  Settings2,
  SquareTerminal,
} from "lucide-react"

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

// This is sample data.
const data = {
  user: {
    name: "Nama",
    email: "m@example.com",
    avatar: "/avatars/my_avatar.png",
  },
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
  projects: [
    {
      name: "Design Engineering",
      url: "#",
      icon: Frame,
    },
    {
      name: "Sales & Marketing",
      url: "#",
      icon: PieChart,
    },
    {
      name: "Travel",
      url: "#",
      icon: Map,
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
        <NavUser user={data.user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
