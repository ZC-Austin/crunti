import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { api } from "../lib/api";
import { GenreLabel, type ProjectStatus } from "@crunti/shared";

interface ProjectItem {
    id: string;
    title: string;
    genre: string;
    status: ProjectStatus;
    thumbnailUrl: string | null;
    createdAt: string;
}

export default function DashboardPage() {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [projects, setProjects] = useState<ProjectItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api<{ success: boolean; data: ProjectItem[] }>("/projects")
            .then((res) => setProjects(res.data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    const statusBadge = (status: ProjectStatus) => {
        const labels: Record<string, string> = {
            draft: "임시저장",
            processing: "생성 중",
            completed: "완료",
            failed: "실패",
        };
        return <span className={`badge badge-${status}`}>{labels[status]}</span>;
    };

    return (
        <>
            <div className="page-header">
                <h1 className="page-title">내 프로젝트</h1>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <span
                        style={{ fontSize: 13, color: "var(--color-text-secondary)" }}
                    >
                        이번 달 {user?.monthlyUsage || 0}/3 사용
                    </span>
                    <button
                        className="btn btn-primary"
                        onClick={() => navigate("/editor/new")}
                    >
                        + 새 프로젝트
                    </button>
                </div>
            </div>

            {loading ? (
                <p style={{ color: "var(--color-text-secondary)" }}>불러오는 중...</p>
            ) : projects.length === 0 ? (
                <div className="empty-state">
                    <h3>아직 프로젝트가 없어요</h3>
                    <p>대본을 넣으면 영상이 뚝딱 만들어집니다</p>
                    <button
                        className="btn btn-primary"
                        onClick={() => navigate("/editor/new")}
                    >
                        첫 프로젝트 시작하기
                    </button>
                </div>
            ) : (
                <div className="project-grid">
                    {projects.map((p) => (
                        <div
                            key={p.id}
                            className="project-card"
                            onClick={() => navigate(`/editor/${p.id}`)}
                        >
                            <div className="project-card-title">{p.title}</div>
                            <div className="project-card-meta">
                                <span>
                                    {GenreLabel[p.genre as keyof typeof GenreLabel] || p.genre}
                                </span>
                                {statusBadge(p.status)}
                                <span>
                                    {new Date(p.createdAt).toLocaleDateString("ko-KR")}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </>
    );
}
