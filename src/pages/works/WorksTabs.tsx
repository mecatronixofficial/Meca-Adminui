import { FolderKanban, Handshake } from "lucide-react";
import { PageTabs } from "../../components/layout/PageTabs";

/** Our works | Clients on the Our works page. */
export function WorksTabs({ active }: { active: "works" | "clients" }) {
  return (
    <PageTabs
      label="Our works"
      active={active}
      tabs={[
        {
          key: "works",
          to: "/mec-admin/works",
          label: "Our works",
          icon: FolderKanban,
          page: "projects",
        },
        {
          key: "clients",
          to: "/mec-admin/works?tab=clients",
          label: "Clients",
          icon: Handshake,
          page: "clients",
        },
      ]}
    />
  );
}
