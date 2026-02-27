"use client";

import * as React from "react";
import {
  Truck,
  Users,
  LayoutDashboard,
  Map as MapIcon,
  Fuel,
  Wallet,
  Settings,
  LogOut,
  Route,
  Navigation,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import { UserPayload } from "@/lib/auth";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/actions/auth";

export function AppSidebar({ user, ...props }: { user: UserPayload } & React.ComponentProps<typeof Sidebar>) {
  const pathname = usePathname();
  const isAdmin = user.role === 'ADMIN';

  const navItems = isAdmin ? [
    {
      title: "Dashboard",
      url: "/admin/dashboard",
      icon: LayoutDashboard,
      isActive: pathname === "/admin/dashboard",
    },
    {
      title: "Fleet Tracking",
      url: "/admin/map",
      icon: MapIcon,
      isActive: pathname === "/admin/map",
    },
    {
      title: "Fleet Management",
      url: "#",
      icon: Truck,
      items: [
        { title: "Trucks", url: "/admin/fleet" },
        { title: "Drivers", url: "/admin/drivers" },
        { title: "Assignments", url: "/admin/assignments" },
      ],
    },
    {
      title: "Logistics",
      url: "#",
      icon: Fuel,
      items: [
        { title: "Fuel Stations", url: "/admin/stations" },
        { title: "Route Assistant", url: "/admin/ai-assistant" },
      ],
    },
    {
      title: "Financials",
      url: "/admin/salaries",
      icon: Wallet,
    },
  ] : [
    {
      title: "Dashboard",
      url: "/driver",
      icon: LayoutDashboard,
      isActive: pathname === "/driver",
    },
    {
      title: "My Route",
      url: "/driver/route",
      icon: Navigation,
      isActive: pathname === "/driver/route",
    },
    {
      title: "Stations",
      url: "/admin/stations", // Sharing the component/view for stations
      icon: Fuel,
      isActive: pathname === "/admin/stations",
    },
  ];

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-2 py-4">
          <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-lg shadow-primary/20">
            <Truck className="size-4" />
          </div>
          <div className="flex flex-col gap-0.5 leading-none group-data-[collapsible=icon]:hidden">
            <span className="font-bold font-headline text-lg tracking-tight">FleetFlow</span>
            <span className="text-[10px] text-muted-foreground uppercase tracking-widest">{user.role} Portal</span>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          {navItems.map((item) => (
            <SidebarMenuItem key={item.title}>
              {item.items ? (
                <>
                  <SidebarMenuButton tooltip={item.title} className={item.items.some(si => pathname === si.url) ? "text-primary" : ""}>
                    <item.icon className="size-4" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                  <SidebarMenuSub>
                    {item.items.map((subItem) => (
                      <SidebarMenuSubItem key={subItem.title}>
                        <SidebarMenuSubButton asChild isActive={pathname === subItem.url}>
                          <Link href={subItem.url}>{subItem.title}</Link>
                        </SidebarMenuSubButton>
                      </SidebarMenuSubItem>
                    ))}
                  </SidebarMenuSub>
                </>
              ) : (
                <SidebarMenuButton asChild tooltip={item.title} isActive={item.isActive}>
                  <Link href={item.url}>
                    <item.icon className="size-4" />
                    <span>{item.title}</span>
                  </Link>
                </SidebarMenuButton>
              )}
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton asChild tooltip="Settings">
              <Link href={isAdmin ? "/admin/settings" : "/driver/settings"}>
                <Settings className="size-4" />
                <span>Settings</span>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
             <form action={logoutAction}>
                <SidebarMenuButton type="submit" className="text-destructive hover:text-destructive hover:bg-destructive/10">
                  <LogOut className="size-4" />
                  <span>Logout</span>
                </SidebarMenuButton>
             </form>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
