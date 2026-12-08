import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { api } from "../../api/api";
import { useSession } from "../../components/layout/session";
import { useFeedback } from "../../components/ui/feedback-context";
import { toPayload, toValues, validate, type FieldDef, type Values } from "../../components/ui/fields";
import { FormFields } from "../../components/ui/FormFields";
import { Alert, Avatar, Badge, Button, Card, CardHeader, Field, Input, PageHeader } from "../../components/ui/ui";
import { ADMIN_PAGES, hasFullAccess } from "../../lib/pages";
import { AccessSummary } from "./PageAccess";
import { TeamSection } from "./TeamSection";
import { useUnsavedChanges } from "../../lib/useUnsavedChanges";
import { formatDate } from "../../lib/format";
import type { Admin } from "../../lib/types";

const profileFields: FieldDef[] = [
  { name: "name", label: "Full name", type: "text", required: true, maxLength: 100 },
  { name: "phone", label: "Phone", type: "tel", required: true },
  { name: "email", label: "Email", type: "email", required: true, wide: true, hint: "You sign in with this address." },
  { name: "img", label: "Photo", type: "image", folder: "admins" },
];

export default function Account() {
  const { user, setUser } = useSession();
  const [uploads, setUploads] = useState(0);
  const { toast } = useFeedback();

  const [profile, setProfile] = useState<Values>(() => toValues(profileFields, user as unknown as Record<string, unknown>));
  const [savedProfile, setSavedProfile] = useState(() => JSON.stringify(profile));
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [passwords, setPasswords] = useState({ oldPassword: "", newPassword: "", confirm: "" });
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  useUnsavedChanges(JSON.stringify(profile) !== savedProfile || Object.values(passwords).some(Boolean) || savingProfile || savingPassword || uploads > 0);

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault();
    if (savingProfile || uploads) return;
    const problem = validate(profileFields, profile);
    if (problem) return setProfileError(problem);
    setSavingProfile(true);
    setProfileError(null);
    try {
      const { data, message } = await api<Admin>(`admin/update_admin/${user.id}`, { method: "PUT", body: toPayload(profileFields, profile) });
      setUser({ ...user, ...data });
      setSavedProfile(JSON.stringify(profile));
      toast.success(message || "Profile updated");
    } catch (error) {
      setProfileError((error as Error).message);
    }
    setSavingProfile(false);
  };

  const changePassword = async (event: FormEvent) => {
    event.preventDefault();
    if (savingPassword) return;
    if (new TextEncoder().encode(passwords.newPassword).length > 72) return setPasswordError("Use a shorter password.");
    if (passwords.newPassword !== passwords.confirm) return setPasswordError("The new passwords don't match.");
    if (passwords.newPassword === passwords.oldPassword) return setPasswordError("Choose a password different from your current one.");
    setSavingPassword(true);
    setPasswordError(null);
    try {
      const { message } = await api("auth/change_password", { body: { oldPassword: passwords.oldPassword, newPassword: passwords.newPassword } });
      setPasswords({ oldPassword: "", newPassword: "", confirm: "" });
      toast.success(message || "Password changed");
    } catch (error) {
      setPasswordError((error as Error).message);
    }
    setSavingPassword(false);
  };

  // /mec-admin/account#team (the old Admins page links here) scrolls to the team list
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [hash]);

  const superadmin = user.role === "superadmin";
  const setPw = (key: keyof typeof passwords) => (e: ChangeEvent<HTMLInputElement>) => setPasswords({ ...passwords, [key]: e.target.value });

  return (
    <>
      <PageHeader title="My account" description={superadmin ? "Your profile, password, and your team with the pages each person can use." : "Your profile, password and the pages you can use."} />

      <Card className="mb-6 flex flex-wrap items-center gap-4 p-5">
        <Avatar name={user.name} src={user.img} className="size-14 text-lg" />
        <div className="min-w-0 flex-1">
          <p className="font-display text-lg font-semibold text-ink">{user.name}</p>
          <p className="truncate text-sm text-muted-ink">{user.email}</p>
        </div>
        <div className="flex flex-col items-end gap-1 text-right">
          <Badge tone={superadmin ? "accent" : "neutral"}>{superadmin ? "Superadmin" : "Admin"}</Badge>
          <AccessSummary value={user.permissions} superadmin={superadmin} />
          {user.createdAt && <span className="text-xs text-muted">Member since {formatDate(user.createdAt)}</span>}
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Card className="min-w-0 p-5 sm:p-6">
          <h2 className="mb-5 font-display text-base font-semibold text-ink">Profile</h2>
          <form onSubmit={saveProfile} className="flex flex-col gap-5">
            {profileError && <Alert onDismiss={() => setProfileError(null)}>{profileError}</Alert>}
            <fieldset className="min-w-0" disabled={savingProfile || uploads > 0}><FormFields fields={profileFields} values={profile} onChange={setProfile} onUploadStateChange={delta => setUploads(count => Math.max(0, count + delta))} /></fieldset>
            <Button type="submit" disabled={uploads > 0} loading={savingProfile} className="self-start">
              Save profile
            </Button>
          </form>
        </Card>

        <Card className="h-fit p-5 sm:p-6">
          <h2 className="mb-5 font-display text-base font-semibold text-ink">Change password</h2>
          <form onSubmit={changePassword} className="flex flex-col gap-4">
            {passwordError && <Alert onDismiss={() => setPasswordError(null)}>{passwordError}</Alert>}
            <Field label="Current password" htmlFor="old-password">
              <Input id="old-password" type="password" autoComplete="current-password" required value={passwords.oldPassword} onChange={setPw("oldPassword")} />
            </Field>
            <Field label="New password" htmlFor="new-password" hint="At least 8 characters.">
              <Input
                id="new-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={passwords.newPassword}
                onChange={setPw("newPassword")}
              />
            </Field>
            <Field label="Confirm new password" htmlFor="confirm-password">
              <Input
                id="confirm-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={passwords.confirm}
                onChange={setPw("confirm")}
              />
            </Field>
            <Button type="submit" loading={savingPassword} className="self-start">
              Change password
            </Button>
          </form>
        </Card>
      </div>

      {superadmin ? (
        <div id="team" className="mt-6 scroll-mt-6">
          <TeamSection />
        </div>
      ) : (
        <Card className="mt-6">
          <CardHeader
            title="Your page access"
            description={hasFullAccess(user) ? "You can use every page. Ask a superadmin if this should change." : "Pages a superadmin has given you. Ask a superadmin if you need another one."}
          />
          <div className="grid grid-cols-1 gap-2 p-5 sm:grid-cols-2 lg:grid-cols-3">
            {ADMIN_PAGES.filter((page) => hasFullAccess(user) || user.permissions?.includes(page.key)).map(({ key, path, label, icon: Icon }) => (
              <Link key={key} to={`/mec-admin/${path}`} className="flex items-center gap-2.5 rounded-xl border border-line px-3 py-2.5 text-sm text-muted-ink transition hover:border-line-strong hover:text-ink">
                <Icon aria-hidden className="size-4 text-muted" strokeWidth={1.8} />
                {label}
              </Link>
            ))}
            {!hasFullAccess(user) && !user.permissions?.length && <p className="text-sm text-muted">No pages yet: you can use the dashboard and this page.</p>}
          </div>
        </Card>
      )}
    </>
  );
}
