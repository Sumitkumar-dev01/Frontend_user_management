import { Link } from "react-router-dom";

function Unauthorized() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center">

            <h1 className="text-6xl font-bold text-red-600">
                403
            </h1>

            <h2 className="text-2xl font-bold mt-4">
                Access Denied
            </h2>

            <p className="text-gray-600 mt-2">
                You do not have permission to access this page.
            </p>

            <Link
                to="/"
                className="mt-5 bg-blue-600 text-white px-5 py-2 rounded"
            >
                Go to Dashboard
            </Link>

        </div>
    );
}

export default Unauthorized;