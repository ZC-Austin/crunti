import type {
  Genre,
  ProjectStatus,
  JobStep,
  JobStatus,
  AssetType,
  AuthProvider,
  Plan,
} from "./constants.js";

// ─── User ────────────────────────────────────────────
export interface User {
  id: string;
  email: string;
  name: string;
  provider: AuthProvider;
  providerId: string;
  plan: Plan;
  monthlyUsage: number;
  createdAt: string;
  updatedAt: string;
}

// ─── Scene ───────────────────────────────────────────
export interface Scene {
  index: number;
  text: string;
  imagePrompt: string;
}

// ─── SEO Metadata ────────────────────────────────────
export interface SeoMetadata {
  title: string;
  description: string;
  tags: string[];
  hashtags: string[];
}

// ─── Project ─────────────────────────────────────────
export interface Project {
  id: string;
  userId: string;
  title: string;
  genre: Genre;
  script: string;
  scenes: Scene[];
  status: ProjectStatus;
  outputUrl: string | null;
  thumbnailUrl: string | null;
  seoMetadata: SeoMetadata | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Job ─────────────────────────────────────────────
export interface Job {
  id: string;
  projectId: string;
  step: JobStep;
  status: JobStatus;
  progress: number;
  error: string | null;
  result: Record<string, unknown> | null;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
}

// ─── Asset ───────────────────────────────────────────
export interface Asset {
  id: string;
  projectId: string;
  type: AssetType;
  sceneIndex: number;
  url: string;
  durationMs: number | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

// ─── Template ────────────────────────────────────────
export interface TemplateConfig {
  transition: string;
  fontFamily: string;
  bgmUrl: string | null;
  layout: string;
  fps: number;
  width: number;
  height: number;
}

export interface Template {
  id: string;
  name: string;
  genre: Genre;
  config: TemplateConfig;
  previewUrl: string;
  isActive: boolean;
  createdAt: string;
}

// ─── API Responses ───────────────────────────────────
export interface ApiResponse<T> {
  success: boolean;
  data: T;
}

export interface ApiError {
  success: false;
  error: string;
  code?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

// ─── Auth ────────────────────────────────────────────
export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthUser {
  user: User;
  tokens: AuthTokens;
}
