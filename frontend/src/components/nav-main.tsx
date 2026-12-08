import { CirclePlus, Dumbbell, type LucideIcon } from "lucide-react";
import { Link, NavLink, useLocation } from "react-router";

import { Button } from "@/components/ui/button";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

export interface NavItem {
  title: string;
  url: string;
  icon?: LucideIcon;
  /** Match only the exact path (e.g. /app). */
  end?: boolean;
}

export function isNavActive(pathname: string, item: Pick<NavItem, "url" | "end">) {
  return item.end ? pathname === item.url : pathname === item.url || pathname.startsWith(`${item.url}/`);
}

/** dashboard-01 NavMain: "Quick create" primary action + flat nav items. */
export function NavMain({ items }: { items: NavItem[] }) {
  const { pathname } = useLocation();
  return (
    <SidebarGroup>
      <SidebarGroupContent className="flex flex-col gap-2">
        <SidebarMenu>
          <SidebarMenuItem className="flex items-center gap-2">
            <SidebarMenuButton
              asChild
              tooltip="New interview"
              className="min-w-8 bg-primary text-primary-foreground duration-200 ease-linear hover:bg-primary/90 hover:text-primary-foreground active:bg-primary/90 active:text-primary-foreground"
            >
              <Link to="/app/new">
                <CirclePlus />
                <span>New interview</span>
              </Link>
            </SidebarMenuButton>
            <Button asChild size="icon" className="size-8 group-data-[collapsible=icon]:opacity-0" variant="outline">
              <Link to="/app/drills" aria-label="Drills">
                <Dumbbell />
              </Link>
            </Button>
          </SidebarMenuItem>
        </SidebarMenu>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton asChild tooltip={item.title} isActive={isNavActive(pathname, item)}>
                <NavLink to={item.url} end={item.end}>
                  {item.icon && <item.icon />}
                  <span>{item.title}</span>
                </NavLink>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
