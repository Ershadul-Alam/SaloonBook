"use client";

import { CalendarDays, LayoutDashboard, User } from "lucide-react";
import DashboardShell from "@/components/dashboard-shell";

const customerNavItems = [
  { label: "Overview", href: "/dashboard", icon: LayoutDashboard },
  { label: "My Appointments", href: "/dashboard/customer/myAppointments", icon: CalendarDays },
  { label: "My Profile", href: "/dashboard/profile", icon: User },
];

export default function CustomerLayout({ children }) {
  return (
    <DashboardShell
      title="Customer Dashboard"
      groupLabel="Account"
      navItems={customerNavItems}
    >
      {children}
    </DashboardShell>
  );
}
