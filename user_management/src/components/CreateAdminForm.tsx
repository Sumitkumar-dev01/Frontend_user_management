import ConfirmationDialog from "./ConfirmationDialog";
import { useConfirmation } from "./useConfirmation";
import { useState } from "react";
import type { FormEvent } from "react";

import {
    useAppDispatch,
    useAppSelector
} from "../app/hooks";

import { createAdmin } from "../feature/admin/adminSlice";

function CreateAdminForm({ onCreated }: { onCreated: () => void }) {

    const { dialog, requestConfirmation } = useConfirmation();
    const dispatch = useAppDispatch();

    const { creating, createError } = useAppSelector(
        (state) => state.admin
    );

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [success, setSuccess] = useState("");

    const handleSubmit = (
        e: FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();
        if (creating) return;

        requestConfirmation({
            title: "Create administrator?",
            subject: name.trim(),
            description: "This account will be able to manage regular users.",
            confirmLabel: "Create administrator",
            onConfirm: async () => {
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

                    onCreated();

                } catch (error) {
                    console.error("Admin creation failed:", error);
                }
            }
        });

    };

    return (
        <div className="workspace-card workspace-form mt-6">

            <h2 className="text-xl font-bold mb-5">
                Create Administrator
            </h2>

            <form onSubmit={handleSubmit}>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">

                    <div>
                        <label htmlFor="create-admin-name" className="block mb-2">
                            Full name
                        </label>

                        <input
                            type="text" id="create-admin-name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Enter name"
                            className="w-full border rounded p-3"
                            minLength={2}

                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="create-admin-email" className="block mb-2">
                            Email
                        </label>

                        <input
                            type="email" id="create-admin-email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="Enter email"
                            className="w-full border rounded p-3"
                            required
                        />
                    </div>

                    <div>
                        <label htmlFor="create-admin-password" className="block mb-2">
                            Password
                        </label>

                        <input
                            type="password" id="create-admin-password" autoComplete="new-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Enter password"
                            className="w-full border rounded p-3"
                            minLength={8}
                            maxLength={15}
                            required
                        />
                    </div>

                </div>

                <p className="text-sm text-gray-500 mt-3">
                    Use 8–15 characters with uppercase, lowercase,
                    number and special character.
                </p>

                {createError && (
                    <p role="alert" className="feedback error mt-4">
                        {createError}
                    </p>
                )}

                {success && (
                    <p role="status" className="feedback success mt-4">
                        {success}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={creating}
                    className="button primary mt-4"
                >
                    {creating ? "Creating..." : "Create Admin"}
                </button>

            </form>

            {dialog && <ConfirmationDialog {...dialog} />}
        </div>
    );
}

export default CreateAdminForm;