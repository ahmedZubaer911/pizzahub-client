"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { Pizza, UserRound, Store } from "lucide-react";
import { authClient } from "@/lib/auth-client";

export default function RegisterPage() {
  const router = useRouter();

  const [role, setRole] = useState<"customer" | "vendor">("customer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleRegister = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!name.trim()) {
      const message = "Please enter your full name.";
      setError(message);
      toast.warning(message);
      return;
    }

    if (password.length < 8) {
      const message = "Password must contain at least 8 characters.";
      setError(message);
      toast.warning(message);
      return;
    }

    if (role === "vendor" && !businessName.trim()) {
      const message = "Please enter your business name.";
      setError(message);
      toast.warning(message);
      return;
    }

    try {
      setLoading(true);

      const result = await authClient.signUp.email({
        name: name.trim(),
        email: email.trim(),
        password,
        callbackURL: "/login",
        ...(role === "vendor" ? { businessName: businessName.trim() } : {}),
      });

      if (result.error) {
        throw new Error(result.error.message || "Registration failed.");
      }

      toast.success("Account created successfully! Please sign in.");

      router.push("/login");
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.";

      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="flex min-h-[85vh] items-center justify-center bg-[#fffaf3] px-4 py-12 dark:bg-[#211b18] sm:px-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-[#eee2d5] bg-white shadow-xl dark:border-[#51443a] dark:bg-[#382820] md:grid-cols-2">
        {/* Left side */}
        <div className="relative hidden flex-col justify-between overflow-hidden bg-[#c92f24] p-10 text-white md:flex">
          <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full border-40 border-white/10" />
          <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full border-40 border-white/10" />

          <Link href="/" className="relative flex items-center gap-2">
            <Pizza size={32} />
            <span className="text-2xl font-extrabold">PizzaHub</span>
          </Link>

          <div className="relative">
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-orange-200">
              Welcome to PizzaHub
            </p>
            <h1 className="mt-4 text-4xl font-extrabold leading-tight">
              Good food starts with the right choice.
            </h1>
            <p className="mt-5 leading-7 text-white/80">
              Join our community to discover delicious pizzas or grow your
              restaurant business with us.
            </p>
          </div>

          <p className="relative text-sm text-white/70">
            Your next favorite pizza is waiting.
          </p>
        </div>

        {/* Registration form */}
        <div className="p-6 sm:p-10">
          <div className="mb-8">
            <Link
              href="/"
              className="flex items-center gap-2 text-xl font-extrabold text-[#c92f24] md:hidden"
            >
              <Pizza size={25} />
              PizzaHub
            </Link>

            <h2 className="mt-5 text-3xl font-extrabold text-[#29231f] dark:text-[#fffaf3]">
              Create Account
            </h2>
            <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
              Join PizzaHub and get started today.
            </p>
          </div>

          {/* Account type */}
          <div className="mb-6">
            <label className="mb-3 block text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]">
              I want to join as
            </label>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole("customer")}
                className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition ${
                  role === "customer"
                    ? "border-[#c92f24] bg-[#fff1df] text-[#c92f24] dark:bg-[#49372c]"
                    : "border-[#eee2d5] text-[#786f67] dark:border-[#51443a] dark:text-[#c7b8a9]"
                }`}
              >
                <UserRound size={18} />
                Customer
              </button>

              <button
                type="button"
                onClick={() => setRole("vendor")}
                className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition ${
                  role === "vendor"
                    ? "border-[#c92f24] bg-[#fff1df] text-[#c92f24] dark:bg-[#49372c]"
                    : "border-[#eee2d5] text-[#786f67] dark:border-[#51443a] dark:text-[#c7b8a9]"
                }`}
              >
                <Store size={18} />
                Vendor
              </button>
            </div>
          </div>

          <form onSubmit={handleRegister} className="space-y-4">
            <div>
              <label
                htmlFor="name"
                className="mb-2 block text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]"
              >
                Full Name
              </label>
              <input
                id="name"
                type="text"
                required
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 py-3 text-sm text-[#29231f] outline-none transition focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-[#fffaf3]"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]"
              >
                Email Address
              </label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 py-3 text-sm text-[#29231f] outline-none transition focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-[#fffaf3]"
              />
            </div>

            {role === "vendor" && (
              <div>
                <label
                  htmlFor="businessName"
                  className="mb-2 block text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]"
                >
                  Business Name
                </label>
                <input
                  id="businessName"
                  type="text"
                  required
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Enter your restaurant name"
                  className="w-full rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 py-3 text-sm text-[#29231f] outline-none transition focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-[#fffaf3]"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]"
              >
                Password
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 py-3 text-sm text-[#29231f] outline-none transition focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-[#fffaf3]"
              />
              <p className="mt-1.5 text-xs text-[#786f67] dark:text-[#c7b8a9]">
                Use at least 8 characters.
              </p>
            </div>

            {error && (
              <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#c92f24] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#a9231b] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-[#786f67] dark:text-[#c7b8a9]">
            Already have an account?{" "}
            <Link
              href="/login"
              className="font-bold text-[#c92f24] hover:underline dark:text-[#ffad65]"
            >
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}
