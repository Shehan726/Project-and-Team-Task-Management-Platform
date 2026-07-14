"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { RequireRole } from "@/components/layout/AppShell";
import { useAuth, ApiError } from "@/hooks/useAuth";
import { editUserSchema, EditUserInput } from "@/lib/validations/user";
import { getUser, updateUser, deactivateUser } from "@/lib/api/users";
import type { User, Role } from "@/types";
import { Card, ErrorBanner } from "@/components/ui/Card";
import { Input, Label, FieldError, Hint } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";

const ROLE_OPTIONS: { value: Role; title: string; desc: string }[] = [
  { value: "admin", title: "Administrator", desc: "Full access — manage users, view all projects and tasks." },
  { value: "project_manager", title: "Project Manager", desc: "Create and manage their own projects, teams, and tasks." },
  { value: "team_member", title: "Team Member", desc: "View assigned projects and update their own task status." },
];

function EditUserInner() {
  const router = useRouter();
  const params = useParams<{ userId: string }>();
  const { accessToken } = useAuth();
  const [target, setTarget] = useState<User | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<EditUserInput>({ resolver: zodResolver(editUserSchema) });

  useEffect(() => {
    (async () => {
      const res = await getUser(params.userId, accessToken);
      setTarget(res.data);
      reset({ name: res.data.name, role: res.data.role, isActive: res.data.isActive, password: "" });
    })();
  }, [params.userId, accessToken, reset]);

  const role = watch("role");
  const isActive = watch("isActive");

  async function onSubmit(data: EditUserInput) {
    setServerError(null);
    try {
      await updateUser(
        params.userId,
        { name: data.name, role: data.role, isActive: data.isActive, ...(data.password ? { password: data.password } : {}) },
        accessToken
      );
      router.push("/users");
    } catch (err) {
      setServerError(err instanceof ApiError ? err.message : "Something went wrong.");
    }
  }

  async function handleDeactivate() {
    if (!confirm("Deactivate this user immediately?")) return;
    await deactivateUser(params.userId, accessToken);
    router.push("/users");
  }

  if (!target) return <p className="text-center text-xs text-slate-light">Loading...</p>;

  return (
    <div className="mx-auto max-w-[660px]">
      <div className="mb-3.5 font-mono text-[11.5px] text-slate-light">
        <Link href="/users" className="font-semibold text-indigo">Users</Link> / Edit user
      </div>
      <div className="mb-6 flex items-center gap-3.5">
        <Avatar name={target.name} size="lg" />
        <div>
          <h1 className="mb-0.5 font-display text-[23px] font-semibold tracking-tight">Edit user</h1>
          <p className="text-[13px] text-slate">Update {target.name}&apos;s details, role, or access.</p>
        </div>
      </div>

      {serverError && <ErrorBanner message={serverError} />}

      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <Card title="Basic information" description="Name and email shown across the platform." className="mb-5">
          <div className="mb-4.5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="name">Full name</Label>
              <Input id="name" {...register("name")} />
              <FieldError message={errors.name?.message} />
            </div>
            <div>
              <Label htmlFor="email">Email address</Label>
              <Input id="email" value={target.email} disabled />
            </div>
          </div>
          <div>
            <Label htmlFor="password">Password</Label>
            <Input id="password" type="password" placeholder="Leave blank to keep current password" {...register("password")} />
            <FieldError message={errors.password?.message} />
            {!errors.password && <Hint>Only fill this in if you want to reset the user&apos;s password.</Hint>}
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
        </Card>

        <Card className="mb-5">
          <div className="flex items-center justify-between">
            <div>
              <b className="mb-0.5 block text-[13px] font-semibold">Account active</b>
              <span className="text-xs text-slate">Inactive users can&apos;t log in. Their data is kept, not deleted.</span>
            </div>
            <button
              type="button"
              onClick={() => setValue("isActive", !isActive)}
              className={`relative h-[22px] w-[38px] flex-shrink-0 rounded-full transition-colors ${
                isActive ? "bg-green-600" : "bg-line"
              }`}
            >
              <span className={`absolute top-0.5 h-[18px] w-[18px] rounded-full bg-white shadow transition-all ${isActive ? "left-[18px]" : "left-0.5"}`} />
            </button>
          </div>
        </Card>

        <div className="mb-5 flex justify-end gap-2.5">
          <Link href="/users"><Button type="button" variant="ghost">Cancel</Button></Link>
          <Button type="submit" isLoading={isSubmitting}>Save changes</Button>
        </div>

        <Card title="Deactivate this user" description="Sets the account to inactive immediately. They'll be signed out and can't log back in until reactivated." className="border-red-200 bg-red-50/30">
          <Button type="button" variant="dangerGhost" onClick={handleDeactivate}>Deactivate user</Button>
        </Card>
      </form>
    </div>
  );
}

export default function EditUserPage() {
  return (
    <RequireRole roles={["admin"]}>
      <EditUserInner />
    </RequireRole>
  );
}
