import { NavLink, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { logoutUser } from "../feature/auth/authSlice";

const roleLabels = { SUPER_ADMIN: "Super admin", ADMIN: "Admin", USER: "User" };

export default function Navbar() {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { user, loading, error } = useAppSelector(state => state.auth);
    const route = user?.role === "SUPER_ADMIN"
        ? { path: "/super-admin", label: "Administrators" }
        : user?.role === "ADMIN"
            ? { path: "/admin", label: "Users" }
            : { path: "/user", label: "My account" };

    async function handleLogout() {
        const result = await dispatch(logoutUser());
        if (logoutUser.fulfilled.match(result)) navigate("/login", { replace: true });
    }

    return (
        <aside className="workspace-nav">
            <NavLink to={route.path} className="brand">
                <span className="brand-mark" aria-hidden="true">U</span>
                <span>User Management</span>
            </NavLink>
            <nav aria-label="Workspace navigation">
                <NavLink to={route.path} end className="workspace-nav-link">{route.label}</NavLink>
                {(user?.role === "SUPER_ADMIN" || user?.role === "ADMIN") && (
                    <NavLink to={route.path + "/activity"} className="workspace-nav-link">Activity log</NavLink>
                )}
                {(user?.role === "ADMIN" || user?.role === "USER") && (
                    <NavLink to="/profile" className="workspace-nav-link">My profile</NavLink>
                )}
            </nav>
            <div className="workspace-profile">
                <div className="avatar" aria-hidden="true">{(user?.name || user?.email || "U").charAt(0).toUpperCase()}</div>
                <div className="workspace-profile-text">
                    <span>{user?.role ? roleLabels[user.role] : "Account"}</span>
                    <span title={user?.email}>{user?.email}</span>
                </div>
            </div>
            <button type="button" onClick={handleLogout} disabled={loading} className="button nav-logout">
                {loading ? "Signing out…" : "Sign out"}
            </button>
            {error && <p role="alert" className="nav-error">{error}</p>}
        </aside>
    );
}
