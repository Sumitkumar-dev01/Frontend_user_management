import ConfirmationDialog from "../components/ConfirmationDialog";
import { useConfirmation } from "../components/useConfirmation";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import AuthLayout from "../components/AuthLayout";
import PasswordField from "../components/PasswordField";
import { useSuccessToast } from "../components/successToastContext";
import { clearError, registerUser } from "../feature/auth/authSlice";

export default function Register() {
    const { dialog, requestConfirmation } = useConfirmation();
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const showSuccess = useSuccessToast();
    const { loading, error } = useAppSelector(state => state.auth);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [nameError, setNameError] = useState("");

    useEffect(() => { dispatch(clearError()); }, [dispatch]);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (loading) return;

        const trimmedName = name.trim();
        if (trimmedName.length < 2 || trimmedName.length > 20 || !/^(?:\p{L}\p{M}*| )+$/u.test(trimmedName)) {
            setNameError("Enter 2–20 letters and spaces.");
            return;
        }

        requestConfirmation({
            title: "Create your account?",
            subject: email.trim(),
            description: "You can sign in with this email after creating your account.",
            confirmLabel: "Create account",
            onConfirm: async () => {
                try {
                    await dispatch(registerUser({ name: trimmedName, email: email.trim().toLowerCase(), password })).unwrap();
                    showSuccess("Account created", "You can now sign in with your new account.");
                    navigate("/login", { replace: true });
                } catch {
                    // The auth slice displays the server validation message.
                }
            }
        });

    }

    return (
        <AuthLayout title="Create your account" description="Enter your details to get started.">
            <form onSubmit={handleSubmit} className="auth-form">
                <div className="field">
                    <label htmlFor="register-name">Full name</label>
                    <input id="register-name" autoComplete="name" required value={name}
                        aria-invalid={!!nameError} aria-describedby="name-help"
                        onChange={event => { setName(event.target.value); setNameError(""); }} />
                    <p id="name-help" role={nameError ? "alert" : undefined} className={nameError ? "field-error" : "field-help"}>
                        {nameError || "Use 2–20 letters and spaces."}
                    </p>
                </div>
                <div className="field">
                    <label htmlFor="register-email">Email address</label>
                    <input id="register-email" type="email" autoComplete="email" placeholder="you@example.com"
                        required value={email} onChange={event => setEmail(event.target.value)} />
                </div>
                <div>
                    <PasswordField id="register-password" label="Password" autoComplete="new-password" minLength={8} maxLength={15}
                        aria-describedby="register-password-help" required value={password} onChange={event => setPassword(event.target.value)} />
                    <p id="register-password-help" className="field-help">
                        Use 8–15 characters with an uppercase letter, a lowercase letter, a number, and a special character.
                    </p>
                </div>
                {error && <p role="alert" className="feedback error">{error}</p>}
                <button type="submit" className="button primary" disabled={loading}>
                    {loading ? "Creating account…" : "Create account"}
                </button>
            </form>
            <p className="auth-footer">Already have an account? <Link to="/login">Sign in</Link></p>
            {dialog && <ConfirmationDialog {...dialog} />}
        </AuthLayout>
    );
}
