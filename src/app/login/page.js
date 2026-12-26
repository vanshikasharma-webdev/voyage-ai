
"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

function LoginForm() {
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

  const signupUrl = `/signup?next=${encodeURIComponent(safeNext)}`;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(
    searchParams.get("error")
      ? "Email verification failed. Please try again."
      : ""
  );

  async function handleLogin(e) {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) throw error;

      console.log("Login successful:", data.user.email);

      router.push(safeNext);
      router.refresh();
    } catch (error) {
      setMessage(error.message || "Unable to login. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleForgotPassword() {
    if (!email.trim()) {
      setMessage("Please enter your registered email address first.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent("/auth/reset-password")}`,
        }
      );

      if (error) throw error;

      setMessage("Password reset link sent! Please check your email inbox.");
    } catch (error) {
      setMessage(error.message || "Unable to send reset email.");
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
          Welcome Back
        </h1>

        <p className="mb-8 text-center text-sm text-gray-400">
          Login to continue planning your journeys.
        </p>

        <form onSubmit={handleLogin} className="space-y-5">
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
              placeholder="Enter your password"
              required
              className="w-full rounded-xl border border-white/10 bg-[#080B10] px-4 py-3 outline-none focus:border-[#D6AD60]"
            />
          </div>

          <div className="text-right">
            <button
              type="button"
              onClick={handleForgotPassword}
              disabled={loading}
              className="text-sm text-[#D6AD60] hover:underline disabled:opacity-50"
            >
              Forgot Password?
            </button>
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
            {loading ? "Please wait..." : "Login"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-400">
          Don't have an account?{" "}
          <Link href={signupUrl} className="text-[#D6AD60] hover:underline">
            Sign Up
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

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#080B10] text-[#D6AD60]">
          Loading...
        </main>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
