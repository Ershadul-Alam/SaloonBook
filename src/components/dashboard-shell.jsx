"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  Pencil,
  Scissors,
  User,
  Users,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";

const navIcons = {
  CalendarCheck,
  CalendarClock,
  CalendarDays,
  CreditCard,
  LayoutDashboard,
  Pencil,
  Scissors,
  User,
  Users,
};

export default function DashboardShell({ title, groupLabel, navItems, children }) {
  const pathname = usePathname();

  return (
    <SidebarProvider>
      <Sidebar className="border-r border-[var(--blush)] bg-[var(--ivory)] text-[var(--espresso)]">
        <SidebarHeader className="border-b border-[var(--blush)] px-4 py-3">
          <Link
            href="/"
            className="text-lg font-bold tracking-tight text-[var(--espresso)]"
          >
            SalonBook
          </Link>
          <p className="text-xs text-[var(--espresso)]/70">{title}</p>
        </SidebarHeader>

        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel className="text-[var(--espresso)]/70">
              {groupLabel}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navItems.map((item) => {
                  const Icon = navIcons[item.icon];
                  const isActive = pathname === item.href;

                  return (
                    <SidebarMenuItem key={item.href}>
                      <SidebarMenuButton
                        render={<Link href={item.href} />}
                        isActive={isActive}
                        className={
                          isActive
                            ? "bg-[var(--mauve)] text-[var(--ivory)] hover:bg-[var(--mauve)] hover:text-[var(--ivory)]"
                            : "text-[var(--espresso)] hover:bg-[var(--blush)]/30 hover:text-[var(--espresso)]"
                        }
                      >
                        <Icon className="size-4" />
                        <span>{item.label}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>

      <SidebarInset className="bg-[var(--ivory)] text-[var(--espresso)]">
        <header className="flex h-14 items-center gap-3 border-b border-[var(--blush)] px-4">
          <SidebarTrigger className="text-[var(--espresso)]" />
          <Separator orientation="vertical" className="h-5 bg-[var(--blush)]" />
          <h1 className="text-sm font-semibold">{title}</h1>
        </header>
        <main className="flex-1 p-6">{children}</main>
      </SidebarInset>
    </SidebarProvider>
  );
}
