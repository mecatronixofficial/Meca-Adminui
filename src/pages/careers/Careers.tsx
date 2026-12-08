import { BriefcaseBusiness } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { CLIENT_URL, siteAsset } from "../../api/api";
import { buttonClass } from "../../components/ui/button-class";
import { ResourcePage, type ResourceConfig } from "../../components/ui/ResourcePage";
import { Badge, Stack, Thumb } from "../../components/ui/ui";
import type { Values } from "../../components/ui/fields";
import { useSession } from "../../components/layout/session";
import { canUse } from "../../lib/pages";
import type { JobOpening } from "../../lib/types";
import Applications from "./Applications";
import { CareersTabs } from "./CareersTabs";

const config: ResourceConfig<JobOpening> = {
  title: "Careers",
  noun: "job opening",
  description: "Manage the open roles on the Careers page. Turn a role off when it's filled; it stays here so you can reopen it later.",
  listPath: "careers/all",
  createPath: "careers/add",
  updatePath: (row) => `careers/edit/${row.id}`,
  deletePath: (row) => `careers/delete/${row.id}`,
  label: (row) => row.title,
  createLabel: "Add role",
  headerActions: CLIENT_URL && (
    <a href={CLIENT_URL.replace(/\/+$/, "") + "/careers"} target="_blank" rel="noreferrer" className={buttonClass("secondary")}>
      View on website
    </a>
  ),
  tabs: <CareersTabs active="roles" />,
  emptyIcon: <BriefcaseBusiness aria-hidden />,
  emptyHint: "Add a role and turn on “Show on website” to list it on the Careers page. With no open roles, the page says there are none right now.",
  defaults: { position: "1", type: "Full-time", location: "On-site · Coimbatore" },
  fields: [
    { name: "title", label: "Job title", type: "text", required: true, maxLength: 100, placeholder: "e.g. Full Stack Developer" },
    { name: "team", label: "Team", type: "text", required: true, maxLength: 80, placeholder: "e.g. Engineering" },
    { name: "type", label: "Job type", type: "text", required: true, maxLength: 40, placeholder: "e.g. Full-time, Internship" },
    { name: "location", label: "Location", type: "text", required: true, maxLength: 100, placeholder: "e.g. On-site · Coimbatore" },
    { name: "experience", label: "Experience", type: "text", maxLength: 80, placeholder: "e.g. 1–3 years · Freshers welcome", hint: "Optional." },
    { name: "position", label: "Position", type: "number", min: 1, required: true, hint: "1 shows first." },
    { name: "summary", label: "Summary", type: "textarea", required: true, maxLength: 600, rows: 3, placeholder: "One or two sentences on what this person will do." },
    { name: "responsibilities", label: "What you'll do", type: "list", placeholder: "e.g. Build features with Next.js and TypeScript", addLabel: "Add responsibility" },
    { name: "requirements", label: "What we're looking for", type: "list", placeholder: "e.g. Solid JavaScript and TypeScript", addLabel: "Add requirement" },
    { name: "nice_to_have", label: "Nice to have", type: "list", placeholder: "e.g. React Native", addLabel: "Add item", hint: "Optional." },
    { name: "image", label: "Photo", type: "image", folder: "careers", wide: true, hint: "Optional. A landscape photo of the work or the team; a default team photo is used when empty." },
    { name: "is_active", label: "Show on website", type: "switch", description: "Turn on to list the role on the Careers page. Turn off when it's filled." },
  ],
  formExtra: (values) => <RolePreview values={values} />,
  columns: [
    {
      header: "Role",
      cell: (row) => (
        <span className="flex items-center gap-3">
          <Thumb src={row.image} className="size-11 rounded-lg" />
          <Stack primary={row.title} secondary={row.team} />
        </span>
      ),
    },
    { header: "Details", className: "hidden md:table-cell", cell: (row) => <Stack primary={[row.type, row.experience].filter(Boolean).join(" · ")} secondary={row.location} /> },
    { header: "Position", cell: (row) => <span className="font-mono tabular-nums">#{row.position}</span> },
    { header: "Status", cell: (row) => (row.is_active ? <Badge tone="success" dot>Open</Badge> : <Badge>Hidden</Badge>) },
  ],
};

/** Careers: open roles and the applications sent for them, as two tabs (each needs its own page access). */
export default function Careers() {
  const { user } = useSession();
  const [params] = useSearchParams();
  const showApplications = canUse(user, "applications") && (params.get("tab") === "applications" || !canUse(user, "careers"));
  return showApplications ? <Applications /> : <ResourcePage key="roles" config={config} />;
}

const str = (value: unknown) => (typeof value === "string" ? value.trim() : "");

/** Used on the website when a role has no photo (Meca-UI public/assets/careers). */
const DEFAULT_ROLE_IMAGE = "/assets/careers/team.jpg";

const count = (value: unknown) => (Array.isArray(value) ? value.filter((item) => typeof item === "string" && item.trim()).length : 0);

/** Live preview of the role card on the Careers page, plus checks for a thin listing. */
function RolePreview({ values }: { values: Values }) {
  const meta = [str(values.type), str(values.location), str(values.experience)].filter(Boolean);
  const image = siteAsset(str(values.image) || (CLIENT_URL ? DEFAULT_ROLE_IMAGE : ""));
  const lists = [
    { label: "What you'll do", n: count(values.responsibilities) },
    { label: "What we're looking for", n: count(values.requirements) },
    { label: "Nice to have", n: count(values.nice_to_have) },
  ];
  const tips = [
    lists[0].n === 0 && "Add a few responsibilities so applicants know what the job involves.",
    lists[1].n === 0 && "Add requirements so applicants can tell whether they're a fit.",
    str(values.summary).length > 0 && str(values.summary).length < 60 && "The summary is short; one or two full sentences read best on the card.",
  ].filter(Boolean) as string[];

  return (
    <div className="mt-6 border-t border-line pt-5">
      <p className="text-sm font-medium text-ink">Preview</p>
      <p className="mt-0.5 text-xs text-muted">How this role's card appears under “Open roles” on the Careers page. Visitors click it to read the full details and apply on WhatsApp or by email.</p>
      <div className="mt-3 grid gap-4 sm:grid-cols-[minmax(0,24rem)_1fr]">
        <div className="overflow-hidden rounded-2xl border border-line bg-white">
          <div className="relative aspect-[16/9] bg-paper">
            {image ? <img src={image} alt="" className="absolute inset-0 size-full object-cover" /> : <span className="absolute inset-0 grid place-items-center text-xs text-muted">Default team photo</span>}
            <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-[11px] font-semibold text-ink">{str(values.team) || "Team"}</span>
            {!str(values.image) && image && <span className="absolute bottom-2 right-2 rounded-full bg-ink/70 px-2 py-0.5 text-[10px] text-white">Default photo</span>}
          </div>
          <div className="p-4">
            <p className="text-lg font-semibold tracking-tight text-ink">{str(values.title) || "Job title"}</p>
            {meta.length > 0 && <p className="mt-1 text-xs text-muted">{meta.join(" · ")}</p>}
            <p className="mt-2 line-clamp-3 text-[13px] leading-relaxed text-muted-ink">{str(values.summary) || "Summary"}</p>
          </div>
        </div>
        <div className="self-start rounded-2xl border border-line p-4">
          <p className="text-xs font-medium text-ink">Role details</p>
          <ul className="mt-2 grid gap-1.5 text-[13px]">
            {lists.map((list) => (
              <li key={list.label} className="flex items-center justify-between gap-3">
                <span className="text-muted-ink">{list.label}</span>
                <span className={list.n ? "font-mono tabular-nums text-ink" : "text-muted"}>{list.n ? `${list.n} ${list.n === 1 ? "point" : "points"}` : "Hidden"}</span>
              </li>
            ))}
          </ul>
          {tips.length > 0 && (
            <ul className="mt-3 grid gap-1 border-t border-line pt-3 text-xs text-warning">
              {tips.map((tip) => <li key={tip}>{tip}</li>)}
            </ul>
          )}
          {values.is_active === false && <p className="mt-3 border-t border-line pt-3 text-xs text-muted">Hidden: this role won't appear on the website until you turn on “Show on website”.</p>}
        </div>
      </div>
    </div>
  );
}
