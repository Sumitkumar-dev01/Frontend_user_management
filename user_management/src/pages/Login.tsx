import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import AuthLayout from "../components/AuthLayout";
import PasswordField from "../components/PasswordField";
import { clearError, loginUser } from "../feature/auth/authSlice";

export default function Login() {
    const dispatch = useAppDispatch();
    const { state } = useLocation();
    const { loading, error } = useAppSelector(current => current.auth);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    useEffect(() => { dispatch(clearError()); }, [dispatch]);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!loading) void dispatch(loginUser({ email: email.trim(), password }));
    }

    return (
        <AuthLayout title="Sign in" description="Use your account email to open your dashboard.">
            <form onSubmit={handleSubmit} className="auth-form">
                {state?.passwordReset === true && <p role="status" className="feedback success">Password reset. Sign in with your new password.</p>}
                <div className="field">
                    <label htmlFor="login-email">Email address</label>
                    <input id="login-email" type="email" autoComplete="username" placeholder="you@example.com"
                        value={email} onChange={event => setEmail(event.target.value)} required />
                </div>
                <PasswordField id="login-password" label="Password" autoComplete="current-password"
                    value={password} onChange={event => setPassword(event.target.value)} required />
                <Link className="auth-help-link" to="/forgot-password">Forgot password?</Link>
                {error && <p role="alert" className="feedback error">{error}</p>}
                <button className="button primary" type="submit" disabled={loading}>{loading ? "Signing in…" : "Sign in"}</button>
            </form>
            <p className="auth-footer">New here? <Link to="/register">Create an account</Link></p>
        </AuthLayout>
    );
}
