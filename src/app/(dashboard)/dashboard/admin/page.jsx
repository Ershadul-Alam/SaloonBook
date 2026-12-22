"use client";

import { getToken } from "@/lib/core/server";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function AdminOverviewPage() {
  const router = useRouter();
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let isActive = true;

    async function loadOverview() {
      setLoading(true);
      setLoadError("");

      try {
        const apiBaseUri = process.env.NEXT_PUBLIC_SERVER_BASE_URI;
        if (!apiBaseUri) {
          throw new Error(
            "Server base URI (NEXT_PUBLIC_SERVER_BASE_URI) is not configured."
          );
        }

        const token = await getToken();
        const response = await fetch(`${apiBaseUri}/adminOverview`, {
          cache: "no-store",
          headers: {
            authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401 || response.status === 403) {
          router.replace("/unauthorized");
          return;
        }
        if (!response.ok) {
          throw new Error(`Failed to load admin overview (${response.status}).`);
        }

        const data = await response.json();
        const fields = [
          "totalActiveServices",
          "totalUsers",
          "totalPendingAppointments",
          "totalUpcomingAppointments",
        ];
        if (
          !data ||
          typeof data !== "object" ||
          fields.some(
            (field) =>
              typeof data[field] !== "number" ||
              !Number.isFinite(data[field]) ||
              data[field] < 0
          )
        ) {
          throw new Error("The admin overview response has an unexpected format.");
        }

        if (isActive) {
          setOverview(data);
        }
      } catch (error) {
        if (isActive) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Something went wrong while loading the admin overview."
          );
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    loadOverview();
    return () => {
      isActive = false;
    };
  }, [reloadCount, router]);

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

      {loadError && (
        <div
          role="alert"
          className="rounded-md border border-[var(--mauve)] bg-[var(--blush)]/30 px-3 py-2 text-sm text-[var(--espresso)]"
        >
          <p>{loadError}</p>
          {!loading && (
            <button
              type="button"
              onClick={() => setReloadCount((count) => count + 1)}
              className="mt-2 rounded-md border border-[var(--mauve)] px-3 py-1.5 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
            >
              Try again
            </button>
          )}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          {
            label: "Upcoming Appointments",
            key: "totalUpcomingAppointments",
          },
          { label: "Active Services", key: "totalActiveServices" },
          { label: "Registered Users", key: "totalUsers" },
          { label: "Pending Appointments", key: "totalPendingAppointments" },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-[var(--blush)] bg-[var(--ivory)] p-5 shadow-sm"
          >
            <p className="text-xs font-medium text-[var(--espresso)]/70">
              {stat.label}
            </p>
            <p className="mt-2 text-2xl font-bold text-[var(--espresso)]">
              {loading && !overview ? (
                <span role="status">Loading...</span>
              ) : (
                overview?.[stat.key] ?? "—"
              )}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
