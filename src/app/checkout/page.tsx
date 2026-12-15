"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2, Loader2, MapPin } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

export default function CheckoutPage() {
  const { cart, cartCount, cartTotal, clearCart } = useCart();

  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  const role = (session?.user as { role?: string } | undefined)?.role;

  useEffect(() => {
    if (!isPending && !session) {
      router.replace("/login");
    }
  }, [isPending, session, router]);

  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [orderId, setOrderId] = useState("");

  const formatPrice = (price: number) => `৳${price.toLocaleString("en-BD")}`;

  const handlePlaceOrder = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (loading) return;

    setError("");

    if (!session || role !== "customer") {
      const errorMessage = "Only customers can place orders.";
      setError(errorMessage);
      toast.warning(errorMessage);
      return;
    }

    if (cart.length === 0) {
      const errorMessage = "Your cart is empty.";
      setError(errorMessage);
      toast.warning(errorMessage);
      return;
    }

    if (!deliveryAddress.trim()) {
      const errorMessage = "Please enter your delivery address.";
      setError(errorMessage);
      toast.warning(errorMessage);
      return;
    }

    if (!deliveryDate) {
      const errorMessage = "Please select a delivery date.";
      setError(errorMessage);
      toast.warning(errorMessage);
      return;
    }

    if (message.trim().length > 1000) {
      const errorMessage =
        "Special instructions must be 1000 characters or fewer.";
      setError(errorMessage);
      toast.warning(errorMessage);
      return;
    }

    try {
      setLoading(true);

      const { data, error: tokenError } = await authClient.token();

      if (tokenError || !data?.token) {
        throw new Error("Please sign in again to place your order.");
      }

      const orderData = {
        items: cart.map((item) => ({
          menuItemId: item._id,
          quantity: item.quantity,
        })),
        deliveryDate,
        deliveryAddress: deliveryAddress.trim(),
        message: message.trim(),
      };

      const response = await fetch(`${API_URL}/api/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${data.token}`,
        },
        credentials: "include",
        body: JSON.stringify(orderData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to place your order.");
      }

      // Clear cart without showing a second success toast
      clearCart(false);

      setOrderId(result.data._id);

      toast.success("Your order has been placed successfully!");
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.";

      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (isPending || (!session && !isPending)) {
    return (
      <section className="flex min-h-[70vh] items-center justify-center bg-[#fffaf3] dark:bg-[#211b18]">
        <Loader2 className="animate-spin text-[#c92f24]" size={36} />
      </section>
    );
  }

  if (role !== "customer") {
    return (
      <section className="flex min-h-[70vh] items-center justify-center bg-[#fffaf3] px-4 dark:bg-[#211b18]">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[#29231f] dark:text-[#fffaf3]">
            Customer Access Only
          </h1>
          <p className="mt-3 text-[#786f67] dark:text-[#c7b8a9]">
            Only customers can place orders on PizzaHub.
          </p>
          <Link
            href="/menu"
            className="mt-6 inline-flex rounded-xl bg-[#c92f24] px-6 py-3 font-semibold text-white hover:bg-[#a9231b]"
          >
            Explore Menu
          </Link>
        </div>
      </section>
    );
  }

  // Order success screen
  if (orderId) {
    return (
      <section className="flex min-h-[70vh] items-center justify-center bg-[#fffaf3] px-4 py-12 dark:bg-[#211b18]">
        <div className="w-full max-w-lg rounded-2xl border border-[#eee2d5] bg-white p-8 text-center shadow-sm dark:border-[#51443a] dark:bg-[#382820]">
          <CheckCircle2 size={64} className="mx-auto text-green-600" />

          <h1 className="mt-5 text-2xl font-extrabold text-[#29231f] dark:text-[#fffaf3]">
            Order Placed Successfully!
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#786f67] dark:text-[#c7b8a9]">
            Thank you for ordering with PizzaHub. Your order has been received
            and is waiting for vendor confirmation.
          </p>

          <div className="mt-6 rounded-xl bg-[#fffaf3] p-4 dark:bg-[#211b18]">
            <p className="text-xs text-[#786f67] dark:text-[#c7b8a9]">
              Your Order ID
            </p>
            <p className="mt-2 break-all font-semibold text-[#c92f24] dark:text-[#ffad65]">
              {orderId}
            </p>
          </div>

          <Link
            href="/menu"
            className="mt-7 inline-flex w-full items-center justify-center rounded-xl bg-[#c92f24] px-5 py-3 font-semibold text-white transition hover:bg-[#a9231b]"
          >
            Continue Shopping
          </Link>
        </div>
      </section>
    );
  }

  // Empty cart
  if (cart.length === 0) {
    return (
      <section className="flex min-h-[70vh] items-center justify-center bg-[#fffaf3] px-4 dark:bg-[#211b18]">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[#29231f] dark:text-[#fffaf3]">
            Your cart is empty
          </h1>

          <p className="mt-3 text-[#786f67] dark:text-[#c7b8a9]">
            Add some delicious items before checking out.
          </p>

          <Link
            href="/menu"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#c92f24] px-6 py-3 font-semibold text-white hover:bg-[#a9231b]"
          >
            <ArrowLeft size={17} />
            Explore Menu
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="min-h-screen bg-[#fffaf3] px-4 py-12 dark:bg-[#211b18] sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-[#29231f] dark:text-[#fffaf3]">
            Checkout
          </h1>

          <p className="mt-2 text-sm text-[#786f67] dark:text-[#c7b8a9]">
            Almost there! Confirm your delivery details and place your order.
          </p>
        </div>

        <form onSubmit={handlePlaceOrder}>
          <div className="grid gap-8 lg:grid-cols-3">
            {/* Delivery information */}
            <div className="lg:col-span-2">
              <div className="rounded-2xl border border-[#eee2d5] bg-white p-6 dark:border-[#51443a] dark:bg-[#382820]">
                <div className="mb-6 flex items-center gap-3">
                  <div className="rounded-xl bg-[#fff1df] p-3 text-[#c92f24] dark:bg-[#49372c] dark:text-[#ffad65]">
                    <MapPin size={22} />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-[#29231f] dark:text-[#fffaf3]">
                      Delivery Information
                    </h2>

                    <p className="text-sm text-[#786f67] dark:text-[#c7b8a9]">
                      Where should we deliver your order?
                    </p>
                  </div>
                </div>

                <label
                  htmlFor="deliveryAddress"
                  className="mb-2 block text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]"
                >
                  Full Delivery Address
                </label>

                <textarea
                  id="deliveryAddress"
                  value={deliveryAddress}
                  onChange={(event) => setDeliveryAddress(event.target.value)}
                  placeholder="Enter your house number, road, area, city..."
                  rows={5}
                  required
                  maxLength={500}
                  className="w-full resize-none rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 py-3 text-sm text-[#29231f] outline-none transition placeholder:text-[#a99b8e] focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-[#fffaf3]"
                />

                <div className="mt-6">
                  <label
                    htmlFor="deliveryDate"
                    className="mb-2 block text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]"
                  >
                    Delivery Date
                  </label>

                  <input
                    id="deliveryDate"
                    type="date"
                    value={deliveryDate}
                    min={(() => {
                      const today = new Date();
                      const localDate = new Date(
                        today.getTime() - today.getTimezoneOffset() * 60000,
                      );
                      return localDate.toISOString().slice(0, 10);
                    })()}
                    onChange={(event) => setDeliveryDate(event.target.value)}
                    required
                    className="w-full rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 py-3 text-sm text-[#29231f] outline-none focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-[#fffaf3]"
                  />
                </div>

                <div className="mt-6">
                  <label
                    htmlFor="message"
                    className="mb-2 block text-sm font-semibold text-[#29231f] dark:text-[#fffaf3]"
                  >
                    Additional Message / Special Instructions
                  </label>

                  <textarea
                    id="message"
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Any special instructions for your order? (Optional)"
                    rows={3}
                    maxLength={1000}
                    className="w-full resize-none rounded-xl border border-[#eee2d5] bg-[#fffaf3] px-4 py-3 text-sm text-[#29231f] outline-none focus:border-[#c92f24] dark:border-[#51443a] dark:bg-[#211b18] dark:text-[#fffaf3]"
                  />
                </div>

                <p className="mt-2 text-xs text-[#786f67] dark:text-[#c7b8a9]">
                  Please provide a complete address so the vendor can arrange
                  delivery.
                </p>
              </div>

              {/* Payment information */}
              <div className="mt-6 rounded-2xl border border-[#eee2d5] bg-white p-6 dark:border-[#51443a] dark:bg-[#382820]">
                <h2 className="text-lg font-bold text-[#29231f] dark:text-[#fffaf3]">
                  Payment Method
                </h2>

                <div className="mt-4 rounded-xl border border-[#c92f24] bg-[#fffaf3] p-4 dark:bg-[#211b18]">
                  <p className="font-semibold text-[#29231f] dark:text-[#fffaf3]">
                    Cash on Delivery
                  </p>

                  <p className="mt-1 text-sm text-[#786f67] dark:text-[#c7b8a9]">
                    Pay when your order arrives.
                  </p>
                </div>
              </div>
            </div>

            {/* Order summary */}
            <aside className="h-fit rounded-2xl border border-[#eee2d5] bg-white p-6 dark:border-[#51443a] dark:bg-[#382820]">
              <h2 className="text-xl font-bold text-[#29231f] dark:text-[#fffaf3]">
                Your Order
              </h2>

              <p className="mt-1 text-sm text-[#786f67] dark:text-[#c7b8a9]">
                {cartCount} {cartCount === 1 ? "item" : "items"}
              </p>

              <div className="my-5 space-y-4">
                {cart.map((item) => (
                  <div key={item._id} className="flex justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#29231f] dark:text-[#fffaf3]">
                        {item.itemName}
                      </p>

                      <p className="mt-1 text-xs text-[#786f67] dark:text-[#c7b8a9]">
                        {item.quantity} × {formatPrice(item.price)}
                      </p>
                    </div>

                    <p className="shrink-0 font-semibold text-[#29231f] dark:text-[#fffaf3]">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#eee2d5] pt-4 dark:border-[#51443a]">
                <div className="flex justify-between text-sm text-[#786f67] dark:text-[#c7b8a9]">
                  <span>Subtotal</span>
                  <span>{formatPrice(cartTotal)}</span>
                </div>

                <div className="mt-3 flex justify-between text-sm text-[#786f67] dark:text-[#c7b8a9]">
                  <span>Delivery Fee</span>
                  <span>Not included</span>
                </div>

                <div className="mt-4 flex justify-between text-lg font-extrabold text-[#29231f] dark:text-[#fffaf3]">
                  <span>Order Total</span>
                  <span className="text-[#c92f24] dark:text-[#ffad65]">
                    {formatPrice(cartTotal)}
                  </span>
                </div>
              </div>

              {error && (
                <p className="mt-5 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950/30 dark:text-red-400">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#c92f24] px-5 py-3 font-semibold text-white transition hover:bg-[#a9231b] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 size={18} className="animate-spin" />
                    Placing Order...
                  </>
                ) : (
                  "Place Order"
                )}
              </button>

              <p className="mt-4 text-center text-xs text-[#786f67] dark:text-[#c7b8a9]">
                Your order will be submitted to the vendor for confirmation.
              </p>
            </aside>
          </div>
        </form>
      </div>
    </section>
  );
}
