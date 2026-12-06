import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {useAppDispatch,useAppSelector} from "../app/hooks";

import {registerUser,clearError} from "../feature/auth/authSlice";

function Register() {

    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    const { loading, error } = useAppSelector(
        (state) => state.auth
    );

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = async (
        e: FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        try {
            await dispatch(registerUser({
                name: name.trim(),
                email: email.trim().toLowerCase(),
                password
            })).unwrap();

            navigate("/login", { replace: true });

        } catch (error) {
            console.error("Registration failed:", error);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100 p-4">

            <form
                onSubmit={handleSubmit}
                className="w-full max-w-md bg-white p-8 rounded-lg shadow-md"
            >

                <h1 className="text-2xl font-bold text-center mb-6">
                    Create Account
                </h1>

                <div className="mb-4">
                    <label className="block mb-2">
                        Full Name
                    </label>

                    <input
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your name"
                        className="w-full border rounded p-3"
                        minLength={2}
                        maxLength={100}
                        required
                    />
                </div>

                <div className="mb-4">
                    <label className="block mb-2">
                        Email
                    </label>

                    <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Enter your email"
                        className="w-full border rounded p-3"
                        required
                    />
                </div>

                <div className="mb-4">
                    <label className="block mb-2">
                        Password
                    </label>

                    <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter your password"
                        className="w-full border rounded p-3"
                        minLength={8}
                        maxLength={64}
                        required
                    />

                    <p className="text-xs text-gray-500 mt-2">
                        Use at least 8 characters, including
                        uppercase, lowercase, number and
                        special character.
                    </p>
                </div>

                {error && (
                    <p className="text-red-600 mb-4">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 text-white p-3 rounded hover:bg-blue-700 disabled:opacity-50"
                >
                    {loading ? "Registering..." : "Register"}
                </button>

                <p className="text-center mt-4 text-sm">
                    Already have an account?{" "}

                    <Link
                        to="/login"
                        onClick={() => dispatch(clearError())}
                        className="text-blue-600"
                    >
                        Login
                    </Link>
                </p>

            </form>

        </div>
    );
}

export default Register;