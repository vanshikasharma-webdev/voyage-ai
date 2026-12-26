
"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  const requestedNext = searchParams.get("next");

  const safeNext =
    requestedNext &&
    requestedNext.startsWith("/") &&
    !requestedNext.startsWith("//")
      ? requestedNext
      : "/dashboard";

  const loginUrl = `/login?next=${encodeURIComponent(safeNext)}`;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  async function handleSignup(e) {
    e.preventDefault();
    setMessage("");

    if (password.length < 6) {
      setMessage("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: name.trim(),
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(safeNext)}`,
        },
      });

      if (error) throw error;

      if (data.session) {
        router.push(safeNext);
        router.refresh();
      } else {
        setMessage(
          "Account created! Please check your email to confirm your account."
        );
      }
    } catch (error) {
      setMessage(error.message || "Unable to create account.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#080B10] px-5 py-12 text-white">
      <div className="w-full max-w-md rounded-3xl border border-[#D6AD60]/20 bg-[#111722] p-8 shadow-2xl">
        <Link
          href="/"
          className="mb-8 block text-center text-2xl font-bold tracking-[4px] text-[#D6AD60]"
        >
          VOYAGE AI
        </Link>

        <h1 className="mb-2 text-center font-serif text-4xl">
          Create Account
        </h1>

        <p className="mb-8 text-center text-sm text-gray-400">
          Start planning your next unforgettable journey.
        </p>

        <form onSubmit={handleSignup} className="space-y-5">
          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Full Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              required
              className="w-full rounded-xl border border-white/10 bg-[#080B10] px-4 py-3 outline-none focus:border-[#D6AD60]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              className="w-full rounded-xl border border-white/10 bg-[#080B10] px-4 py-3 outline-none focus:border-[#D6AD60]"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm text-gray-300">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a password"
              minLength={6}
              required
              className="w-full rounded-xl border border-white/10 bg-[#080B10] px-4 py-3 outline-none focus:border-[#D6AD60]"
            />
          </div>

          {message && (
            <p className="rounded-xl bg-[#D6AD60]/10 p-3 text-sm text-[#E9C987]">
              {message}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#D6AD60] py-3 font-semibold text-[#080B10] transition hover:bg-[#E9C987] disabled:opacity-50"
          >
            {loading ? "Creating Account..." : "Create Account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-400">
          Already have an account?{" "}
          <Link href={loginUrl} className="text-[#D6AD60] hover:underline">
            Login
          </Link>
        </p>

        <Link
          href="/"
          className="mt-5 block text-center text-sm text-gray-500 hover:text-white"
        >
          ← Back to Home
        </Link>
      </div>
    </main>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#080B10] text-[#D6AD60]">
          Loading...
        </main>
      }
    >
      <SignupForm />
    </Suspense>
  );
}
