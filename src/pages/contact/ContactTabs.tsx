import { Contact, UsersRound } from "lucide-react";
import { PageTabs } from "../../components/layout/PageTabs";

/** Contact details | Team & founders on the Contact details page. */
export function ContactTabs({ active }: { active: "contact" | "team" }) {
  return (
    <PageTabs
      label="Contact details"
      active={active}
      tabs={[
        { key: "contact", to: "/mec-admin/contact", label: "Contact details", icon: Contact, page: "contact" },
        { key: "team", to: "/mec-admin/contact?tab=team", label: "Team & founders", icon: UsersRound, page: "team" },
      ]}
    />
  );
}
