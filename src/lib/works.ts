import { api, CLIENT_URL } from "../api/api";
import type { Option } from "../components/ui/fields";

/** Same web-address rule as the API and the website: "Sri Textiles & Co" -> "sri-textiles-and-co". */
export const slugify = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Public page of a work on the website, when the website address is configured. */
export const workUrl = (slug?: string) =>
  CLIENT_URL
    ? `${CLIENT_URL.replace(/\/+$/, "")}/work${slug ? `/${slug}` : ""}`
    : null;

/** Website industry filters (Meca-UI src/data/industries.ts). Empty: the website works it out from the industry name. */
export const INDUSTRY_FILTERS: Option[] = [
  { value: "", label: "Work it out from the industry name" },
  { value: "textiles", label: "Textiles" },
  { value: "manufacturing", label: "Manufacturing" },
  { value: "retail", label: "Retail" },
  { value: "ecommerce", label: "E-commerce" },
  { value: "education", label: "Education" },
  { value: "logistics", label: "Logistics" },
  { value: "professional-services", label: "Professional services" },
  { value: "startups", label: "Startups" },
  { value: "other", label: "Other" },
];

/** Website services (Meca-UI src/data/services.ts). */
export const SERVICES: Option[] = [
  { value: "web-development", label: "Website development" },
  { value: "ecommerce-development", label: "E-commerce" },
  { value: "custom-software", label: "Custom software" },
  { value: "erp-development", label: "ERP" },
  { value: "mobile-app-development", label: "Mobile apps" },
  { value: "ai-automation", label: "AI & automation" },
];

export const MEDIA_LIMITS = {
  images: 30,
  videos: 10,
  imageMb: 10,
  videoMb: 100,
};
export const IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
];
export const VIDEO_TYPES = ["video/mp4", "video/webm"];

/** Uploads one screenshot or video straight to storage with a short-lived upload ticket, reporting progress. */
export async function uploadWorkFile(
  file: File,
  progress: (value: number) => void,
) {
  const { data } = await api<{ url: string; ticket: string }>(
    "project/media/upload-ticket",
    { method: "POST" },
  );
  return new Promise<{ url: string; type: string }>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", data.url);
    xhr.setRequestHeader("Authorization", "Upload " + data.ticket);
    xhr.timeout = 10 * 60 * 1000;
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable)
        progress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onerror = () =>
      reject(
        new Error(
          "Upload could not connect. Check the API URL and allowed admin origin.",
        ),
      );
    xhr.ontimeout = () =>
      reject(new Error("Upload timed out. Try a smaller file."));
    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText);
        if (xhr.status < 200 || xhr.status >= 300 || !json.data?.[0]?.url)
          throw new Error(
            Array.isArray(json.message)
              ? json.message.join(" ")
              : json.message || "Upload failed.",
          );
        resolve(json.data[0]);
      } catch (error) {
        reject(error);
      }
    };
    const body = new FormData();
    body.append("file", file);
    xhr.send(body);
  });
}
