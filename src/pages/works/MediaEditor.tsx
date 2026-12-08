import {
  ArrowLeft,
  ArrowRight,
  Check,
  Film,
  ImageOff,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import { useRef, useState, type DragEvent } from "react";
import { useFeedback } from "../../components/ui/feedback-context";
import {
  Alert,
  Button,
  Field,
  IconButton,
  Input,
  Select,
} from "../../components/ui/ui";
import { cn } from "../../lib/cn";
import type { WorkScreenshot, WorkVideo } from "../../lib/types";
import {
  IMAGE_TYPES,
  MEDIA_LIMITS,
  uploadWorkFile,
  VIDEO_TYPES,
} from "../../lib/works";

export interface Media {
  images: WorkScreenshot[];
  videos: WorkVideo[];
}

type Upload = { index: number; total: number; name: string; progress: number };

/** Checks a batch of files against type, size and per-work limits. Returns a problem or null. */
function checkFiles(files: File[], media: Media): string | null {
  const bad = files.find(
    (file) => ![...IMAGE_TYPES, ...VIDEO_TYPES].includes(file.type),
  );
  if (bad)
    return `${bad.name}: use JPG, PNG, WebP or GIF images, or MP4 / WebM videos.`;
  const big = files.find(
    (file) =>
      !file.size ||
      file.size >
        (IMAGE_TYPES.includes(file.type)
          ? MEDIA_LIMITS.imageMb
          : MEDIA_LIMITS.videoMb) *
          1024 *
          1024,
  );
  if (big)
    return `${big.name} is too large. Images can be up to ${MEDIA_LIMITS.imageMb} MB and videos up to ${MEDIA_LIMITS.videoMb} MB.`;
  const images = files.filter((file) => IMAGE_TYPES.includes(file.type)).length;
  if (media.images.length + images > MEDIA_LIMITS.images)
    return `A work can have up to ${MEDIA_LIMITS.images} screenshots. There's room for ${MEDIA_LIMITS.images - media.images.length} more.`;
  if (media.videos.length + files.length - images > MEDIA_LIMITS.videos)
    return `A work can have up to ${MEDIA_LIMITS.videos} videos. There's room for ${MEDIA_LIMITS.videos - media.videos.length} more.`;
  return null;
}

const move = <T,>(items: T[], from: number, to: number) => {
  const next = [...items];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

/**
 * Screenshots (the first is the cover) and videos for one work. Uploads go straight to storage;
 * nothing is published until the work is saved.
 */
export function MediaEditor({
  value,
  onChange,
  label,
  disabled,
  onUploading,
}: {
  value: Media;
  onChange: (value: Media) => void;
  label: string;
  disabled?: boolean;
  onUploading: (busy: boolean) => void;
}) {
  const { toast } = useFeedback();
  const [upload, setUpload] = useState<Upload | null>(null);
  const [error, setError] = useState("");
  // Uploads finish one by one; keep the latest media so each lands on top of the previous one.
  const latest = useRef(value);
  latest.current = value;
  const busy = disabled || !!upload;

  const setImages = (images: WorkScreenshot[]) =>
    onChange({ ...value, images });
  const setVideos = (videos: WorkVideo[]) => onChange({ ...value, videos });

  async function uploadFiles(files: File[]) {
    if (!files.length || busy) return;
    const problem = checkFiles(files, value);
    if (problem) return setError(problem);
    setError("");
    onUploading(true);
    let done = 0;
    try {
      for (const [index, file] of files.entries()) {
        setUpload({
          index: index + 1,
          total: files.length,
          name: file.name,
          progress: 0,
        });
        const uploaded = await uploadWorkFile(file, (progress) =>
          setUpload((u) => (u ? { ...u, progress } : u)),
        );
        const text =
          `${label}: ${file.name.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ")}`.slice(
            0,
            200,
          );
        const current = latest.current;
        const next = uploaded.type.startsWith("video/")
          ? {
              ...current,
              videos: [...current.videos, { src: uploaded.url, title: text }],
            }
          : {
              ...current,
              images: [...current.images, { src: uploaded.url, alt: text }],
            };
        latest.current = next;
        onChange(next);
        done++;
      }
      toast.success(
        `${done} ${done === 1 ? "file" : "files"} uploaded. Save the work to publish.`,
      );
    } catch (failure) {
      setError(
        `${(failure as Error).message}${done ? ` The ${done} finished ${done === 1 ? "upload is" : "uploads are"} kept.` : ""}`,
      );
    } finally {
      setUpload(null);
      onUploading(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      {error && <Alert onDismiss={() => setError("")}>{error}</Alert>}
      <Dropzone
        media={value}
        upload={upload}
        disabled={busy}
        onFiles={(files) => void uploadFiles(files)}
      />

      <section>
        <h3 className="mb-1 text-sm font-medium text-ink">
          Screenshots{" "}
          <span className="font-normal text-muted">
            · {value.images.length}/{MEDIA_LIMITS.images}
          </span>
        </h3>
        <p className="mb-3 text-xs text-muted">
          The first screenshot is the cover on the website. Descriptions help
          search engines and screen readers.
        </p>
        {value.images.length ? (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {value.images.map((image, index) => (
              <li
                key={`${image.src}-${index}`}
                className="flex flex-col overflow-hidden rounded-xl border border-line bg-white"
              >
                <div className="relative">
                  <a
                    href={image.src}
                    target="_blank"
                    rel="noreferrer"
                    title="Open full size"
                  >
                    <img
                      src={image.src}
                      alt={image.alt}
                      loading="lazy"
                      className="aspect-video w-full bg-paper object-contain"
                    />
                  </a>
                  <span
                    className={cn(
                      "absolute top-2 left-2 rounded-full px-2 py-0.5 text-[11px] font-semibold",
                      index === 0
                        ? "bg-accent text-white"
                        : "bg-white/90 text-ink",
                    )}
                  >
                    {index === 0 ? "Cover" : `#${index + 1}`}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-2 p-3">
                  <Input
                    aria-label={`Description of screenshot ${index + 1}`}
                    value={image.alt}
                    maxLength={200}
                    placeholder="Describe what the screenshot shows"
                    disabled={busy}
                    onChange={(event) =>
                      setImages(
                        value.images.map((item, i) =>
                          i === index
                            ? { ...item, alt: event.target.value }
                            : item,
                        ),
                      )
                    }
                  />
                  <div className="flex items-center gap-0.5">
                    {index > 0 ? (
                      <Button
                        size="sm"
                        variant="ghost"
                        icon={<Star className="size-3.5" />}
                        disabled={busy}
                        onClick={() => setImages(move(value.images, index, 0))}
                      >
                        Set as cover
                      </Button>
                    ) : (
                      <span className="flex items-center gap-1 px-2 text-xs font-medium text-accent-ink">
                        <Check className="size-3.5" /> Cover image
                      </span>
                    )}
                    <span className="flex-1" />
                    <IconButton
                      label={`Move screenshot ${index + 1} earlier`}
                      disabled={busy || index === 0}
                      onClick={() =>
                        setImages(move(value.images, index, index - 1))
                      }
                    >
                      <ArrowLeft className="size-4" />
                    </IconButton>
                    <IconButton
                      label={`Move screenshot ${index + 1} later`}
                      disabled={busy || index === value.images.length - 1}
                      onClick={() =>
                        setImages(move(value.images, index, index + 1))
                      }
                    >
                      <ArrowRight className="size-4" />
                    </IconButton>
                    <IconButton
                      label={`Remove screenshot ${index + 1}`}
                      tone="danger"
                      disabled={busy}
                      onClick={() =>
                        setImages(value.images.filter((_, i) => i !== index))
                      }
                    >
                      <Trash2 className="size-4" />
                    </IconButton>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-line py-8 text-sm text-muted">
            <ImageOff className="size-4" /> No screenshots yet. Without one, the
            website shows a designed cover.
          </p>
        )}
      </section>

      <section>
        <h3 className="mb-1 text-sm font-medium text-ink">
          Videos{" "}
          <span className="font-normal text-muted">
            · {value.videos.length}/{MEDIA_LIMITS.videos}
          </span>
        </h3>
        <p className="mb-3 text-xs text-muted">
          Walkthroughs or demos. Pick a screenshot as the preview image, or use
          the video's first frame.
        </p>
        {value.videos.length ? (
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {value.videos.map((video, index) => (
              <li
                key={`${video.src}-${index}`}
                className="flex flex-col overflow-hidden rounded-xl border border-line bg-white"
              >
                <video
                  src={video.src}
                  poster={video.poster}
                  controls
                  playsInline
                  preload="metadata"
                  className="aspect-video w-full bg-ink"
                  aria-label={video.title}
                />
                <div className="flex flex-col gap-3 p-3">
                  <Field label="Title" htmlFor={`video-title-${index}`}>
                    <Input
                      id={`video-title-${index}`}
                      value={video.title}
                      maxLength={200}
                      disabled={busy}
                      onChange={(event) =>
                        setVideos(
                          value.videos.map((item, i) =>
                            i === index
                              ? { ...item, title: event.target.value }
                              : item,
                          ),
                        )
                      }
                    />
                  </Field>
                  <Field
                    label="Preview image"
                    htmlFor={`video-poster-${index}`}
                  >
                    <Select
                      id={`video-poster-${index}`}
                      value={video.poster ?? ""}
                      disabled={busy}
                      onChange={(event) =>
                        setVideos(
                          value.videos.map((item, i) =>
                            i === index
                              ? {
                                  ...item,
                                  poster: event.target.value || undefined,
                                }
                              : item,
                          ),
                        )
                      }
                    >
                      <option value="">Use the video's first frame</option>
                      {video.poster &&
                        !value.images.some(
                          (image) => image.src === video.poster,
                        ) && (
                          <option value={video.poster}>
                            Current preview image
                          </option>
                        )}
                      {value.images.map((image, i) => (
                        <option key={`${image.src}-${i}`} value={image.src}>
                          {i === 0 ? "Cover: " : `#${i + 1}: `}
                          {image.alt || "Screenshot"}
                        </option>
                      ))}
                    </Select>
                  </Field>
                  <div className="flex items-center gap-0.5">
                    <span className="text-xs text-muted">
                      Video {index + 1}
                    </span>
                    <span className="flex-1" />
                    <IconButton
                      label={`Move video ${index + 1} earlier`}
                      disabled={busy || index === 0}
                      onClick={() =>
                        setVideos(move(value.videos, index, index - 1))
                      }
                    >
                      <ArrowLeft className="size-4" />
                    </IconButton>
                    <IconButton
                      label={`Move video ${index + 1} later`}
                      disabled={busy || index === value.videos.length - 1}
                      onClick={() =>
                        setVideos(move(value.videos, index, index + 1))
                      }
                    >
                      <ArrowRight className="size-4" />
                    </IconButton>
                    <IconButton
                      label={`Remove video ${index + 1}`}
                      tone="danger"
                      disabled={busy}
                      onClick={() =>
                        setVideos(value.videos.filter((_, i) => i !== index))
                      }
                    >
                      <Trash2 className="size-4" />
                    </IconButton>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-line py-8 text-sm text-muted">
            <Film className="size-4" /> No videos yet. MP4 or WebM, up to{" "}
            {MEDIA_LIMITS.videoMb} MB each.
          </p>
        )}
      </section>
    </div>
  );
}

/** Drag-and-drop or click to upload screenshots and videos, with progress. */
function Dropzone({
  media,
  upload,
  disabled,
  onFiles,
}: {
  media: Media;
  upload: Upload | null;
  disabled: boolean;
  onFiles: (files: File[]) => void;
}) {
  const picker = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const full =
    media.images.length >= MEDIA_LIMITS.images &&
    media.videos.length >= MEDIA_LIMITS.videos;

  if (upload) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-line bg-white p-5"
      >
        <div className="mb-2 flex items-center justify-between gap-3 text-sm">
          <span className="min-w-0 truncate text-ink">
            Uploading {upload.index} of {upload.total}:{" "}
            <span className="font-medium">{upload.name}</span>
          </span>
          <span className="font-mono text-xs text-muted tabular-nums">
            {upload.progress}%
          </span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-paper">
          <div
            className="h-full rounded-full bg-accent transition-[width]"
            style={{ width: `${upload.progress}%` }}
          />
        </div>
      </div>
    );
  }

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setOver(false);
    if (disabled) return;
    const files = Array.from(event.dataTransfer.files ?? []);
    if (files.length) onFiles(files);
  };

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        if (!disabled) setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={onDrop}
      className={cn(
        "flex flex-col items-center gap-3 rounded-2xl border-2 border-dashed px-6 py-7 text-center transition-colors",
        over
          ? "border-accent bg-accent-soft"
          : "border-line-strong bg-paper/50",
      )}
    >
      <span className="flex size-10 items-center justify-center rounded-full bg-accent-soft text-accent-ink">
        <Upload className="size-5" />
      </span>
      <div>
        <p className="text-sm font-medium text-ink">
          Drop screenshots and videos here
        </p>
        <p className="mt-0.5 text-xs text-muted">
          JPG, PNG, WebP or GIF up to {MEDIA_LIMITS.imageMb} MB · MP4 or WebM up
          to {MEDIA_LIMITS.videoMb} MB · room for{" "}
          {MEDIA_LIMITS.images - media.images.length} screenshots and{" "}
          {MEDIA_LIMITS.videos - media.videos.length} videos
        </p>
      </div>
      <Button
        variant="secondary"
        size="sm"
        disabled={disabled || full}
        onClick={() => picker.current?.click()}
      >
        Choose files
      </Button>
      <input
        ref={picker}
        type="file"
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-label="Upload screenshots and videos"
        accept={[...IMAGE_TYPES, ...VIDEO_TYPES].join(",")}
        onChange={(event) => {
          const files = Array.from(event.target.files ?? []);
          event.target.value = "";
          onFiles(files);
        }}
      />
    </div>
  );
}
