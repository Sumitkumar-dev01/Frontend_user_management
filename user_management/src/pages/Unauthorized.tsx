import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";

export default function Unauthorized() {
    return (
        <AuthLayout title="Access denied" description="Your account doesn’t have permission to open this page.">
            <Link to="/" className="button primary">Back to home</Link>
        </AuthLayout>
    );
}
