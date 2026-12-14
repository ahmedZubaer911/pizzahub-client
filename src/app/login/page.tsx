"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, LockKeyhole, Mail, Pizza } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";
import { FcGoogle } from "react-icons/fc";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email.trim() || !password) {
      toast.warning("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const result = await authClient.signIn.email({
        email: email.trim(),
        password,
      });

      if (result.error) {
        throw new Error(result.error.message || "Invalid email or password.");
      }

      toast.success("Welcome back to PizzaHub!");
      router.push("/");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setLoading(true);

      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: "/",
      });

      if (error) {
        throw new Error(error.message || "Google sign-in failed.");
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-[#fffaf3] px-4 py-12 dark:bg-[#211b18]">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-[#eee2d5] bg-white shadow-xl dark:border-[#51443a] dark:bg-[#30241e] md:grid-cols-2">
        <div className="hidden flex-col justify-between bg-[#c92f24] p-10 text-white md:flex">
          <Link href="/" className="flex items-center gap-2 text-2xl font-bold">
            <Pizza size={30} />
            PizzaHub
          </Link>

          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-orange-200">
              Welcome back
            </p>
            <h1 className="text-4xl font-extrabold leading-tight">
              Your next favorite pizza is just a few clicks away.
            </h1>
            <p className="mt-5 leading-7 text-orange-100">
              Sign in to explore delicious pizzas, manage your orders, and enjoy
              everything PizzaHub has to offer.
            </p>
          </div>

          <p className="text-sm text-orange-200">
            Fresh flavors. Happy moments.
          </p>
        </div>

        <div className="p-7 sm:p-10">
          <div className="mb-8 md:hidden">
            <Link
              href="/"
              className="flex items-center gap-2 text-xl font-bold text-[#c92f24] dark:text-[#ffad65]"
            >
              <Pizza size={26} />
              PizzaHub
            </Link>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-extrabold text-[#29231f] dark:text-[#fffaf3]">
              Sign in
            </h2>
            <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
              Enter your credentials to access your account.
            </p>
          </div>

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="mb-2 block text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]"
              >
                Email address
              </label>
              <div className="flex items-center gap-3 rounded-xl border border-[#eee2d5] bg-[#fffaf3] pl-4 focus-within:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18]">
                <Mail size={18} className="text-[#786f67]" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  className="w-full bg-transparent pl-2 rounded-md py-3.5 text-sm text-[#29231f] outline-none placeholder:text-[#a99b8e] dark:text-[#fffaf3]"
                />
              </div>
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="block text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]"
                >
                  Password
                </label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-semibold text-[#c92f24] hover:underline dark:text-[#ffad65]"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 focus-within:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18]">
                <LockKeyhole size={18} className="text-[#786f67]" />
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className="w-full bg-transparent pl-2 rounded-md py-3.5 text-sm text-[#29231f] outline-none placeholder:text-[#a99b8e] dark:text-[#fffaf3]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[#786f67] transition hover:text-[#c92f24]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#c92f24] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#a9231b] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#eee2d5] dark:border-[#51443a]" />
            </div>

            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-3 text-[#786f67] dark:bg-[#30241e] dark:text-[#c7b8a9]">
                OR CONTINUE WITH
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#eee2d5] bg-white px-5 py-3.5 text-sm font-bold text-[#29231f] transition hover:bg-[#fffaf3] disabled:cursor-not-allowed disabled:opacity-60 dark:border-[#51443a] dark:bg-[#30241e] dark:text-[#fffaf3] dark:hover:bg-[#49372c]"
          >
            <FcGoogle size={20} />
            Continue with Google
          </button>

          <p className="mt-7 text-center text-sm text-[#786f67] dark:text-[#c7b8a9]">
            Don&apos;t have an account?{" "}
            <Link
              href="/register"
              className="font-bold text-[#c92f24] hover:underline dark:text-[#ffad65]"
            >
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
