"use client";

import {
  CalendarCheck,
  CreditCard,
  LayoutDashboard,
  Pencil,
  Scissors,
  User,
  Users,
} from "lucide-react";
import DashboardShell from "@/components/dashboard-shell";

const adminNavItems = [
  { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard },
  { label: "Manage Services", href: "/dashboard/admin/services", icon: Scissors },
  { label: "Update Service", href: "/dashboard/admin/services/update", icon: Pencil },
  { label: "Manage Appointments", href: "/dashboard/admin/appointments", icon: CalendarCheck },
  { label: "Manage Users", href: "/dashboard/admin/users", icon: Users },
  { label: "Transactions", href: "/dashboard/admin/transactions", icon: CreditCard },
  { label: "My Profile", href: "/dashboard/admin/profile", icon: User },
];

export default function AdminLayout({ children }) {
  return (
    <DashboardShell
      title="Admin Dashboard"
      groupLabel="Management"
      navItems={adminNavItems}
    >
      {children}
    </DashboardShell>
  );
}
