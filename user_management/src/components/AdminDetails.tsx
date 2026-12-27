import AccountHistory from "./AccountHistory";
import ConfirmationDialog from "./ConfirmationDialog";
import { previewAccountChanges, useConfirmation } from "./useConfirmation";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import DeactivateDialog from "./DeactivateDialog";
import { useSuccessToast } from "./successToastContext";
import { adminError, deactivateAdmin, getAdmin, reactivateAdmin, saveAdmin } from "../feature/admin/adminApi";
import type { Admin, AdminFields } from "../feature/admin/adminApi";

export default function AdminDetails({ id, onClose, onChange }: {
    id: number;
    onClose: () => void;
    onChange: () => void;
}) {
    const { dialog, requestConfirmation } = useConfirmation();
    const title = useRef<HTMLHeadingElement>(null);
    const [admin, setAdmin] = useState<Admin>();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [historyRevision, setHistoryRevision] = useState(0);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");
    const [confirmDeactivation, setConfirmDeactivation] = useState(false);
    const showSuccess = useSuccessToast();

    useEffect(() => {
        title.current?.focus();
        const controller = new AbortController();
        void getAdmin(id, controller.signal).then(result => {
            if (controller.signal.aborted) return;
            setAdmin(result);
            setName(result.name);
            setEmail(result.email);
        }).catch(error => {
            if (!controller.signal.aborted) setError(adminError(error, "Unable to load this administrator."));
        });
        return () => controller.abort();
    }, [id]);

    async function apply(operation: () => Promise<Admin>, message: string) {
        setBusy(true);
        setError("");
        setNotice("");
        try {
            const result = await operation();
            setAdmin(result);
            setName(result.name);
            setEmail(result.email);
            setPassword("");
            setHistoryRevision(value => value + 1);
            showSuccess(message);
            onChange();
        } catch (error) {
            setError(adminError(error, "Unable to save this change."));
        } finally {
            setBusy(false);
        }
    }

    function handleSave(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!admin || busy) return;

        const changes: Partial<AdminFields> = {};
        if (name.trim() !== admin.name) changes.name = name.trim();
        if (email.trim() !== admin.email) changes.email = email.trim();
        if (password) changes.password = password;
        if (!Object.keys(changes).length) {
            setError("");
            setNotice("No changes to save.");
            return;
        }

        requestConfirmation({
            title: "Save administrator changes?",
            subject: admin.name,
            description: "Apply the changes you entered to this administrator account.",
            confirmLabel: "Save changes",
            changes: previewAccountChanges(admin, changes),
            onConfirm: async () => {
                await apply(() => saveAdmin(id, changes), "Administrator updated");
            }
        });

    }

    function confirmReactivation(account: Admin) {
        requestConfirmation({
            title: "Reactivate administrator?",
            subject: account.name,
            description: "This administrator will be able to sign in again.",
            confirmLabel: "Reactivate",
            onConfirm: () => apply(() => reactivateAdmin(id), "Administrator reactivated")
        });
    }

    function handleDeactivate() {
        setConfirmDeactivation(false);
        if (!busy) void apply(() => deactivateAdmin(id), "Administrator deactivated");
    }

    return (
        <section aria-labelledby="admin-details-title" className="workspace-card workspace-form mt-6">
            <div className="mb-4 flex items-center justify-between gap-3">
                <h2 id="admin-details-title" ref={title} tabIndex={-1} className="text-xl font-bold">Administrator #{id}</h2>
                <button type="button" onClick={onClose} className="rounded border px-3 py-2">Close</button>
            </div>
            {error && <p role="alert" className="mb-4 text-red-700">{error}</p>}
            {notice && <p role="status" className="mb-4 text-green-800">{notice}</p>}
            {!error && !admin && <p role="status">Loading administrator…</p>}
            {admin && (
                <>
                    <p className="mb-4 text-sm text-gray-700">
                        {admin.isActive ? "Active" : "Inactive"} · {admin.isVerified ? "Verified" : "Unverified"} ·
                        {" "}Created {new Date(admin.createdAt).toLocaleDateString()}
                    </p>
                    <form onSubmit={handleSave}>
                        <fieldset disabled={busy} className="grid gap-4 md:grid-cols-3">
                            <label className="block">Name
                                <input required value={name} onChange={event => setName(event.target.value)}
                                    className="mt-1 block w-full rounded border p-2" />
                            </label>
                            <label className="block">Email
                                <input required type="email" value={email} onChange={event => setEmail(event.target.value)}
                                    className="mt-1 block w-full rounded border p-2" />
                            </label>
                            <label className="block">New password (optional)
                                <input type="password" autoComplete="new-password" minLength={8} maxLength={15}
                                    value={password} onChange={event => setPassword(event.target.value)}
                                    className="mt-1 block w-full rounded border p-2" />
                            </label>
                        </fieldset>
                        <div className="mt-5 flex flex-wrap gap-3">
                            <button type="submit" disabled={busy} className="button primary">
                                {busy ? "Working…" : "Save changes"}
                            </button>
                            {admin.isActive ? (
                                <button type="button" disabled={busy} onClick={() => setConfirmDeactivation(true)}
                                    className="rounded border border-red-700 px-4 py-2 text-red-700 disabled:opacity-50">
                                    Deactivate admin
                                </button>
                            ) : (
                                <button type="button" disabled={busy} onClick={() => confirmReactivation(admin)}
                                    className="button landing-secondary">
                                    Reactivate admin
                                </button>
                            )}
                        </div>
                    </form>
                    <AccountHistory scope="admins" id={id} revision={historyRevision} />
                </>
            )}
            {confirmDeactivation && admin && (
                <DeactivateDialog name={admin.name} onCancel={() => setConfirmDeactivation(false)} onConfirm={handleDeactivate} />
            )}
            {dialog && <ConfirmationDialog {...dialog} />}
        </section>
    );
}
