import { BriefcaseBusiness, UserRoundSearch } from "lucide-react";
import { useEffect } from "react";
import { useApiData } from "../../api/api";
import { PageTabs } from "../../components/layout/PageTabs";
import { useSession } from "../../components/layout/session";
import { canUse } from "../../lib/pages";

/** Open roles | Applications on the Careers page. */
export function CareersTabs({ active, refreshKey = 0 }: { active: "roles" | "applications"; refreshKey?: number }) {
  const { user } = useSession();
  const count = useApiData<{ new: number }>(canUse(user, "applications") && canUse(user, "careers") ? "job-application/count" : null);
  const { reload } = count;
  // Status changes in the applications list update the "new" badge
  useEffect(() => {
    if (refreshKey) reload();
  }, [refreshKey, reload]);

  return (
    <PageTabs
      label="Careers"
      active={active}
      tabs={[
        { key: "roles", to: "/mec-admin/careers", label: "Open roles", icon: BriefcaseBusiness, page: "careers" },
        { key: "applications", to: "/mec-admin/careers?tab=applications", label: "Applications", icon: UserRoundSearch, page: "applications", badge: count.data?.new },
      ]}
    />
  );
}
