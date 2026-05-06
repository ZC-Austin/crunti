import { Routes, Route, Navigate, NavLink } from "react-router-dom";
import { AuthProvider, useAuth } from "./hooks/useAuth";
import LoginPage from "./pages/LoginPage";
import AuthCallbackPage from "./pages/AuthCallbackPage";
import DashboardPage from "./pages/DashboardPage";
import EditorPage from "./pages/EditorPage";

function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          CRUNTI <span>크런티</span>
        </div>

        <NavLink
          to="/"
          end
          className={({ isActive }) =>
            `nav-link ${isActive ? "active" : ""}`
          }
        >
          📋 대시보드
        </NavLink>

        <NavLink
          to="/editor/new"
          className={({ isActive }) =>
            `nav-link ${isActive ? "active" : ""}`
          }
        >
          ✏️ 새 프로젝트
        </NavLink>

        <div style={{ flex: 1 }} />

        {user && (
          <div style={{ padding: "12px", fontSize: 13 }}>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{user.name}</div>
            <div style={{ color: "var(--color-text-secondary)", marginBottom: 8 }}>
              {user.plan === "free" ? "Free" : "Pro"} · {user.monthlyUsage}/3
            </div>
            <button
              className="btn btn-secondary"
              style={{ width: "100%", fontSize: 13, padding: "8px 12px" }}
              onClick={logout}
            >
              로그아웃
            </button>
          </div>
        )}
      </aside>

      <main className="main-content">{children}</main>
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="login-page">
        <p>로딩 중...</p>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;

  return <AppLayout>{children}</AppLayout>;
}

export default function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public */}
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/auth/:provider/callback"
          element={<AuthCallbackPage />}
        />

        {/* Protected */}
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/editor/:id"
          element={
            <ProtectedRoute>
              <EditorPage />
            </ProtectedRoute>
          }
        />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}
