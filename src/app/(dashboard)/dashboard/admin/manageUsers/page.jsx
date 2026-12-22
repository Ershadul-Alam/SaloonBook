"use client";

import { getToken } from "@/lib/core/server";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function ManageUsersPage() {
  const router = useRouter();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [roleError, setRoleError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    let isActive = true;

    async function loadUsers() {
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
        const response = await fetch(`${apiBaseUri}/user`, {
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
          throw new Error(`Failed to load users (${response.status}).`);
        }

        const data = await response.json();
        if (
          !Array.isArray(data) ||
          data.some(
            (user) =>
              !user ||
              (user._id == null && user.id == null) ||
              typeof user.name !== "string" ||
              typeof user.email !== "string"
          )
        ) {
          throw new Error("The users response has an unexpected format.");
        }

        if (isActive) {
          setUsers(data);
        }
      } catch (error) {
        if (isActive) {
          setLoadError(
            error instanceof Error
              ? error.message
              : "Something went wrong while loading users."
          );
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    }

    loadUsers();
    return () => {
      isActive = false;
    };
  }, [reloadCount, router]);

  async function toggleAdminRole(user) {
    const userId = user._id ?? user.id;
    const role = user.role === "admin" ? "customer" : "admin";
    setUpdatingId(userId);
    setRoleError("");

    try {
      const apiBaseUri = process.env.NEXT_PUBLIC_SERVER_BASE_URI;
      if (!apiBaseUri) {
        throw new Error(
          "Server base URI (NEXT_PUBLIC_SERVER_BASE_URI) is not configured."
        );
      }

      const token = await getToken();
      const response = await fetch(
        `${apiBaseUri}/user/${encodeURIComponent(userId)}`,
        {
          method: "PATCH",
          headers: { 
            "Content-Type": "application/json",
            authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ role }),
        }
      );
      if (response.status === 401 || response.status === 403) {
          router.replace("/unauthorized");
          return;
        }
      if (!response.ok) {
        throw new Error(`Failed to update user role (${response.status}).`);
      }

      setUsers((currentUsers) =>
        currentUsers.map((currentUser) =>
          (currentUser._id ?? currentUser.id) === userId
            ? { ...currentUser, role }
            : currentUser
        )
      );
    } catch (error) {
      setRoleError(
        error instanceof Error
          ? error.message
          : "Something went wrong while updating the user role."
      );
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[var(--espresso)]">
          Manage Users
        </h2>
        <p className="mt-1 text-sm text-[var(--espresso)]/75">
          View user details and manage administrator access.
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

      {roleError && (
        <p
          role="alert"
          className="rounded-md border border-[var(--mauve)] bg-[var(--blush)]/30 px-3 py-2 text-sm text-[var(--espresso)]"
        >
          {roleError}
        </p>
      )}

      {loading ? (
        <p role="status" className="text-sm text-[var(--espresso)]/75">
          Loading users...
        </p>
      ) : users.length === 0 && !loadError ? (
        <p className="text-sm text-[var(--espresso)]/75">
          No users were found.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-[var(--blush)] bg-[var(--ivory)] shadow-sm">
          <table className="w-full min-w-[36rem] text-left text-sm text-[var(--espresso)]">
            <thead className="border-b border-[var(--blush)] bg-[var(--blush)]/20">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Name
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Email
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Role
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--blush)]/60">
              {users.map((user) => {
                const userId = user._id ?? user.id;
                const isAdmin = user.role === "admin";
                const nextRole = isAdmin ? "customer" : "admin";

                return (
                  <tr key={userId}>
                    <td className="px-4 py-3 font-medium">
                      {user.name || "Unnamed user"}
                    </td>
                    <td className="px-4 py-3">{user.email}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={isAdmin}
                          aria-label={`Set ${user.name || user.email} role to ${nextRole}`}
                          disabled={updatingId !== null}
                          onClick={() => toggleAdminRole(user)}
                          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)] disabled:cursor-not-allowed disabled:opacity-60 ${
                            isAdmin
                              ? "bg-[var(--mauve)]"
                              : "bg-[var(--espresso)]/25"
                          }`}
                        >
                          <span
                            className={`inline-block size-4 rounded-full bg-[var(--ivory)] transition-transform ${
                              isAdmin ? "translate-x-6" : "translate-x-1"
                            }`}
                          />
                        </button>
                        <span className="capitalize">
                          {user.role || "customer"}
                        </span>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}