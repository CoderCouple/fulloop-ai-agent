import { Plus } from "lucide-react";
import { Fragment } from "react";
import { Link, useLocation } from "react-router";

import { ThemeToggle } from "@/components/app/theme-toggle";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

const LABELS: Record<string, string> = {
  new: "New interview",
  drills: "Drills",
  history: "History",
  settings: "Settings",
  admin: "Admin",
  report: "Report",
};

export function breadcrumbsFor(pathname: string): { label: string; to?: string }[] {
  const parts = pathname.replace(/^\/app\/?/, "").split("/").filter(Boolean);
  const crumbs: { label: string; to?: string }[] = [{ label: "Home", to: "/app" }];
  if (!parts.length) return [{ label: "Home" }];
  if (parts[0] === "report") crumbs.push({ label: "History", to: "/app/history" }, { label: "Report" });
  else crumbs.push({ label: LABELS[parts[0]] ?? parts[0] });
  return crumbs;
}

/** dashboard-01 SiteHeader: trigger, breadcrumb, actions. */
export function SiteHeader() {
  const { pathname } = useLocation();
  const crumbs = breadcrumbsFor(pathname);
  return (
    <header className="sticky top-0 z-20 flex h-(--header-height) shrink-0 items-center gap-2 border-b bg-background/90 backdrop-blur transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height)">
      <div className="flex w-full items-center gap-1 px-4 lg:gap-2 lg:px-6">
        <SidebarTrigger className="-ml-1" aria-label="Toggle sidebar" />
        <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4" />
        <Breadcrumb>
          <BreadcrumbList>
            {crumbs.map((c, i) => (
              <Fragment key={c.label}>
                {i > 0 && <BreadcrumbSeparator className="hidden md:block" />}
                <BreadcrumbItem className={i < crumbs.length - 1 ? "hidden md:block" : undefined}>
                  {c.to && i < crumbs.length - 1 ? (
                    <BreadcrumbLink asChild>
                      <Link to={c.to}>{c.label}</Link>
                    </BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage className="font-medium">{c.label}</BreadcrumbPage>
                  )}
                </BreadcrumbItem>
              </Fragment>
            ))}
          </BreadcrumbList>
        </Breadcrumb>
        <div className="ml-auto flex items-center gap-2">
          <ThemeToggle />
          <Button asChild size="sm" className="hidden sm:flex">
            <Link to="/app/new">
              <Plus /> New interview
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
