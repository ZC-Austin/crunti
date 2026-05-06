import { useParams } from "react-router-dom";

export default function EditorPage() {
    const { id } = useParams<{ id: string }>();
    const isNew = id === "new";

    return (
        <>
            <div className="page-header">
                <h1 className="page-title">
                    {isNew ? "새 프로젝트" : "프로젝트 편집"}
                </h1>
            </div>

            <div className="card">
                <p style={{ color: "var(--color-text-secondary)" }}>
                    대본 에디터가 Phase 1에서 구현됩니다.
                </p>
                <p style={{ color: "var(--color-text-secondary)", marginTop: 8 }}>
                    프로젝트 ID: {id}
                </p>
            </div>
        </>
    );
}
