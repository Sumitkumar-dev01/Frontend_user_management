import {
    useAppDispatch,
    useAppSelector
} from "../app/hooks";

import { logoutUser } from "../feature/auth/authslice";

function Navbar() {

    const dispatch = useAppDispatch();

    const { user, loading, error } = useAppSelector(
        (state) => state.auth
    );

    const handleLogout = () => {
        dispatch(logoutUser());
    };

    return (
        <nav className="bg-gray-900 text-white p-4">

            <div className="flex justify-between items-center">

                <div>
                    <h1 className="text-xl font-bold">
                        User Management System
                    </h1>

                    <p className="text-sm text-gray-300">
                        {user?.email} | {user?.role}
                    </p>
                </div>

                <button
                    onClick={handleLogout}
                    disabled={loading}
                    className="bg-red-600 px-4 py-2 rounded disabled:opacity-50"
                >
                    {loading ? "Logging out..." : "Logout"}
                </button>

            </div>

            {error && (
                <p className="mt-2 text-red-300">{error}</p>
            )}

        </nav>
    );
}

export default Navbar;