import type { ReactNode } from "react";

export default function AuthLayout({ title, description, children }: {
    title: string;
    description: string;
    children: ReactNode;
}) {
    return (
        <main className="auth-layout">
            <div className="auth-brand-panel">
                <div className="brand"><span className="brand-mark" aria-hidden="true">U</span> User Management</div>
                <div className="auth-pattern" aria-hidden="true"><span /><span /><span /></div>
            </div>
            <div className="auth-content">
                <div className="auth-card">
                    <h1>{title}</h1>
                    <p className="auth-description">{description}</p>
                    {children}
                </div>
            </div>
        </main>
    );
}
