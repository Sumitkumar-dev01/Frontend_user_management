import { useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import {useAppDispatch,useAppSelector} from "./app/hooks";
import { getMe } from "./feature/auth/authSlice";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Home from "./pages/Home";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import UserDashboard from "./pages/UserDashboard";
import Unauthorized from "./pages/Unauthorized";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {

    const dispatch = useAppDispatch();
    const { pathname } = useLocation();
    const isPublicEntry = pathname === "/" || /^\/(forgot-password|reset-password)\/?$/i.test(pathname);

    const {user,isAuthenticated,isInitialized} = useAppSelector((state) => state.auth);

    useEffect(() => {
        if (!isPublicEntry) dispatch(getMe());
    }, [dispatch, isPublicEntry]);

    if (!isInitialized && !isPublicEntry) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                Checking authentication...
            </div>
        );
    }

    const getDashboardPath = () => {

        switch (user?.role) {

            case "SUPER_ADMIN":
                return "/super-admin";

            case "ADMIN":
                return "/admin";

            case "USER":
                return "/user";

            default:
                return "/unauthorized";
        }
    };

    return (
        <Routes>

            <Route path="/" element={<Home />} />

            {/* Registration Route */}
<Route
    path="/register"
    element={
        isAuthenticated
            ? <Navigate to={getDashboardPath()} replace />
            : <Register />
    }
/>

            {/* Login Route */}
            <Route
                path="/login"
                element={
                    isAuthenticated
                        ? <Navigate to={getDashboardPath()} replace />
                        : <Login />
                }
            />

            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Super Admin Route */}
            <Route
                path="/super-admin"
                element={
                    <ProtectedRoute allowedRoles={["SUPER_ADMIN"]}>
                        <SuperAdminDashboard />
                    </ProtectedRoute>
                }
            />

            {/* Admin Route */}
            <Route
                path="/admin"
                element={
                    <ProtectedRoute allowedRoles={["ADMIN"]}>
                        <AdminDashboard />
                    </ProtectedRoute>
                }
            />

            {/* User Route */}
            <Route
                path="/user"
                element={
                    <ProtectedRoute allowedRoles={["USER"]}>
                        <UserDashboard />
                    </ProtectedRoute>
                }
            />

            {/* Unauthorized Route */}
            <Route
                path="/unauthorized"
                element={<Unauthorized />}
            />

            {/* Unknown Routes */}
            <Route
                path="*"
                element={<Navigate to="/" replace />}
            />

        </Routes>
    );
}

export default App;