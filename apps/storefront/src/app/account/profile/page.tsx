
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  LoaderCircle,
  UserRound,
} from "lucide-react";

import StoreFrontFooter from "@/components/layout/StoreFrontFooter";
import StoreFrontHeader from "@/components/layout/StoreFrontHeader";
import { supabase } from "@/lib/supabase/client";

export default function ProfilePage() {
  const router = useRouter();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadProfile() {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        router.replace("/login?next=%2Faccount%2Fprofile");
        return;
      }

      setFirstName(user.user_metadata?.first_name || "");
      setLastName(user.user_metadata?.last_name || "");
      setPhone(user.user_metadata?.phone || "");
      setEmail(user.email || "");
      setIsLoading(false);
    }

    loadProfile();
  }, [router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setSuccess("");
    setIsSaving(true);

    try {
      const { error: updateError } = await supabase.auth.updateUser({
        data: {
          first_name: firstName.trim(),
          last_name: lastName.trim(),
          phone: phone.trim(),
        },
      });

      if (updateError) {
        throw updateError;
      }

      setSuccess("Your profile has been updated successfully.");
      router.refresh();
    } catch (submissionError) {
      setError(
        submissionError instanceof Error
          ? submissionError.message
          : "Unable to update your profile. Please try again.",
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <>
      <StoreFrontHeader />

      <main className="min-h-screen bg-background">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <Link
            href="/account"
            className="inline-flex items-center gap-2 text-sm text-muted transition-colors hover:text-foreground"
          >
            <ArrowLeft size={16} />
            Back to My Account
          </Link>

          <div className="mt-8 border-b border-border pb-8">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted">
              KOMPLEX CLOTHING
            </p>

            <h1 className="mt-3 text-3xl font-medium tracking-tight text-foreground sm:text-4xl">
              My Profile
            </h1>

            <p className="mt-3 text-sm text-muted">
              View and manage your personal information.
            </p>
          </div>

          {isLoading ? (
            <div className="flex min-h-80 items-center justify-center">
              <LoaderCircle
                size={28}
                className="animate-spin text-muted"
              />
            </div>
          ) : (
            <div className="mx-auto max-w-2xl py-10">
              <div className="mb-8 flex items-center gap-4 border border-border p-5">
                <div className="flex h-12 w-12 items-center justify-center bg-surface-muted">
                  <UserRound size={24} strokeWidth={1.4} />
                </div>

                <div className="min-w-0">
                  <h2 className="font-medium text-foreground">
                    Personal Information
                  </h2>
                  <p className="mt-1 break-all text-xs text-muted">
                    {email}
                  </p>
                </div>
              </div>

              <form
                onSubmit={handleSubmit}
                className="space-y-6 border border-border p-5 sm:p-8"
              >
                <div>
                  <label
                    htmlFor="firstName"
                    className="mb-2 block text-xs font-semibold text-foreground"
                  >
                    First Name
                  </label>

                  <input
                    id="firstName"
                    type="text"
                    autoComplete="given-name"
                    required
                    maxLength={50}
                    value={firstName}
                    onChange={(event) => setFirstName(event.target.value)}
                    className="h-12 w-full border border-border bg-surface px-4 text-sm text-foreground outline-none transition-colors focus:border-accent"
                  />
                </div>

                <div>
                  <label
                    htmlFor="lastName"
                    className="mb-2 block text-xs font-semibold text-foreground"
                  >
                    Last Name
                  </label>

                  <input
                    id="lastName"
                    type="text"
                    autoComplete="family-name"
                    required
                    maxLength={50}
                    value={lastName}
                    onChange={(event) => setLastName(event.target.value)}
                    className="h-12 w-full border border-border bg-surface px-4 text-sm text-foreground outline-none transition-colors focus:border-accent"
                  />
                </div>

                <div>
                  <label
                    htmlFor="phone"
                    className="mb-2 block text-xs font-semibold text-foreground"
                  >
                    Phone Number
                  </label>

                  <input
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    required
                    maxLength={20}
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    className="h-12 w-full border border-border bg-surface px-4 text-sm text-foreground outline-none transition-colors focus:border-accent"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-xs font-semibold text-foreground"
                  >
                    Email Address
                  </label>

                  <input
                    id="email"
                    type="email"
                    value={email}
                    disabled
                    className="h-12 w-full cursor-not-allowed border border-border bg-surface-muted px-4 text-sm text-muted"
                  />

                  <p className="mt-2 text-xs text-muted">
                    Your email address cannot be changed here.
                  </p>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                  >
                    {error}
                  </div>
                )}

                {success && (
                  <div
                    role="status"
                    className="border border-border bg-surface-muted px-4 py-3 text-sm text-foreground"
                  >
                    {success}
                  </div>
                )}

                <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-center">
                  <button
                    type="submit"
                    disabled={isSaving}
                    className="flex h-12 items-center justify-center gap-2 bg-foreground px-6 text-xs font-semibold tracking-[0.14em] text-white transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {isSaving ? (
                      <>
                        <LoaderCircle size={17} className="animate-spin" />
                        SAVING...
                      </>
                    ) : (
                      <>
                        SAVE CHANGES
                        <ArrowRight size={16} />
                      </>
                    )}
                  </button>

                  <Link
                    href="/account"
                    className="flex h-12 items-center justify-center border border-border px-6 text-xs font-semibold tracking-[0.14em] text-foreground transition-colors hover:bg-surface-muted"
                  >
                    CANCEL
                  </Link>
                </div>
              </form>
            </div>
          )}
        </div>
      </main>

      <StoreFrontFooter />
    </>
  );
}
