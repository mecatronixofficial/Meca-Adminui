import { Bot, Cpu } from "lucide-react";
import { PageTabs } from "../../components/layout/PageTabs";

/** Technology | MECA robot board on the Technology page. */
export function TechTabs({ active }: { active: "tech" | "meca-board" }) {
  return (
    <PageTabs
      label="Technology"
      active={active}
      tabs={[
        { key: "tech", to: "/mec-admin/tech", label: "Technology", icon: Cpu, page: "tech" },
        { key: "meca-board", to: "/mec-admin/tech?tab=meca-board", label: "MECA robot board", icon: Bot, page: "meca-board" },
      ]}
    />
  );
}
