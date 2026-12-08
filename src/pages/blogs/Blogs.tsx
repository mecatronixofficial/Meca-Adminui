import { FileText } from "lucide-react";
import { ResourcePage, type ResourceConfig } from "../../components/ui/ResourcePage";
import { Badge, Stack, Thumb } from "../../components/ui/ui";
import { formatDate } from "../../lib/format";
import type { Blog } from "../../lib/types";

/** Categories the website groups articles by (its /blogs filter shows the ones in use). */
const CATEGORIES = ["ERP & Operations", "Web Development", "Mobile Apps", "E-commerce", "AI & Automation", "Engineering", "Industries", "Inside Mecatronix"];

/** The website's service pages; an article links to the one it relates to. */
const SERVICES = [
  { value: "web-development", label: "Website development" },
  { value: "custom-software", label: "Custom software" },
  { value: "mobile-app-development", label: "Mobile app development" },
  { value: "ecommerce-development", label: "E-commerce development" },
  { value: "erp-development", label: "ERP development" },
  { value: "ai-automation", label: "AI & automation" },
];

const FORMATTING_HINT = "Blank line = new paragraph · \"- \" bullet list · \"1. \" numbered list · \"### \" sub-heading · \"> \" highlighted note";

const config: ResourceConfig<Blog> = {
  title: "Blogs",
  noun: "blog",
  description: "Articles for the website's Blogs page: a cover, a category and any number of sections.",
  listPath: "blogs/all",
  createPath: "blogs/add",
  updatePath: (row) => `blogs/edit/${row.id}`,
  deletePath: (row) => `blogs/delete/${row.id}`,
  label: (row) => row.blog_name,
  formSize: "xl",
  emptyIcon: <FileText aria-hidden />,
  emptyHint: "Write your first article for the Blogs page of the website.",
  fields: [
    { name: "blog_name", label: "Title", type: "text", required: true, wide: true },
    { name: "short_description", label: "Short description", type: "textarea", required: true, maxLength: 250, rows: 2, hint: "Shown on the article card and in search results." },
    { name: "category", label: "Category", type: "select", options: CATEGORIES.map((c) => ({ value: c, label: c })), placeholder: "From the team", nullable: true },
    { name: "service", label: "Related service", type: "select", options: SERVICES, placeholder: "None", nullable: true, hint: "Linked beside the article." },
    { name: "blog_images", label: "Images", type: "images", folder: "blogs", required: true, hint: "The first image is the cover." },
    {
      name: "blog_descriptions",
      label: "Sections",
      type: "group",
      itemLabel: "Section",
      addLabel: "Add section",
      fields: [
        { name: "heading", label: "Heading", type: "text", wide: true },
        { name: "content", label: "Content", type: "textarea", rows: 8, hint: FORMATTING_HINT },
        { name: "image", label: "Image", type: "image", folder: "blogs", wide: true },
      ],
    },
    { name: "is_featured", label: "Featured", type: "switch", description: "Lead the Blogs page with this article (the newest featured one wins)." },
    { name: "is_active", label: "Published", type: "switch", description: "Show this blog on the website." },
  ],
  columns: [
    {
      header: "Blog",
      cell: (row) => (
        <span className="flex items-center gap-3">
          <Thumb src={row.blog_images[0]} />
          <Stack primary={row.blog_name} secondary={row.short_description} />
        </span>
      ),
    },
    { header: "Category", cell: (row) => row.category || <span className="text-muted">From the team</span>, className: "hidden lg:table-cell whitespace-nowrap" },
    { header: "Sections", cell: (row) => row.blog_descriptions.length, className: "hidden md:table-cell" },
    {
      header: "Status",
      cell: (row) => (
        <span className="flex flex-wrap gap-1.5">
          {row.is_active ? <Badge tone="success" dot>Published</Badge> : <Badge>Draft</Badge>}
          {row.is_featured && <Badge tone="accent">Featured</Badge>}
        </span>
      ),
    },
    { header: "Updated", cell: (row) => formatDate(row.updatedAt), className: "hidden md:table-cell whitespace-nowrap" },
  ],
};

export default function Blogs() {
  return <ResourcePage config={config} />;
}
