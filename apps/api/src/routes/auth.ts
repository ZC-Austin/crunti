import { Router, type Request, type Response } from "express";
import { prisma } from "../db/client.js";
import { signAccessToken, signRefreshToken } from "../lib/jwt.js";

const router = Router();

// ─── Kakao OAuth ─────────────────────────────────────

interface KakaoTokenResponse {
  access_token: string;
}

interface KakaoUserResponse {
  id: number;
  kakao_account?: {
    email?: string;
    profile?: { nickname?: string };
  };
}

router.post("/kakao", async (req: Request, res: Response) => {
  try {
    const { code } = req.body as { code: string };

    // 1. 인가 코드로 액세스 토큰 요청
    const tokenRes = await fetch("https://kauth.kakao.com/oauth/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        client_id: process.env.KAKAO_CLIENT_ID || "",
        client_secret: process.env.KAKAO_CLIENT_SECRET || "",
        redirect_uri: process.env.KAKAO_REDIRECT_URI || "",
        code,
      }),
    });

    const tokenData = (await tokenRes.json()) as KakaoTokenResponse;

    // 2. 사용자 정보 요청
    const userRes = await fetch("https://kapi.kakao.com/v2/user/me", {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    const kakaoUser = (await userRes.json()) as KakaoUserResponse;

    const email =
      kakaoUser.kakao_account?.email || `kakao_${kakaoUser.id}@crunti.app`;
    const name = kakaoUser.kakao_account?.profile?.nickname || "크런티 유저";

    // 3. DB에서 사용자 찾거나 생성
    const user = await prisma.user.upsert({
      where: {
        provider_providerId: {
          provider: "kakao",
          providerId: String(kakaoUser.id),
        },
      },
      update: { email, name },
      create: {
        email,
        name,
        provider: "kakao",
        providerId: String(kakaoUser.id),
      },
    });

    // 4. JWT 발급
    const payload = { userId: user.id, email: user.email };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          plan: user.plan,
          monthlyUsage: user.monthlyUsage,
        },
        tokens: { accessToken, refreshToken },
      },
    });
  } catch (error) {
    console.error("Kakao auth error:", error);
    res.status(500).json({ success: false, error: "카카오 로그인에 실패했습니다" });
  }
});

// ─── Google OAuth ────────────────────────────────────

interface GoogleTokenResponse {
  access_token: string;
}

interface GoogleUserResponse {
  sub: string;
  email: string;
  name: string;
}

router.post("/google", async (req: Request, res: Response) => {
  try {
    const { code } = req.body as { code: string };

    // 1. 인가 코드로 액세스 토큰 요청
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "authorization_code",
        client_id: process.env.GOOGLE_CLIENT_ID || "",
        client_secret: process.env.GOOGLE_CLIENT_SECRET || "",
        redirect_uri: process.env.GOOGLE_REDIRECT_URI || "",
        code,
      }),
    });

    const tokenData = (await tokenRes.json()) as GoogleTokenResponse;

    // 2. 사용자 정보 요청
    const userRes = await fetch(
      "https://www.googleapis.com/oauth2/v3/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }
    );

    const googleUser = (await userRes.json()) as GoogleUserResponse;

    // 3. DB에서 사용자 찾거나 생성
    const user = await prisma.user.upsert({
      where: {
        provider_providerId: {
          provider: "google",
          providerId: googleUser.sub,
        },
      },
      update: { email: googleUser.email, name: googleUser.name },
      create: {
        email: googleUser.email,
        name: googleUser.name,
        provider: "google",
        providerId: googleUser.sub,
      },
    });

    // 4. JWT 발급
    const payload = { userId: user.id, email: user.email };
    const accessToken = signAccessToken(payload);
    const refreshToken = signRefreshToken(payload);

    res.json({
      success: true,
      data: {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          plan: user.plan,
          monthlyUsage: user.monthlyUsage,
        },
        tokens: { accessToken, refreshToken },
      },
    });
  } catch (error) {
    console.error("Google auth error:", error);
    res.status(500).json({ success: false, error: "구글 로그인에 실패했습니다" });
  }
});

// ─── Token Refresh ───────────────────────────────────

router.post("/refresh", async (req: Request, res: Response) => {
  try {
    const { refreshToken } = req.body as { refreshToken: string };
    const { verifyToken } = await import("../lib/jwt.js");
    const payload = verifyToken(refreshToken);

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user) {
      res.status(401).json({ success: false, error: "사용자를 찾을 수 없습니다" });
      return;
    }

    const newPayload = { userId: user.id, email: user.email };
    const newAccessToken = signAccessToken(newPayload);

    res.json({
      success: true,
      data: { accessToken: newAccessToken },
    });
  } catch {
    res.status(401).json({ success: false, error: "리프레시 토큰이 유효하지 않습니다" });
  }
});

// ─── Get Current User ────────────────────────────────

router.get("/me", async (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith("Bearer ")) {
    res.status(401).json({ success: false, error: "인증이 필요합니다" });
    return;
  }

  try {
    const { verifyToken } = await import("../lib/jwt.js");
    const payload = verifyToken(authHeader.slice(7));

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        email: true,
        name: true,
        plan: true,
        monthlyUsage: true,
        createdAt: true,
      },
    });

    if (!user) {
      res.status(404).json({ success: false, error: "사용자를 찾을 수 없습니다" });
      return;
    }

    res.json({ success: true, data: user });
  } catch {
    res.status(401).json({ success: false, error: "토큰이 유효하지 않습니다" });
  }
});

export default router;
