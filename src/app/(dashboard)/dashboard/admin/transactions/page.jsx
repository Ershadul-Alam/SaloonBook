"use client";

import { getToken } from "@/lib/core/server";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

function getDateValue(value) {
  if (typeof value === "string") {
    return value;
  }

  if (value && typeof value.$date === "string") {
    return value.$date;
  }

  return null;
}

function normalizeTransactions(data) {
  const records = Array.isArray(data)
    ? data
    : Array.isArray(data?.transactions)
      ? data.transactions
      : null;

  if (
    !records ||
    records.some((transaction) => !transaction || typeof transaction !== "object")
  ) {
    throw new Error("The transactions response has an unexpected format.");
  }

  return records;
}

function formatDate(value, options) {
  const dateValue = getDateValue(value);
  if (!dateValue) {
    return "Not provided";
  }

  const parsedDate = new Date(
    /^\d{4}-\d{2}-\d{2}$/.test(dateValue)
      ? `${dateValue}T00:00:00`
      : dateValue
  );

  return Number.isNaN(parsedDate.getTime())
    ? dateValue
    : new Intl.DateTimeFormat("en", options).format(parsedDate);
}

function formatAmount(transaction) {
  const amount =
    transaction.paymentAmount ??
    transaction.amount ??
    transaction.paidAmount ??
    transaction.totalAmount;

  if (
    (typeof amount !== "number" && typeof amount !== "string") ||
    String(amount).trim() === ""
  ) {
    return "Not provided";
  }

  const currency =
    typeof transaction.currency === "string"
      ? transaction.currency.trim().toUpperCase()
      : "";

  return [amount, currency].filter(Boolean).join(" ");
}

function shortenReference(value) {
  if (!value) {
    return "Not provided";
  }

  return value.length > 24 ? `${value.slice(0, 12)}…${value.slice(-8)}` : value;
}

export default function TransactionsPage() {
  const router = useRouter();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let isActive = true;

    async function loadTransactions() {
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
        const transactionsResponse = await fetch(`${apiBaseUri}/transactions`, {
          cache: "no-store",
          headers: {
            authorization: `Bearer ${token}`,
          },
        });
        if (
          transactionsResponse.status === 401 ||
          transactionsResponse.status === 403
        ) {
          router.replace("/unauthorized");
          return;
        }
        if (!transactionsResponse.ok) {
          throw new Error(
            `Failed to load transactions (${transactionsResponse.status}).`
          );
        }

        const transactionData = normalizeTransactions(
          await transactionsResponse.json()
        );

        if (isActive) {
          setTransactions(transactionData);
        }
      } catch (loadError) {
        if (isActive) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Something went wrong while loading transactions."
          );
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    loadTransactions();
    return () => {
      isActive = false;
    };
  }, [reloadCount, router]);

  return (
    <section className="space-y-6">
      <header>
        <h2 className="text-2xl font-bold tracking-tight text-[var(--espresso)]">
          Transactions
        </h2>
        <p className="mt-1 text-sm text-[var(--espresso)]/75">
          Review payment details and transaction history.
        </p>
      </header>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-[var(--mauve)] bg-[var(--blush)]/20 p-5 text-center"
        >
          <p className="text-sm text-[var(--espresso)]">{error}</p>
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
          Loading transactions...
        </p>
      ) : !error && transactions.length === 0 ? (
        <p className="rounded-xl border border-[var(--blush)] bg-[var(--ivory)] px-5 py-8 text-center text-sm text-[var(--espresso)]/75">
          No transactions were found.
        </p>
      ) : !error ? (
        <div className="overflow-x-auto rounded-xl border border-[var(--blush)] bg-[var(--ivory)] shadow-sm">
          <table className="w-full min-w-[72rem] text-left text-sm text-[var(--espresso)]">
            <thead className="border-b border-[var(--blush)] bg-[var(--blush)]/20">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Customer Information
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Related Service
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Appointment Date
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Payment Amount
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Currency
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Checkout Session
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Payment Status
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Transaction Date
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--blush)]/60">
              {transactions.map((transaction, index) => {
                const checkoutSessionId =
                  transaction.stripeSessionId ||
                  transaction.stripePaymentIntentId ||
                  transaction.transactionID;
                const paymentStatus =
                  typeof transaction.paymentStatus === "string"
                    ? transaction.paymentStatus
                    : "Unknown";
                const customerInformation =
                  transaction.customerInformation || {};
                const rowKey = [
                  transaction.stripeSessionId,
                  transaction.transactionDate,
                  customerInformation.email,
                  transaction.appointmentDate,
                  index,
                ]
                  .filter(Boolean)
                  .join("-");

                return (
                  <tr key={rowKey}>
                    <td className="px-4 py-4">
                      <p className="font-medium">
                        {customerInformation.name || "Name unavailable"}
                      </p>
                      <p className="mt-1 break-all text-xs text-[var(--espresso)]/70">
                        {customerInformation.email || "Email unavailable"}
                      </p>
                    </td>
                    <td className="px-4 py-4">
                      {transaction.relatedService || "Service unavailable"}
                    </td>
                    <td className="px-4 py-4">
                      <p>
                        {formatDate(transaction.appointmentDate, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                      {transaction.appointmentTime && (
                        <p className="mt-1 text-xs text-[var(--espresso)]/70">
                          {transaction.appointmentTime}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-4">{formatAmount(transaction)}</td>
                    <td className="px-4 py-4">
                      {typeof transaction.currency === "string" &&
                      transaction.currency.trim()
                        ? transaction.currency.trim().toUpperCase()
                        : "Not provided"}
                    </td>
                    <td className="px-4 py-4">
                      {checkoutSessionId ? (
                        <span
                          className="font-mono text-xs"
                          title={checkoutSessionId}
                        >
                          {shortenReference(checkoutSessionId)}
                        </span>
                      ) : (
                        "Not provided"
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-flex rounded-full bg-[var(--sage)]/20 px-3 py-1 text-xs font-medium capitalize text-[var(--espresso)]">
                        {paymentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-4">
                      {formatDate(transaction.transactionDate, {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}
    </section>
  );
}