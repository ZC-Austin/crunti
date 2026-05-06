import {
    createContext,
    useContext,
    useState,
    useEffect,
    type ReactNode,
} from "react";
import { api, setTokens, clearTokens } from "../lib/api";

interface AuthUser {
    id: string;
    email: string;
    name: string;
    plan: string;
    monthlyUsage: number;
}

interface AuthContextType {
    user: AuthUser | null;
    loading: boolean;
    login: (provider: "kakao" | "google", code: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [loading, setLoading] = useState(true);

    // 앱 시작 시 저장된 토큰으로 사용자 정보 복원
    useEffect(() => {
        const token = localStorage.getItem("accessToken");
        if (!token) {
            setLoading(false);
            return;
        }

        api<{ success: boolean; data: AuthUser }>("/auth/me")
            .then((res) => setUser(res.data))
            .catch(() => clearTokens())
            .finally(() => setLoading(false));
    }, []);

    const login = async (provider: "kakao" | "google", code: string) => {
        const res = await api<{
            success: boolean;
            data: {
                user: AuthUser;
                tokens: { accessToken: string; refreshToken: string };
            };
        }>(`/auth/${provider}`, {
            method: "POST",
            body: JSON.stringify({ code }),
        });

        setTokens(res.data.tokens.accessToken, res.data.tokens.refreshToken);
        setUser(res.data.user);
    };

    const logout = () => {
        clearTokens();
        setUser(null);
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
}
