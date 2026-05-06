import { Router, type Request, type Response } from "express";
import { prisma } from "../db/client.js";
import { authMiddleware } from "./middleware.js";
import { startJobSchema } from "@crunti/shared";

const router = Router();

router.use(authMiddleware);

// ─── 영상 생성 시작 (파이프라인 킥오프) ──────────────
router.post("/start", async (req: Request, res: Response) => {
  try {
    const input = startJobSchema.parse(req.body);

    // 프로젝트 소유권 확인
    const project = await prisma.project.findFirst({
      where: { id: input.projectId, userId: req.user!.userId },
    });

    if (!project) {
      res.status(404).json({ success: false, error: "프로젝트를 찾을 수 없습니다" });
      return;
    }

    if (project.status === "processing") {
      res.status(409).json({ success: false, error: "이미 처리 중인 프로젝트입니다" });
      return;
    }

    // 무료 플랜 사용량 체크 + 증가
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
    });

    if (user?.plan === "free" && user.monthlyUsage >= 3) {
      res.status(403).json({
        success: false,
        error: "무료 플랜의 월 생성 한도(3회)를 초과했습니다",
        code: "USAGE_LIMIT_EXCEEDED",
      });
      return;
    }

    // 트랜잭션: 프로젝트 상태 업데이트 + 첫 번째 잡 생성 + 사용량 증가
    const firstStep = input.step || "tts";

    const [, job] = await prisma.$transaction([
      prisma.project.update({
        where: { id: project.id },
        data: { status: "processing" },
      }),
      prisma.job.create({
        data: {
          projectId: project.id,
          step: firstStep,
          status: "pending",
        },
      }),
      prisma.user.update({
        where: { id: req.user!.userId },
        data: { monthlyUsage: { increment: 1 } },
      }),
    ]);

    // TODO: BullMQ에 잡 추가 (Phase 1에서 구현)
    // await videoQueue.add(firstStep, { jobId: job.id, projectId: project.id });

    res.status(201).json({ success: true, data: job });
  } catch (error) {
    console.error("Start job error:", error);
    res.status(500).json({ success: false, error: "영상 생성 시작 실패" });
  }
});

// ─── 프로젝트의 잡 목록 조회 ─────────────────────────
router.get("/project/:projectId", async (req: Request, res: Response) => {
  try {
    // 프로젝트 소유권 확인
    const project = await prisma.project.findFirst({
      where: { id: req.params.projectId, userId: req.user!.userId },
    });

    if (!project) {
      res.status(404).json({ success: false, error: "프로젝트를 찾을 수 없습니다" });
      return;
    }

    const jobs = await prisma.job.findMany({
      where: { projectId: req.params.projectId },
      orderBy: { createdAt: "asc" },
    });

    res.json({ success: true, data: jobs });
  } catch (error) {
    console.error("List jobs error:", error);
    res.status(500).json({ success: false, error: "잡 목록 조회 실패" });
  }
});

export default router;
