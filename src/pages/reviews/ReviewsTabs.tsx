import { MessageSquareQuote, Newspaper } from "lucide-react";
import { useEffect } from "react";
import { useApiData } from "../../api/api";
import { PageTabs } from "../../components/layout/PageTabs";
import type { DashboardStats } from "../../lib/types";

/** Reviews | Subscribers on the Reviews page. */
export function ReviewsTabs({ active, refreshKey = 0 }: { active: "reviews" | "subscribers"; refreshKey?: number }) {
  const stats = useApiData<DashboardStats>("dash/all");
  const { reload } = stats;
  // Publishing or hiding a review updates the "to verify" badge
  useEffect(() => {
    if (refreshKey) reload();
  }, [refreshKey, reload]);

  return (
    <PageTabs
      label="Reviews"
      active={active}
      tabs={[
        { key: "reviews", to: "/mec-admin/reviews", label: "Reviews", icon: MessageSquareQuote, page: "reviews", badge: stats.data?.reviews.unverified },
        { key: "subscribers", to: "/mec-admin/reviews?tab=subscribers", label: "Subscribers", icon: Newspaper, page: "subscribers" },
      ]}
    />
  );
}
