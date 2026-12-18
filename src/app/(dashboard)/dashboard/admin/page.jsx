export default function AdminOverviewPage() {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[var(--espresso)]">
          Admin Overview
        </h2>
        <p className="mt-1 text-sm text-[var(--espresso)]/75">
          Manage salon services, appointments, users, and transactions.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Appointments", value: "—" },
          { label: "Active Services", value: "—" },
          { label: "Registered Users", value: "—" },
          { label: "Total Revenue", value: "—" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-[var(--blush)] bg-[var(--ivory)] p-5 shadow-sm"
          >
            <p className="text-xs font-medium text-[var(--espresso)]/70">
              {stat.label}
            </p>
            <p className="mt-2 text-2xl font-bold text-[var(--espresso)]">
              {stat.value}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
