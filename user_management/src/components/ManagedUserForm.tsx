import ConfirmationDialog from "./ConfirmationDialog";
import { previewAccountChanges, useConfirmation } from "./useConfirmation";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { createUser, updateUser, userApiError } from "../feature/user/userApi";
import type { ManagedUser } from "../feature/user/userApi";

interface Props {
    user?: ManagedUser;
    onCancel: () => void;
    onSaved: (message: string) => void;
}

export default function ManagedUserForm({ user, onCancel, onSaved }: Props) {
    const { dialog, requestConfirmation } = useConfirmation();
    const title = useRef<HTMLHeadingElement>(null);
    const [name, setName] = useState(user?.name ?? "");
    const [email, setEmail] = useState(user?.email ?? "");
    const [password, setPassword] = useState("");
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    useEffect(() => { title.current?.focus(); }, []);

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (saving) return;
        setError("");

        const fields = { name: name.trim(), email: email.trim().toLowerCase() };
        if (fields.name.length < 2 || fields.name.length > 20) {
            setError("Name must contain 2–20 characters after trimming.");
            return;
        }

        const changes: Partial<typeof fields> = {};
        if (user && user.name !== fields.name) changes.name = fields.name;
        if (user && user.email !== fields.email) changes.email = fields.email;
        if (user && !Object.keys(changes).length) {
            setError("Change the name or email before saving.");
            return;
        }

        requestConfirmation({
            title: user ? "Save user changes?" : "Create user?",
            subject: user?.name ?? fields.name,
            description: user ? "Apply the changes you entered to this user account." : "Create a regular user account with these details.",
            confirmLabel: user ? "Save changes" : "Create user",
            changes: user ? previewAccountChanges(user, changes) : undefined,
            onConfirm: async () => {
                setSaving(true);
                try {
                    if (user) {
                        await updateUser(user.id, changes);
                    } else {
                        await createUser({ ...fields, password });
                    }
                    onSaved(user ? "User updated" : "User created");
                } catch (error) {
                    setError(userApiError(error, user ? "Unable to update this user." : "Unable to create the user."));
                } finally {
                    setSaving(false);
                }
            }
        });

    }

    return (
        <section aria-labelledby="user-form-title" className="workspace-card workspace-form mt-6">
            <h2 className="mb-4 text-xl font-bold" id="user-form-title" ref={title} tabIndex={-1}>
                {user ? `Edit user #${user.id}` : "Create user"}
            </h2>
            <form onSubmit={handleSubmit}>
                <fieldset disabled={saving} className="grid gap-4 md:grid-cols-3">
                    <label className="block">Name
                        <input required autoComplete="off" value={name} onChange={event => setName(event.target.value)}
                            className="mt-1 block w-full rounded border p-2" />
                    </label>
                    <label className="block">Email
                        <input required type="email" autoComplete="off" value={email} onChange={event => setEmail(event.target.value)}
                            className="mt-1 block w-full rounded border p-2" />
                    </label>
                    {!user && (
                        <label className="block">Password
                            <input required type="password" autoComplete="new-password" minLength={8} maxLength={15}
                                aria-describedby="managed-user-password-rules"
                                value={password} onChange={event => setPassword(event.target.value)}
                                className="mt-1 block w-full rounded border p-2" />
                        </label>
                    )}
                </fieldset>
                {!user && (
                    <p id="managed-user-password-rules" className="mt-3 text-sm text-gray-700">
                        Use 8–15 characters with an uppercase letter, a lowercase letter, a number, and a special character.
                    </p>
                )}
                {error && <p role="alert" className="mt-3 text-red-700">{error}</p>}
                <div className="mt-4 flex gap-3">
                    <button type="submit" disabled={saving} className="button primary">
                        {saving ? "Saving…" : user ? "Save changes" : "Create user"}
                    </button>
                    <button type="button" disabled={saving} onClick={onCancel} className="rounded border px-4 py-2 disabled:opacity-50">Cancel</button>
                </div>
            </form>
            {dialog && <ConfirmationDialog {...dialog} />}
        </section>
    );
}
