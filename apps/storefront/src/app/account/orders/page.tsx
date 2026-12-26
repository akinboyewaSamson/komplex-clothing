"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  CircleUserRound,
  ClipboardList,
  LogOut,
  Package,
  ShoppingBag,
} from "lucide-react";

import StoreFrontFooter from "@/components/layout/StoreFrontFooter";
import StoreFrontHeader from "@/components/layout/StoreFrontHeader";

const currencyFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

interface Order {
  orderId: string;
  orderNumber: string;
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
}

function formatDate(date: string) {
  return new Date(date).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatStatus(status: string) {
  return status
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className="inline-flex items-center border border-border bg-surface-muted px-3 py-1 text-xs font-medium text-foreground">
      {formatStatus(status)}
    </span>
  );
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isActive = true;

    async function loadOrders() {
      try {
        const response = await fetch("/api/orders/history", {
          method: "GET",
          cache: "no-store",
        });

        const result = await response.json();

        if (response.status === 401) {
          window.location.href = "/login?next=%2Faccount%2Forders";
          return;
        }

        if (!response.ok) {
          throw new Error(
            result.error || "We couldn't retrieve your orders.",
          );
        }

        if (isActive) {
          setOrders(
            (result.orders ?? []).map((order: Order) => ({
              ...order,
              subtotal: Number(order.subtotal),
              deliveryFee: Number(order.deliveryFee),
              total: Number(order.total),
            })),
          );
        }
      } catch (error) {
        if (isActive) {
          setErrorMessage(
            error instanceof Error
              ? error.message
              : "Something went wrong. Please try again.",
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    }

    loadOrders();

    return () => {
      isActive = false;
    };
  }, []);

  return (
    <>
      <StoreFrontHeader />

      <main className="min-h-screen bg-background">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="border-b border-border pb-8">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted">
              KOMPLEX CLOTHING
            </p>

            <h1 className="mt-3 text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
              My Orders
            </h1>

            <p className="mt-3 text-sm text-muted">
              View and keep track of your KOMPLEX orders.
            </p>
          </div>

          <div className="grid gap-10 py-10 lg:grid-cols-[280px_1fr]">
            <aside className="space-y-2">
              <div className="border border-border p-5">
                <div className="flex h-12 w-12 items-center justify-center bg-surface-muted">
                  <CircleUserRound size={25} strokeWidth={1.4} />
                </div>

                <h2 className="mt-4 font-medium text-foreground">
                  My Account
                </h2>

                <p className="mt-1 text-xs text-muted">
                  Manage your account and orders.
                </p>
              </div>

              <Link
                href="/account"
                className="flex items-center justify-between border border-border px-4 py-4 text-sm text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
              >
                Account Overview
                <ChevronRight size={17} />
              </Link>

              <Link
                href="/account/orders"
                className="flex items-center justify-between border border-border bg-surface-muted px-4 py-4 text-sm font-medium text-foreground"
              >
                My Orders
                <ChevronRight size={17} />
              </Link>

              <Link
                href="/account/profile"
                className="flex items-center justify-between border border-border px-4 py-4 text-sm text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
              >
                My Profile
                <ChevronRight size={17} />
              </Link>
            </aside>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-medium text-foreground">
                    Order History
                  </h2>

                  <p className="mt-2 text-sm text-muted">
                    All orders placed using your account.
                  </p>
                </div>

                {!isLoading && !errorMessage && (
                  <p className="text-xs text-muted">
                    {orders.length}{" "}
                    {orders.length === 1 ? "order" : "orders"}
                  </p>
                )}
              </div>

              {isLoading && (
                <div className="mt-6 border border-border p-10 text-center">
                  <Package
                    size={28}
                    strokeWidth={1.4}
                    className="mx-auto text-muted"
                  />

                  <p className="mt-4 text-sm text-muted">
                    Loading your orders...
                  </p>
                </div>
              )}

              {errorMessage && !isLoading && (
                <div
                  role="alert"
                  className="mt-6 border border-red-200 bg-red-50 p-6"
                >
                  <p className="text-sm text-red-700">
                    {errorMessage}
                  </p>

                  <button
                    type="button"
                    onClick={() => window.location.reload()}
                    className="mt-4 text-sm font-medium text-red-700 underline"
                  >
                    Try Again
                  </button>
                </div>
              )}

              {!isLoading && !errorMessage && orders.length === 0 && (
                <div className="mt-6 border border-border px-6 py-16 text-center">
                  <ShoppingBag
                    size={36}
                    strokeWidth={1.3}
                    className="mx-auto text-muted"
                  />

                  <h3 className="mt-5 text-lg font-medium text-foreground">
                    No orders yet
                  </h3>

                  <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted">
                    You haven't placed any orders yet. Explore our
                    collection and find something you love.
                  </p>

                  <Link
                    href="/shop"
                    className="mt-6 inline-flex h-12 items-center gap-2 bg-foreground px-7 text-sm font-medium text-white transition-colors hover:bg-accent"
                  >
                    Start Shopping
                    <ArrowRight size={16} />
                  </Link>
                </div>
              )}

              {!isLoading && !errorMessage && orders.length > 0 && (
                <div className="mt-6 space-y-5">
                  {orders.map((order) => (
                    <article
                      key={order.orderId}
                      className="border border-border p-5 sm:p-6"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-5 border-b border-border pb-5">
                        <div>
                          <p className="text-xs text-muted">
                            Order Reference
                          </p>

                          <p className="mt-2 text-sm font-semibold text-foreground">
                            {order.orderNumber}
                          </p>

                          <p className="mt-2 text-xs text-muted">
                            Placed on {formatDate(order.createdAt)}
                          </p>
                        </div>

                        <div className="text-left sm:text-right">
                          <p className="text-xs text-muted">
                            Order Total
                          </p>

                          <p className="mt-2 text-lg font-semibold text-foreground">
                            {currencyFormatter.format(order.total)}
                          </p>
                        </div>
                      </div>

                      <div className="grid gap-5 py-5 sm:grid-cols-2">
                        <div>
                          <p className="text-xs text-muted">
                            Order Status
                          </p>

                          <div className="mt-2">
                            <StatusBadge status={order.orderStatus} />
                          </div>
                        </div>

                        <div>
                          <p className="text-xs text-muted">
                            Payment Status
                          </p>

                          <div className="mt-2">
                            <StatusBadge status={order.paymentStatus} />
                          </div>
                        </div>
                      </div>

                      <div className="border-t border-border pt-5">
                        <Link
                          href={`/order-confirmation?orderNumber=${encodeURIComponent(order.orderNumber)}`}
                          className="inline-flex items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-accent"
                        >
                          View Order Details
                          <ArrowRight size={16} />
                        </Link>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              <Link
                href="/shop"
                className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-accent"
              >
                <ArrowLeft size={16} />
                Continue Shopping
              </Link>

              <div className="mt-12 border-t border-border pt-6">
                <div className="flex items-start gap-3">
                  <ClipboardList
                    size={22}
                    strokeWidth={1.4}
                    className="shrink-0 text-muted"
                  />

                  <div>
                    <h3 className="text-sm font-medium text-foreground">
                      Need help with an order?
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-muted">
                      Keep your order reference handy when making an
                      enquiry about your purchase.
                    </p>
                  </div>
                </div>
              </div>

              <form action="/auth/signout" method="POST" className="mt-10">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
                >
                  <LogOut size={17} />
                  Sign Out
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>

      <StoreFrontFooter />
    </>
  );
}
