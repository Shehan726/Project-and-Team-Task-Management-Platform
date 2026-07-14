"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { updateUser } from "@/lib/api/users";
import { Topbar } from "@/components/layout/Topbar";
import { Card } from "@/components/ui/Card";
import { Avatar } from "@/components/ui/Avatar";
import { Input, Label, Hint } from "@/components/ui/Input";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { ROLE_LABELS } from "@/lib/utils";

export default function ProfilePage() {
  const { user, accessToken } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  const [notifications, setNotifications] = useState({
    assigned: true,
    dueDate: true,
    statusChange: false,
    weeklyDigest: true,
  });

  if (!user) return null;

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    try {
      await updateUser(user!.id, { name }, accessToken);
      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-[760px]">
      <Topbar title="Profile & settings" subtitle="Manage your personal information and account security." />

      <Card title="Profile information" description="This information is visible to other members on your projects.">
        <div className="mb-6 flex items-center gap-4">
          <Avatar name={user.name} size="xl" />
          <div className="flex gap-2">
            <Button variant="ghost" type="button">Upload new photo</Button>
            <Button variant="dangerGhost" type="button">Remove</Button>
          </div>
        </div>

        <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="name">Full name</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="email">Email address</Label>
            <Input id="email" value={user.email} disabled />
            <Hint>Contact an admin to change your email.</Hint>
          </div>
        </div>

        <div className="mb-5">
          <Label>Role</Label>
          <Chip className="bg-indigo-soft text-indigo">{ROLE_LABELS[user.role].toUpperCase()}</Chip>
          <Hint>Roles are assigned by an administrator and can&apos;t be changed here.</Hint>
        </div>

        <div className="flex justify-end gap-2.5">
          <Button variant="ghost" type="button">Cancel</Button>
          <Button type="button" onClick={handleSave} isLoading={saving}>
            {saved ? "Saved!" : "Save changes"}
          </Button>
        </div>
      </Card>

      <Card title="Password" description="Choose a strong password you haven't used elsewhere." className="mt-5">
        <div className="mb-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Label htmlFor="current">Current password</Label>
            <Input id="current" type="password" placeholder="••••••••••••" />
          </div>
          <div>
            <Label htmlFor="new">New password</Label>
            <Input id="new" type="password" placeholder="••••••••••••" />
          </div>
          <div>
            <Label htmlFor="confirm">Confirm new password</Label>
            <Input id="confirm" type="password" placeholder="••••••••••••" />
          </div>
        </div>
        <div className="flex justify-end">
          <Button type="button">Update password</Button>
        </div>
      </Card>

      <Card title="Notification preferences" description="Choose what you get notified about." className="mt-5">
        <div className="divide-y divide-line">
          <ToggleRow
            title="Task assigned to me"
            desc="Get notified when someone assigns you a task."
            checked={notifications.assigned}
            onChange={(v) => setNotifications((s) => ({ ...s, assigned: v }))}
          />
          <ToggleRow
            title="Due date reminders"
            desc="A heads-up 24 hours before a task is due."
            checked={notifications.dueDate}
            onChange={(v) => setNotifications((s) => ({ ...s, dueDate: v }))}
          />
          <ToggleRow
            title="Project status changes"
            desc="When a project you're part of changes status."
            checked={notifications.statusChange}
            onChange={(v) => setNotifications((s) => ({ ...s, statusChange: v }))}
          />
          <ToggleRow
            title="Weekly summary email"
            desc="A digest of activity across your projects."
            checked={notifications.weeklyDigest}
            onChange={(v) => setNotifications((s) => ({ ...s, weeklyDigest: v }))}
          />
        </div>
      </Card>

      <Card
        title="Deactivate account"
        description="This will sign you out and deactivate your account. An administrator can reactivate it later."
        className="mt-5 border-red-200 bg-red-50/30"
      >
        <Button variant="dangerGhost" type="button">Deactivate my account</Button>
      </Card>
    </div>
  );
}

function ToggleRow({
  title,
  desc,
  checked,
  onChange,
}: {
  title: string;
  desc: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between py-3.5">
      <div>
        <b className="mb-0.5 block text-[13px] font-semibold">{title}</b>
        <span className="text-xs text-slate">{desc}</span>
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative h-[22px] w-[38px] flex-shrink-0 rounded-full transition-colors ${
          checked ? "bg-indigo" : "bg-line"
        }`}
      >
        <span
          className={`absolute top-0.5 h-[18px] w-[18px] rounded-full bg-white shadow transition-all ${
            checked ? "left-[18px]" : "left-0.5"
          }`}
        />
      </button>
    </div>
  );
}
