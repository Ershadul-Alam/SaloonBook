"use client";

import { useEffect, useState } from "react";
import {
  CalendarDays,
  Clock3,
  Mail,
  Scissors,
  UserRound,
} from "lucide-react";
import { getToken } from "@/lib/core/server";
import { useRouter } from "next/navigation";

function getId(value) {
  if (typeof value === "string") {
    return value;
  }

  if (value && typeof value.$oid === "string") {
    return value.$oid;
  }

  return null;
}

function normalizeAppointments(data) {
  const records = Array.isArray(data)
    ? data
    : Array.isArray(data?.appointments)
      ? data.appointments
      : null;

  if (
    !records ||
    records.some(
      (appointment) =>
        !appointment ||
        !getId(appointment._id ?? appointment.id) ||
        !getId(appointment.serviceId) ||
        typeof appointment.appointmentDate !== "string" ||
        typeof appointment.appointmentTime !== "string" ||
        typeof appointment.appointmentState !== "string"
    )
  ) {
    throw new Error("The pending appointments response has an unexpected format.");
  }

  return records.filter(
    (appointment) => appointment.appointmentState.toLowerCase() === "pending"
  );
}

function formatAppointmentDate(date) {
  const parsedDate = new Date(`${date}T00:00:00`);
  return Number.isNaN(parsedDate.getTime())
    ? date
    : new Intl.DateTimeFormat("en", {
        weekday: "short",
        month: "short",
        day: "numeric",
        year: "numeric",
      }).format(parsedDate);
}

function formatAppointmentTime(time) {
  const [hourPart, minute] = time.split(":");
  const hour = Number(hourPart);

  if (!Number.isInteger(hour) || hour < 0 || hour > 23 || !minute) {
    return time;
  }

  return `${hour % 12 || 12}:${minute} ${hour < 12 ? "AM" : "PM"}`;
}

export default function PendingAppointmentsPage() {
  const router = useRouter();
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [updatingState, setUpdatingState] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let isActive = true;

    async function loadAppointments() {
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
        const appointmentsResponse = await fetch(
          `${apiBaseUri}/pendingAppointments`,
          {
            cache: "no-store",
            headers: {
              authorization: `Bearer ${token}`,
            },
          }
        );
        if (
          appointmentsResponse.status === 401 ||
          appointmentsResponse.status === 403
        ) {
          router.replace("/unauthorized");
          return;
        }
        if (!appointmentsResponse.ok) {
          throw new Error(
            `Failed to load pending appointments (${appointmentsResponse.status}).`
          );
        }

        const pendingAppointments = normalizeAppointments(
          await appointmentsResponse.json()
        );
        let serviceData = [];

        if (pendingAppointments.length > 0) {
          const token = await getToken();
          const servicesResponse = await fetch(`${apiBaseUri}/services`, {
            cache: "no-store",
            headers: {
              authorization: `Bearer ${token}`,
            },
          });
          if (
            servicesResponse.status === 401 ||
            servicesResponse.status === 403
          ) {
            router.replace("/unauthorized");
            return;
          }
          if (!servicesResponse.ok) {
            throw new Error(
              `Failed to load service details (${servicesResponse.status}).`
            );
          }

          serviceData = await servicesResponse.json();
          if (
            !Array.isArray(serviceData) ||
            serviceData.some(
              (service) =>
                !service || !getId(service._id ?? service.id)
            )
          ) {
            throw new Error("The services response has an unexpected format.");
          }
        }

        if (isActive) {
          setAppointments(pendingAppointments);
          setServices(serviceData);
        }
      } catch (error) {
        if (isActive) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Something went wrong while loading pending appointments."
          );
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    loadAppointments();
    return () => {
      isActive = false;
    };
  }, [reloadCount, router]);

  async function updateAppointmentState(appointmentId, appointmentState) {
    setUpdatingId(appointmentId);
    setUpdatingState(appointmentState);
    setActionError("");

    try {
      const apiBaseUri = process.env.NEXT_PUBLIC_SERVER_BASE_URI;
      if (!apiBaseUri) {
        throw new Error(
          "Server base URI (NEXT_PUBLIC_SERVER_BASE_URI) is not configured."
        );
      }

      const token = await getToken();
      const response = await fetch(
        `${apiBaseUri}/appointments/${encodeURIComponent(appointmentId)}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ appointmentState }),
        }
      );
      if (response.status === 401 || response.status === 403) {
        router.replace("/unauthorized");
        return;
      }
      if (!response.ok) {
        throw new Error(
          `Failed to update appointment (${response.status}).`
        );
      }

      setAppointments((currentAppointments) =>
        currentAppointments.filter(
          (appointment) =>
            getId(appointment._id ?? appointment.id) !== appointmentId
        )
      );
    } catch (error) {
      setActionError(
        error instanceof Error
          ? error.message
          : "Something went wrong while updating the appointment."
      );
    } finally {
      setUpdatingId(null);
      setUpdatingState("");
    }
  }

  const servicesById = new Map(
    services.map((service) => [
      getId(service._id ?? service.id),
      service.serviceName,
    ])
  );

  return (
    <section className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold tracking-tight text-[var(--espresso)]">
          Pending Appointments
        </h2>
        <p className="mt-1 text-sm text-[var(--espresso)]/75">
          Review appointment requests and accept or reject them.
        </p>
      </header>

      {actionError && (
        <p
          role="alert"
          className="rounded-lg border border-[var(--mauve)] bg-[var(--blush)]/20 px-4 py-3 text-sm text-[var(--espresso)]"
        >
          {actionError}
        </p>
      )}

      {loadError && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--mauve)] bg-[var(--blush)]/20 p-5 text-center"
        >
          <p className="text-sm text-[var(--espresso)]">{loadError}</p>
          {!loading && (
            <button
              type="button"
              onClick={() => setReloadCount((count) => count + 1)}
              className="mt-4 rounded-md bg-[var(--mauve)] px-4 py-2 text-sm font-medium text-[var(--ivory)] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
            >
              Try again
            </button>
          )}
        </div>
      )}

      {loading ? (
        <p
          role="status"
          className="rounded-xl border border-[var(--blush)] bg-[var(--ivory)] px-5 py-8 text-center text-sm text-[var(--espresso)]/75"
        >
          Loading pending appointments...
        </p>
      ) : !loadError && appointments.length === 0 ? (
        <p className="rounded-xl border border-[var(--blush)] bg-[var(--ivory)] px-5 py-8 text-center text-sm text-[var(--espresso)]/75">
          There are no pending appointments.
        </p>
      ) : !loadError ? (
        <ul className="space-y-4">
          {appointments.map((appointment) => {
            const appointmentId = getId(appointment._id ?? appointment.id);
            const serviceName =
              servicesById.get(getId(appointment.serviceId)) ||
              "Service details unavailable";

            return (
              <li
                key={appointmentId}
                className="flex flex-col gap-5 rounded-xl border border-[var(--blush)] bg-[var(--ivory)] p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div
                  aria-hidden="true"
                  className="flex size-14 shrink-0 items-center justify-center rounded-full bg-[var(--blush)]/30 text-[var(--mauve)]"
                >
                  <Scissors size={24} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="truncate text-lg font-semibold text-[var(--espresso)]">
                      {serviceName}
                    </h3>
                    <span className="inline-flex items-center rounded-full bg-[var(--blush)]/40 px-3 py-1 text-xs font-medium text-[var(--espresso)]">
                      Pending
                    </span>
                  </div>
                  <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--espresso)]/75">
                    <div className="inline-flex items-center gap-2">
                      <UserRound
                        aria-hidden="true"
                        className="text-[var(--mauve)]"
                        size={16}
                      />
                      <dt className="sr-only">Customer</dt>
                      <dd>{appointment.userName || "Name unavailable"}</dd>
                    </div>
                    <div className="inline-flex items-center gap-2">
                      <Mail
                        aria-hidden="true"
                        className="text-[var(--mauve)]"
                        size={16}
                      />
                      <dt className="sr-only">Email</dt>
                      <dd className="break-all">
                        {appointment.email || "Email unavailable"}
                      </dd>
                    </div>
                    <div className="inline-flex items-center gap-2">
                      <CalendarDays
                        aria-hidden="true"
                        className="text-[var(--mauve)]"
                        size={16}
                      />
                      <dt className="sr-only">Date</dt>
                      <dd>{formatAppointmentDate(appointment.appointmentDate)}</dd>
                    </div>
                    <div className="inline-flex items-center gap-2">
                      <Clock3
                        aria-hidden="true"
                        className="text-[var(--mauve)]"
                        size={16}
                      />
                      <dt className="sr-only">Time</dt>
                      <dd>{formatAppointmentTime(appointment.appointmentTime)}</dd>
                    </div>
                  </dl>
                </div>

                <div className="flex shrink-0 flex-row flex-wrap items-center gap-3 sm:ml-auto">
                  <button
                    type="button"
                    disabled={updatingId !== null}
                    onClick={() =>
                      updateAppointmentState(appointmentId, "approved")
                    }
                    className="rounded-md border border-[var(--sage)] bg-[var(--ivory)] px-4 py-2 text-sm font-medium text-[var(--espresso)] hover:bg-[var(--sage)]/20 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--sage)]"
                  >
                    {updatingId === appointmentId &&
                    updatingState === "approved"
                      ? "Accepting..."
                      : "Accept"}
                  </button>
                  <button
                    type="button"
                    disabled={updatingId !== null}
                    onClick={() =>
                      updateAppointmentState(appointmentId, "cancelled")
                    }
                    className="rounded-md border border-[var(--mauve)] px-4 py-2 text-sm font-medium text-[var(--mauve)] hover:bg-[var(--blush)]/20 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
                  >
                    {updatingId === appointmentId &&
                    updatingState === "cancelled"
                      ? "Rejecting..."
                      : "Reject"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}
    </section>
  );
}