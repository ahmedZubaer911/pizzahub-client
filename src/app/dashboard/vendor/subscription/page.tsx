"use client";

import { useEffect, useState } from "react";
import { Crown, Check, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

const benefits = [
  "Unlimited active menu items",
  "Premium vendor badge",
  "Featured menu placement",
  "Full order management",
  "All Free plan features",
];

interface SubscriptionStatus {
  plan: string;
  expiresAt: string | null;
  isPremium: boolean;
  cancelAtPeriodEnd: boolean;
}

export default function VendorSubscriptionPage() {
  const [loading, setLoading] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [subscription, setSubscription] = useState<SubscriptionStatus | null>(
    null,
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const checkoutSuccess = params.get("success") === "true";
    const checkoutCancelled = params.get("cancelled") === "true";

    if (checkoutSuccess) {
      toast.info("Payment received! Confirming your Premium subscription...");
    }

    if (checkoutCancelled) {
      toast.info("Subscription checkout was cancelled. No payment was made.");
    }

    if (checkoutSuccess || checkoutCancelled) {
      window.history.replaceState({}, "", window.location.pathname);
    }

    if (!checkoutSuccess) return;

    let attempts = 0;
    let cancelled = false;

    const checkSubscription = async () => {
      try {
        const { data, error } = await authClient.token();

        if (error || !data?.token) return;

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/subscriptions/status`,
          {
            headers: {
              Authorization: `Bearer ${data.token}`,
            },
            cache: "no-store",
            credentials: "include",
          },
        );

        const result = await response.json();

        if (!response.ok) return;

        if (result.data?.isPremium && !cancelled) {
          setSubscription(result.data);
          toast.success("Your PizzaHub Premium subscription is now active!");
          return true;
        }
      } catch (error) {
        console.error("Subscription status check failed:", error);
      }

      return false;
    };

    const interval = window.setInterval(async () => {
      if (cancelled) return;

      attempts += 1;

      const activated = await checkSubscription();

      if (activated || attempts >= 10) {
        window.clearInterval(interval);

        if (!activated && !cancelled) {
          toast.info(
            "Your payment is being verified. Please refresh your subscription status shortly.",
          );
        }
      }
    }, 3000);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, []);
  useEffect(() => {
    const fetchSubscriptionStatus = async () => {
      try {
        const { data, error } = await authClient.token();

        if (error || !data?.token) {
          throw new Error("Please log in again.");
        }

        const response = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/api/subscriptions/status`,
          {
            method: "GET",
            cache: "no-store",
            headers: {
              Authorization: `Bearer ${data.token}`,
              "Cache-Control": "no-cache",
            },
            credentials: "include",
          },
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Could not fetch subscription status.",
          );
        }

        setSubscription(result.data);
      } catch (error) {
        toast.error(
          error instanceof Error
            ? error.message
            : "Could not fetch subscription status.",
        );
      } finally {
        setCheckingStatus(false);
      }
    };

    fetchSubscriptionStatus();
  }, []);

  const handleSubscribe = async () => {
    if (loading) return;

    try {
      setLoading(true);

      const { data, error } = await authClient.token();

      if (error || !data?.token) {
        throw new Error("Please log in again to continue.");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/subscriptions/checkout`,
        {
          method: "POST",
          headers: { Authorization: `Bearer ${data.token}` },
          credentials: "include",
        },
      );

      const result = await response.json();

      if (!response.ok || !result.url) {
        throw new Error(result.message || "Unable to start checkout.");
      }

      // Redirect to Stripe's secure checkout page.
      window.location.assign(result.url);
    } catch (error) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      toast.error(errorMessage);
      setLoading(false);
    }
  };

  const handleCancelSubscription = async () => {
    if (cancelling) return;

    const confirmed = window.confirm(
      "Are you sure you want to cancel your Premium subscription? You will keep Premium access until your current billing period ends.",
    );

    if (!confirmed) return;

    try {
      setCancelling(true);

      const { data, error } = await authClient.token();

      if (error || !data?.token) {
        throw new Error("Please log in again.");
      }

      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/api/subscriptions/cancel`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${data.token}`,
          },
          credentials: "include",
        },
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Could not cancel subscription.");
      }

      setSubscription((previous) =>
        previous
          ? {
              ...previous,
              cancelAtPeriodEnd: true,
              expiresAt: result.expiresAt || previous.expiresAt,
            }
          : previous,
      );

      toast.success("Your subscription cancellation has been scheduled.");
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Could not cancel your subscription.",
      );
    } finally {
      setCancelling(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#faf7f2] px-4 py-8 text-[#292321] dark:bg-[#171717] dark:text-[#f5eee6] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl space-y-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#a64b35] dark:text-[#e5a17f]">
            Vendor Membership
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight">
            Grow with PizzaHub Premium
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#746b64] dark:text-[#b9ada4]">
            Get more visibility, manage your growing menu, and unlock additional
            benefits for your restaurant.
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-[#e9ded3] bg-white shadow-sm dark:border-[#39312d] dark:bg-[#24211f]">
          <div className="border-b border-[#eee3d8] bg-[#f4ebe1] p-8 dark:border-[#39312d] dark:bg-[#302824]">
            <div className="flex items-center gap-4">
              <div className="rounded-xl bg-[#ead4c5] p-3 text-[#98432f] dark:bg-[#49352c] dark:text-[#e6a17f]">
                <Crown size={27} />
              </div>

              <div>
                <h2 className="text-xl font-bold">Premium Plan</h2>
                <p className="mt-1 text-sm text-[#786b61] dark:text-[#b9ada4]">
                  Everything your restaurant needs to grow.
                </p>
              </div>
            </div>

            <div className="mt-7 flex items-baseline gap-2">
              <span className="text-4xl font-bold tracking-tight">$25</span>
              <span className="text-sm text-[#786b61] dark:text-[#b9ada4]">
                / month
              </span>
            </div>
          </div>

          <div className="p-8">
            <h3 className="font-semibold">What&apos;s included</h3>

            <ul className="mt-6 space-y-5">
              {benefits.map((benefit) => (
                <li
                  key={benefit}
                  className="flex items-center gap-3 text-sm text-[#514943] dark:text-[#ded4cc]"
                >
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#f4e8df] text-[#98432f] dark:bg-[#49352c] dark:text-[#e6a17f]">
                    <Check size={15} />
                  </span>
                  {benefit}
                </li>
              ))}
            </ul>

            {checkingStatus ? (
              <div className="mt-8 flex items-center justify-center gap-2 rounded-xl bg-[#f4ebe1] px-6 py-3.5 text-sm font-medium text-[#786b61] dark:bg-[#302824] dark:text-[#b9ada4]">
                <LoaderCircle size={19} className="animate-spin" />
                Checking subscription...
              </div>
            ) : subscription?.isPremium ? (
              <div className="mt-8 rounded-xl border border-green-200 bg-green-50 p-5 dark:border-green-900 dark:bg-green-950/30">
                <div className="flex items-center gap-2 font-semibold text-green-800 dark:text-green-400">
                  <Crown size={20} />
                  Premium Active
                </div>

                <p className="mt-2 text-sm text-green-700 dark:text-green-300">
                  Your vendor account currently has an active Premium
                  subscription.
                </p>

                {subscription.expiresAt && (
                  <p className="mt-2 text-xs text-green-700 dark:text-green-300">
                    {subscription.cancelAtPeriodEnd
                      ? "Premium access ends on: "
                      : "Next renewal / expiry date: "}
                    {new Date(subscription.expiresAt).toLocaleDateString(
                      "en-US",
                      {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      },
                    )}
                  </p>
                )}

                {subscription.cancelAtPeriodEnd ? (
                  <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-300">
                    Your subscription is scheduled to end at the end of your
                    current billing period. You can continue using Premium until
                    then.
                  </div>
                ) : (
                  <button
                    onClick={handleCancelSubscription}
                    disabled={cancelling}
                    className="mt-5 w-full rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/30"
                  >
                    {cancelling
                      ? "Scheduling cancellation..."
                      : "Cancel Subscription"}
                  </button>
                )}
              </div>
            ) : (
              <button
                onClick={handleSubscribe}
                disabled={loading}
                className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-[#9f4532] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#873a2a] disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#b96347] dark:hover:bg-[#c87557]"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={19} className="animate-spin" />
                    Redirecting...
                  </>
                ) : (
                  <>
                    <Crown size={19} />
                    Subscribe to Premium
                  </>
                )}
              </button>
            )}

            <p className="mt-4 text-center text-xs leading-5 text-[#857a72] dark:text-[#a99d94]">
              Secure recurring payments powered by Stripe.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
