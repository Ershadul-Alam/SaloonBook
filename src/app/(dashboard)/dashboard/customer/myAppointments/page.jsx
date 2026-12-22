"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  CalendarDays,
  Clock3,
  Hourglass,
  Scissors,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { getToken } from "@/lib/core/server";

function getId(value) {
  if (typeof value === "string") {
    return value;
  }

  if (value && typeof value.$oid === "string") {
    return value.$oid;
  }

  return null;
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

function normalizeAppointments(data) {
  const records = Array.isArray(data)
    ? data
    : Array.isArray(data?.appointments)
      ? data.appointments
      : data && typeof data === "object" && data._id
        ? [data]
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
    throw new Error("The appointments response has an unexpected format.");
  }

  return records;
}

export default function MyAppointmentsPage() {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = useSession();
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const [cancellingId, setCancellingId] = useState(null);
  const [cancelError, setCancelError] = useState("");
  const [appointmentToCancel, setAppointmentToCancel] = useState(null);
  const [payingId, setPayingId] = useState(null);
  const [paymentError, setPaymentError] = useState("");
  const customerEmail = session?.user?.email;

  useEffect(() => {
    if (sessionPending) {
      return;
    }

    if (!customerEmail) {
      return;
    }

    let isActive = true;

    async function loadAppointments() {
      setLoading(true);
      setError("");

      try {
        const apiBaseUri = process.env.NEXT_PUBLIC_SERVER_BASE_URI;
        if (!apiBaseUri) {
          throw new Error(
            "Server base URI (NEXT_PUBLIC_SERVER_BASE_URI) is not configured."
          );
        }

        const token = await getToken();
        const appointmentsResponse = await fetch(
          `${apiBaseUri}/appointments`,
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
            `Failed to load appointments (${appointmentsResponse.status}).`
          );
        }

        const appointmentData = normalizeAppointments(
          await appointmentsResponse.json()
        );
        let serviceData = [];

        if (appointmentData.length > 0) {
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
              (service) => !service || !getId(service._id ?? service.id)
            )
          ) {
            throw new Error("The services response has an unexpected format.");
          }
        }

        if (isActive) {
          setAppointments(appointmentData);
          setServices(serviceData);
        }
      } catch (loadError) {
        if (isActive) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Something went wrong while loading appointments."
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
  }, [customerEmail, reloadCount, router, sessionPending]);

  const servicesById = new Map(
    services.map((service) => [
      getId(service._id ?? service.id),
      service.serviceName,
    ])
  );
  const isLoading = sessionPending || (Boolean(customerEmail) && loading);

  async function handleCancelAppointment(appointmentId) {
    setCancelError("");
    setCancellingId(appointmentId);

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
          method: "DELETE",
          headers: {
            authorization: `Bearer ${token}`,
          },
        }
      );
      if (response.status === 401 || response.status === 403) {
        router.replace("/unauthorized");
        return;
      }
      if (!response.ok) {
        throw new Error(`Failed to cancel appointment (${response.status}).`);
      }

      setAppointments((currentAppointments) =>
        currentAppointments.filter(
          (appointment) =>
            getId(appointment._id ?? appointment.id) !== appointmentId
        )
      );
      setAppointmentToCancel(null);
    } catch (cancelRequestError) {
      setCancelError(
        cancelRequestError instanceof Error
          ? cancelRequestError.message
          : "Something went wrong while cancelling the appointment."
      );
    } finally {
      setCancellingId(null);
    }
  }

  async function handlePayWithStripe(appointmentId) {
    setPaymentError("");
    setPayingId(appointmentId);
    let isRedirecting = false;

    try {
      const apiBaseUri = process.env.NEXT_PUBLIC_SERVER_BASE_URI?.replace(
        /\/+$/,
        ""
      );
      if (!apiBaseUri) {
        throw new Error(
          "Server base URI (NEXT_PUBLIC_SERVER_BASE_URI) is not configured."
        );
      }

      const token = await getToken();
      const response = await fetch(
        `${apiBaseUri}/create-checkout-session`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ appointmentId }),
        }
      );

      if (response.status === 401 || response.status === 403) {
        router.replace("/unauthorized");
        return;
      }

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.error || `Failed to start Stripe checkout (${response.status}).`
        );
      }

      if (typeof data.url !== "string" || !data.url) {
        throw new Error("Payment URL was not returned by the server.");
      }

      isRedirecting = true;
      window.location.assign(data.url);
    } catch (paymentRequestError) {
      setPaymentError(
        paymentRequestError instanceof Error
          ? paymentRequestError.message
          : "Something went wrong while starting Stripe checkout."
      );
    } finally {
      if (!isRedirecting) {
        setPayingId(null);
      }
    }
  }

  return (
    <section className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold tracking-tight text-[var(--espresso)]">
          My Appointments
        </h2>
        <p className="mt-1 text-sm text-[var(--espresso)]/75">
          Keep track of your upcoming salon visits and booking status.
        </p>
      </header>

      {isLoading ? (
        <p
          role="status"
          className="rounded-xl border border-[var(--blush)] bg-[var(--ivory)] px-5 py-8 text-center text-sm text-[var(--espresso)]/75"
        >
          Loading your appointments...
        </p>
      ) : !customerEmail ? (
        <p className="rounded-xl border border-[var(--blush)] bg-[var(--ivory)] px-5 py-8 text-center text-sm text-[var(--espresso)]/75">
          Sign in to view your appointments.
        </p>
      ) : error ? (
        <div
          role="alert"
          className="rounded-xl border border-[var(--mauve)] bg-[var(--blush)]/20 p-5 text-center"
        >
          <p className="text-sm text-[var(--espresso)]">{error}</p>
          <button
            type="button"
            onClick={() => setReloadCount((count) => count + 1)}
            className="mt-4 rounded-md bg-[var(--mauve)] px-4 py-2 text-sm font-medium text-[var(--ivory)] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
          >
            Try again
          </button>
        </div>
      ) : appointments.length === 0 ? (
        <div className="rounded-xl border border-[var(--blush)] bg-[var(--ivory)] px-5 py-10 text-center">
          <p className="text-sm text-[var(--espresso)]/75">
            You don&apos;t have any appointments yet.
          </p>
          <Link
            href="/browseServices"
            className="mt-4 inline-flex rounded-md bg-[var(--mauve)] px-4 py-2 text-sm font-medium text-[var(--ivory)] hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
          >
            Browse services
          </Link>
        </div>
      ) : (
        <>
          {paymentError && (
            <p
              role="alert"
              className="rounded-md border border-[var(--mauve)] bg-[var(--blush)]/20 px-4 py-3 text-sm text-[var(--espresso)]"
            >
              {paymentError}
            </p>
          )}
          <ul className="space-y-4">
            {appointments.map((appointment) => {
              const appointmentId = getId(appointment._id ?? appointment.id);
              const serviceName =
                servicesById.get(getId(appointment.serviceId)) ||
                "Service details unavailable";
              const isApproved =
                appointment.appointmentState.toLowerCase() === "approved";
              const paymentStatus =
                typeof appointment.paymentStatus === "string"
                  ? appointment.paymentStatus.trim().toLowerCase()
                  : "";
              const isPaid = paymentStatus === "paid";
              const isUnpaid = paymentStatus === "unpaid";
              const canPay = isApproved && isUnpaid;
              const StatusIcon = isApproved ? BadgeCheck : Hourglass;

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
                    <h3 className="truncate text-lg font-semibold text-[var(--espresso)]">
                      {serviceName}
                    </h3>
                    <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--espresso)]/75">
                      <div className="inline-flex items-center gap-2">
                        <CalendarDays
                          aria-hidden="true"
                          className="text-[var(--mauve)]"
                          size={16}
                        />
                        <dt className="sr-only">Date</dt>
                        <dd>
                          {formatAppointmentDate(appointment.appointmentDate)}
                        </dd>
                      </div>
                      <div className="inline-flex items-center gap-2">
                        <Clock3
                          aria-hidden="true"
                          className="text-[var(--mauve)]"
                          size={16}
                        />
                        <dt className="sr-only">Time</dt>
                        <dd>
                          {formatAppointmentTime(appointment.appointmentTime)}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <div className="flex shrink-0 flex-row flex-wrap items-center gap-3 sm:ml-auto">
                    <span
                      className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium ${isApproved
                          ? "bg-[var(--sage)]/20 text-[var(--espresso)]"
                          : "bg-[var(--blush)]/40 text-[var(--espresso)]"
                        }`}
                    >
                      <StatusIcon aria-hidden="true" size={16} />
                      {appointment.appointmentState}
                    </span>
                    <span className="inline-flex w-fit items-center rounded-full bg-[var(--blush)]/30 px-3 py-1.5 text-sm font-medium capitalize text-[var(--espresso)]">
                      Payment: {appointment.paymentStatus || "Unknown"}
                    </span>
                    {canPay && (
                      <button
                        type="button"
                        disabled={payingId !== null || cancellingId !== null}
                        onClick={() => handlePayWithStripe(appointmentId)}
                        className="rounded-md border border-[var(--mauve)] px-3 py-1.5 text-sm font-medium text-[var(--mauve)] hover:bg-[var(--blush)]/20 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
                      >
                        {payingId === appointmentId
                          ? "Redirecting..."
                          : "Pay with Stripe"}
                      </button>
                    )}
                    {!isPaid && (
                      <button
                        type="button"
                        disabled={cancellingId !== null || payingId !== null}
                        onClick={() => {
                          setCancelError("");
                          setAppointmentToCancel({
                            id: appointmentId,
                            serviceName,
                          });
                        }}
                        className="rounded-md border border-[var(--mauve)] px-3 py-1.5 text-sm font-medium text-[var(--mauve)] hover:bg-[var(--blush)]/20 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
                      >
                        {cancellingId === appointmentId
                          ? "Cancelling..."
                          : "Cancel appointment"}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <AlertDialog
        open={Boolean(appointmentToCancel)}
        onOpenChange={(open) => {
          if (!open && cancellingId === null) {
            setAppointmentToCancel(null);
            setCancelError("");
          }
        }}
      >
        <AlertDialogContent className="border border-[var(--blush)] bg-[var(--ivory)] text-[var(--espresso)]">
          <AlertDialogHeader>
            <AlertDialogTitle>Cancel this appointment?</AlertDialogTitle>
            <AlertDialogDescription className="text-[var(--espresso)]/75">
              This will cancel your{" "}
              {appointmentToCancel?.serviceName || "salon"} appointment. This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {cancelError && (
            <p
              role="alert"
              className="rounded-md border border-[var(--mauve)] bg-[var(--blush)]/20 px-3 py-2 text-sm text-[var(--espresso)]"
            >
              {cancelError}
            </p>
          )}
          <AlertDialogFooter>
            <AlertDialogCancel
              disabled={cancellingId !== null}
              className="border-[var(--blush)] text-[var(--espresso)] hover:bg-[var(--blush)]/20"
            >
              Keep appointment
            </AlertDialogCancel>
            <AlertDialogAction
              type="button"
              disabled={cancellingId !== null}
              onClick={() => {
                if (appointmentToCancel) {
                  handleCancelAppointment(appointmentToCancel.id);
                }
              }}
              className="bg-[var(--mauve)] text-[var(--ivory)] hover:opacity-90"
            >
              {cancellingId !== null
                ? "Cancelling..."
                : "Yes, cancel appointment"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}