import DashboardShell from "@/components/dashboard-shell";
import { requireRole } from "@/lib/core/server";

const customerNavItems = [
  { label: "Overview", href: "/dashboard", icon: "LayoutDashboard" },
  { label: "My Appointments", href: "/dashboard/customer/myAppointments", icon: "CalendarDays" },
  { label: "My Profile", href: "/dashboard/customer/profile", icon: "User" },
];

export default async function CustomerLayout({ children }) {
  await requireRole('user');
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
