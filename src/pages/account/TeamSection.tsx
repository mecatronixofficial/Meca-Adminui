import { Pencil, Plus, Trash2, UsersRound } from "lucide-react";
import { useState, type FormEvent } from "react";
import { api, useApiData } from "../../api/api";
import { useFeedback } from "../../components/ui/feedback-context";
import { toPayload, toValues, validate, type FieldDef, type Values } from "../../components/ui/fields";
import { FormFields } from "../../components/ui/FormFields";
import { Modal } from "../../components/ui/Modal";
import { Alert, Avatar, Badge, Button, Card, CardHeader, EmptyState, ErrorState, IconButton, SearchInput, SkeletonRows } from "../../components/ui/ui";
import { formatDate } from "../../lib/format";
import type { Admin } from "../../lib/types";
import { AccessSummary, PageAccessPicker, type Access } from "./PageAccess";

const fields = (row: Admin | null): FieldDef[] => [
  { name: "name", label: "Full name", type: "text", required: true, maxLength: 100 },
  { name: "phone", label: "Phone", type: "tel", required: true },
  { name: "email", label: "Email", type: "email", required: true, wide: true, hint: "They sign in with this address." },
  {
    name: "role",
    label: "Role",
    type: "select",
    required: true,
    options: [
      { value: "admin", label: "Admin" },
      { value: "superadmin", label: "Superadmin (every page, manages the team)" },
    ],
  },
  {
    name: "password",
    label: row ? "New password" : "Password",
    type: "password",
    minLength: 8,
    required: !row,
    autoComplete: "new-password",
    hint: row ? "Leave blank to keep their password. They get an email when it changes." : "At least 8 characters. They can also use Forgot password to set their own.",
  },
  { name: "img", label: "Photo", type: "image", folder: "admins" },
];

/** Superadmin-only: the people who can sign in, what they can open, and add / edit / remove. */
export function TeamSection() {
  const { toast, confirm } = useFeedback();
  const team = useApiData<Admin[]>("admin/get_all_admins");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<{ row: Admin | null; values: Values; access: Access } | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploads, setUploads] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const members = (team.data ?? []).filter((a) => {
    const q = search.trim().toLowerCase();
    return !q || [a.name, a.email, a.phone].some((v) => v?.toLowerCase().includes(q));
  });

  const open = (row: Admin | null) => {
    setError(null);
    setEditing({
      row,
      values: row ? { ...toValues(fields(row), row as unknown as Record<string, unknown>), password: "" } : { ...toValues(fields(null), {}), role: "admin" },
      access: row ? (row.permissions ?? null) : [],
    });
  };

  const save = async (event: FormEvent) => {
    event.preventDefault();
    if (!editing || saving || uploads) return;
    const { row, values, access } = editing;
    const problem = validate(fields(row), values);
    if (problem) return setError(problem);
    const superadmin = values.role === "superadmin";
    if (!superadmin && access !== null && access.length === 0) return setError("Pick at least one page, or turn on Full access.");

    const { password, ...body } = toPayload(fields(row), values);
    const payload = { ...body, ...(password ? { password } : {}), permissions: superadmin ? null : access };
    setSaving(true);
    setError(null);
    try {
      const { message } = row
        ? await api(`admin/update_admin/${row.id}`, { method: "PUT", body: payload })
        : await api("admin/add_admin", { body: payload });
      toast.success(message || (row ? "Team member updated" : "Team member added"));
      setEditing(null);
      team.reload();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (row: Admin) => {
    const ok = await confirm({
      title: `Remove ${row.name}?`,
      message: "They will be signed out and can no longer use the admin panel. They get an email about it.",
      confirmLabel: "Remove",
      tone: "danger",
    });
    if (!ok) return;
    try {
      const { message } = await api(`admin/delete_admin/${row.id}`, { method: "DELETE" });
      toast.success(message || "Team member removed");
      team.reload();
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  const superadmin = editing?.values.role === "superadmin";

  return (
    <Card className="scroll-mt-6">
      <CardHeader
        title="My team"
        description="People who can sign in to this panel and the pages each one can use. Other superadmins aren't listed."
        actions={
          <Button size="sm" icon={<Plus className="size-4" />} onClick={() => open(null)}>
            Add member
          </Button>
        }
      />

      {team.error ? (
        <ErrorState message={team.error} onRetry={team.reload} />
      ) : !team.data ? (
        <SkeletonRows rows={3} />
      ) : !team.data.length ? (
        <EmptyState
          icon={<UsersRound aria-hidden />}
          title="No team members yet"
          description="Add the people who should manage the website, and choose the pages they can use."
          action={
            <Button icon={<Plus className="size-4" />} onClick={() => open(null)}>
              Add member
            </Button>
          }
        />
      ) : (
        <>
          {team.data.length > 5 && (
            <div className="border-b border-line px-5 py-3">
              <SearchInput value={search} onChange={setSearch} placeholder="Search name, email, phone" />
            </div>
          )}
          <ul className="divide-y divide-line">
            {members.map((member) => (
              <li key={member.id} className="flex flex-wrap items-center gap-x-4 gap-y-2 px-5 py-3.5">
                <Avatar name={member.name} src={member.img} className="size-10" />
                <div className="min-w-0 flex-1 basis-48">
                  <p className="flex items-center gap-2 font-medium text-ink">
                    <span className="truncate">{member.name}</span>
                    {member.role === "superadmin" && <Badge tone="accent">Superadmin</Badge>}
                  </p>
                  <p className="truncate text-sm text-muted-ink">
                    {member.email}
                    <span className="hidden sm:inline"> · {member.phone}</span>
                  </p>
                </div>
                <div className="min-w-32">
                  <AccessSummary value={member.permissions} superadmin={member.role === "superadmin"} />
                  {member.createdAt && <p className="text-xs text-muted">Added {formatDate(member.createdAt)}</p>}
                </div>
                <div className="flex gap-0.5">
                  <IconButton label={`Edit ${member.name}`} onClick={() => open(member)}>
                    <Pencil className="size-4" />
                  </IconButton>
                  <IconButton label={`Remove ${member.name}`} tone="danger" onClick={() => remove(member)}>
                    <Trash2 className="size-4" />
                  </IconButton>
                </div>
              </li>
            ))}
            {!members.length && <li className="px-5 py-8 text-center text-sm text-muted">Nobody matches “{search}”.</li>}
          </ul>
        </>
      )}

      <Modal
        open={!!editing}
        onClose={() => !saving && setEditing(null)}
        title={editing?.row ? `Edit ${editing.row.name}` : "Add team member"}
        description={editing?.row ? "Update their details and the pages they can use." : "They get an email with a link to sign in."}
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setEditing(null)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="team-member-form" loading={saving} disabled={uploads > 0}>
              {editing?.row ? "Save changes" : "Add member"}
            </Button>
          </>
        }
      >
        {editing && (
          <form id="team-member-form" onSubmit={save} className="flex flex-col gap-6">
            {error && <Alert onDismiss={() => setError(null)}>{error}</Alert>}
            <fieldset className="min-w-0" disabled={saving}>
              <FormFields
                fields={fields(editing.row)}
                values={editing.values}
                onChange={(values) => setEditing({ ...editing, values })}
                onUploadStateChange={(delta) => setUploads((count) => Math.max(0, count + delta))}
              />
            </fieldset>
            <section>
              <h3 className="mb-3 font-display text-base font-semibold text-ink">Page access</h3>
              <PageAccessPicker value={editing.access} superadmin={superadmin} onChange={(access) => setEditing({ ...editing, access })} />
            </section>
          </form>
        )}
      </Modal>
    </Card>
  );
}
