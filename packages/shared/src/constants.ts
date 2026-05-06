// ─── Genre ───────────────────────────────────────────
export const Genre = {
  PRAYER: "prayer",
  DRAMA: "drama",
  NEWS: "news",
  EDUCATION: "education",
  REVIEW: "review",
  CUSTOM: "custom",
} as const;

export type Genre = (typeof Genre)[keyof typeof Genre];

export const GenreLabel: Record<Genre, string> = {
  prayer: "기도/설교",
  drama: "드라마",
  news: "뉴스",
  education: "교육",
  review: "리뷰",
  custom: "커스텀",
};

// ─── Project Status ──────────────────────────────────
export const ProjectStatus = {
  DRAFT: "draft",
  PROCESSING: "processing",
  COMPLETED: "completed",
  FAILED: "failed",
} as const;

export type ProjectStatus = (typeof ProjectStatus)[keyof typeof ProjectStatus];

// ─── Job Step ────────────────────────────────────────
export const JobStep = {
  TTS: "tts",
  IMAGE: "image",
  SYNC: "sync",
  RENDER: "render",
  THUMBNAIL: "thumbnail",
  SEO: "seo",
} as const;

export type JobStep = (typeof JobStep)[keyof typeof JobStep];

/** 잡 실행 순서 — BullMQ 체인에서 다음 단계를 결정할 때 사용 */
export const JOB_STEP_ORDER: JobStep[] = [
  "tts",
  "image",
  "sync",
  "render",
  "thumbnail",
  "seo",
];

// ─── Job Status ──────────────────────────────────────
export const JobStatus = {
  PENDING: "pending",
  RUNNING: "running",
  COMPLETED: "completed",
  FAILED: "failed",
} as const;

export type JobStatus = (typeof JobStatus)[keyof typeof JobStatus];

// ─── Asset Type ──────────────────────────────────────
export const AssetType = {
  AUDIO: "audio",
  IMAGE: "image",
  VIDEO: "video",
} as const;

export type AssetType = (typeof AssetType)[keyof typeof AssetType];

// ─── Auth Provider ───────────────────────────────────
export const AuthProvider = {
  KAKAO: "kakao",
  GOOGLE: "google",
} as const;

export type AuthProvider = (typeof AuthProvider)[keyof typeof AuthProvider];

// ─── Plan ────────────────────────────────────────────
export const Plan = {
  FREE: "free",
  PRO: "pro",
} as const;

export type Plan = (typeof Plan)[keyof typeof Plan];

// ─── Limits ──────────────────────────────────────────
export const FREE_MONTHLY_LIMIT = 3;
