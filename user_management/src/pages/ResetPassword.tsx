import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAppDispatch } from "../app/hooks";
import AuthLayout from "../components/AuthLayout";
import PasswordField from "../components/PasswordField";
import { clearAuth } from "../feature/auth/authSlice";
import { passwordRequestError, resetPassword } from "../feature/auth/passwordApi";

export default function ResetPassword() {
    const { hash } = useLocation();
    const navigate = useNavigate();
    const dispatch = useAppDispatch();
    const token = new URLSearchParams(hash.slice(1)).get("token") ?? "";
    const hasToken = /^[A-Za-z0-9_-]{43}$/.test(token);
    const [password, setPassword] = useState("");
    const [confirmation, setConfirmation] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!hasToken || loading) return;
        if (password !== confirmation) {
            setError("Passwords must match.");
            return;
        }

        setLoading(true);
        setError("");
        try {
            await resetPassword(token, password);
            dispatch(clearAuth());
            navigate("/login", { replace: true, state: { passwordReset: true } });
        } catch (error) {
            setError(passwordRequestError(error, "Unable to reset your password. Try again."));
        } finally {
            setLoading(false);
        }
    }

    return (
        <AuthLayout title="Reset your password" description="Choose a new password for your account.">
            {hasToken ? (
                <form onSubmit={handleSubmit} className="auth-form">
                    <div>
                        <PasswordField id="new-password" label="New password" autoComplete="new-password"
                            aria-describedby="password-rules" minLength={8} maxLength={15}
                            required value={password} onChange={event => setPassword(event.target.value)} />
                        <p id="password-rules" className="field-help">
                            Use 8–15 characters with an uppercase letter, a lowercase letter, a number, and a special character.
                        </p>
                    </div>
                    <PasswordField id="confirm-password" label="Confirm password" autoComplete="new-password"
                        required value={confirmation} onChange={event => setConfirmation(event.target.value)} />
                    {error && <p role="alert" className="feedback error">{error}</p>}
                    <button type="submit" className="button primary" disabled={loading}>
                        {loading ? "Resetting password…" : "Reset password"}
                    </button>
                </form>
            ) : (
                <p role="alert" className="feedback error">Open the reset link from your email or request a new one.</p>
            )}
            <p className="auth-footer"><Link to="/forgot-password">Request a new link</Link></p>
        </AuthLayout>
    );
}
