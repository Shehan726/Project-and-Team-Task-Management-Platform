"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerSchema, RegisterInput } from "@/lib/validations/auth";
import { useAuth, ApiError } from "@/hooks/useAuth";
import { Input, Label, FieldError, Hint } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { ErrorBanner, InfoNote } from "@/components/ui/Card";

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  const password = watch("password") || "";
  const strength = Math.min(4, Math.floor(password.length / 3));

  async function onSubmit(data: RegisterInput) {
    setServerError(null);
    try {
      await registerUser(data.name, data.email, data.password);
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
        Get started
      </div>
      <h2 className="mb-2 font-display text-[27px] font-semibold tracking-tight">
        Create your account
      </h2>
      <p className="mb-6 text-sm text-slate">
        Set up access to your team&apos;s projects and tasks.
      </p>

      {serverError && <ErrorBanner message={serverError} />}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="mb-4">
          <Label htmlFor="name">Full name</Label>
          <Input id="name" placeholder="Jane Doe" {...register("name")} />
          <FieldError message={errors.name?.message} />
        </div>

        <div className="mb-4">
          <Label htmlFor="email">Email address</Label>
          <Input id="email" type="email" placeholder="you@company.com" {...register("email")} />
          <FieldError message={errors.email?.message} />
        </div>

        <div className="mb-4">
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" placeholder="••••••••••••" {...register("password")} />
          <div className="mt-2 flex max-w-[220px] gap-1">
            {[0, 1, 2, 3].map((i) => (
              <i
                key={i}
                className={`h-[3px] flex-1 rounded-full ${i < strength ? "bg-amber" : "bg-line"}`}
              />
            ))}
          </div>
          <FieldError message={errors.password?.message} />
          {!errors.password && (
            <Hint>Use 8–128 characters. Strong passwords mix letters, numbers, and symbols.</Hint>
          )}
        </div>

        <div className="mb-4.5">
          <Label htmlFor="confirmPassword">Confirm password</Label>
          <Input id="confirmPassword" type="password" placeholder="••••••••••••" {...register("confirmPassword")} />
          <FieldError message={errors.confirmPassword?.message} />
        </div>

        <div className="mb-5 flex items-start gap-2">
          <input type="checkbox" className="mt-0.5 h-3.5 w-3.5 accent-indigo" {...register("agreeToTerms")} />
          <span className="text-xs leading-relaxed text-slate">
            I agree to the <Link href="#" className="font-semibold text-indigo">Terms of Service</Link> and{" "}
            <Link href="#" className="font-semibold text-indigo">Privacy Policy</Link>.
          </span>
        </div>
        <FieldError message={errors.agreeToTerms?.message} />

        <Button type="submit" className="w-full" isLoading={isSubmitting}>
          Create account
        </Button>
      </form>

      <InfoNote>
        The first account ever registered on a workspace is automatically made <b>Admin</b>.
        Everyone after joins as a <b>Team Member</b> until a role is assigned.
      </InfoNote>

      <p className="mt-6 text-center text-[13.5px] text-slate">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-indigo">
          Log in
        </Link>
      </p>
    </div>
  );
}
