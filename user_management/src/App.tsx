import { useEffect } from "react";
import {Routes,Route,Navigate} from "react-router-dom";
import {useAppDispatch,useAppSelector} from "./app/hooks";
import { getMe } from "./feature/auth/authSlice";
import Register from "./pages/Register";
import Login from "./pages/Login";
import SuperAdminDashboard from "./pages/SuperAdminDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import UserDashboard from "./pages/UserDashboard";
import Unauthorized from "./pages/Unauthorized";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {

    const dispatch = useAppDispatch();

    const {user,isAuthenticated,isInitialized} = useAppSelector((state) => state.auth);

    useEffect(() => {
        dispatch(getMe());
    }, [dispatch]);

    if (!isInitialized) {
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

            {/* Default Route */}
            <Route
                path="/"
                element={
                    <Navigate
                        to={
                            isAuthenticated
                                ? getDashboardPath()
                                : "/login"
                        }
                        replace
                    />
                }
            />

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