"use client";

import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation"; // 1. Import useRouter instead of Router

export default function SignUpPage() { // 2. Remove unused formData parameter
    const router = useRouter(); // 3. Initialize router

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        const { data, error } = await authClient.signUp.email({
            email,
            password,
            name,
            callbackURL: "/"
        });

        router.replace("/");
        router.refresh();
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-[var(--ivory)] px-4 py-12 text-[var(--espresso)]">
            <div className="w-full max-w-md rounded-xl border border-[var(--blush)] bg-[var(--ivory)] p-8 shadow-sm">
                <div className="mb-6 text-center">
                    <h1 className="text-2xl font-bold tracking-tight text-[var(--espresso)]">
                        Create an account
                    </h1>
                    <p className="mt-2 text-sm text-[var(--espresso)]/80">
                        Join SalonBook to book and manage your appointments.
                    </p>
                </div>


                <form onSubmit={handleSubmit} className="space-y-4">
                    {error && (
                        <p
                            role="alert"
                            className="rounded-md border border-[var(--mauve)] bg-[var(--blush)]/30 px-3 py-2 text-sm text-[var(--espresso)]"
                        >
                            {error}
                        </p>
                    )}

                    <div>
                        <label
                            htmlFor="name"
                            className="block text-sm font-medium text-[var(--espresso)]"
                        >
                            Full Name
                        </label>
                        <input
                            id="name"
                            name="name"
                            type="text"
                            required
                            autoComplete="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Jane Doe"
                            className="mt-1 w-full rounded-md border border-[var(--blush)] bg-[var(--ivory)] px-3 py-2 text-sm text-[var(--espresso)] placeholder:text-[var(--espresso)]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="email"
                            className="block text-sm font-medium text-[var(--espresso)]"
                        >
                            Email
                        </label>
                        <input
                            id="email"
                            name="email"
                            type="email"
                            required
                            autoComplete="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="jane@example.com"
                            className="mt-1 w-full rounded-md border border-[var(--blush)] bg-[var(--ivory)] px-3 py-2 text-sm text-[var(--espresso)] placeholder:text-[var(--espresso)]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="password"
                            className="block text-sm font-medium text-[var(--espresso)]"
                        >
                            Password
                        </label>
                        <input
                            id="password"
                            name="password"
                            type="password"
                            required
                            minLength={8}
                            autoComplete="new-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="At least 8c characters"
                            className="mt-1 w-full rounded-md border border-[var(--blush)] bg-[var(--ivory)] px-3 py-2 text-sm text-[var(--espresso)] placeholder:text-[var(--espresso)]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="confirmPassword"
                            className="block text-sm font-medium text-[var(--espresso)]"
                        >
                            Confirm Password
                        </label>
                        <input
                            id="confirmPassword"
                            name="confirmPassword"
                            type="password"
                            required
                            minLength={8}
                            autoComplete="new-password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Re-enter your password"
                            className="mt-1 w-full rounded-md border border-[var(--blush)] bg-[var(--ivory)] px-3 py-2 text-sm text-[var(--espresso)] placeholder:text-[var(--espresso)]/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full rounded-md bg-[var(--mauve)] px-4 py-2.5 text-sm font-medium text-[var(--ivory)] transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
                    >
                        Sign Up
                    </button>
                </form>


                <p className="mt-6 text-center text-sm text-[var(--espresso)]/80">
                    Already have an account?{" "}
                    <Link
                        href="/signin"
                        className="font-medium text-[var(--mauve)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--mauve)]"
                    >
                        Sign In
                    </Link>
                </p>
            </div>
        </main>
    );
}
