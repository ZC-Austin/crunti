import { Router, type Request, type Response } from "express";
import { prisma } from "../db/client.js";
import { authMiddleware } from "./middleware.js";
import {
  createProjectSchema,
  updateProjectSchema,
  paginationSchema,
} from "@crunti/shared";

const router = Router();

// 모든 프로젝트 라우트에 인증 필수
router.use(authMiddleware);

// ─── 프로젝트 목록 조회 ──────────────────────────────
router.get("/", async (req: Request, res: Response) => {
  try {
    const { page, pageSize } = paginationSchema.parse(req.query);
    const userId = req.user!.userId;

    const [projects, total] = await Promise.all([
      prisma.project.findMany({
        where: { userId },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * pageSize,
        take: pageSize,
        select: {
          id: true,
          title: true,
          genre: true,
          status: true,
          thumbnailUrl: true,
          createdAt: true,
          updatedAt: true,
        },
      }),
      prisma.project.count({ where: { userId } }),
    ]);

    res.json({ success: true, data: projects, total, page, pageSize });
  } catch (error) {
    console.error("List projects error:", error);
    res.status(500).json({ success: false, error: "프로젝트 목록 조회 실패" });
  }
});

// ─── 프로젝트 상세 조회 ──────────────────────────────
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const project = await prisma.project.findFirst({
      where: { id: req.params.id, userId: req.user!.userId },
      include: {
        jobs: { orderBy: { createdAt: "desc" } },
        assets: { orderBy: { sceneIndex: "asc" } },
      },
    });

    if (!project) {
      res.status(404).json({ success: false, error: "프로젝트를 찾을 수 없습니다" });
      return;
    }

    res.json({ success: true, data: project });
  } catch (error) {
    console.error("Get project error:", error);
    res.status(500).json({ success: false, error: "프로젝트 조회 실패" });
  }
});

// ─── 프로젝트 생성 ───────────────────────────────────
router.post("/", async (req: Request, res: Response) => {
  try {
    const input = createProjectSchema.parse(req.body);
    const userId = req.user!.userId;

    // 무료 플랜 사용량 체크
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (user?.plan === "free" && user.monthlyUsage >= 3) {
      res.status(403).json({
        success: false,
        error: "무료 플랜의 월 생성 한도(3회)를 초과했습니다",
        code: "USAGE_LIMIT_EXCEEDED",
      });
      return;
    }

    const project = await prisma.project.create({
      data: {
        userId,
        title: input.title,
        genre: input.genre,
        script: input.script,
      },
    });

    res.status(201).json({ success: true, data: project });
  } catch (error) {
    if ((error as { name?: string }).name === "ZodError") {
      res.status(400).json({ success: false, error: "입력값이 유효하지 않습니다" });
      return;
    }
    console.error("Create project error:", error);
    res.status(500).json({ success: false, error: "프로젝트 생성 실패" });
  }
});

// ─── 프로젝트 수정 ───────────────────────────────────
router.patch("/:id", async (req: Request, res: Response) => {
  try {
    const input = updateProjectSchema.parse(req.body);

    const project = await prisma.project.updateMany({
      where: { id: req.params.id, userId: req.user!.userId },
      data: input,
    });

    if (project.count === 0) {
      res.status(404).json({ success: false, error: "프로젝트를 찾을 수 없습니다" });
      return;
    }

    const updated = await prisma.project.findUnique({
      where: { id: req.params.id },
    });

    res.json({ success: true, data: updated });
  } catch (error) {
    console.error("Update project error:", error);
    res.status(500).json({ success: false, error: "프로젝트 수정 실패" });
  }
});

// ─── 프로젝트 삭제 ───────────────────────────────────
router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const deleted = await prisma.project.deleteMany({
      where: { id: req.params.id, userId: req.user!.userId },
    });

    if (deleted.count === 0) {
      res.status(404).json({ success: false, error: "프로젝트를 찾을 수 없습니다" });
      return;
    }

    res.json({ success: true, data: { deleted: true } });
  } catch (error) {
    console.error("Delete project error:", error);
    res.status(500).json({ success: false, error: "프로젝트 삭제 실패" });
  }
});

// ─── 프로젝트 복제 ───────────────────────────────────
router.post("/:id/duplicate", async (req: Request, res: Response) => {
  try {
    const original = await prisma.project.findFirst({
      where: { id: req.params.id, userId: req.user!.userId },
    });

    if (!original) {
      res.status(404).json({ success: false, error: "프로젝트를 찾을 수 없습니다" });
      return;
    }

    const duplicate = await prisma.project.create({
      data: {
        userId: req.user!.userId,
        title: `${original.title} (복사본)`,
        genre: original.genre,
        script: original.script,
        scenes: original.scenes ?? [],
      },
    });

    res.status(201).json({ success: true, data: duplicate });
  } catch (error) {
    console.error("Duplicate project error:", error);
    res.status(500).json({ success: false, error: "프로젝트 복제 실패" });
  }
});

export default router;
