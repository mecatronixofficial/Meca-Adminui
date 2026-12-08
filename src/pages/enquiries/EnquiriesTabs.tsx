import { Mail, MonitorSmartphone } from "lucide-react";
import { useEffect } from "react";
import { useApiData } from "../../api/api";
import { PageTabs } from "../../components/layout/PageTabs";
import type { DashboardStats } from "../../lib/types";

/** Enquiries | Website previews on the Enquiries page. */
export function EnquiriesTabs({ active, refreshKey = 0 }: { active: "enquiries" | "previews"; refreshKey?: number }) {
  const stats = useApiData<DashboardStats>("dash/all");
  const { reload } = stats;
  // Opening or updating an item updates the badges
  useEffect(() => {
    if (refreshKey) reload();
  }, [refreshKey, reload]);

  return (
    <PageTabs
      label="Enquiries"
      active={active}
      tabs={[
        { key: "enquiries", to: "/mec-admin/enquiries", label: "Contact form", icon: Mail, page: "enquiries", badge: stats.data?.enquiries.unopened },
        { key: "previews", to: "/mec-admin/enquiries?tab=previews", label: "Website previews", icon: MonitorSmartphone, page: "previews", badge: stats.data?.previews?.uncontacted },
      ]}
    />
  );
}
