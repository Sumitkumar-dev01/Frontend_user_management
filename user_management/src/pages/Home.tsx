import { Link } from "react-router-dom";

const roles = [
    { title: "Your account", description: "Sign in, view your details, or recover your password.", label: "User" },
    { title: "User management", description: "Create accounts, update details, and manage access.", label: "Admin" },
    { title: "Administrator access", description: "Create and manage administrator accounts.", label: "Super admin" }
];

export default function Home() {
    return (
        <div className="landing">
            <header className="landing-header">
                <Link to="/" className="brand" aria-label="User Management home">
                    <span className="brand-mark" aria-hidden="true">U</span>
                    <span>User Management</span>
                </Link>
                <nav aria-label="Account navigation">
                    <Link to="/login" className="button landing-secondary">Sign in</Link>
                </nav>
            </header>
            <main className="landing-main">
                <section className="landing-hero" aria-labelledby="landing-title">
                    <div className="landing-intro">
                        <h1 id="landing-title">A workspace for managing accounts</h1>
                        <p>Sign in to your account, or manage users and administrators from your dashboard.</p>
                        <div className="landing-actions">
                            <Link to="/login" className="button primary">Sign in <span aria-hidden="true">→</span></Link>
                            <Link to="/register" className="button landing-secondary">Create an account</Link>
                        </div>
                    </div>
                    <section className="landing-roles" aria-labelledby="landing-roles-title">
                        <h2 id="landing-roles-title">Workspaces by role</h2>
                        <ul>
                            {roles.map(role => (
                                <li key={role.label}>
                                    <span className="landing-role-label">{role.label}</span>
                                    <h3>{role.title}</h3>
                                    <p>{role.description}</p>
                                </li>
                            ))}
                        </ul>
                    </section>
                </section>
            </main>
        </div>
    );
}
