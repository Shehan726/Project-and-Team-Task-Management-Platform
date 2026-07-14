"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { forgotPasswordSchema, ForgotPasswordInput } from "@/lib/validations/auth";
import { Input, Label, FieldError } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({ resolver: zodResolver(forgotPasswordSchema) });

  async function onSubmit(data: ForgotPasswordInput) {
    // NOTE: password reset request isn't in the core 23 endpoints from API_DOCUMENTATION.md.
    // Wire this to your reset-request endpoint once it's added on the backend.
    console.log("Requesting reset link for", data.email);
    await new Promise((r) => setTimeout(r, 600));
    setSent(true);
  }

  return (
    <div>
      <Link href="/login" className="mb-7 inline-flex items-center gap-1.5 text-[13px] font-semibold text-slate hover:text-indigo">
        &larr; Back to log in
      </Link>

      <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-soft">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-indigo" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="6" width="18" height="13" rx="2.5" />
          <path d="M4 7.5L11.16 12.5C11.66 12.85 12.34 12.85 12.84 12.5L20 7.5" strokeLinecap="round" />
        </svg>
      </div>

      {sent ? (
        <>
          <h2 className="mb-2 font-display text-[27px] font-semibold tracking-tight">Check your email</h2>
          <p className="mb-2 text-sm leading-relaxed text-slate">
            If an account exists for that email, we&apos;ve sent a link to reset your password.
          </p>
        </>
      ) : (
        <>
          <h2 className="mb-2 font-display text-[27px] font-semibold tracking-tight">
            Forgot your password?
          </h2>
          <p className="mb-7 text-sm leading-relaxed text-slate">
            Enter the email linked to your account and we&apos;ll send you a link to reset it.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className="mb-5.5">
              <Label htmlFor="email">Email address</Label>
              <Input id="email" type="email" placeholder="you@company.com" {...register("email")} />
              <FieldError message={errors.email?.message} />
            </div>
            <Button type="submit" className="w-full" isLoading={isSubmitting}>
              Send reset link
            </Button>
          </form>
        </>
      )}

      <p className="mt-7 text-center text-[13.5px] text-slate">
        Remembered it after all?{" "}
        <Link href="/login" className="font-semibold text-indigo">
          Log in
        </Link>
      </p>
    </div>
  );
}
