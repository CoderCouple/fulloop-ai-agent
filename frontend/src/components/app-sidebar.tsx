import type * as React from "react";
import { BookOpen, Dumbbell, History, House, LifeBuoy, Settings } from "lucide-react";
import { Link } from "react-router";

import { assets } from "@/components/app/brand";
import { NavMain, type NavItem } from "@/components/nav-main";
import { NavRounds } from "@/components/nav-rounds";
import { NavSecondary } from "@/components/nav-secondary";
import { NavUser } from "@/components/nav-user";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";

export const NAV_MAIN: NavItem[] = [
  { title: "Home", url: "/app", icon: House, end: true },
  { title: "Drills", url: "/app/drills", icon: Dumbbell },
  { title: "History", url: "/app/history", icon: History },
  { title: "Settings", url: "/app/settings", icon: Settings },
];

const NAV_SECONDARY = [
  { title: "Self-host guide", url: "/self-host", icon: BookOpen },
  { title: "Get help", url: "mailto:support@fulloop.ai", icon: LifeBuoy, external: true },
];

/** dashboard-01 AppSidebar (+ sidebar-07 collapsible group and rail). */
export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild size="lg" className="data-[slot=sidebar-menu-button]:!p-1.5">
              <Link to="/app" aria-label="Fulloop Interview home">
                <div className="flex aspect-square size-8 items-center justify-center rounded-lg border bg-background">
                  <img src={assets.logo} alt="" className="size-5" width={20} height={20} />
                </div>
                <div className="grid flex-1 text-left text-sm leading-tight">
                  <span className="truncate font-semibold">
                    Full<span className="text-brand">oop</span>
                  </span>
                  <span className="truncate text-xs text-muted-foreground">Interview practice</span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={NAV_MAIN} />
        <NavRounds />
        <NavSecondary items={NAV_SECONDARY} className="mt-auto" />
      </SidebarContent>
      <SidebarFooter>
        <NavUser />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
