import { useState } from "react";
import type { FormEvent } from "react";


import {useAppDispatch,useAppSelector} from "../app/hooks";
import { loginUser } from "../feature/auth/authSlice";
import { Link } from "react-router-dom";
import {clearError} from "../feature/auth/authSlice";

function Login() {

    const dispatch = useAppDispatch();
    const { loading, error } = useAppSelector(
        (state) => state.auth
    );
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        dispatch(loginUser({
            email,
            password
        }));
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-100">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-md bg-white p-8 rounded-lg shadow-md"
            >
                <h1 className="text-2xl font-bold mb-6 text-center">
                    User Management System
                </h1>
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
                        required
                    />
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
                    {loading ? "Logging in..." : "Login"}
                </button>
                <p className="text-center mt-4 text-sm">
    Don't have an account?{" "}

    <Link
        to="/register"
        onClick={() => dispatch(clearError())}
        className="text-blue-600"
    >
        Register
    </Link>
</p>

            </form>

        </div>
    );
}

export default Login;