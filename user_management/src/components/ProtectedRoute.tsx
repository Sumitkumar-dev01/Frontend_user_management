import SessionShimmer from "./SessionShimmer";
import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";
import { useAppSelector } from "../app/hooks";

type Role = "SUPER_ADMIN" | "ADMIN" | "USER";

interface ProtectedRouteProps {
    children: ReactNode;
    allowedRoles: Role[];
}

function ProtectedRoute({
    children,
    allowedRoles
}: ProtectedRouteProps) {

    const {
        user,
        isAuthenticated,
        isInitialized
    } = useAppSelector((state) => state.auth);

    if (!isInitialized) {
        return <SessionShimmer />;
    }

    if (!isAuthenticated || !user) {
        return <Navigate to="/login" replace />;
    }

    if (!allowedRoles.includes(user.role)) {
        return <Navigate to="/unauthorized" replace />;
    }

    return <>{children}</>;
}

export default ProtectedRoute;