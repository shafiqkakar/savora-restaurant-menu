
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";

function getRedirectPath(role?: string | null) {
  if (role === "admin") {
    return "/admin";
  }

  if (role === "waiter") {
    return "/waiter";
  }

  return "/";
}

export default function LoginPage() {
  const router = useRouter();

  const {
    data: session,
    isPending: sessionPending,
  } = authClient.useSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Redirect users who are already logged in.
  useEffect(() => {
    if (sessionPending || !session?.user) {
      return;
    }

    const destination = getRedirectPath(session.user.role);

    router.replace(destination);
    router.refresh();
  }, [sessionPending, session, router]);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !normalizedEmail.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!password || password.length > 128) {
      setError("Please enter a valid password.");
      return;
    }

    setLoading(true);

    try {
      const result = await authClient.signIn.email({
        email: normalizedEmail,
        password,
        rememberMe: true,
      });

      if (result.error) {
        setError(
          result.error.message || "Invalid email or password."
        );
        return;
      }

      const role = result.data?.user?.role;
      const destination = getRedirectPath(role);

      router.replace(destination);
      router.refresh();
    } catch {
      setError("Unable to login. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  // Avoid showing the login form while checking an existing session.
  if (sessionPending || session?.user) {
    return (
      <main className="min-h-screen bg-[#151512] flex items-center justify-center px-5">
        <p className="text-[#c6aa79] text-sm">
          {sessionPending ? "Checking your session..." : "Redirecting..."}
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#151512] flex items-center justify-center px-5 py-12">
      <div className="w-full max-w-md bg-[#22221e] border border-[#bda477]/30 rounded-2xl p-8 shadow-2xl">

        {/* Brand */}
        <div className="text-center mb-8">
          <p className="text-[#c6aa79] tracking-[5px] text-sm mb-3">
            SAVORA
          </p>

          <h1 className="text-3xl text-[#f5efe3] font-serif">
            Welcome Back
          </h1>

          <p className="text-gray-400 text-sm mt-3">
            Sign in to your SAVORA account.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-5">

          {/* Email */}
          <div>
            <label className="block text-[#e9dfce] text-sm mb-2">
              Email Address
            </label>

            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
              autoComplete="email"
              maxLength={254}
              className="w-full rounded-lg bg-[#151512] border border-[#bda477]/30 px-4 py-3 text-white outline-none focus:border-[#c6aa79]"
            />
          </div>

          {/* Password */}
          <div>
            <label className="block text-[#e9dfce] text-sm mb-2">
              Password
            </label>

            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                maxLength={128}
                autoComplete="current-password"
                className="w-full rounded-lg bg-[#151512] border border-[#bda477]/30 px-4 py-3 pr-20 text-white outline-none focus:border-[#c6aa79]"
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#c6aa79] text-sm"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div
              role="alert"
              className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3"
            >
              <p className="text-red-400 text-sm">
                {error}
              </p>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#c6aa79] text-[#171713] py-3 rounded-lg font-semibold hover:bg-[#ddc397] transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? "Signing in..." : "Login"}
          </button>

        </form>

        {/* Register Link */}
        <div className="text-center mt-6">
          <p className="text-gray-400 text-sm">
            Don't have an account?{" "}
            <Link
              href="/register"
              className="text-[#c6aa79] hover:underline"
            >
              Create Account
            </Link>
          </p>
        </div>

        {/* Footer */}
        <p className="text-center text-gray-500 text-xs mt-8">
          SAVORA Restaurant
        </p>

      </div>
    </main>
  );
}
