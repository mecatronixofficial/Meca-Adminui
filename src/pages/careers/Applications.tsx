import { Copy, Eye, FileText, Link2, Mail, MessageCircle, Phone, UserRoundSearch } from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api, useApiData } from "../../api/api";
import { useSession } from "../../components/layout/session";
import { buttonClass } from "../../components/ui/button-class";
import { useFeedback } from "../../components/ui/feedback-context";
import { Modal } from "../../components/ui/Modal";
import { ResourcePage, type ResourceConfig } from "../../components/ui/ResourcePage";
import { Badge, Button, Detail, ErrorState, IconButton, Select, Spinner, Stack, Textarea, type Tone } from "../../components/ui/ui";
import { dialDigits, formatDateTime, timeAgo } from "../../lib/format";
import type { ApplicationStatus, JobApplication, JobOpening } from "../../lib/types";
import { CareersTabs } from "./CareersTabs";

const STATUSES: { value: ApplicationStatus; label: string; tone: Tone }[] = [
  { value: "new", label: "New", tone: "accent" },
  { value: "reviewing", label: "Reviewing", tone: "info" },
  { value: "shortlisted", label: "Shortlisted", tone: "warning" },
  { value: "hired", label: "Hired", tone: "success" },
  { value: "rejected", label: "Not selected", tone: "neutral" },
];

const statusOf = (value: ApplicationStatus) => STATUSES.find((s) => s.value === value) ?? STATUSES[0];

function StatusBadge({ status }: { status: ApplicationStatus }) {
  const s = statusOf(status);
  return (
    <Badge tone={s.tone} dot>
      {s.label}
    </Badge>
  );
}

/** Job applications sent from the website's Careers page; the Applications tab of Careers. */
export default function Applications() {
  const [params, setParams] = useSearchParams();
  const { toast } = useFeedback();
  const { refreshCounts } = useSession();
  const [refreshKey, setRefreshKey] = useState(0);
  const viewing = params.get("open");
  const { data: roles } = useApiData<JobOpening[]>("careers/all");

  const reload = () => {
    setRefreshKey((k) => k + 1);
    refreshCounts();
  };

  const view = (id: string) => setParams((current) => { const next = new URLSearchParams(current); next.set("open", id); return next; });

  const setStatus = async (row: JobApplication, status: ApplicationStatus) => {
    try {
      await api(`job-application/edit/${row.id}`, { method: "PUT", body: { status } });
      reload();
    } catch (error) {
      toast.error((error as Error).message);
    }
  };

  const config: ResourceConfig<JobApplication> = {
    title: "Careers",
    noun: "application",
    description: "Applications from the Careers page on the website. Move each one through the stages as you review it.",
    listPath: "job-application/getall",
    deletePath: (row) => `job-application/delete/${row.id}`,
    label: (row) => `${row.name}'s application`,
    searchPlaceholder: "Search name, email, phone, role, city",
    tabs: <CareersTabs active="applications" refreshKey={refreshKey} />,
    filters: [
      { name: "status", label: "Status", options: STATUSES.map(({ value, label }) => ({ value, label })) },
      ...(roles?.length ? [{ name: "job_opening_id", label: "Role", options: roles.map((r) => ({ value: r.id, label: r.title })) }] : []),
    ],
    emptyIcon: <UserRoundSearch aria-hidden />,
    emptyHint: "Applications arrive here when someone applies on the Careers page.",
    columns: [
      {
        header: "Applicant",
        cell: (row) => (
          <button type="button" onClick={() => view(row.id)} className="flex max-w-full items-start gap-2.5 text-left">
            <span className={`mt-1.5 size-2 shrink-0 rounded-full ${row.status === "new" ? "bg-accent" : "bg-line-strong"}`} title={statusOf(row.status).label} />
            <Stack primary={<span className={row.status === "new" ? "font-semibold" : "font-normal"}>{row.name}</span>} secondary={row.email} />
          </button>
        ),
      },
      { header: "Role", cell: (row) => <span className="line-clamp-1">{row.role_title}</span> },
      { header: "Experience", cell: (row) => row.experience || "—", className: "hidden lg:table-cell" },
      { header: "CV", cell: (row) => (row.resume_url ? <a href={row.resume_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-accent-ink hover:underline"><FileText className="size-3.5" /> PDF</a> : <span className="text-muted">—</span>), className: "hidden md:table-cell" },
      { header: "Status", cell: (row) => <StatusBadge status={row.status} /> },
      { header: "Received", cell: (row) => <span className="whitespace-nowrap">{timeAgo(row.createdAt)}</span>, className: "hidden sm:table-cell" },
    ],
    rowActions: (row) => (
      <>
        <IconButton label="View" onClick={() => view(row.id)}>
          <Eye className="size-4" />
        </IconButton>
        {row.status === "new" && (
          <IconButton label="Mark as reviewing" onClick={() => setStatus(row, "reviewing")}>
            <UserRoundSearch className="size-4" />
          </IconButton>
        )}
      </>
    ),
  };

  const close = () => {
    setParams((current) => { const next = new URLSearchParams(current); next.delete("open"); return next; }, { replace: true });
    reload();
  };

  return (
    <>
      <ResourcePage config={config} refreshKey={refreshKey} />
      {viewing && <ApplicationViewer key={viewing} id={viewing} onClose={close} />}
    </>
  );
}

function ApplicationViewer({ id, onClose }: { id: string; onClose: () => void }) {
  const { toast } = useFeedback();
  const [application, setApplication] = useState<JobApplication | null>(null);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<JobApplication>(`job-application/get/${id}`).then(
      ({ data }) => {
        setApplication(data);
        setNotes(data.notes ?? "");
      },
      (err: Error) => setError(err.message),
    );
  }, [id]);

  const save = async (patch: Partial<Pick<JobApplication, "status" | "notes">>) => {
    if (!application) return;
    setSaving(true);
    try {
      const { data } = await api<JobApplication>(`job-application/edit/${application.id}`, { method: "PUT", body: patch });
      setApplication(data);
      toast.success(patch.status ? `Marked as ${statusOf(patch.status).label.toLowerCase()}` : "Notes saved");
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const first = application?.name.split(" ")[0] ?? "there";
  const replyHref = application
    ? `mailto:${application.email}?subject=${encodeURIComponent(`Your application for ${application.role_title} at Mecatronix`)}&body=${encodeURIComponent(`Hi ${first},\n\n`)}`
    : undefined;
  const whatsappHref = application?.phone
    ? `https://wa.me/${dialDigits(application.phone)}?text=${encodeURIComponent(`Hi ${first}, this is Mecatronix about your application for ${application.role_title}.`)}`
    : undefined;

  const copyEmail = async () => {
    if (!application) return;
    try {
      await navigator.clipboard.writeText(application.email);
      toast.success("Email copied");
    } catch {
      toast.error("Couldn't copy. Select the address instead.");
    }
  };

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={application ? application.name : "Application"}
      description={application ? `${application.role_title} · received ${formatDateTime(application.createdAt)}` : undefined}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          {whatsappHref && (
            <a href={whatsappHref} target="_blank" rel="noreferrer" className={buttonClass("secondary")}>
              <MessageCircle className="size-4" /> WhatsApp
            </a>
          )}
          {replyHref && (
            <a href={replyHref} className={buttonClass("primary")}>
              <Mail className="size-4" /> Reply by email
            </a>
          )}
        </>
      }
    >
      {error ? (
        <ErrorState message={error} />
      ) : !application ? (
        <Spinner />
      ) : (
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={application.status} />
            <label className="flex items-center gap-2 text-sm text-muted-ink">
              Move to
              <Select
                aria-label="Application status"
                value={application.status}
                disabled={saving}
                onChange={(e) => save({ status: e.target.value as ApplicationStatus })}
                className="h-9 w-auto"
              >
                {STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </Select>
            </label>
            {application.resume_url && (
              <a href={application.resume_url} target="_blank" rel="noreferrer" className={`${buttonClass("secondary")} ml-auto`}>
                <FileText className="size-4" /> Open CV (PDF)
              </a>
            )}
          </div>

          <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
            <Detail label="Email">
              <span className="flex items-center gap-1.5">
                <a href={`mailto:${application.email}`} className="truncate text-accent-ink hover:underline">
                  {application.email}
                </a>
                <IconButton label="Copy email" className="size-6" onClick={copyEmail}>
                  <Copy className="size-3.5" />
                </IconButton>
              </span>
            </Detail>
            <Detail label="Phone">
              <a href={`tel:${application.phone}`} className="inline-flex items-center gap-1.5 text-accent-ink hover:underline">
                <Phone className="size-3.5" /> {application.phone}
              </a>
            </Detail>
            <Detail label="Role">{application.role_title}</Detail>
            <Detail label="City">{application.city || "—"}</Detail>
            <Detail label="Experience">{application.experience || "—"}</Detail>
            <Detail label="Can join">{application.notice_period || "—"}</Detail>
            <Detail label="Portfolio / LinkedIn">
              {application.portfolio_url ? (
                <a href={application.portfolio_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 truncate text-accent-ink hover:underline">
                  <Link2 className="size-3.5 shrink-0" /> {application.portfolio_url.replace(/^https?:\/\/(www\.)?/, "")}
                </a>
              ) : (
                "—"
              )}
            </Detail>
            <Detail label="CV">{application.resume_url ? "Attached" : "Not attached (ask on WhatsApp)"}</Detail>
          </dl>

          <div>
            <p className="mb-2 text-[13px] font-medium text-ink">About them</p>
            <p className="rounded-xl bg-paper px-4 py-3.5 text-sm leading-relaxed whitespace-pre-wrap text-surface">{application.cover_letter}</p>
          </div>

          <div>
            <p className="mb-2 text-[13px] font-medium text-ink">Team notes</p>
            <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} maxLength={2000} placeholder="Call outcome, task feedback, salary expectations…" />
            <div className="mt-2 flex justify-end">
              <Button size="sm" variant="secondary" loading={saving} disabled={notes === (application.notes ?? "")} onClick={() => save({ notes })}>
                Save notes
              </Button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
