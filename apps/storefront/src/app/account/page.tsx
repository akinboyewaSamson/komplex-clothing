
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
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
import { createSupabaseServerClient } from "@/lib/supabase/auth-server";

export const instant = false;

export const metadata: Metadata = {
  title: "My Account",
  description: "Manage your KOMPLEX CLOTHING account.",
};

export default async function AccountPage() {
  const supabase = await createSupabaseServerClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login?next=%2Faccount");
  }

  const firstName = user.user_metadata?.first_name || "Customer";
  const lastName = user.user_metadata?.last_name || "";
  const phone = user.user_metadata?.phone || "Not provided";
  const fullName = `${firstName} ${lastName}`.trim();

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
              My Account
            </h1>

            <p className="mt-3 text-sm text-muted">
              Welcome back, {firstName}. Manage your account and orders here.
            </p>
          </div>

          <div className="grid gap-10 py-10 lg:grid-cols-[280px_1fr]">
            <aside className="space-y-2">
              <div className="border border-border p-5">
                <div className="flex h-12 w-12 items-center justify-center bg-surface-muted">
                  <CircleUserRound size={25} strokeWidth={1.4} />
                </div>

                <h2 className="mt-4 font-medium text-foreground">
                  {fullName}
                </h2>

                <p className="mt-1 break-all text-xs text-muted">
                  {user.email}
                </p>
              </div>

              <Link
                href="/account"
                className="flex items-center justify-between border border-border bg-surface-muted px-4 py-4 text-sm font-medium text-foreground"
              >
                Account Overview
                <ChevronRight size={17} />
              </Link>

              <Link
                href="/account/orders"
                className="flex items-center justify-between border border-border px-4 py-4 text-sm text-muted transition-colors hover:bg-surface-muted hover:text-foreground"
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

            <div className="space-y-10">
              <section>
                <div>
                  <h2 className="text-xl font-medium text-foreground">
                    Account Overview
                  </h2>

                  <p className="mt-2 text-sm text-muted">
                    Your personal account information.
                  </p>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <div className="border border-border p-5">
                    <p className="text-xs uppercase tracking-wider text-muted">
                      First Name
                    </p>
                    <p className="mt-3 text-sm font-medium text-foreground">
                      {firstName}
                    </p>
                  </div>

                  <div className="border border-border p-5">
                    <p className="text-xs uppercase tracking-wider text-muted">
                      Last Name
                    </p>
                    <p className="mt-3 text-sm font-medium text-foreground">
                      {lastName || "Not provided"}
                    </p>
                  </div>

                  <div className="border border-border p-5">
                    <p className="text-xs uppercase tracking-wider text-muted">
                      Email Address
                    </p>
                    <p className="mt-3 break-all text-sm font-medium text-foreground">
                      {user.email}
                    </p>
                  </div>

                  <div className="border border-border p-5">
                    <p className="text-xs uppercase tracking-wider text-muted">
                      Phone Number
                    </p>
                    <p className="mt-3 text-sm font-medium text-foreground">
                      {phone}
                    </p>
                  </div>
                </div>

                <Link
                  href="/account/profile"
                  className="mt-5 inline-flex items-center gap-2 text-sm font-medium text-foreground transition-colors hover:text-accent"
                >
                  Edit Profile
                  <ArrowRight size={16} />
                </Link>
              </section>

              <section>
                <h2 className="text-xl font-medium text-foreground">
                  Quick Links
                </h2>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <Link
                    href="/account/orders"
                    className="group flex items-center justify-between border border-border p-5 transition-colors hover:bg-surface-muted"
                  >
                    <div className="flex items-center gap-4">
                      <Package size={23} strokeWidth={1.4} />

                      <div>
                        <p className="text-sm font-medium text-foreground">
                          My Orders
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          View your order history
                        </p>
                      </div>
                    </div>

                    <ArrowRight
                      size={18}
                      className="text-muted transition-transform group-hover:translate-x-1"
                    />
                  </Link>

                  <Link
                    href="/account/profile"
                    className="group flex items-center justify-between border border-border p-5 transition-colors hover:bg-surface-muted"
                  >
                    <div className="flex items-center gap-4">
                      <ClipboardList size={23} strokeWidth={1.4} />

                      <div>
                        <p className="text-sm font-medium text-foreground">
                          Personal Details
                        </p>
                        <p className="mt-1 text-xs text-muted">
                          Manage your information
                        </p>
                      </div>
                    </div>

                    <ArrowRight
                      size={18}
                      className="text-muted transition-transform group-hover:translate-x-1"
                    />
                  </Link>
                </div>
              </section>

              <section className="border border-border p-6">
                <div className="flex items-start gap-4">
                  <ShoppingBag
                    size={24}
                    strokeWidth={1.4}
                    className="shrink-0"
                  />

                  <div>
                    <h2 className="font-medium text-foreground">
                      Keep Exploring
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-muted">
                      Discover the latest styles from KOMPLEX CLOTHING.
                    </p>

                    <Link
                      href="/shop"
                      className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-foreground hover:text-accent"
                    >
                      Shop Collection
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              </section>

              <form action="/auth/signout" method="POST">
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
