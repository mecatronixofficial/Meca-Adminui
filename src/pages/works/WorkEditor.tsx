import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CircleAlert,
  Clapperboard,
  FileText,
  Images,
  Layers,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, useApiData } from "../../api/api";
import { buttonClass } from "../../components/ui/button-class";
import { useFeedback } from "../../components/ui/feedback-context";
import {
  toPayload,
  toValues,
  validate,
  type FieldDef,
  type Values,
} from "../../components/ui/fields";
import { FormFields } from "../../components/ui/FormFields";
import {
  Alert,
  Badge,
  Button,
  Card,
  CardHeader,
  ErrorState,
  Field,
  PageHeader,
  Spinner,
} from "../../components/ui/ui";
import { cn } from "../../lib/cn";
import type { Client, Project } from "../../lib/types";
import { useUnsavedChanges } from "../../lib/useUnsavedChanges";
import {
  INDUSTRY_FILTERS,
  SERVICES,
  SLUG_PATTERN,
  slugify,
  workUrl,
} from "../../lib/works";
import { MediaEditor, type Media } from "./MediaEditor";

const ROOT = "/mec-admin/works";

const basicFields = (clients: Client[]): FieldDef[] => [
  {
    name: "project_name",
    label: "Name",
    type: "text",
    required: true,
    maxLength: 100,
    placeholder: "e.g. Thangavel Textile",
    hint: "Usually the client or product name. Shown as the work's title.",
  },
  {
    name: "client_id",
    label: "Client",
    type: "select",
    nullable: true,
    placeholder: "No client",
    options: clients.map((c) => ({ value: c.id, label: c.client_name })),
    hint: "Optional. Links the work to a client in Clients.",
  },
  {
    name: "short_description",
    label: "Short description",
    type: "textarea",
    required: true,
    maxLength: 250,
    rows: 3,
    placeholder: "One or two sentences for the work card.",
    wide: true,
  },
  {
    name: "project_url",
    label: "Live website",
    type: "text",
    maxLength: 300,
    placeholder: "example.com",
    hint: "Optional. Linked as “Visit site” when the client is happy to share it.",
  },
  {
    name: "is_active",
    label: "Show on website",
    type: "switch",
    description: "Turn off to hide this work without deleting it.",
  },
];

const industryFields: FieldDef[] = [
  {
    name: "industry",
    label: "Industry",
    type: "text",
    maxLength: 80,
    placeholder: "e.g. Home textile exports",
    hint: "Shown on the card and the work page.",
  },
  {
    name: "industry_key",
    label: "Industry filter",
    type: "select",
    placeholder: INDUSTRY_FILTERS[0].label,
    options: INDUSTRY_FILTERS.slice(1),
    hint: "Which filter on /work and which industry page lists this work.",
  },
];

const storyFields: FieldDef[] = [
  {
    name: "overview",
    label: "Overview",
    type: "textarea",
    rows: 4,
    maxLength: 4000,
    placeholder: "What the work is and who it's for.",
    hint: "Opens the work page. Leave blank to use the short description.",
  },
  {
    name: "challenge",
    label: "The challenge",
    type: "textarea",
    rows: 3,
    maxLength: 4000,
    placeholder: "What wasn't working before.",
  },
  {
    name: "solution",
    label: "What we built",
    type: "textarea",
    rows: 3,
    maxLength: 4000,
    placeholder: "How the work solved it.",
  },
  {
    name: "results",
    label: "Results",
    type: "list",
    placeholder: "e.g. Orders now come in online",
    addLabel: "Add result",
    hint: "Only results you can stand behind.",
  },
  {
    name: "scope",
    label: "Scope",
    type: "list",
    placeholder: "e.g. E-commerce storefront",
    addLabel: "Add item",
    hint: "What was delivered. Shown as a checklist.",
  },
  {
    name: "stack",
    label: "Technology",
    type: "list",
    placeholder: "e.g. Next.js",
    addLabel: "Add technology",
  },
];

const sectionsField: FieldDef = {
  name: "sections",
  label: "Sections",
  type: "group",
  itemLabel: "Section",
  addLabel: "Add section",
  hint: "Optional longer story: each section is a heading, a paragraph and an optional screenshot.",
  fields: [
    {
      name: "heading",
      label: "Heading",
      type: "text",
      required: true,
      maxLength: 120,
      wide: true,
      placeholder: "e.g. The challenge",
    },
    {
      name: "details",
      label: "Details",
      type: "textarea",
      required: true,
      rows: 4,
      maxLength: 4000,
    },
    {
      name: "img",
      label: "Screenshot",
      type: "image",
      folder: "works",
      wide: true,
    },
  ],
};

const formFields = (clients: Client[]) => [
  ...basicFields(clients),
  ...industryFields,
  ...storyFields,
  sectionsField,
];

interface Form {
  values: Values;
  slug: string;
  /** For a new work the address follows the name until it's edited. */
  slugTouched: boolean;
  services: string[];
  media: Media;
}

const toForm = (work: Project | null, clients: Client[]): Form => ({
  values: work
    ? toValues(formFields(clients), work as unknown as Record<string, unknown>)
    : { ...toValues(formFields(clients), {}), is_active: true },
  slug: work?.slug ?? "",
  slugTouched: !!work,
  services: work?.services ?? [],
  media: { images: work?.images ?? [], videos: work?.videos ?? [] },
});

/** One work: details, story, case-study sections and media, saved together. */
export default function WorkEditor() {
  const { id = "new" } = useParams();
  const isNew = id === "new";
  const work = useApiData<Project>(isNew ? null : `project/${id}`);
  const clients = useApiData<Client[]>("clients/get_all_clients");

  if (!isNew && work.error) {
    return (
      <>
        <BackLink />
        <Card>
          <ErrorState message={work.error} onRetry={work.reload} />
        </Card>
      </>
    );
  }
  if ((!isNew && !work.data) || !clients.data) return <Spinner />;
  return (
    <Editor key={id} work={isNew ? null : work.data!} clients={clients.data} />
  );
}

function BackLink() {
  return (
    <Link
      to={ROOT}
      className="mb-4 inline-flex items-center gap-1.5 text-sm text-muted-ink hover:text-ink"
    >
      <ArrowLeft className="size-4" /> Our works
    </Link>
  );
}

function Editor({
  work,
  clients,
}: {
  work: Project | null;
  clients: Client[];
}) {
  const navigate = useNavigate();
  const { toast, confirm } = useFeedback();
  const [saved, setSaved] = useState<Project | null>(work);
  const [form, setForm] = useState<Form>(() => toForm(work, clients));
  const [initial, setInitial] = useState(() => JSON.stringify(form));
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [uploads, setUploads] = useState(0);
  const [mediaBusy, setMediaBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  /** After adding, open the new work's own address once the saved state has rendered (so the unsaved-changes guard doesn't stop it). */
  const [created, setCreated] = useState<string | null>(null);

  const dirty = JSON.stringify(form) !== initial;
  const busy = saving || deleting || uploads > 0 || mediaBusy;
  useUnsavedChanges((dirty || busy) && !deleting);
  // Declared after the guard so the guard has already switched off when this runs.
  useEffect(() => {
    if (created) navigate(`${ROOT}/${created}`, { replace: true });
  }, [created, navigate]);

  const name = String(form.values.project_name ?? "").trim();
  const slug = form.slugTouched ? form.slug : slugify(name);
  const url = saved ? workUrl(saved.slug) : null;

  const setValues = (values: Values) => setForm((f) => ({ ...f, values }));

  const save = async (event?: FormEvent) => {
    event?.preventDefault();
    if (busy) return;
    const problem = validate(formFields(clients), form.values);
    if (problem) return setError(problem);
    if (slug && !SLUG_PATTERN.test(slug))
      return setError(
        "Web address: use lower-case letters, numbers and single dashes, e.g. sri-textiles-erp.",
      );
    setSaving(true);
    setError(null);
    try {
      const body = {
        ...toPayload(formFields(clients), form.values),
        client_id: form.values.client_id || null,
        industry_key: String(form.values.industry_key ?? ""),
        services: form.services,
        ...(slug ? { slug } : {}),
        images: form.media.images,
        videos: form.media.videos,
      };
      const { data, message } = saved
        ? await api<Project>(`project/edit/${saved.id}`, {
            method: "PUT",
            body,
          })
        : await api<Project>("project/add", { body });
      toast.success(message || (saved ? "Work saved" : "Work added"));
      const next = toForm(data, clients);
      setSaved(data);
      setForm(next);
      setInitial(JSON.stringify(next));
      if (!saved) setCreated(data.id);
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const discard = async () => {
    if (
      !(await confirm({
        title: "Discard changes?",
        message: "Your changes to this work haven't been saved.",
        confirmLabel: "Discard",
      }))
    )
      return;
    setForm(JSON.parse(initial) as Form);
    setError(null);
  };

  const remove = async () => {
    if (!saved) return;
    const ok = await confirm({
      title: `Delete ${saved.project_name}?`,
      message:
        "It disappears from the website along with its screenshots and videos. This can't be undone. To take it off the website for now, turn off “Show on website” instead.",
      confirmLabel: "Delete work",
      tone: "danger",
    });
    if (!ok) return;
    setDeleting(true);
    try {
      const { message } = await api(`project/delete/${saved.id}`, {
        method: "DELETE",
      });
      toast.success(message || "Work deleted");
      navigate(ROOT, { replace: true });
    } catch (failure) {
      toast.error((failure as Error).message);
      setDeleting(false);
    }
  };

  const live = form.values.is_active !== false;

  return (
    <form onSubmit={save}>
      <BackLink />
      <PageHeader
        title={name || (saved ? saved.project_name : "New work")}
        eyebrow="Our works"
        description={
          saved
            ? "Everything the website shows for this work. Changes go live within a minute of saving."
            : "Add a client work to the website. Save once to start; you can keep editing after."
        }
        actions={
          <>
            {url && (
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className={buttonClass("secondary")}
              >
                View on website <ArrowUpRight className="size-4" />
              </a>
            )}
            <Button
              type="submit"
              icon={<Save className="size-4" />}
              loading={saving}
              disabled={busy || (!dirty && !!saved)}
            >
              {saved ? "Save changes" : "Add work"}
            </Button>
          </>
        }
      />

      {error && (
        <div className="mb-5">
          <Alert onDismiss={() => setError(null)}>
            <span className="font-medium">Couldn&apos;t save.</span> {error}
          </Alert>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <fieldset
          disabled={saving || deleting}
          className="flex min-w-0 flex-col gap-6"
        >
          <Section
            icon={<FileText />}
            title="Details"
            description="How the work appears on cards and at the top of its page."
          >
            <FormFields
              fields={basicFields(clients)}
              values={form.values}
              onChange={setValues}
            />
            <div className="mt-5">
              <Field
                label="Web address"
                htmlFor="work-slug"
                hint={
                  saved
                    ? "Changing it breaks links people have already shared."
                    : "Made from the name. Edit it if you want a shorter address."
                }
              >
                <div className="flex items-center overflow-hidden rounded-xl border border-line-strong bg-white focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/10">
                  <span className="shrink-0 border-r border-line bg-paper px-3 py-2.5 font-mono text-xs text-muted">
                    /work/
                  </span>
                  <input
                    id="work-slug"
                    value={slug}
                    maxLength={80}
                    placeholder="made-from-the-name"
                    onChange={(event) =>
                      setForm((f) => ({
                        ...f,
                        slug: event.target.value
                          .toLowerCase()
                          .replace(/\s+/g, "-"),
                        slugTouched: true,
                      }))
                    }
                    className="min-w-0 flex-1 px-3 py-2.5 font-mono text-sm text-ink outline-none"
                  />
                </div>
              </Field>
            </div>
          </Section>

          <Section
            icon={<Layers />}
            title="Industry & services"
            description="Puts the work under the right filters, industry pages and service pages."
          >
            <FormFields
              fields={industryFields}
              values={form.values}
              onChange={setValues}
            />
            <div className="mt-5">
              <p className="mb-2 text-sm font-medium text-ink">Services</p>
              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label="Services"
              >
                {SERVICES.map((service) => {
                  const on = form.services.includes(service.value);
                  return (
                    <button
                      key={service.value}
                      type="button"
                      aria-pressed={on}
                      onClick={() =>
                        setForm((f) => ({
                          ...f,
                          services: on
                            ? f.services.filter((s) => s !== service.value)
                            : SERVICES.map((s) => s.value).filter(
                                (s) =>
                                  s === service.value || f.services.includes(s),
                              ),
                        }))
                      }
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors",
                        on
                          ? "border-accent bg-accent-soft font-medium text-accent-ink"
                          : "border-line-strong text-muted-ink hover:border-ink/30 hover:text-ink",
                      )}
                    >
                      {on && <Check className="size-3.5" />}
                      {service.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs text-muted">
                The work is listed on these service pages.
              </p>
            </div>
          </Section>

          <Section
            icon={<Sparkles />}
            title="The story"
            description="The case study on the work page. Fill in what you can; empty parts are left out."
          >
            <FormFields
              fields={storyFields}
              values={form.values}
              onChange={setValues}
              onUploadStateChange={(d) => setUploads((n) => Math.max(0, n + d))}
            />
          </Section>

          <Section
            icon={<Clapperboard />}
            title="Case-study sections"
            description="Optional: a longer walk-through, section by section."
          >
            <FormFields
              fields={[{ ...sectionsField, label: "" }]}
              values={form.values}
              onChange={setValues}
              onUploadStateChange={(d) => setUploads((n) => Math.max(0, n + d))}
            />
          </Section>

          <Section icon={<Images />} title="Screenshots & videos">
            <MediaEditor
              value={form.media}
              onChange={(media) => setForm((f) => ({ ...f, media }))}
              label={name || "Work"}
              disabled={saving || deleting}
              onUploading={setMediaBusy}
            />
          </Section>

          {saved && (
            <Card className="border-danger/30">
              <div className="flex flex-wrap items-center justify-between gap-3 p-5">
                <div>
                  <p className="text-sm font-medium text-ink">
                    Delete this work
                  </p>
                  <p className="text-sm text-muted-ink">
                    Removes it from the website with its screenshots and videos.
                  </p>
                </div>
                <Button
                  variant="danger"
                  icon={<Trash2 className="size-4" />}
                  loading={deleting}
                  disabled={saving}
                  onClick={() => void remove()}
                >
                  Delete work
                </Button>
              </div>
            </Card>
          )}
        </fieldset>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <Preview form={form} live={live} saved={!!saved} />
        </aside>
      </div>

      {(dirty || saving) && (
        <div className="sticky bottom-4 z-20 mt-6 flex animate-rise flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-ink px-5 py-3.5 text-white shadow-lift">
          <span className="text-sm text-white/80">
            {saved
              ? "You have unsaved changes."
              : "This work hasn't been added yet."}
          </span>
          <div className="flex gap-2">
            {saved && (
              <Button
                variant="ghost"
                size="sm"
                icon={<RotateCcw className="size-3.5" />}
                onClick={() => void discard()}
                disabled={busy}
                className="text-white/80 hover:bg-white/10 hover:text-white"
              >
                Discard
              </Button>
            )}
            <Button
              type="submit"
              size="sm"
              icon={<Save className="size-3.5" />}
              loading={saving}
              disabled={busy}
            >
              {saved ? "Save changes" : "Add work"}
            </Button>
          </div>
        </div>
      )}
    </form>
  );
}

function Section({
  icon,
  title,
  description,
  children,
}: {
  icon: ReactNode;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <Card>
      <CardHeader
        title={title}
        description={description}
        actions={
          <span className="flex size-9 items-center justify-center rounded-xl bg-accent-soft text-accent-ink [&>svg]:size-[18px]">
            {icon}
          </span>
        }
      />
      <div className="p-5">{children}</div>
    </Card>
  );
}

/** The work card as it appears on /work, plus a checklist of what's missing. */
function Preview({
  form,
  live,
  saved,
}: {
  form: Form;
  live: boolean;
  saved: boolean;
}) {
  const v = form.values;
  const text = (key: string) => String(v[key] ?? "").trim();
  const list = (key: string) =>
    ((v[key] as string[]) ?? []).filter((item) => item.trim()).length;
  const cover = form.media.images[0]?.src;
  const industry =
    text("industry") ||
    INDUSTRY_FILTERS.find((o) => o.value && o.value === text("industry_key"))?.label ||
    "Client project";
  const checks: [boolean, string][] = [
    [!!cover, "Cover screenshot"],
    [!!text("short_description"), "Short description"],
    [!!text("industry"), "Industry"],
    [form.services.length > 0, "At least one service"],
    [!!text("challenge") && !!text("solution"), "Challenge and what we built"],
    [
      list("scope") > 0 || ((v.sections as Values[]) ?? []).length > 0,
      "Scope or case-study sections",
    ],
  ];
  const done = checks.filter(([ok]) => ok).length;

  return (
    <Card className="overflow-hidden">
      <div className="flex items-center justify-between bg-ink px-5 py-4 text-white">
        <div>
          <p className="text-label text-accent-glow">On the website</p>
          <p className="mt-1 text-xs text-white/60">
            Card on /work and the home page
          </p>
        </div>
        {live ? (
          <Badge tone="success" dot>
            Shown
          </Badge>
        ) : (
          <Badge>Hidden</Badge>
        )}
      </div>
      <div className="p-4">
        <div className="overflow-hidden rounded-xl border border-line">
          <div className="relative aspect-[16/10] bg-gradient-to-br from-paper to-line-strong">
            {cover ? (
              <img
                src={cover}
                alt=""
                className="absolute inset-0 size-full object-cover"
              />
            ) : (
              <span className="absolute inset-0 grid place-items-center px-4 text-center text-xs text-muted">
                Designed cover until you add a screenshot
              </span>
            )}
          </div>
          <div className="p-3">
            <p className="text-[11px] font-medium tracking-wide text-muted uppercase">
              {industry}
            </p>
            <p className="mt-0.5 font-display text-base font-semibold text-ink">
              {text("project_name") || "Work name"}
            </p>
            <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-muted-ink">
              {text("short_description") || "Short description"}
            </p>
          </div>
        </div>
      </div>
      <div className="border-t border-line px-5 py-4">
        <p className="mb-2 flex items-center justify-between text-xs font-medium text-ink">
          Case study{" "}
          <span className="font-mono text-muted tabular-nums">
            {done}/{checks.length}
          </span>
        </p>
        <ul className="grid gap-1.5 text-xs">
          {checks.map(([ok, label]) => (
            <li
              key={label}
              className={cn(
                "flex items-center gap-2",
                ok ? "text-muted-ink" : "text-warning",
              )}
            >
              {ok ? (
                <Check className="size-3.5 text-success" />
              ) : (
                <CircleAlert className="size-3.5" />
              )}
              {label}
            </li>
          ))}
        </ul>
        {!saved && (
          <p className="mt-3 border-t border-line pt-3 text-xs text-muted">
            Nothing is published until you add the work.
          </p>
        )}
      </div>
    </Card>
  );
}
