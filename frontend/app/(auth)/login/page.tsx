"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, LoginInput } from "@/lib/validations/auth";
import { useAuth, ApiError } from "@/hooks/useAuth";
import { Input, Label, FieldError } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { ErrorBanner, InfoNote } from "@/components/ui/Card";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginInput>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(data: LoginInput) {
    setServerError(null);
    try {
      await login(data.email, data.password);
      router.push("/dashboard");
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
      } else {
        setServerError("Something went wrong. Please try again.");
      }
    }
  }

  return (
    <div>
      <div className="mb-2.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-slate">
        Welcome back
      </div>
      <h2 className="mb-2 font-display text-[27px] font-semibold tracking-tight">
        Log in to your workspace
      </h2>
      <p className="mb-7 text-sm text-slate">
        Enter your credentials to access your projects and tasks.
      </p>

      {serverError && <ErrorBanner message={serverError} />}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="mb-4.5">
          <Label htmlFor="email">Email address</Label>
          <Input id="email" type="email" placeholder="you@company.com" {...register("email")} />
          <FieldError message={errors.email?.message} />
        </div>

        <div className="mb-4.5">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" placeholder="••••••••••••" {...register("password")} />
          <FieldError message={errors.password?.message} />
        </div>

        <div className="mb-6 flex items-center justify-between">
          <label className="flex items-center gap-1.5 text-[13px] text-slate">
            <input type="checkbox" className="h-3.5 w-3.5 accent-indigo" {...register("rememberMe")} />
            Remember me
          </label>
          <Link href="/forgot-password" className="text-[13px] font-semibold text-indigo">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          Log in
        </Button>
      </form>

      <InfoNote>
        The first account ever registered on a workspace is automatically made <b>Admin</b>.
        Everyone after joins as a Team Member until a role is assigned.
      </InfoNote>

      <p className="mt-7 text-center text-[13.5px] text-slate">
        Don&apos;t have an account?{" "}
        <Link href="/register" className="font-semibold text-indigo">
          Create one
        </Link>
      </p>
    </div>
  );
}
