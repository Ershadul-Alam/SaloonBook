"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Toaster, toast } from "@/components/ui/toast";
import { useSession } from "@/lib/auth-client";
import { getToken } from "@/lib/core/server";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const APPOINTMENT_TIMES = Array.from({ length: 8 }, (_, index) => {
  const hour = 9 + index;
  const displayHour = hour % 12 || 12;
  const period = hour < 12 ? "AM" : "PM";

  return {
    value: `${String(hour).padStart(2, "0")}:00`,
    label: `${displayHour}:00 ${period}`,
  };
});

function getLocalDateString() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function ServiceDetailsPage() {
  const { id } = useParams();
  const router = useRouter();
  const { data: session, isPending: sessionPending } = useSession();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);
  const [showAppointmentOptions, setShowAppointmentOptions] = useState(false);
  const [minimumDate, setMinimumDate] = useState("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [appointmentError, setAppointmentError] = useState("");
  const [submittingAppointment, setSubmittingAppointment] = useState(false);
  const [appointmentSubmitted, setAppointmentSubmitted] = useState(false);

  useEffect(() => {
    let isActive = true;

    async function loadService() {
      setLoading(true);
      setError("");
      setService(null);
      setShowAppointmentOptions(false);
      setMinimumDate("");
      setAppointmentDate("");
      setAppointmentTime("");
      setAppointmentError("");
      setAppointmentSubmitted(false);

      try {
        const apiBaseUri = process.env.NEXT_PUBLIC_SERVER_BASE_URI;
        if (!apiBaseUri) {
          throw new Error(
            "Server base URI (NEXT_PUBLIC_SERVER_BASE_URI) is not configured."
          );
        }

        const token = await getToken();
        const response = await fetch(`${apiBaseUri}/services`, {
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
          throw new Error(`Failed to load services (${response.status}).`);
        }

        const services = await response.json();
        if (
          !Array.isArray(services) ||
          services.some((item) => !item || item._id == null)
        ) {
          throw new Error("The services response has an unexpected format.");
        }

        const matchingService = services.find(
          (item) => String(item._id) === id
        );
        if (!matchingService) {
          throw new Error("This service could not be found.");
        }

        if (isActive) {
          setService(matchingService);
        }
      } catch (loadError) {
        if (isActive) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Something went wrong while loading this service."
          );
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    loadService();
    return () => {
      isActive = false;
    };
  }, [id, reloadCount, router]);

  function openAppointmentOptions() {
    setMinimumDate(getLocalDateString());
    setAppointmentError("");
    setShowAppointmentOptions(true);
  }

  async function handleMakeAppointment(event) {
    event.preventDefault();
    setAppointmentError("");

    if (!appointmentDate || appointmentDate < getLocalDateString()) {
      setAppointmentError("Choose today or a future date.");
      return;
    }

    if (!APPOINTMENT_TIMES.some((time) => time.value === appointmentTime)) {
      setAppointmentError("Choose an appointment time between 9 AM and 4 PM.");
      return;
    }

    if (!session?.user?.id || !session.user.name || !session.user.email) {
      setAppointmentError("Sign in to make an appointment.");
      return;
    }

    const apiBaseUri = process.env.NEXT_PUBLIC_SERVER_BASE_URI;
    if (!apiBaseUri) {
      setAppointmentError(
        "Server base URI (NEXT_PUBLIC_SERVER_BASE_URI) is not configured."
      );
      return;
    }

    setSubmittingAppointment(true);
    try {
      const token = await getToken();
      const response = await fetch(`${apiBaseUri}/appointments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          clientId: session.user.id,
          userName: session.user.name,
          email: session.user.email,
          appointmentDate,
          appointmentTime,
          serviceId: service._id,
          appointmentState: "pending",
          paymentStatus: "unpaid",
        }),
      });

      if (response.status === 401 || response.status === 403) {
        router.replace("/unauthorized");
        return;
      }

      if (response.status === 409) {
        setAppointmentError(
          "This service is inactive or the selected date and time is no longer available. Please choose another appointment slot."
        );
        return;
      }

      if (!response.ok) {
        throw new Error(`Failed to make appointment (${response.status}).`);
      }

      setAppointmentSubmitted(true);
      toast.add({
        title: "Appointment requested",
        description: "Your appointment request is pending.",
        type: "success",
      });
    } catch (submitError) {
      toast.add({
        title: "Appointment request failed",
        description:
          submitError instanceof Error
            ? submitError.message
            : "Something went wrong while making the appointment.",
        type: "error",
      });
    } finally {
      setSubmittingAppointment(false);
    }
  }

  const isServiceActive =
    String(service?.status || "active").toLowerCase() === "active";
  const price = Number(service?.price);

  return (
    <main className="min-h-full bg-[var(--ivory)] px-4 py-8 text-[var(--espresso)] sm:px-6 sm:py-12">
      <Toaster />
      <div className="mx-auto max-w-6xl">
        <Link
          href="/browseServices"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[var(--mauve)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--mauve)]"
        >
          <ArrowLeft aria-hidden="true" size={16} />
          All services
        </Link>

        {loading ? (
          <p
            role="status"
            className="py-16 text-center text-sm text-[var(--espresso)]/75"
          >
            Loading service details...
          </p>
        ) : error ? (
          <div
            role="alert"
            className="rounded-xl border border-[var(--mauve)] bg-[var(--blush)]/20 p-6 text-center"
          >
            <p className="text-sm">{error}</p>
            <Button
              type="button"
              variant="outline"
              className="mt-4 border-[var(--mauve)] text-[var(--espresso)] hover:bg-[var(--blush)]/30"
              onClick={() => setReloadCount((count) => count + 1)}
            >
              Try again
            </Button>
          </div>
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)]">
            <Card className="border border-[var(--blush)] bg-gradient-to-br from-[var(--blush)]/45 via-[var(--ivory)] to-[var(--sage)]/25 text-[var(--espresso)] shadow-sm">
              {service.image ? (
                <img
                  src={service.image}
                  alt={service.serviceName || "Salon service"}
                  className="max-h-[28rem] w-full object-cover"
                />
              ) : (
                <div
                  aria-hidden="true"
                  className="flex h-64 items-center justify-center bg-[var(--blush)]/25 text-sm font-medium text-[var(--espresso)]/70"
                >
                  Salon service
                </div>
              )}
              <CardHeader className="gap-3">
                <span className="w-fit rounded-full bg-[var(--sage)]/20 px-3 py-1 text-xs font-medium text-[var(--espresso)]">
                  {service.category || "Salon service"}
                </span>
                <CardTitle className="text-2xl font-bold text-[var(--espresso)] sm:text-3xl">
                  {service.serviceName || "Untitled service"}
                </CardTitle>
                <CardDescription className="text-base leading-7 text-[var(--espresso)]/80">
                  {service.description || "No description provided."}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <dl className="grid gap-4 border-t border-[var(--blush)] pt-5 sm:grid-cols-2">
                  <div>
                    <dt className="text-sm text-[var(--espresso)]/65">Price</dt>
                    <dd className="mt-1 font-semibold">
                      {Number.isFinite(price)
                        ? `$${price.toFixed(2)}`
                        : service.price || "Price unavailable"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-[var(--espresso)]/65">
                      Duration
                    </dt>
                    <dd className="mt-1 font-semibold">
                      {service.duration
                        ? `${service.duration} minutes`
                        : "Duration unavailable"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-sm text-[var(--espresso)]/65">
                      Service status
                    </dt>
                    <dd className="mt-1 font-semibold capitalize">
                      {service.status || "active"}
                    </dd>
                  </div>
                </dl>
              </CardContent>
            </Card>

            <Card className="border border-[var(--blush)] bg-gradient-to-br from-[var(--blush)]/45 via-[var(--ivory)] to-[var(--sage)]/25 text-[var(--espresso)] shadow-sm lg:sticky lg:top-6">
              <CardHeader>
                <CardTitle className="text-xl font-semibold text-[var(--espresso)]">
                  Make an appointment
                </CardTitle>
                <CardDescription className="leading-6 text-[var(--espresso)]/75">
                  Choose a preferred date and time between 9:00 AM and 4:00 PM.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col gap-4">
                {!isServiceActive ? (
                  <p className="rounded-md bg-[var(--blush)]/25 p-3 text-sm">
                    This service is currently unavailable for appointments.
                  </p>
                ) : (
                  <>
                    {!showAppointmentOptions ? (
                      <Button
                        type="button"
                        className="w-full bg-[var(--mauve)] text-[var(--ivory)] hover:opacity-90"
                        onClick={openAppointmentOptions}
                      >
                        Choose date and time
                      </Button>
                    ) : (
                      <form
                        onSubmit={handleMakeAppointment}
                        className="flex flex-col gap-4"
                      >
                        <label className="flex flex-col gap-2 text-sm font-medium">
                          Date
                          <input
                            type="date"
                            min={minimumDate}
                            required
                            value={appointmentDate}
                            onChange={(event) => {
                              const selectedDate = event.target.value;
                              if (!selectedDate || selectedDate >= minimumDate) {
                                setAppointmentDate(selectedDate);
                                setAppointmentSubmitted(false);
                                setAppointmentError("");
                              }
                            }}
                            className="rounded-md border border-[var(--blush)] bg-[var(--ivory)] px-3 py-2 text-[var(--espresso)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
                          />
                        </label>
                        <label className="flex flex-col gap-2 text-sm font-medium">
                          Time
                          <select
                            required
                            value={appointmentTime}
                            onChange={(event) => {
                              setAppointmentTime(event.target.value);
                              setAppointmentSubmitted(false);
                              setAppointmentError("");
                            }}
                            className="rounded-md border border-[var(--blush)] bg-[var(--ivory)] px-3 py-2 text-[var(--espresso)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
                          >
                            <option value="">Select a time</option>
                            {APPOINTMENT_TIMES.map((time) => (
                              <option key={time.value} value={time.value}>
                                {time.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        {appointmentError && (
                          <p
                            role="alert"
                            className="rounded-md border border-[var(--mauve)] bg-[var(--blush)]/20 px-3 py-2 text-sm"
                          >
                            {appointmentError}
                          </p>
                        )}
                        {!sessionPending && !session?.user && (
                          <p className="text-sm text-[var(--espresso)]/75">
                            You can select a time now, but you need to{" "}
                            <Link
                              href="/signin"
                              className="font-medium text-[var(--mauve)] underline"
                            >
                              sign in
                            </Link>{" "}
                            before making an appointment.
                          </p>
                        )}
                        <Button
                          type="submit"
                          disabled={
                            submittingAppointment ||
                            appointmentSubmitted ||
                            sessionPending
                          }
                          className="w-full bg-[var(--mauve)] text-[var(--ivory)] hover:opacity-90"
                        >
                          {submittingAppointment
                            ? "Submitting..."
                            : appointmentSubmitted
                              ? "Appointment Requested"
                              : "Make Appointment"}
                        </Button>
                      </form>
                    )}
                    <p className="text-xs leading-5 text-[var(--espresso)]/65">
                      Requests are submitted with a pending status. Please
                      choose a date and time from the available options.
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </main>
  );
}