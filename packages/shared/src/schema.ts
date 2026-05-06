import { z } from "zod";
import { Genre, JobStep } from "./constants.js";

// ─── Project Schemas ─────────────────────────────────
export const createProjectSchema = z.object({
  title: z.string().min(1, "제목을 입력해주세요").max(200),
  genre: z.enum([
    Genre.PRAYER,
    Genre.DRAMA,
    Genre.NEWS,
    Genre.EDUCATION,
    Genre.REVIEW,
    Genre.CUSTOM,
  ]),
  script: z.string().min(1, "대본을 입력해주세요").max(50000),
  templateId: z.string().uuid().optional(),
});

export type CreateProjectInput = z.infer<typeof createProjectSchema>;

export const updateProjectSchema = z.object({
  title: z.string().min(1).max(200).optional(),
  script: z.string().min(1).max(50000).optional(),
  genre: z
    .enum([
      Genre.PRAYER,
      Genre.DRAMA,
      Genre.NEWS,
      Genre.EDUCATION,
      Genre.REVIEW,
      Genre.CUSTOM,
    ])
    .optional(),
});

export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;

// ─── Job Schemas ─────────────────────────────────────
export const startJobSchema = z.object({
  projectId: z.string().uuid(),
  step: z
    .enum([
      JobStep.TTS,
      JobStep.IMAGE,
      JobStep.SYNC,
      JobStep.RENDER,
      JobStep.THUMBNAIL,
      JobStep.SEO,
    ])
    .optional(),
});

export type StartJobInput = z.infer<typeof startJobSchema>;

// ─── Pagination ──────────────────────────────────────
export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(10),
});

export type PaginationInput = z.infer<typeof paginationSchema>;
