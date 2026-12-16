"use client";

import Link from "next/link";
import { ArrowLeft, Minus, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { useCart } from "@/context/CartContext";
import Image from "next/image";
import { authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function CartPage() {
  const {
    cart,
    cartCount,
    cartTotal,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const role = (session?.user as { role?: string } | undefined)?.role;

  const canCheckout = !session || role === "customer";

  const handleCheckout = () => {
    if (isPending) {
      toast.info("Please wait while we verify your account.");
      return;
    }

    if (!session) {
      toast.warning("Please sign in before placing an order.");
      router.push("/login");
      return;
    }

    if (role !== "customer") {
      toast.error("Only customers can place orders.");
      return;
    }

    router.push("/checkout");
  };

  const formatPrice = (price: number) => `৳${price.toLocaleString("en-BD")}`;

  if (cart.length === 0) {
    return (
      <section className="flex min-h-[65vh] items-center justify-center px-4 py-16 dark:bg-gray-950">
        <div className="max-w-md text-center">
          <div className="mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-orange-100 text-orange-600 dark:bg-orange-950 dark:text-orange-400">
            <ShoppingCart size={42} />
          </div>

          <h1 className="mb-3 text-3xl font-bold text-gray-900 dark:text-white">
            Your cart is empty
          </h1>

          <p className="mb-7 text-gray-600 dark:text-gray-400">
            Looks like you haven&apos;t added anything to your cart yet. Explore
            our menu and find something delicious!
          </p>

          <Link
            href="/menu"
            className="inline-flex items-center gap-2 rounded-xl bg-orange-600 px-6 py-3 font-semibold text-white transition hover:bg-orange-700"
          >
            <ArrowLeft size={18} />
            Explore Menu
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-gray-50 px-4 py-10 dark:bg-gray-950 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <Link
            href="/menu"
            className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-orange-600 hover:text-orange-700"
          >
            <ArrowLeft size={17} />
            Continue Shopping
          </Link>

          <h1 className="text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
            Shopping Cart
          </h1>

          <p className="mt-2 text-gray-600 dark:text-gray-400">
            You have {cartCount} {cartCount === 1 ? "item" : "items"} in your
            cart.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {/* Cart items */}
          <div className="space-y-4 lg:col-span-2">
            {cart.map((item) => (
              <div
                key={item._id}
                className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-800 dark:bg-gray-900 sm:flex-row sm:items-center"
              >
                {/* Item image */}
                <Link
                  href={`/menu/${item._id}`}
                  className="h-28 w-full shrink-0 overflow-hidden rounded-xl bg-gray-100 dark:bg-gray-800 sm:w-32"
                >
                  {item.images?.[0] ? (
                    <Image
                      src={item.images[0]}
                      alt={item.itemName}
                      width={128}
                      height={112}
                      unoptimized
                      className="h-full w-full object-cover transition duration-300 hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-gray-400">
                      <ShoppingCart size={32} />
                    </div>
                  )}
                </Link>

                {/* Item details */}
                <div className="flex flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                  <div>
                    <Link
                      href={`/menu/${item._id}`}
                      className="text-lg font-bold text-gray-900 transition hover:text-orange-600 dark:text-white"
                    >
                      {item.itemName}
                    </Link>

                    <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                      {item.category}
                    </p>

                    <p className="mt-2 font-semibold text-orange-600">
                      {formatPrice(item.price)}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                    {/* Quantity controls */}
                    <div className="flex items-center gap-3 rounded-lg border border-gray-200 px-2 py-1.5 dark:border-gray-700">
                      <button
                        type="button"
                        disabled={item.quantity <= 1}
                        onClick={() =>
                          updateQuantity(item._id, item.quantity - 1)
                        }
                        className="disabled:cursor-not-allowed disabled:opacity-40 rounded p-1 text-gray-600 transition hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                        aria-label={`Decrease ${item.itemName} quantity`}
                      >
                        <Minus size={16} />
                      </button>

                      <span className="min-w-5 text-center font-semibold text-gray-900 dark:text-white">
                        {item.quantity}
                      </span>

                      <button
                        type="button"
                        disabled={item.quantity >= 20}
                        onClick={() =>
                          updateQuantity(item._id, item.quantity + 1)
                        }
                        className="disabled:cursor-not-allowed disabled:opacity-40 rounded p-1 text-gray-600 transition hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800"
                        aria-label={`Increase ${item.itemName} quantity`}
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    <div className="flex items-center gap-4">
                      <p className="font-bold text-gray-900 dark:text-white">
                        {formatPrice(item.price * item.quantity)}
                      </p>

                      <button
                        type="button"
                        onClick={() => removeFromCart(item._id)}
                        className="rounded-lg p-2 text-red-500 transition hover:bg-red-50 dark:hover:bg-red-950"
                        aria-label={`Remove ${item.itemName} from cart`}
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => clearCart()}
                className="text-sm font-medium text-red-500 transition hover:text-red-700"
              >
                Clear Cart
              </button>
            </div>
          </div>

          {/* Order summary */}
          <aside className="h-fit rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900">
            <h2 className="mb-6 text-xl font-bold text-gray-900 dark:text-white">
              Order Summary
            </h2>

            <div className="space-y-4 text-sm">
              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Items ({cartCount})</span>
                <span>{formatPrice(cartTotal)}</span>
              </div>

              <div className="flex justify-between text-gray-600 dark:text-gray-400">
                <span>Delivery Fee</span>
                <span>Calculated at checkout</span>
              </div>

              <div className="border-t border-gray-200 pt-4 dark:border-gray-700">
                <div className="flex justify-between text-lg font-bold text-gray-900 dark:text-white">
                  <span>Subtotal</span>
                  <span className="text-orange-600">
                    {formatPrice(cartTotal)}
                  </span>
                </div>
              </div>
            </div>

            {isPending ? (
              <div className="mt-7 h-12 w-full animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800" />
            ) : canCheckout ? (
              <button
                type="button"
                onClick={handleCheckout}
                disabled={isPending}
                className="mt-7 flex w-full items-center justify-center rounded-xl bg-orange-600 px-5 py-3 font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Proceed to Checkout
              </button>
            ) : (
              <div className="mt-7 rounded-xl bg-gray-100 px-4 py-3 text-center text-sm font-semibold text-gray-500 dark:bg-gray-800 dark:text-gray-400">
                Ordering is available for customers only.
              </div>
            )}

            <p className="mt-4 text-center text-xs text-gray-500 dark:text-gray-400">
              Delivery fee and final total will be calculated at checkout.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
