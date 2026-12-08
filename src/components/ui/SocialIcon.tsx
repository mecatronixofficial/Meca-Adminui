import type { SVGProps } from "react";
import { socialPlatform } from "../../lib/socials";
import type { SocialPlatform } from "../../lib/types";

export function SocialIcon({ platform, ...props }: { platform: SocialPlatform } & SVGProps<SVGSVGElement>) {
  const icon = socialPlatform(platform);
  if (!icon) return null;
  return (
    <svg viewBox={icon.viewBox} fill="currentColor" aria-hidden="true" {...props}>
      <path d={icon.path} />
    </svg>
  );
}
