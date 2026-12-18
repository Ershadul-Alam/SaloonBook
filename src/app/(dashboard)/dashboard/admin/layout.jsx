"use client";

import {
  CalendarCheck,
  CalendarClock,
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
  { label: "Update Service", href: "/dashboard/admin/updateService", icon: Pencil },
  { label: "Upcoming Appointments", href: "/dashboard/admin/upcomingAppointments", icon: CalendarCheck },
  { label: "Pending Appointments", href: "/dashboard/admin/pendingAppointments", icon: CalendarClock },
  { label: "Manage Users", href: "/dashboard/admin/manageUsers", icon: Users },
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
