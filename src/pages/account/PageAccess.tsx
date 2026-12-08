import { Check, ShieldCheck } from "lucide-react";
import { ADMIN_PAGES, PAGE_SECTIONS } from "../../lib/pages";
import { cn } from "../../lib/cn";
import type { AdminPage } from "../../lib/types";
import { Switch } from "../../components/ui/ui";

/** `null` means full access: every page, including ones added later. */
export type Access = AdminPage[] | null;

/** Full-access switch plus a checklist of pages, grouped like the sidebar. */
export function PageAccessPicker({ value, onChange, superadmin }: { value: Access; onChange: (value: Access) => void; superadmin: boolean }) {
  if (superadmin) {
    return (
      <p className="flex items-start gap-2.5 rounded-xl bg-accent-soft px-4 py-3 text-sm text-accent-ink">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" />
        Superadmins can use every page and manage the team.
      </p>
    );
  }

  const full = value === null;
  const selected = new Set(value ?? []);
  const toggle = (page: AdminPage) => {
    const next = new Set(selected);
    if (next.has(page)) next.delete(page);
    else next.add(page);
    onChange(ADMIN_PAGES.map((p) => p.key).filter((key) => next.has(key)));
  };
  const setSection = (section: string, on: boolean) => {
    const keys = ADMIN_PAGES.filter((p) => p.section === section).map((p) => p.key);
    const next = new Set(selected);
    keys.forEach((key) => (on ? next.add(key) : next.delete(key)));
    onChange(ADMIN_PAGES.map((p) => p.key).filter((key) => next.has(key)));
  };

  return (
    <div className="flex flex-col gap-4">
      <Switch
        checked={full}
        onChange={(on) => onChange(on ? null : ADMIN_PAGES.map((p) => p.key))}
        label="Full access"
        description="Every page, including pages added later. Turn off to pick pages."
      />

      {!full && (
        <div className="flex flex-col gap-4">
          {PAGE_SECTIONS.map((section) => {
            const pages = ADMIN_PAGES.filter((p) => p.section === section);
            const all = pages.every((p) => selected.has(p.key));
            return (
              <fieldset key={section}>
                <div className="mb-2 flex items-center justify-between">
                  <legend className="font-mono text-[10px] tracking-[0.16em] text-muted uppercase">{section}</legend>
                  <button type="button" onClick={() => setSection(section, !all)} className="text-xs font-medium text-accent-ink hover:underline">
                    {all ? "Clear" : "Select all"}
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {pages.map(({ key, label, icon: Icon }) => {
                    const on = selected.has(key);
                    return (
                      <label
                        key={key}
                        className={cn(
                          "flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm transition has-focus-visible:ring-2 has-focus-visible:ring-accent",
                          on ? "border-accent/50 bg-accent-soft text-ink" : "border-line text-muted-ink hover:border-line-strong hover:text-ink",
                        )}
                      >
                        <input type="checkbox" className="sr-only" checked={on} onChange={() => toggle(key)} />
                        <Icon aria-hidden className={cn("size-4 shrink-0", on ? "text-accent-ink" : "text-muted")} strokeWidth={1.8} />
                        <span className="flex-1">{label}</span>
                        <span className={cn("flex size-4 items-center justify-center rounded border", on ? "border-accent bg-accent text-white" : "border-line-strong bg-white")}>
                          {on && <Check className="size-3" strokeWidth={3} />}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
            );
          })}
          <p className="text-xs text-muted">The dashboard and My account are always available. {selected.size} of {ADMIN_PAGES.length} pages selected.</p>
        </div>
      )}
    </div>
  );
}

/** Short summary of someone's access: "Full access" or a few page icons and a count. */
export function AccessSummary({ value, superadmin }: { value: Access | undefined; superadmin: boolean }) {
  if (superadmin || value == null) return <span className="text-sm text-muted-ink">Full access</span>;
  if (!value.length) return <span className="text-sm text-warning">Dashboard only</span>;
  const pages = ADMIN_PAGES.filter((p) => value.includes(p.key));
  return (
    <span className="flex items-center gap-1.5" title={pages.map((p) => p.label).join(", ")}>
      <span className="flex -space-x-1">
        {pages.slice(0, 4).map(({ key, icon: Icon }) => (
          <span key={key} className="flex size-6 items-center justify-center rounded-full border-2 border-white bg-paper text-muted-ink">
            <Icon aria-hidden className="size-3" strokeWidth={2} />
          </span>
        ))}
      </span>
      <span className="text-sm text-muted-ink">
        {value.length} {value.length === 1 ? "page" : "pages"}
      </span>
    </span>
  );
}
