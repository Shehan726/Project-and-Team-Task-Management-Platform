"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { resetPasswordSchema, ResetPasswordInput } from "@/lib/validations/auth";
import { Input, Label, FieldError, Hint } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({ resolver: zodResolver(resetPasswordSchema) });

  const password = watch("password") || "";
  const strength = Math.min(4, Math.floor(password.length / 3));

  async function onSubmit(data: ResetPasswordInput) {
    // NOTE: wire this to your reset-confirmation endpoint once it's added on the backend,
    // passing `token` from the query string along with the new password.
    console.log("Resetting password with token", token, data.password);
    await new Promise((r) => setTimeout(r, 600));
    router.push("/login");
  }

  return (
    <div>
      <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-lg border border-indigo-100 bg-indigo-soft">
        <svg viewBox="0 0 24 24" className="h-[19px] w-[19px] text-indigo" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="5" y="10.5" width="14" height="9.5" rx="2.2" />
          <path d="M8 10.5V7.5C8 5.29 9.79 3.5 12 3.5C14.21 3.5 16 5.29 16 7.5V10.5" strokeLinecap="round" />
          <circle cx="12" cy="15" r="1.4" fill="currentColor" stroke="none" />
        </svg>
      </div>

      <h2 className="mb-2 font-display text-[27px] font-semibold tracking-tight">
        Set a new password
      </h2>
      <p className="mb-7 text-sm leading-relaxed text-slate">
        Choose something you haven&apos;t used before.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="mb-4.5">
          <Label htmlFor="password">New password</Label>
          <Input id="password" type="password" placeholder="••••••••••••" {...register("password")} />
          <div className="mt-2 flex max-w-[220px] gap-1">
            {[0, 1, 2, 3].map((i) => (
              <i key={i} className={`h-[3px] flex-1 rounded-full ${i < strength ? "bg-amber" : "bg-line"}`} />
            ))}
          </div>
          <FieldError message={errors.password?.message} />
          {!errors.password && <Hint>Use 8–128 characters. Mix letters, numbers, and symbols.</Hint>}
        </div>

        <div className="mb-6">
          <Label htmlFor="confirmPassword">Confirm new password</Label>
          <Input id="confirmPassword" type="password" placeholder="••••••••••••" {...register("confirmPassword")} />
          <FieldError message={errors.confirmPassword?.message} />
        </div>

        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          Reset password
        </Button>
      </form>

      <p className="mt-7 text-center text-[13.5px] text-slate">
        This link expires in 30 minutes.{" "}
        <Link href="/forgot-password" className="font-semibold text-indigo">
          Request a new one
        </Link>
      </p>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}
