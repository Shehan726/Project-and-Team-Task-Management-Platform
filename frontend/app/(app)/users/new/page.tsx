"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { RequireRole } from "@/components/layout/AppShell";
import { useAuth, ApiError } from "@/hooks/useAuth";
import { createUserSchema, CreateUserInput } from "@/lib/validations/user";
import { createUser } from "@/lib/api/users";
import { Card, ErrorBanner, InfoNote } from "@/components/ui/Card";
import { Input, Label, FieldError, Hint } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { SelectableChip } from "@/components/ui/Chip";
import type { Role } from "@/types";

const ROLE_OPTIONS: { value: Role; title: string; desc: string }[] = [
  { value: "admin", title: "Administrator", desc: "Full access — manage users, view all projects and tasks." },
  { value: "project_manager", title: "Project Manager", desc: "Create and manage their own projects, teams, and tasks." },
  { value: "team_member", title: "Team Member", desc: "View assigned projects and update their own task status." },
];

function CreateUserInner() {
  const router = useRouter();
  const { accessToken } = useAuth();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateUserInput>({
    resolver: zodResolver(createUserSchema),
    defaultValues: { role: "team_member" },
  });

  const role = watch("role");

  async function onSubmit(data: CreateUserInput) {
    setServerError(null);
    try {
      await createUser(data, accessToken);
      router.push("/users");
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : "Something went wrong.");
    }
  }

  return (
    <div className="mx-auto max-w-[660px]">
      <div className="mb-3.5 font-mono text-[11.5px] text-slate-light">
        <Link href="/users" className="font-semibold text-indigo">Users</Link> / Create user
      </div>
      <div className="mb-6">
        <h1 className="mb-0.5 font-display text-[23px] font-semibold tracking-tight">Create user</h1>
        <p className="text-[13px] text-slate">Manually add a new account. They&apos;ll be able to log in right away.</p>
      </div>

      {serverError && <ErrorBanner message={serverError} />}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Card title="Basic information" description="Name and email shown across the platform." className="mb-5">
          <div className="mb-4.5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="name">Full name <span className="text-red-600">*</span></Label>
              <Input id="name" placeholder="Jane Doe" {...register("name")} />
              <FieldError message={errors.name?.message} />
            </div>
            <div>
              <Label htmlFor="email">Email address <span className="text-red-600">*</span></Label>
              <Input id="email" type="email" placeholder="jane@company.com" {...register("email")} />
              <FieldError message={errors.email?.message} />
            </div>
          </div>
          <div>
            <Label htmlFor="password">Password <span className="text-red-600">*</span></Label>
            <Input id="password" type="password" placeholder="Set a temporary password" {...register("password")} />
            <FieldError message={errors.password?.message} />
            {!errors.password && <Hint>8–128 characters. Share this with the user so they can log in and change it.</Hint>}
          </div>
        </Card>

        <Card title="Role" description="Determines what this user can see and do across the platform." className="mb-5">
          <div className="flex flex-col gap-2">
            {ROLE_OPTIONS.map((opt) => (
              <label
                key={opt.value}
                className={`flex cursor-pointer items-start gap-3 rounded-lg border px-3.5 py-3 ${
                  role === opt.value ? "border-indigo bg-indigo-soft" : "border-line"
                }`}
              >
                <input
                  type="radio"
                  className="mt-1 accent-indigo"
                  checked={role === opt.value}
                  onChange={() => setValue("role", opt.value)}
                />
                <div>
                  <b className="mb-0.5 block text-[13px] font-semibold">{opt.title}</b>
                  <span className="text-xs leading-relaxed text-slate">{opt.desc}</span>
                </div>
              </label>
            ))}
          </div>
          <InfoNote>
            Defaults to Team Member if left unselected. You can change this anytime after creating the account.
          </InfoNote>
        </Card>

        <div className="flex justify-end gap-2.5">
          <Link href="/users"><Button type="button" variant="ghost">Cancel</Button></Link>
          <Button type="submit" isLoading={isSubmitting}>Create user</Button>
        </div>
      </form>
    </div>
  );
}

export default function CreateUserPage() {
  return (
    <RequireRole roles={["admin"]}>
      <CreateUserInner />
    </RequireRole>
  );
}
