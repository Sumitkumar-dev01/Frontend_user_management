import { useState } from "react";
import type { FormEvent } from "react";

import {
    useAppDispatch,
    useAppSelector
} from "../app/hooks";

import {
    createAdmin,
    getAllAdmins
} from "../feature/admin/adminSlice";

function CreateAdminForm() {

    const dispatch = useAppDispatch();

    const { creating, createError } = useAppSelector(
        (state) => state.admin
    );

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [success, setSuccess] = useState("");

    const handleSubmit = async (
        e: FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        setSuccess("");

        try {
            await dispatch(createAdmin({
                name: name.trim(),
                email: email.trim().toLowerCase(),
                password
            })).unwrap();

            setSuccess("Administrator created successfully");

            // Reset form
            setName("");
            setEmail("");
            setPassword("");

            // Refresh administrators table
            dispatch(getAllAdmins());

        } catch (error) {
            console.error("Admin creation failed:", error);
        }
    };

    return (
        <div className="bg-white rounded-lg shadow p-6 mt-6">

            <h2 className="text-xl font-bold mb-5">
                Create Administrator
            </h2>

            <form onSubmit={handleSubmit}>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                    <div>
                        <label className="block mb-2">
                            Full Name
                        </label>

                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter name"
                            className="w-full border rounded p-3"
                            minLength={2}
                            maxLength={100}
                            required
                        />
                    </div>

                    <div>
                        <label className="block mb-2">
                            Email
                        </label>

                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter email"
                            className="w-full border rounded p-3"
                            required
                        />
                    </div>

                    <div>
                        <label className="block mb-2">
                            Password
                        </label>

                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter password"
                            className="w-full border rounded p-3"
                            minLength={8}
                            maxLength={64}
                            required
                        />
                    </div>

                </div>

                <p className="text-sm text-gray-500 mt-3">
                    Password must contain uppercase, lowercase,
                    number and special character.
                </p>

                {createError && (
                    <p className="text-red-600 mt-4">
                        {createError}
                    </p>
                )}

                {success && (
                    <p className="text-green-600 mt-4">
                        {success}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={creating}
                    className="mt-4 bg-blue-600 text-white px-6 py-3 rounded hover:bg-blue-700 disabled:opacity-50"
                >
                    {creating ? "Creating..." : "Create Admin"}
                </button>

            </form>

        </div>
    );
}

export default CreateAdminForm;