import {
  Bot,
  BriefcaseBusiness,
  Contact,
  Cpu,
  FileText,
  FolderKanban,
  GalleryHorizontalEnd,
  Handshake,
  Mail,
  MessageSquareQuote,
  MonitorSmartphone,
  Newspaper,
  UserRoundSearch,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import type { Admin, AdminPage } from "./types";

export interface PageInfo {
  key: AdminPage;
  /** Path under /mec-admin. */
  path: string;
  label: string;
  icon: LucideIcon;
  section: "Inbox" | "Website";
  /** Shown as a tab of another page instead of in the sidebar. */
  tabOf?: AdminPage;
}

/**
 * Admin panel pages a superadmin can give access to. Keep in sync with the server's ADMIN_PAGES.
 * The dashboard and "My account" are always available.
 */
export const ADMIN_PAGES: PageInfo[] = [
  { key: "enquiries", path: "enquiries", label: "Enquiries", icon: Mail, section: "Inbox" },
  { key: "previews", path: "enquiries?tab=previews", label: "Website previews", icon: MonitorSmartphone, section: "Inbox", tabOf: "enquiries" },
  { key: "reviews", path: "reviews", label: "Reviews", icon: MessageSquareQuote, section: "Inbox" },
  { key: "subscribers", path: "reviews?tab=subscribers", label: "Subscribers", icon: Newspaper, section: "Inbox", tabOf: "reviews" },
  { key: "banners", path: "banners", label: "Banners", icon: GalleryHorizontalEnd, section: "Website" },
  { key: "blogs", path: "blogs", label: "Blogs", icon: FileText, section: "Website" },
  { key: "projects", path: "works", label: "Our works", icon: FolderKanban, section: "Website" },
  { key: "clients", path: "works?tab=clients", label: "Clients", icon: Handshake, section: "Website", tabOf: "projects" },
  { key: "tech", path: "tech", label: "Technology", icon: Cpu, section: "Website" },
  { key: "meca-board", path: "tech?tab=meca-board", label: "MECA robot board", icon: Bot, section: "Website", tabOf: "tech" },
  { key: "careers", path: "careers", label: "Careers", icon: BriefcaseBusiness, section: "Website" },
  { key: "applications", path: "careers?tab=applications", label: "Job applications", icon: UserRoundSearch, section: "Website", tabOf: "careers" },
  { key: "contact", path: "contact", label: "Contact details", icon: Contact, section: "Website" },
  { key: "team", path: "contact?tab=team", label: "Team & founders", icon: UsersRound, section: "Website", tabOf: "contact" },
];

export const PAGE_SECTIONS = ["Inbox", "Website"] as const;

export const pageInfo = (key: AdminPage) => ADMIN_PAGES.find((page) => page.key === key);

/** Superadmins, and admins without a page list, can use every page. */
export const hasFullAccess = (admin: Pick<Admin, "role" | "permissions">) => admin.role === "superadmin" || admin.permissions == null;

export const canUse = (admin: Pick<Admin, "role" | "permissions">, page: AdminPage) => hasFullAccess(admin) || !!admin.permissions?.includes(page);
