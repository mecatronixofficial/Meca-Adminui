/** Shapes returned by the Mecatronix API (mec-api). Dates arrive as ISO strings. */

export type Role = "admin" | "superadmin";

interface Entity {
  id: string;
  createdAt: string;
  updatedAt: string;
}

export interface PageMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Paginated<T> {
  items: T[];
  meta: PageMeta;
}

export interface Admin extends Entity {
  name: string;
  email: string;
  phone: string;
  img?: string | null;
  role: Role;
  /** Pages this admin may use; null or missing means every page. Superadmins always have every page. */
  permissions?: AdminPage[] | null;
}

export type AdminPage =
  | "enquiries"
  | "applications"
  | "previews"
  | "reviews"
  | "subscribers"
  | "banners"
  | "blogs"
  | "projects"
  | "meca-board"
  | "tech"
  | "clients"
  | "team"
  | "careers"
  | "contact";

export interface Enquiry extends Entity {
  name: string;
  email: string;
  phone: string;
  company_name: string;
  message: string;
  is_opened: boolean;
  opened_at?: string | null;
}

export interface Review extends Entity {
  user_name: string;
  user_email: string;
  company_name: string;
  rating: number;
  comment: string;
  is_verified: boolean;
}

export interface Subscriber {
  id: string;
  email: string;
  subscribedAt: string;
}

export interface SubscriberStats {
  total: number;
  subscribers: Subscriber[];
  /** `_id` is the UTC day, YYYY-MM-DD. */
  dailyStats: { _id: string; count: number }[];
  meta?: PageMeta;
}

export interface Company {
  name: string;
  img: string;
  url: string;
  industry: string;
  year: number;
}

export interface Client extends Entity {
  client_name: string;
  companies: Company[];
  client_emails: string[];
  client_phones: string[];
  is_active: boolean;
}

/** One case-study section on a work's page. */
export interface ProjectSection {
  heading: string;
  details: string;
  img?: string;
}

/** A client work on the website ("Our works"): details, case study and media in one record. */
export interface WorkScreenshot {
  src: string;
  alt: string;
}

export interface WorkVideo {
  src: string;
  title: string;
  poster?: string;
}

export interface WorkSection {
  heading: string;
  details: string;
  img?: string;
}

/** A client work on the website (Our works): details, case study and media in one record. */
export interface Project extends Entity {
  project_name: string;
  /** Website address: /work/<slug>. */
  slug: string;
  /** Card image; the API keeps it in step with the first screenshot. */
  project_image: string;
  short_description: string;
  project_url: string;
  client_id?: string | null;
  work_id?: string | null;
  is_active: boolean;
  industry: string;
  industry_key: string;
  services: string[];
  overview: string;
  challenge: string;
  solution: string;
  results: string[];
  scope: string[];
  stack: string[];
  sections: WorkSection[];
  position: number;
  images: WorkScreenshot[];
  videos: WorkVideo[];
  client?: { id: string; client_name: string } | null;
  work?: { id: string; title: string } | null;
}

export interface Work extends Entity {
  title: string;
  info: { heading: string; details: string; img: string }[];
  project_id?: string | null;
  is_active: boolean;
  project?: { id: string; project_name: string } | null;
}

export interface Blog extends Entity {
  blog_name: string;
  blog_images: string[];
  short_description: string;
  blog_descriptions: { heading?: string; content?: string; image?: string }[];
  /** Website category; "" shows as "From the team". */
  category: string;
  /** Related website service slug, or "". */
  service: string;
  is_featured: boolean;
  is_active: boolean;
}

export interface Banner extends Entity {
  name: string;
  description: string;
  img: string;
  position: number;
  /** Short label above the title, e.g. "New launch". */
  tag: string | null;
  highlights: string[];
  cta_label: string | null;
  cta_link: string | null;
  time: string;
  is_active: boolean;
}

export interface TeamMember extends Entity {
  name: string;
  /** Shown under the name, e.g. "Founder & CEO". */
  role: string;
  bio: string;
  photo: string;
  linkedin: string | null;
  email: string | null;
  position: number;
  is_active: boolean;
}

/** An open role on the website's Careers page. */
export interface JobOpening extends Entity {
  title: string;
  team: string;
  /** e.g. "Full-time". */
  type: string;
  location: string;
  experience: string;
  image: string | null;
  summary: string;
  responsibilities: string[];
  requirements: string[];
  nice_to_have: string[];
  position: number;
  is_active: boolean;
}

export type ApplicationStatus = "new" | "reviewing" | "shortlisted" | "rejected" | "hired";

/** A job application from the website's Careers page. */
export interface JobApplication extends Entity {
  /** Null for a general application (or once the role is deleted). */
  job_opening_id: string | null;
  role_title: string;
  name: string;
  email: string;
  phone: string;
  city: string;
  experience: string;
  notice_period: string;
  portfolio_url: string;
  /** Uploaded PDF, or null when they didn't attach one. */
  resume_url: string | null;
  cover_letter: string;
  status: ApplicationStatus;
  /** Internal notes; never shown to the applicant. */
  notes: string;
}

type Split<Y extends string, N extends string> = Record<Y | N | "total", number>;

export interface DashboardStats {
  banners: number;
  blogs: number;
  clients: number;
  works: number;
  projects: number;
  subscribers: number;
  reviews: Split<"verified", "unverified">;
  enquiries: Split<"opened", "unopened">;
  admins: Split<"superadmin", "admin">;
  /** Present once the API has the website-previews module. */
  previews?: Split<"contacted", "uncontacted">;
  /** Job openings shown on the Careers page vs. hidden. Present once the API counts careers. */
  careers?: Split<"active", "hidden">;
  /** Job applications with status "new" vs. the rest. */
  applications?: Split<"new", "reviewed">;
  /** Team members shown on the website vs. hidden. */
  team?: Split<"active", "hidden">;
}

/** Folders the upload endpoint accepts (img/upload). */
export type UploadFolder = "uploads" | "admins" | "banners" | "blogs" | "clients" | "projects" | "works" | "previews" | "team" | "careers";

export type SocialPlatform =
  | "linkedin"
  | "instagram"
  | "facebook"
  | "youtube"
  | "whatsapp"
  | "twitter"
  | "github"
  | "telegram"
  | "threads"
  | "pinterest"
  | "tiktok"
  | "snapchat"
  | "discord"
  | "reddit"
  | "medium"
  | "behance"
  | "dribbble"
  | "vimeo"
  | "spotify"
  | "quora";

/** Website contact details (settings/contact). The first email, phone and address are primary. */
export interface ContactSettings {
  emails: { label: string; email: string }[];
  phones: { label: string; number: string; whatsapp: boolean }[];
  socials: { platform: SocialPlatform; url: string }[];
  addresses: {
    label: string;
    street: string;
    city: string;
    state: string;
    pincode: string;
    country: string;
    map_url: string;
    /** Map position in decimal degrees; both or neither. */
    lat?: number | null;
    lng?: number | null;
  }[];
  hours: { days: "Mon-Fri" | "Mon-Sat" | "Mon-Sun"; open: string; close: string };
  /** Google "write a review" link (the printed QR code). The API fills in the default. */
  review_url?: string;
  /** Google Business profile link. The API fills in the default. */
  google_profile_url?: string;
  /** null until an admin first saves (the API then returns the website's original details). */
  updatedAt: string | null;
}

/** A visitor's "preview your own website" request from the main site (a sales lead). */
export interface SitePreview extends Entity {
  company_name: string;
  industry: string;
  tagline: string;
  description: string;
  logo_url?: string | null;
  brand_color: string;
  services: string[];
  contact_name: string;
  email: string;
  phone: string;
  city: string;
  view_count: number;
  last_viewed_at?: string | null;
  is_contacted: boolean;
  notes: string;
}
