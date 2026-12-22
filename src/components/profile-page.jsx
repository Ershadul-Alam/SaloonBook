"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient, signOut } from "@/lib/auth-client";

export default function ProfilePage({ role }) {
  const { data: session, isPending } = authClient.useSession();
  const router = useRouter();
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSave(event) {
    event.preventDefault();
    setMessage("");
    setError("");

    const trimmedName = (name || session?.user?.name || "").trim();
    if (!trimmedName) {
      setError("Name cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      const { error: updateError } = await authClient.updateUser({
        name: trimmedName,
      });

      if (updateError) {
        throw new Error(updateError.message || "Failed to update your profile.");
      }

      setName(trimmedName);
      setMessage("Profile updated successfully.");
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : "Failed to update your profile."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleSignOut() {
    setSigningOut(true);
    await signOut({
      fetchOptions: {
        onSuccess: () => {
          router.replace("/signin");
          router.refresh();
        },
      },
    });
  }

  if (isPending) {
    return (
      <p role="status" className="text-sm text-[var(--espresso)]/75">
        Loading your profile...
      </p>
    );
  }

  if (!session?.user) {
    return (
      <p className="text-sm text-[var(--espresso)]/75">
        Your profile information is unavailable.
      </p>
    );
  }

  const user = session.user;
  const displayName = name || user.name;
  const initials =
    displayName
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "SB";

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-[var(--espresso)]">
          My Profile
        </h2>
        <p className="mt-1 text-sm text-[var(--espresso)]/75">
          View and update your personal account details.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <section className="rounded-xl border border-[var(--blush)] bg-[var(--ivory)] p-6 shadow-sm">
          <div className="flex flex-col items-center text-center">
            <div className="flex size-24 items-center justify-center rounded-full bg-[var(--blush)] text-2xl font-bold text-[var(--espresso)]">
              {initials}
            </div>
            <h3 className="mt-4 text-lg font-semibold text-[var(--espresso)]">
              {displayName}
            </h3>
            <p className="mt-1 break-all text-sm text-[var(--espresso)]/70">
              {user.email}
            </p>
            <span className="mt-4 rounded-full border border-[var(--sage)] bg-[var(--sage)]/15 px-3 py-1 text-xs font-semibold capitalize text-[var(--espresso)]">
              {role}
            </span>
          </div>
        </section>

        <section className="rounded-xl border border-[var(--blush)] bg-[var(--ivory)] p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-[var(--espresso)]">
            Account Details
          </h3>

          {message && (
            <p
              role="status"
              className="mt-4 rounded-md border border-[var(--sage)] bg-[var(--sage)]/15 px-3 py-2 text-sm text-[var(--espresso)]"
            >
              {message}
            </p>
          )}

          {error && (
            <p
              role="alert"
              className="mt-4 rounded-md border border-[var(--mauve)] bg-[var(--blush)]/30 px-3 py-2 text-sm text-[var(--espresso)]"
            >
              {error}
            </p>
          )}

          <form onSubmit={handleSave} className="mt-5 space-y-4">
            <div>
              <label
                htmlFor="profile-name"
                className="block text-sm font-medium text-[var(--espresso)]"
              >
                Full Name
              </label>
              <input
                id="profile-name"
                name="name"
                type="text"
                required
                autoComplete="name"
                value={displayName}
                onChange={(event) => setName(event.target.value)}
                className="mt-1 w-full rounded-md border border-[var(--blush)] bg-white px-3 py-2 text-sm text-[var(--espresso)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
              />
            </div>

            <div>
              <label
                htmlFor="profile-email"
                className="block text-sm font-medium text-[var(--espresso)]"
              >
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                value={user.email}
                readOnly
                className="mt-1 w-full rounded-md border border-[var(--blush)] bg-[var(--blush)]/20 px-3 py-2 text-sm text-[var(--espresso)]/70"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="profile-role"
                  className="block text-sm font-medium text-[var(--espresso)]"
                >
                  Account Role
                </label>
                <input
                  id="profile-role"
                  value={role}
                  readOnly
                  className="mt-1 w-full rounded-md border border-[var(--blush)] bg-[var(--blush)]/20 px-3 py-2 text-sm capitalize text-[var(--espresso)]/70"
                />
              </div>
              <div>
                <span className="block text-sm font-medium text-[var(--espresso)]">
                  Email Status
                </span>
                <div className="mt-1 flex h-10 items-center rounded-md border border-[var(--blush)] bg-[var(--blush)]/20 px-3 text-sm text-[var(--espresso)]/70">
                  {user.emailVerified ? "Verified" : "Not verified"}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="submit"
                disabled={saving}
                className="rounded-md bg-[var(--mauve)] px-4 py-2 text-sm font-medium text-[var(--ivory)] transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
              <button
                type="button"
                disabled={signingOut}
                onClick={handleSignOut}
                className="rounded-md border border-[var(--mauve)] px-4 py-2 text-sm font-medium text-[var(--mauve)] transition-colors hover:bg-[var(--blush)]/30 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
              >
                {signingOut ? "Signing out..." : "Sign Out"}
              </button>
            </div>
          </form>
        </section>
      </div>
    </div>
  );
}
