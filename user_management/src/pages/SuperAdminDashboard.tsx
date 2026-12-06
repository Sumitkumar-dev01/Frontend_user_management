import Navbar from "../components/Navbar";

function SuperAdminDashboard() {
    return (
        <div className="min-h-screen bg-gray-100">

            <Navbar />

            <div className="p-8">

                <h1 className="text-3xl font-bold">
                    Super Admin Dashboard
                </h1>

                <p className="mt-3 text-gray-600">
                    Manage all administrators.
                </p>

            </div>

        </div>
    );
}

export default SuperAdminDashboard;