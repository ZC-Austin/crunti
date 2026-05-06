export default function LoginPage() {
    const KAKAO_CLIENT_ID = import.meta.env.VITE_KAKAO_CLIENT_ID || "";
    const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID || "";
    const REDIRECT_BASE = window.location.origin;

    const handleKakaoLogin = () => {
        const url = `https://kauth.kakao.com/oauth/authorize?client_id=${KAKAO_CLIENT_ID}&redirect_uri=${REDIRECT_BASE}/auth/kakao/callback&response_type=code`;
        window.location.href = url;
    };

    const handleGoogleLogin = () => {
        const url = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${GOOGLE_CLIENT_ID}&redirect_uri=${REDIRECT_BASE}/auth/google/callback&response_type=code&scope=email%20profile`;
        window.location.href = url;
    };

    return (
        <div className="login-page">
            <div className="login-card">
                <h1>CRUNTI</h1>
                <p className="subtitle">
                    대본 넣으면 영상이 뚝딱
                </p>

                <button className="login-btn login-btn-kakao" onClick={handleKakaoLogin}>
                    카카오로 시작하기
                </button>

                <button className="login-btn" onClick={handleGoogleLogin}>
                    Google로 시작하기
                </button>
            </div>
        </div>
    );
}
