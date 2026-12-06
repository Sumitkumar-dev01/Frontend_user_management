import Navbar from "../components/Navbar";
import { useAppSelector } from "../app/hooks";

function UserDashboard() {

    const { user } = useAppSelector(
        (state) => state.auth
    );

    return (
        <div className="min-h-screen bg-gray-100">

            <Navbar />

            <div className="p-8">

                <h1 className="text-3xl font-bold mb-5">
                    User Dashboard
                </h1>

                <div className="bg-white p-6 rounded shadow">

                    <p>User ID: {user?.id}</p>

                    <p>Email: {user?.email}</p>

                    <p>Role: {user?.role}</p>

                </div>

            </div>

        </div>
    );
}

export default UserDashboard;