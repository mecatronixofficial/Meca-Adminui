import type { Tone } from "../components/ui/ui";
import type { ApplicationStatus } from "./types";

/** Job application statuses in workflow order, with their label and badge tone. */
export const APPLICATION_STATUSES: { value: ApplicationStatus; label: string; tone: Tone }[] = [
  { value: "new", label: "New", tone: "accent" },
  { value: "reviewing", label: "Reviewing", tone: "info" },
  { value: "shortlisted", label: "Shortlisted", tone: "warning" },
  { value: "hired", label: "Hired", tone: "success" },
  { value: "rejected", label: "Not selected", tone: "neutral" },
];

export const statusOf = (value: ApplicationStatus) => APPLICATION_STATUSES.find((s) => s.value === value) ?? APPLICATION_STATUSES[0];
