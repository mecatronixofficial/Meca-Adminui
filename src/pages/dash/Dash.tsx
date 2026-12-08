import {
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  CheckCircle2,
  Contact,
  FileText,
  FolderKanban,
  GalleryHorizontalEnd,
  Mail,
  MessageSquareQuote,
  MonitorSmartphone,
  RotateCw,
  ShieldCheck,
  UserRound,
  UserRoundSearch,
  type LucideIcon,
} from "lucide-react";
import { lazy, Suspense, useMemo, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { CLIENT_URL, useApiData } from "../../api/api";
import { useSession } from "../../components/layout/session";
import { buttonClass } from "../../components/ui/button-class";
import { Alert, Badge, Button, Card, CardHeader, ErrorState, PageHeader, SkeletonRows, Stack } from "../../components/ui/ui";
import { statusOf } from "../../lib/applications";
import { cn } from "../../lib/cn";
import { timeAgo } from "../../lib/format";
import { ADMIN_PAGES, canUse } from "../../lib/pages";
import type { AdminPage, DashboardStats, Enquiry, JobApplication, Paginated, SubscriberStats } from "../../lib/types";
import type { DayCount } from "./SignupsChart";

// recharts is heavy: load it after the rest of the dashboard
const SignupsChart = lazy(() => import("./SignupsChart"));

const ROOT = "/mec-admin";
const DAYS = 30;
const LATEST = 5;

const greeting = () => {
  const hour = Number(new Date().toLocaleString("en-IN", { hour: "numeric", hour12: false, timeZone: "Asia/Kolkata" })) % 24;
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
};

const today = () => new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Kolkata" }).format(new Date());

const plural = (count: number, word: string) => `${count} ${word}${count === 1 ? "" : "s"}`;

/** The last `DAYS` UTC days (the API's buckets), oldest first, zero-filled. */
function lastDays(stats: SubscriberStats | undefined): DayCount[] {
  const counts = new Map(stats?.dailyStats.map((d) => [d._id, d.count]));
  const label = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: "UTC" });
  return Array.from({ length: DAYS }, (_, i) => {
    const date = new Date(Date.now() - (DAYS - 1 - i) * 86_400_000);
    const day = date.toISOString().slice(0, 10);
    return { day, label: label.format(date), count: counts.get(day) ?? 0 };
  });
}

const href = (page: AdminPage) => `${ROOT}/${ADMIN_PAGES.find((p) => p.key === page)?.path ?? ""}`;

interface AttentionItem {
  page: AdminPage;
  icon: LucideIcon;
  value: number;
  label: string;
  detail: string;
}

export default function Dash() {
  const { user, refreshCounts } = useSession();
  const can = (page: AdminPage) => canUse(user, page);

  const stats = useApiData<DashboardStats>("dash/all");
  const s = stats.data ?? stats.stale;
  const enquiries = useApiData<Paginated<Enquiry>>(can("enquiries") ? "enquiry/getall" : null, { page: 1, limit: LATEST });
  const applications = useApiData<Paginated<JobApplication>>(can("applications") ? "job-application/getall" : null, { page: 1, limit: LATEST });
  // Older APIs don't count applications in dash/all
  const newApplications = useApiData<{ new: number }>(can("applications") && s && !s.applications ? "job-application/count" : null);
  const subscribers = useApiData<SubscriberStats>(can("subscribers") ? "news/get" : null, { page: 1, limit: 1 });

  const days = useMemo(() => lastDays(subscribers.data), [subscribers.data]);
  const monthSignups = days.reduce((sum, d) => sum + d.count, 0);
  const weekSignups = days.slice(-7).reduce((sum, d) => sum + d.count, 0);

  const refreshing = stats.loading || enquiries.loading || applications.loading || subscribers.loading;
  const refresh = () => {
    stats.reload();
    enquiries.reload();
    applications.reload();
    newApplications.reload();
    subscribers.reload();
    refreshCounts();
  };

  const attention: AttentionItem[] = s
    ? (
        [
          { page: "enquiries", icon: Mail, value: s.enquiries.unopened, label: "Unread enquiries", detail: `${s.enquiries.total} total` },
          s.previews && { page: "previews", icon: MonitorSmartphone, value: s.previews.uncontacted, label: "Previews to follow up", detail: `${s.previews.total} total leads` },
          { page: "reviews", icon: MessageSquareQuote, value: s.reviews.unverified, label: "Reviews to verify", detail: `${s.reviews.verified} published` },
          {
            page: "applications",
            icon: UserRoundSearch,
            value: s.applications?.new ?? newApplications.data?.new ?? 0,
            label: "New job applications",
            detail: s.applications ? `${s.applications.total} total` : "From the Careers page",
          },
        ] as (AttentionItem | undefined)[]
      ).filter((item): item is AttentionItem => !!item && can(item.page))
    : [];
  const pending = attention.filter((item) => item.value > 0);
  const waiting = pending.reduce((sum, item) => sum + item.value, 0);

  const summary = !s
    ? "Here's what's happening across the Mecatronix website."
    : attention.length === 0
      ? "Here's an overview of the Mecatronix website."
      : pending.length === 0
        ? "You're all caught up. Nothing needs your attention right now."
        : `${plural(waiting, "item")} need${waiting === 1 ? "s" : ""} your attention.`;

  /** Counts for the website content list; pages without a count (settings pages) just link. */
  const content: Partial<Record<AdminPage, { value: number; detail?: string }>> = s
    ? {
        banners: { value: s.banners },
        blogs: { value: s.blogs },
        projects: { value: s.projects },
        clients: { value: s.clients },
        ...(s.careers && { careers: { value: s.careers.active, detail: s.careers.hidden ? `${s.careers.hidden} hidden` : "live" } }),
        ...(s.team && { team: { value: s.team.active, detail: s.team.hidden ? `${s.team.hidden} hidden` : undefined } }),
      }
    : {};
  // Inbox pages are covered by the cards above; applications too
  const websitePages = ADMIN_PAGES.filter((page) => page.section === "Website" && page.key !== "applications" && can(page.key));

  const quickActions = (
    [
      ["projects", `${ROOT}/works/new`, FolderKanban, "Add work"],
      ["blogs", href("blogs"), FileText, "Blogs"],
      ["banners", href("banners"), GalleryHorizontalEnd, "Banners"],
      ["careers", href("careers"), BriefcaseBusiness, "Open roles"],
      ["contact", href("contact"), Contact, "Contact details"],
    ] as const
  ).filter(([page]) => can(page));

  return (
    <>
      <PageHeader
        eyebrow={today()}
        title={`${greeting()}, ${user.name.trim().split(/\s+/)[0] || "there"}`}
        description={summary}
        actions={
          <>
            <Button variant="secondary" size="sm" icon={<RotateCw aria-hidden className="size-3.5" />} loading={refreshing} onClick={refresh}>
              Refresh
            </Button>
            {CLIENT_URL && (
              <a href={CLIENT_URL} target="_blank" rel="noreferrer" className={buttonClass("secondary", "sm")}>
                View website <ArrowUpRight aria-hidden className="size-3.5" />
              </a>
            )}
          </>
        }
      />

      {stats.error && (
        <div className="mb-6">
          <Alert tone="danger">
            Couldn&apos;t load the dashboard counts: {stats.error}{" "}
            <button type="button" onClick={stats.reload} className="font-medium underline underline-offset-2">
              Try again
            </button>
          </Alert>
        </div>
      )}

      {!s && !stats.error ? (
        <div role="status" aria-label="Loading" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }, (_, i) => (
            <div key={i} className="h-[118px] animate-pulse rounded-2xl border border-line bg-white" />
          ))}
        </div>
      ) : (
        attention.length > 0 && (
          <div className={cn("grid gap-4 sm:grid-cols-2", attention.length >= 4 ? "xl:grid-cols-4" : attention.length === 3 ? "xl:grid-cols-3" : "")}>
            {attention.map((item) => (
              <Attention key={item.page} to={href(item.page)} icon={item.icon} value={item.value} label={item.label} detail={item.detail} highlight={item.value > 0} />
            ))}
          </div>
        )
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-6">
          {can("subscribers") && (
            <Card>
              <CardHeader
                title="Newsletter sign-ups"
                description={subscribers.data ? `Last ${DAYS} days · ${weekSignups} this week` : `Last ${DAYS} days`}
                actions={
                  <span className="flex items-center gap-4">
                    <span className="text-right">
                      <span className="block font-display text-2xl leading-none font-semibold text-ink tabular-nums">{subscribers.data ? monthSignups : "–"}</span>
                      <span className="mt-1 block text-xs text-muted">{s ? `${s.subscribers} subscribers` : "new"}</span>
                    </span>
                    <ViewAll to={href("subscribers")} />
                  </span>
                }
              />
              <div className="px-3 pt-4 pb-3">
                {subscribers.error ? (
                  <ErrorState message={subscribers.error} onRetry={subscribers.reload} />
                ) : !subscribers.data ? (
                  <div className="h-44 animate-pulse rounded-xl bg-paper" />
                ) : (
                  <Suspense fallback={<div className="h-44 animate-pulse rounded-xl bg-paper" />}>
                    <SignupsChart data={days} />
                  </Suspense>
                )}
              </div>
            </Card>
          )}

          {(can("enquiries") || can("applications")) && (
            <div className={cn("grid gap-6", can("enquiries") && can("applications") && "2xl:grid-cols-2")}>
              {can("enquiries") && (
                <Card className="min-w-0">
                  <CardHeader title="Latest enquiries" actions={<ViewAll to={href("enquiries")} />} />
                  <Latest
                    state={enquiries}
                    empty="No enquiries yet. They appear here when someone uses the contact form."
                    render={(e: Enquiry) => (
                      <Row key={e.id} to={`${href("enquiries")}?open=${e.id}`} unread={!e.is_opened} time={e.createdAt}>
                        <Stack primary={e.name || e.email} secondary={e.message} />
                      </Row>
                    )}
                  />
                </Card>
              )}

              {can("applications") && (
                <Card className="min-w-0">
                  <CardHeader title="Latest job applications" actions={<ViewAll to={href("applications")} />} />
                  <Latest
                    state={applications}
                    empty="No applications yet. They appear here when someone applies on the Careers page."
                    render={(a: JobApplication) => (
                      <Row key={a.id} to={`${href("applications")}&open=${a.id}`} unread={a.status === "new"} time={a.createdAt}>
                        <Stack primary={a.name} secondary={a.role_title || "General application"} />
                        {a.status !== "new" && (
                          <Badge tone={statusOf(a.status).tone} className="mt-1.5">
                            {statusOf(a.status).label}
                          </Badge>
                        )}
                      </Row>
                    )}
                  />
                </Card>
              )}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader title="Quick actions" />
            <div className="grid grid-cols-2 gap-2 p-3">
              {quickActions.map(([page, to, icon, label]) => (
                <QuickAction key={page} to={to} icon={icon} label={label} />
              ))}
              <QuickAction to={`${ROOT}/account`} icon={UserRound} label="My account" />
            </div>
          </Card>

          {(websitePages.length > 0 || user.role === "superadmin") && (
            <Card>
              <CardHeader title="Website content" description="Everything you can edit on the website" />
              <div className="divide-y divide-line">
                {websitePages.map((page) => {
                  const count = content[page.key];
                  return (
                    <Link key={page.key} to={href(page.key)} className="group flex items-center gap-3 px-5 py-3 text-sm transition-colors hover:bg-paper/60">
                      <page.icon aria-hidden className="size-4 text-muted transition-colors group-hover:text-accent" />
                      <span className="min-w-0 flex-1 truncate text-muted-ink">{page.label}</span>
                      {count?.detail && <span className="text-xs text-muted">{count.detail}</span>}
                      {count ? (
                        <span className="font-display text-base font-semibold text-ink tabular-nums">{count.value}</span>
                      ) : s ? (
                        <ArrowRight aria-label="Edit" className="size-3.5 text-line-strong transition-colors group-hover:text-accent" />
                      ) : (
                        <span className="h-4 w-6 animate-pulse rounded bg-paper" />
                      )}
                    </Link>
                  );
                })}
                {user.role === "superadmin" && (
                  <Link to={`${ROOT}/account#team`} className="group flex items-center gap-3 px-5 py-3 text-sm transition-colors hover:bg-paper/60">
                    <ShieldCheck aria-hidden className="size-4 text-muted transition-colors group-hover:text-accent" />
                    <span className="flex-1 text-muted-ink">Admin team</span>
                    {s && <Badge tone="accent">{plural(s.admins.superadmin, "superadmin")}</Badge>}
                    <span className="font-display text-base font-semibold text-ink tabular-nums">{s ? s.admins.total : "–"}</span>
                  </Link>
                )}
              </div>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}

/** A short list of the newest items, with its loading, error and empty states. */
function Latest<T>({
  state,
  empty,
  render,
}: {
  state: { data?: Paginated<T>; error?: string; reload: () => void };
  empty: string;
  render: (item: T) => ReactNode;
}) {
  if (state.error) return <ErrorState message={state.error} onRetry={state.reload} />;
  if (!state.data) return <SkeletonRows rows={4} />;
  if (state.data.items.length === 0)
    return (
      <p className="flex flex-col items-center gap-2 px-5 py-10 text-center text-sm text-muted">
        <CheckCircle2 aria-hidden className="size-5 text-line-strong" />
        {empty}
      </p>
    );
  return <ul className="divide-y divide-line">{state.data.items.map(render)}</ul>;
}

function Row({ to, unread, time, children }: { to: string; unread: boolean; time: string; children: ReactNode }) {
  return (
    <li>
      <Link to={to} className="flex items-start gap-3 px-5 py-3.5 transition-colors hover:bg-paper/60">
        <span className={cn("mt-2 size-2 shrink-0 rounded-full", unread ? "bg-accent" : "bg-transparent")} />
        {unread && <span className="sr-only">New:</span>}
        <span className="min-w-0 flex-1">{children}</span>
        <span className="shrink-0 text-xs text-muted">{timeAgo(time)}</span>
      </Link>
    </li>
  );
}

function ViewAll({ to }: { to: string }) {
  return (
    <Link to={to} className="inline-flex shrink-0 items-center gap-1 text-sm text-muted-ink transition-colors hover:text-accent-ink">
      View all <ArrowRight aria-hidden className="size-3.5" />
    </Link>
  );
}

function QuickAction({ to, icon: Icon, label }: { to: string; icon: LucideIcon; label: string }) {
  return (
    <Link
      to={to}
      className="group flex flex-col gap-2 rounded-xl border border-line px-3 py-3 text-sm font-medium text-ink transition-[border-color,background-color] hover:border-accent/30 hover:bg-accent-soft/40"
    >
      <Icon aria-hidden className="size-[18px] text-muted transition-colors group-hover:text-accent" />
      {label}
    </Link>
  );
}

function Attention({ to, icon: Icon, value, label, detail, highlight }: { to: string; icon: LucideIcon; value: number; label: string; detail: string; highlight?: boolean }) {
  return (
    <Link
      to={to}
      className="group relative flex items-start gap-4 overflow-hidden rounded-2xl border border-line bg-white p-5 shadow-soft transition-[box-shadow,border-color,translate] duration-300 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-lift"
    >
      {highlight && <span aria-hidden className="absolute inset-x-5 top-0 h-0.5 rounded-full bg-gradient-to-r from-accent to-wine" />}
      <span className={cn("flex size-10 shrink-0 items-center justify-center rounded-xl", highlight ? "bg-accent-soft text-accent-ink" : "bg-paper text-muted-ink")}>
        <Icon aria-hidden className="size-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-3xl font-semibold tracking-tight text-ink tabular-nums">{value}</span>
        <span className="block text-sm font-medium text-ink">{label}</span>
        <span className="block text-xs text-muted">{detail}</span>
      </span>
      <ArrowRight aria-hidden className="size-4 text-line-strong transition-[color,translate] group-hover:translate-x-0.5 group-hover:text-accent" />
    </Link>
  );
}
