import { ArrowDown, ArrowUp, Check, ExternalLink, Pencil, Plus, Trash2, X } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { SocialIcon } from "../../components/ui/SocialIcon";
import type { Values } from "../../components/ui/fields";
import { Button, IconButton, Input } from "../../components/ui/ui";
import { cn } from "../../lib/cn";
import { SOCIAL_PLATFORMS, socialPlatform } from "../../lib/socials";
import type { SocialPlatform } from "../../lib/types";

/** Adds "https://" when it was left out, so "instagram.com/x" works. */
function normalise(raw: string) {
  const url = raw.trim();
  if (!url) return url;
  return /^[a-z][a-z\d+.-]*:/i.test(url) ? url : `https://${url.replace(/^\/+/, "")}`;
}

function checkUrl(url: string): string | null {
  if (!url) return "Enter a link.";
  try {
    const parsed = new URL(url);
    if (!["http:", "https:"].includes(parsed.protocol) || !parsed.hostname.includes(".")) throw new Error();
  } catch {
    return "Enter a full link, e.g. https://instagram.com/yourpage";
  }
  return url.length > 300 ? "Keep the link under 300 characters." : null;
}

/** Shows a link without the protocol and trailing slash: "instagram.com/mecatronix". */
const shortUrl = (url: string) => url.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");

function Badge({ platform, size = "md" }: { platform: SocialPlatform; size?: "sm" | "md" }) {
  const info = socialPlatform(platform);
  return (
    <span
      className={cn("flex shrink-0 items-center justify-center rounded-full text-white", size === "md" ? "size-10" : "size-7")}
      style={{ backgroundColor: info?.color ?? "#64748b" }}
      title={info?.label}
    >
      <SocialIcon platform={platform} className={size === "md" ? "size-5" : "size-3.5"} />
    </span>
  );
}

/** Pick platforms from an icon grid, enter each link, then view, edit, reorder or delete them. */
export function SocialLinks({ value, onChange }: { value: Values[]; onChange: (value: Values[]) => void }) {
  // Platform whose link is being typed: a new one, or an existing row being edited.
  const [editing, setEditing] = useState<SocialPlatform | null>(null);
  const [draft, setDraft] = useState("");
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);

  const indexOf = (platform: SocialPlatform) => value.findIndex((s) => s.platform === platform);
  const isNew = editing !== null && indexOf(editing) < 0;

  useEffect(() => {
    if (editing) input.current?.focus();
  }, [editing]);

  const open = (platform: SocialPlatform) => {
    const at = indexOf(platform);
    setEditing(platform);
    setDraft(at >= 0 ? String(value[at].url ?? "") : "");
    setError(null);
  };

  const close = () => {
    setEditing(null);
    setDraft("");
    setError(null);
  };

  const commit = () => {
    if (!editing) return;
    const url = normalise(draft);
    const problem = checkUrl(url);
    if (problem) return setError(problem);
    const at = indexOf(editing);
    onChange(at >= 0 ? value.map((s, i) => (i === at ? { ...s, url } : s)) : [...value, { platform: editing, url }]);
    close();
  };

  const remove = (index: number) => {
    if (value[index]?.platform === editing) close();
    onChange(value.filter((_, i) => i !== index));
  };

  const move = (index: number, by: number) => {
    const next = [...value];
    [next[index], next[index + by]] = [next[index + by], next[index]];
    onChange(next);
  };

  // Enter saves the link instead of submitting the whole page; Escape cancels.
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commit();
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
    }
  };

  const editor = (platform: SocialPlatform) => {
    const info = socialPlatform(platform);
    return (
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2">
          <Input
            ref={input}
            type="url"
            inputMode="url"
            value={draft}
            aria-label={`${info?.label} link`}
            aria-invalid={!!error}
            placeholder={info?.example}
            onChange={(e) => {
              setDraft(e.target.value);
              setError(null);
            }}
            onKeyDown={onKeyDown}
            className="min-w-48 flex-1"
          />
          <div className="flex gap-1.5">
            <Button size="sm" icon={isNew ? <Plus className="size-3.5" /> : <Check className="size-3.5" />} onClick={commit}>
              {isNew ? "Add" : "Save"}
            </Button>
            <Button size="sm" variant="ghost" icon={<X className="size-3.5" />} onClick={close}>
              Cancel
            </Button>
          </div>
        </div>
        {error ? <p className="text-xs text-danger">{error}</p> : <p className="text-xs text-muted">{info?.label} link. Press Enter to save.</p>}
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-5">
      <div>
        <div className="mb-2.5 flex items-center justify-between gap-3">
          <p className="text-sm font-medium text-ink">Choose a platform</p>
          <p className="text-xs text-muted">
            {value.length} of {SOCIAL_PLATFORMS.length} added
          </p>
        </div>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Social platforms">
          {SOCIAL_PLATFORMS.map((platform) => {
            const added = indexOf(platform.value) >= 0;
            const active = editing === platform.value;
            return (
              <button
                key={platform.value}
                type="button"
                title={added ? `${platform.label}: edit link` : `Add ${platform.label}`}
                aria-label={added ? `Edit ${platform.label} link` : `Add ${platform.label}`}
                aria-pressed={added}
                onClick={() => (active ? close() : open(platform.value))}
                className={cn(
                  "group relative flex size-11 items-center justify-center rounded-xl border transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                  added || active ? "border-transparent text-white shadow-sm" : "border-line bg-white text-muted hover:-translate-y-0.5 hover:border-transparent hover:text-white",
                  active && "ring-2 ring-accent ring-offset-2",
                )}
                style={{ "--brand": platform.color, backgroundColor: added || active ? platform.color : undefined } as CSSProperties}
              >
                {!added && !active && <span className="absolute inset-0 rounded-xl bg-(--brand) opacity-0 transition group-hover:opacity-100" aria-hidden="true" />}
                <SocialIcon platform={platform.value} className="relative size-5" />
                {added && (
                  <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full border-2 border-white bg-success text-white">
                    <Check className="size-2.5" strokeWidth={4} />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {isNew && editing && (
        <div className="flex animate-rise items-start gap-3 rounded-xl border border-accent/40 bg-accent-soft/50 p-3">
          <Badge platform={editing} />
          {editor(editing)}
        </div>
      )}

      {value.length ? (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line">
          {value.map((social, index) => {
            const platform = social.platform as SocialPlatform;
            const url = String(social.url ?? "");
            if (editing === platform) {
              return (
                <li key={platform} className="flex items-start gap-3 bg-accent-soft/40 p-3">
                  <Badge platform={platform} />
                  {editor(platform)}
                </li>
              );
            }
            return (
              <li key={platform} className="flex items-center gap-3 p-3 transition hover:bg-paper">
                <Badge platform={platform} />
                <div className="min-w-0 flex-1">
                  <p className="text-xs text-muted">{socialPlatform(platform)?.label}</p>
                  {url ? (
                    <a href={url} target="_blank" rel="noreferrer" className="group/link inline-flex max-w-full items-center gap-1 text-sm font-medium text-ink hover:text-accent-ink" title={url}>
                      <span className="truncate">{shortUrl(url)}</span>
                      <ExternalLink className="size-3.5 shrink-0 opacity-50 group-hover/link:opacity-100" />
                    </a>
                  ) : (
                    <button type="button" onClick={() => open(platform)} className="text-sm font-medium text-warning">
                      Link missing: add it
                    </button>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                  <IconButton label="Move up" disabled={index === 0} onClick={() => move(index, -1)}>
                    <ArrowUp className="size-4" />
                  </IconButton>
                  <IconButton label="Move down" disabled={index === value.length - 1} onClick={() => move(index, 1)}>
                    <ArrowDown className="size-4" />
                  </IconButton>
                  <IconButton label={`Edit ${socialPlatform(platform)?.label} link`} onClick={() => open(platform)}>
                    <Pencil className="size-4" />
                  </IconButton>
                  <IconButton label={`Delete ${socialPlatform(platform)?.label}`} tone="danger" onClick={() => remove(index)}>
                    <Trash2 className="size-4" />
                  </IconButton>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        !isNew && (
          <div className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">
            No social links yet. Pick an icon above to add one. With none, social icons are hidden on the website.
          </div>
        )
      )}
    </div>
  );
}
