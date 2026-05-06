import { useEffect } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export default function AuthCallbackPage() {
    const { provider } = useParams<{ provider: string }>();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { login } = useAuth();

    useEffect(() => {
        const code = searchParams.get("code");
        if (!code || !provider) {
            navigate("/login");
            return;
        }

        login(provider as "kakao" | "google", code)
            .then(() => navigate("/"))
            .catch(() => navigate("/login"));
    }, [provider, searchParams, login, navigate]);

    return (
        <div className="login-page">
            <div className="login-card">
                <p>로그인 처리 중...</p>
            </div>
        </div>
    );
}
