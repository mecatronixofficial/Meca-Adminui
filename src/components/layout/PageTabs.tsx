import type { LucideIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "../../lib/cn";
import { canUse } from "../../lib/pages";
import type { AdminPage } from "../../lib/types";
import { useSession } from "./session";

export interface PageTab {
  key: string;
  to: string;
  label: string;
  icon: LucideIcon;
  /** Page access needed to see the tab. */
  page: AdminPage;
  /** Count shown in a small badge, e.g. unread items. */
  badge?: number;
}

/** Tabs between related lists on one page. Tabs without page access are hidden; with one tab left, no tab bar. */
export function PageTabs({ tabs, active, label }: { tabs: PageTab[]; active: string; label: string }) {
  const { user } = useSession();
  const visible = tabs.filter((tab) => canUse(user, tab.page));
  if (visible.length < 2) return null;

  return (
    <nav aria-label={label} className="-mt-2 mb-5 flex gap-1 overflow-x-auto border-b border-line">
      {visible.map(({ key, to, label: text, icon: Icon, badge = 0 }) => {
        const on = key === active;
        return (
          <Link
            key={key}
            to={to}
            aria-current={on ? "page" : undefined}
            className={cn(
              "-mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 pt-1 pb-2.5 text-sm transition-colors",
              on ? "border-accent font-medium text-ink" : "border-transparent text-muted-ink hover:border-line-strong hover:text-ink",
            )}
          >
            <Icon aria-hidden className={cn("size-4", on ? "text-accent-ink" : "text-muted")} strokeWidth={1.8} />
            {text}
            {badge > 0 && (
              <span className="min-w-5 rounded-full bg-accent-soft px-1.5 py-px text-center font-mono text-[10px] font-semibold text-accent-ink tabular-nums" aria-label={`${badge} new`}>
                {badge > 99 ? "99+" : badge}
              </span>
            )}
          </Link>
        );
      })}
    </nav>
  );
}
