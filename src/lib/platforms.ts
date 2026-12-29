import type { Platform } from "@/lib/types";

const LABELS: Record<Platform, string> = {
  twitter: "X", instagram: "Instagram", facebook: "Facebook", linkedin: "LinkedIn",
  tiktok: "TikTok", youtube: "YouTube", reddit: "Reddit", news: "News",
};

export const platformLabel = (p: Platform) => LABELS[p];
