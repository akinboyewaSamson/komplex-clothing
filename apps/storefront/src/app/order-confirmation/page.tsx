
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  CheckCircle2,
  PackageCheck,
} from "lucide-react";

import StoreFrontFooter from "@/components/layout/StoreFrontFooter";
import StoreFrontHeader from "@/components/layout/StoreFrontHeader";

const currencyFormatter = new Intl.NumberFormat("en-NG", {
  style: "currency",
  currency: "NGN",
  maximumFractionDigits: 0,
});

interface OrderItem {
  id: string;
  product_name: string;
  size: string;
  color_name: string;
  unit_price: number;
  quantity: number;
  line_total: number;
}

interface OrderDetails {
  orderId: string;
  orderNumber: string;
  customer: {
    firstName: string;
    lastName: string;
    email: string;
    address: string;
    city: string;
    state: string;
  };
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentStatus: string;
  orderStatus: string;
  createdAt: string;
  items: OrderItem[];
}

async function retrieveOrder(orderNumber: string): Promise<OrderDetails> {
  const response = await fetch(
    `/api/orders/${encodeURIComponent(orderNumber)}`,
    {
      method: "GET",
      cache: "no-store",
    },
  );

  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || "We couldn't retrieve your order.");
  }

  if (!result.order) {
    throw new Error("We couldn't find your order.");
  }

  return {
    ...result.order,
    subtotal: Number(result.order.subtotal),
    deliveryFee: Number(result.order.deliveryFee),
    total: Number(result.order.total),
    items: (result.order.items ?? []).map((item: OrderItem) => ({
      ...item,
      unit_price: Number(item.unit_price),
      line_total: Number(item.line_total),
      quantity: Number(item.quantity),
    })),
  };
}

export default function OrderConfirmationPage() {
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    let isActive = true;

    async function loadOrder() {
      const params = new URLSearchParams(window.location.search);
      const reference = params.get("orderNumber")?.trim() ?? "";

      if (!reference) {
        setErrorMessage(
          "We couldn't find an order reference. Please return to checkout if you haven't completed your order.",
        );
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setErrorMessage("");

        const result = await retrieveOrder(reference);

        if (isActive) {
          setOrder(result);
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

    loadOrder();

    return () => {
      isActive = false;
    };
  }, []);

  return (
    <>
      <StoreFrontHeader />

      <main className="min-h-screen bg-background">
        <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="mb-8 inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft size={16} />
            Back to Store
          </Link>

          <div className="mb-10 text-center">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-accent">
              KOMPLEX CLOTHING
            </p>

            <h1 className="mt-3 text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
              Order Confirmation
            </h1>

            <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-muted">
              Thank you for shopping with KOMPLEX. Your order details are
              displayed below.
            </p>
          </div>

          {isLoading && (
            <div className="mx-auto mt-10 flex max-w-xl justify-center border border-border p-8 text-sm text-muted">
              Retrieving your order details...
            </div>
          )}

          {errorMessage && !isLoading && (
            <div className="mx-auto mt-10 max-w-xl border border-red-200 bg-red-50 p-5 text-center">
              <p
                role="alert"
                className="text-sm leading-6 text-red-700"
              >
                {errorMessage}
              </p>

              <Link
                href="/"
                className="mt-5 inline-flex h-11 items-center justify-center bg-foreground px-6 text-sm font-medium text-white transition-colors hover:bg-accent"
              >
                Return to Store
              </Link>
            </div>
          )}

          {order && !isLoading && (
            <section className="mx-auto mt-12 max-w-2xl">
              <div className="text-center">
                <CheckCircle2
                  size={44}
                  className="mx-auto text-green-700"
                  strokeWidth={1.5}
                />

                <h2 className="mt-4 text-2xl font-medium text-foreground">
                  Thank you for your order!
                </h2>

                <p className="mt-2 text-sm text-muted">
                  Your order has been placed successfully.
                </p>
              </div>

              <div className="mt-8 border border-border p-5 sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
                  <div>
                    <p className="text-xs text-muted">
                      Order Reference
                    </p>

                    <p className="mt-1 text-sm font-semibold text-foreground">
                      {order.orderNumber}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-xs text-muted">
                      Order Date
                    </p>

                    <p className="mt-1 text-sm font-medium text-foreground">
                      {new Date(order.createdAt).toLocaleDateString(
                        "en-NG",
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        },
                      )}
                    </p>
                  </div>
                </div>

                <div className="grid gap-5 border-b border-border py-5 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-muted">Customer</p>

                    <p className="mt-1 text-sm font-medium text-foreground">
                      {order.customer.firstName}{" "}
                      {order.customer.lastName}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted">Email Address</p>

                    <p className="mt-1 break-all text-sm text-foreground">
                      {order.customer.email}
                    </p>
                  </div>

                  <div className="sm:col-span-2">
                    <p className="text-xs text-muted">
                      Delivery Address
                    </p>

                    <p className="mt-1 text-sm leading-6 text-foreground">
                      {order.customer.address},{" "}
                      {order.customer.city},{" "}
                      {order.customer.state}
                    </p>
                  </div>
                </div>

                <div className="border-b border-border py-5">
                  <h3 className="text-sm font-semibold text-foreground">
                    Items Ordered
                  </h3>

                  <div className="mt-5 space-y-5">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start justify-between gap-4"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-foreground">
                            {item.product_name}
                          </p>

                          <p className="mt-1 text-xs text-muted">
                            {item.color_name} · Size {item.size}
                          </p>

                          <p className="mt-1 text-xs text-muted">
                            Quantity: {item.quantity}
                          </p>
                        </div>

                        <p className="shrink-0 text-sm font-medium text-foreground">
                          {currencyFormatter.format(item.line_total)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-4 border-b border-border py-5 text-sm">
                  <div className="flex justify-between gap-4">
                    <span className="text-muted">Subtotal</span>

                    <span className="font-medium text-foreground">
                      {currencyFormatter.format(order.subtotal)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-4">
                    <span className="text-muted">Delivery</span>

                    <span className="font-medium text-foreground">
                      {currencyFormatter.format(order.deliveryFee)}
                    </span>
                  </div>

                  <div className="flex justify-between gap-4 pt-2">
                    <span className="font-medium text-foreground">
                      Order Total
                    </span>

                    <span className="text-lg font-semibold text-foreground">
                      {currencyFormatter.format(order.total)}
                    </span>
                  </div>
                </div>

                <div className="grid gap-5 pt-5 sm:grid-cols-2">
                  <div>
                    <p className="text-xs text-muted">Order Status</p>

                    <p className="mt-1 text-sm font-medium capitalize text-foreground">
                      {order.orderStatus}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted">Payment Status</p>

                    <p className="mt-1 text-sm font-medium capitalize text-foreground">
                      {order.paymentStatus}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 flex items-start gap-3 bg-surface-muted p-4">
                <PackageCheck
                  size={20}
                  className="mt-0.5 shrink-0 text-foreground"
                />

                <p className="text-xs leading-6 text-muted">
                  This checkout is currently in demonstration payment
                  mode. Your order has been recorded, but no payment
                  has been collected and no real delivery has been
                  scheduled.
                </p>
              </div>

              <div className="mt-8 text-center">
                <Link
                  href="/#featured"
                  className="inline-flex h-12 items-center justify-center bg-foreground px-8 text-sm font-medium text-white transition-colors hover:bg-accent"
                >
                  Continue Shopping
                </Link>
              </div>
            </section>
          )}
        </div>
      </main>

      <StoreFrontFooter />
    </>
  );
}
