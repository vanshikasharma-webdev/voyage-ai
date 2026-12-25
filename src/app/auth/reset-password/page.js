
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [verified, setVerified] = useState(false);
  const [message, setMessage] = useState("Verifying reset link...");

  useEffect(() => {
    let active = true;

    async function verifySession() {
      const supabase = createClient();

      const { data, error } = await supabase.auth.getUser();

      if (!active) return;

      if (error || !data.user) {
        setMessage(
          "Reset link verification failed. Please request a fresh reset link."
        );
        return;
      }

      setVerified(true);
      setMessage("");
    }

    verifySession();

    return () => {
      active = false;
    };
  }, []);

  async function handleResetPassword(e) {
    e.preventDefault();

    if (password.length < 6) {
      setMessage("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const supabase = createClient();

      const { error } = await supabase.auth.updateUser({
        password,
      });

      if (error) throw error;

      setMessage("Password updated successfully!");

      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch (error) {
      setMessage(error.message || "Unable to update password.");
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

        <h1 className="mb-3 text-center font-serif text-4xl">
          Reset Password
        </h1>

        {!verified ? (
          <p className="mt-6 text-center text-sm text-[#E9C987]">
            {message}
          </p>
        ) : (
          <form onSubmit={handleResetPassword} className="mt-8 space-y-5">
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                New Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter new password"
                minLength={6}
                required
                className="w-full rounded-xl border border-white/10 bg-[#080B10] px-4 py-3 outline-none focus:border-[#D6AD60]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Confirm New Password
              </label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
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
              className="w-full rounded-xl bg-[#D6AD60] py-3 font-semibold text-[#080B10] hover:bg-[#E9C987] disabled:opacity-50"
            >
              {loading ? "Updating..." : "Update Password"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
