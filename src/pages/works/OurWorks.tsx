import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Eye,
  EyeOff,
  FolderKanban,
  Images,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, Navigate, useSearchParams } from "react-router-dom";
import { useSession } from "../../components/layout/session";
import { api, useApiData } from "../../api/api";
import { buttonClass } from "../../components/ui/button-class";
import { useFeedback } from "../../components/ui/feedback-context";
import {
  Badge,
  Card,
  EmptyState,
  ErrorState,
  IconButton,
  PageHeader,
  SearchInput,
  Segmented,
  SkeletonRows,
  Thumb,
} from "../../components/ui/ui";
import { cn } from "../../lib/cn";
import type { Project } from "../../lib/types";
import { canUse } from "../../lib/pages";
import { INDUSTRY_FILTERS, workUrl } from "../../lib/works";
import Clients from "../clients/Clients";
import { WorksTabs } from "./WorksTabs";

type Show = "all" | "shown" | "hidden";

/** How much of the case study is filled in (out of 6), matching the editor's checklist. */
function completeness(work: Project) {
  return [
    !!(work.images?.[0]?.src || work.project_image),
    !!work.short_description?.trim(),
    !!work.industry?.trim(),
    (work.services?.length ?? 0) > 0,
    !!work.challenge?.trim() && !!work.solution?.trim(),
    (work.scope?.length ?? 0) > 0 || (work.sections?.length ?? 0) > 0,
  ].filter(Boolean).length;
}

/** Our works: the works and their clients, as two tabs (each needs its own page access). */
export default function OurWorksPage() {
  const { user } = useSession();
  const [params] = useSearchParams();
  const showClients =
    canUse(user, "clients") &&
    (params.get("tab") === "clients" || !canUse(user, "projects"));
  return showClients ? <Clients /> : <OurWorks />;
}

/** Every client work on the website: one list, in the order the website shows them. */
function OurWorks() {
  const [params] = useSearchParams();
  const { data, error, loading, reload } = useApiData<Project[]>("project/all");
  const { toast, confirm } = useFeedback();
  const [search, setSearch] = useState("");
  const [show, setShow] = useState<Show>("all");
  /** Local order while a reorder is saving, so rows move straight away. */
  const [order, setOrder] = useState<Project[] | null>(null);
  const [busy, setBusy] = useState<string | null>(null);

  const works = useMemo(() => order ?? data ?? [], [order, data]);
  const visible = useMemo(() => {
    const term = search.toLowerCase();
    return works.filter(
      (w) =>
        (show === "all" || (show === "shown") === w.is_active) &&
        (!term ||
          [
            w.project_name,
            w.short_description,
            w.industry,
            w.client?.client_name,
            w.slug,
          ].some((s) => s?.toLowerCase().includes(term))),
    );
  }, [works, search, show]);

  // Old "Details & media" links: /works?slug=thangavel-textile
  const slug = params.get("slug");
  if (slug && data) {
    const match = data.find((w) => w.slug === slug);
    return (
      <Navigate
        to={match ? `/mec-admin/works/${match.id}` : "/mec-admin/works"}
        replace
      />
    );
  }

  const shownCount = works.filter((w) => w.is_active).length;
  const reorderable = !search && show === "all";

  const move = async (index: number, by: -1 | 1) => {
    const next = [...works];
    const [item] = next.splice(index, 1);
    next.splice(index + by, 0, item);
    setOrder(next);
    setBusy(item.id);
    try {
      await api("project/reorder", {
        method: "PUT",
        body: { ids: next.map((w) => w.id) },
      });
      reload();
    } catch (failure) {
      toast.error((failure as Error).message);
      setOrder(null);
    } finally {
      setBusy(null);
    }
  };

  // Keep the optimistic order until fresh data arrives
  if (order && data && !loading && busy === null) {
    const same =
      order.length === data.length &&
      order.every((w, i) => w.id === data[i].id);
    if (same) setOrder(null);
  }

  const toggle = async (work: Project) => {
    setBusy(work.id);
    try {
      await api(`project/edit/${work.id}`, {
        method: "PUT",
        body: { is_active: !work.is_active },
      });
      toast.success(
        work.is_active
          ? `${work.project_name} is hidden from the website`
          : `${work.project_name} is on the website`,
      );
      reload();
    } catch (failure) {
      toast.error((failure as Error).message);
    } finally {
      setBusy(null);
    }
  };

  const remove = async (work: Project) => {
    const ok = await confirm({
      title: `Delete ${work.project_name}?`,
      message:
        "It disappears from the website along with its screenshots and videos. This can't be undone. To take it off the website for now, hide it instead.",
      confirmLabel: "Delete work",
      tone: "danger",
    });
    if (!ok) return;
    setBusy(work.id);
    try {
      const { message } = await api(`project/delete/${work.id}`, {
        method: "DELETE",
      });
      toast.success(message || "Work deleted");
      reload();
    } catch (failure) {
      toast.error((failure as Error).message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <>
      <PageHeader
        title="Our works"
        description="Client works on the website: the cards on /work and the home page, and each work's case-study page with its screenshots and videos."
        actions={
          <>
            {workUrl() && (
              <a
                href={workUrl()!}
                target="_blank"
                rel="noreferrer"
                className={buttonClass("secondary")}
              >
                View on website <ArrowUpRight className="size-4" />
              </a>
            )}
            <Link to="/mec-admin/works/new" className={buttonClass("primary")}>
              <Plus className="size-4" /> Add work
            </Link>
          </>
        }
      />
      <WorksTabs active="works" />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search works"
        />
        <Segmented
          label="Show"
          value={show}
          onChange={setShow}
          options={[
            { value: "all", label: `All${data ? ` · ${works.length}` : ""}` },
            {
              value: "shown",
              label: `On website${data ? ` · ${shownCount}` : ""}`,
            },
            {
              value: "hidden",
              label: `Hidden${data ? ` · ${works.length - shownCount}` : ""}`,
            },
          ]}
        />
      </div>

      <Card>
        {error && !data ? (
          <ErrorState message={error} onRetry={reload} />
        ) : !data ? (
          <SkeletonRows rows={5} />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={<FolderKanban aria-hidden />}
            title={works.length ? "No works match" : "No works yet"}
            description={
              works.length
                ? "Try another search or filter."
                : "Add your first client work. It shows on the website as soon as you save it."
            }
            action={
              !works.length && (
                <Link
                  to="/mec-admin/works/new"
                  className={buttonClass("primary")}
                >
                  <Plus className="size-4" /> Add work
                </Link>
              )
            }
          />
        ) : (
          <ul className="divide-y divide-line">
            {visible.map((work) => {
              const index = works.indexOf(work);
              const score = completeness(work);
              const url = workUrl(work.slug);
              const industry =
                work.industry ||
                INDUSTRY_FILTERS.find(
                  (o) => o.value && o.value === work.industry_key,
                )?.label;
              const media =
                (work.images?.length ?? 0) + (work.videos?.length ?? 0);
              return (
                <li
                  key={work.id}
                  className={cn(
                    "flex flex-wrap items-center gap-4 px-5 py-4 sm:flex-nowrap",
                    busy === work.id && "opacity-60",
                  )}
                >
                  {reorderable && (
                    <div className="flex flex-col">
                      <IconButton
                        label={`Move ${work.project_name} up`}
                        className="size-6"
                        disabled={index === 0 || !!busy}
                        onClick={() => void move(index, -1)}
                      >
                        <ArrowUp className="size-3.5" />
                      </IconButton>
                      <IconButton
                        label={`Move ${work.project_name} down`}
                        className="size-6"
                        disabled={index === works.length - 1 || !!busy}
                        onClick={() => void move(index, 1)}
                      >
                        <ArrowDown className="size-3.5" />
                      </IconButton>
                    </div>
                  )}
                  <Link
                    to={`/mec-admin/works/${work.id}`}
                    className="flex min-w-0 flex-1 items-center gap-4 rounded-lg focus-visible:outline-2 focus-visible:outline-accent"
                  >
                    <Thumb
                      src={work.images?.[0]?.src || work.project_image}
                      className="h-14 w-20 shrink-0 rounded-lg"
                    />
                    <span className="min-w-0">
                      <span className="block truncate font-medium text-ink">
                        {work.project_name}
                      </span>
                      <span className="block truncate text-sm text-muted-ink">
                        {[industry, work.client?.client_name]
                          .filter(Boolean)
                          .join(" · ") || work.short_description}
                      </span>
                      <span className="mt-1 flex items-center gap-3 text-xs text-muted">
                        <span className="font-mono">/work/{work.slug}</span>
                        {media > 0 && (
                          <span className="inline-flex items-center gap-1">
                            <Images className="size-3.5" /> {media}
                          </span>
                        )}
                      </span>
                    </span>
                  </Link>
                  <div className="flex items-center gap-2">
                    <Badge
                      tone={
                        score === 6
                          ? "success"
                          : score >= 4
                            ? "info"
                            : "warning"
                      }
                      className="tabular-nums"
                    >
                      {score === 6 ? "Complete" : `${score}/6 filled`}
                    </Badge>
                    {work.is_active ? (
                      <Badge tone="success" dot>
                        Shown
                      </Badge>
                    ) : (
                      <Badge>Hidden</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <IconButton
                      label={
                        work.is_active
                          ? `Hide ${work.project_name}`
                          : `Show ${work.project_name}`
                      }
                      disabled={!!busy}
                      onClick={() => void toggle(work)}
                    >
                      {work.is_active ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </IconButton>
                    {url && work.is_active && (
                      <a
                        href={url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`View ${work.project_name} on the website`}
                        className={buttonClass("ghost", "sm")}
                      >
                        <ArrowUpRight className="size-4" />
                      </a>
                    )}
                    <Link
                      to={`/mec-admin/works/${work.id}`}
                      aria-label={`Edit ${work.project_name}`}
                      className={buttonClass("ghost", "sm")}
                    >
                      <Pencil className="size-4" />
                    </Link>
                    <IconButton
                      label={`Delete ${work.project_name}`}
                      tone="danger"
                      disabled={!!busy}
                      onClick={() => void remove(work)}
                    >
                      <Trash2 className="size-4" />
                    </IconButton>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
      {data && works.length > 1 && (
        <p className="mt-3 text-xs text-muted">
          {reorderable
            ? "The website shows works in this order. Use the arrows to move one."
            : "Clear the search and filter to change the order."}
        </p>
      )}
    </>
  );
}
