import { ChevronRight, Layers } from "lucide-react";
import { Link } from "react-router";

import type { InterviewType } from "@/api/types";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar";
import { TYPE_LABEL } from "@/lib/format";

const ROUNDS: InterviewType[] = ["coding", "system_design", "resume_jd"];

/** sidebar-07 collapsible group: start a round directly. */
export function NavRounds() {
  return (
    <SidebarGroup>
      <SidebarGroupLabel>Practice</SidebarGroupLabel>
      <SidebarMenu>
        <Collapsible asChild defaultOpen className="group/collapsible">
          <SidebarMenuItem>
            <CollapsibleTrigger asChild>
              <SidebarMenuButton tooltip="Rounds">
                <Layers />
                <span>Rounds</span>
                <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
              </SidebarMenuButton>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenuSub>
                {ROUNDS.map((t) => (
                  <SidebarMenuSubItem key={t}>
                    <SidebarMenuSubButton asChild>
                      <Link to={`/app/new?interviewType=${t}`}>
                        <span>{TYPE_LABEL[t]}</span>
                      </Link>
                    </SidebarMenuSubButton>
                  </SidebarMenuSubItem>
                ))}
              </SidebarMenuSub>
            </CollapsibleContent>
          </SidebarMenuItem>
        </Collapsible>
      </SidebarMenu>
    </SidebarGroup>
  );
}
