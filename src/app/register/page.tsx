
"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleRegister(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }

    if (password.length < 10) {
      setError("Password must be at least 10 characters.");
      return;
    }

    if (password.length > 128) {
      setError("Password cannot exceed 128 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const result = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password,
      });

      if (result.error) {
        setError(result.error.message || "Registration failed. Please try again.");
        setLoading(false);
        return;
      }

      router.replace("/");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#151512] text-[#f5efe3] flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">

        {/* Brand */}
        <div className="text-center mb-8">
          <Link
            href="/"
            className="text-[#c6aa79] text-3xl font-serif tracking-[7px]"
          >
            SAVORA
          </Link>

          <p className="text-[#a9a092] text-xs tracking-[4px] mt-3 uppercase">
            A Taste of Excellence
          </p>
        </div>

        {/* Registration Card */}
        <div className="bg-[#22221e] border border-[#bda477]/30 rounded-2xl p-7 sm:p-9 shadow-2xl">

          <div className="text-center mb-8">
            <p className="text-[#c6aa79] text-xs tracking-[3px] uppercase mb-3">
              Join SAVORA
            </p>

            <h1 className="text-3xl font-serif text-[#f5efe3]">
              Create Account
            </h1>

            <p className="text-[#aaa397] text-sm mt-3">
              Create your account and enjoy delicious food.
            </p>
          </div>

          <form onSubmit={handleRegister} className="space-y-5">

            {/* Full Name */}
            <div>
              <label className="block text-sm text-[#e9dfce] mb-2">
                Full Name
              </label>

              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                autoComplete="name"
                required
                minLength={2}
                maxLength={100}
                className="w-full bg-[#151512] border border-[#bda477]/25 rounded-lg px-4 py-3 text-sm text-white placeholder:text-[#77746c] outline-none focus:border-[#c6aa79] transition"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm text-[#e9dfce] mb-2">
                Email Address
              </label>

              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
                required
                className="w-full bg-[#151512] border border-[#bda477]/25 rounded-lg px-4 py-3 text-sm text-white placeholder:text-[#77746c] outline-none focus:border-[#c6aa79] transition"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm text-[#e9dfce] mb-2">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 10 characters"
                  autoComplete="new-password"
                  required
                  minLength={10}
                  maxLength={128}
                  className="w-full bg-[#151512] border border-[#bda477]/25 rounded-lg px-4 py-3 pr-20 text-sm text-white placeholder:text-[#77746c] outline-none focus:border-[#c6aa79] transition"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-[#c6aa79] hover:text-[#f5efe3]"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm text-[#e9dfce] mb-2">
                Confirm Password
              </label>

              <input
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                autoComplete="new-password"
                required
                minLength={10}
                maxLength={128}
                className="w-full bg-[#151512] border border-[#bda477]/25 rounded-lg px-4 py-3 text-sm text-white placeholder:text-[#77746c] outline-none focus:border-[#c6aa79] transition"
              />
            </div>

            {/* Error */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3">
                <p className="text-red-400 text-sm">{error}</p>
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#c6aa79] hover:bg-[#d6bd91] disabled:opacity-50 disabled:cursor-not-allowed text-[#151512] font-semibold tracking-wide rounded-lg py-3.5 transition duration-200"
            >
              {loading ? "Creating Account..." : "CREATE ACCOUNT"}
            </button>

          </form>

          {/* Login Link */}
          <div className="mt-7 pt-6 border-t border-[#bda477]/20 text-center">
            <p className="text-[#aaa397] text-sm">
              Already have an account?{" "}
              <Link
                href="/login"
                className="text-[#c6aa79] hover:text-[#f5efe3] font-semibold transition"
              >
                Sign In
              </Link>
            </p>
          </div>

        </div>

        <p className="text-center text-[#77746c] text-xs mt-7">
          © {new Date().getFullYear()} SAVORA. All rights reserved.
        </p>

      </div>
    </main>
  );
}
