import { useState } from "react";
import type { FormEvent } from "react";
import { Link } from "react-router-dom";
import AuthLayout from "../components/AuthLayout";
import { passwordRequestError, requestPasswordReset } from "../feature/auth/passwordApi";

export default function ForgotPassword() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setLoading(true);
        setError("");
        setMessage("");
        try {
            setMessage(await requestPasswordReset(email.trim()));
        } catch (error) {
            setError(passwordRequestError(error, "Unable to request a reset link. Try again."));
        } finally {
            setLoading(false);
        }
    }

    return (
        <AuthLayout title="Forgot password?" description="Enter your account email to request a password reset link.">
            <form onSubmit={handleSubmit} className="auth-form">
                <div className="field">
                    <label htmlFor="reset-email">Email address</label>
                    <input id="reset-email" type="email" autoComplete="email" placeholder="you@example.com"
                        required value={email} onChange={event => setEmail(event.target.value)} />
                </div>
                {message && <p role="status" className="feedback success">{message}</p>}
                {error && <p role="alert" className="feedback error">{error}</p>}
                <button type="submit" className="button primary" disabled={loading}>
                    {loading ? "Requesting link…" : "Send reset link"}
                </button>
            </form>
            <p className="auth-footer"><Link to="/login">Back to sign in</Link></p>
        </AuthLayout>
    );
}
