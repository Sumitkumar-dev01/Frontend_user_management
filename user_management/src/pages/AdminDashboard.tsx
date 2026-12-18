import { useEffect, useState } from "react";
import DeactivateDialog from "../components/DeactivateDialog";
import { useSuccessToast } from "../components/successToastContext";
import ManagedUserForm from "../components/ManagedUserForm";
import Navbar from "../components/Navbar";
import PaginationControls from "../components/PaginationControls";
import { deactivateUser, listUsers, userApiError } from "../feature/user/userApi";
import type { ManagedUser, UserListQuery } from "../feature/user/userApi";

export default function AdminDashboard() {
    const [query, setQuery] = useState<UserListQuery>({ page: 1, limit: 10, sortOrder: "desc" });
    const [search, setSearch] = useState("");
    const [result, setResult] = useState<Awaited<ReturnType<typeof listUsers>>>();
    const [loading, setLoading] = useState(true);
    const [listError, setListError] = useState("");
    const [actionError, setActionError] = useState("");
    const showSuccess = useSuccessToast();
    const [pendingDeactivation, setPendingDeactivation] = useState<ManagedUser>();
    const [editor, setEditor] = useState<ManagedUser | "new">();
    const [deactivating, setDeactivating] = useState<number>();
    const [revision, setRevision] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        void listUsers(query, controller.signal).then(response => {
            if (controller.signal.aborted) return;
            const lastPage = Math.max(1, response.pagination.totalPages);
            if (query.page > lastPage) {
                setQuery(current => ({ ...current, page: lastPage }));
                return;
            }
            setResult(response);
            setLoading(false);
        }).catch(error => {
            if (controller.signal.aborted) return;
            setListError(userApiError(error, "Unable to load users."));
            setLoading(false);
        });
        return () => controller.abort();
    }, [query, revision]);

    function loadPage(next: Partial<UserListQuery>) {
        setLoading(true);
        setListError("");
        setQuery(current => ({ ...current, ...next }));
    }

    function reload() {
        setLoading(true);
        setListError("");
        setRevision(current => current + 1);
    }

    async function handleDeactivate(user: ManagedUser) {

        setPendingDeactivation(undefined);
        if (deactivating !== undefined) return;
        setActionError("");

        setDeactivating(user.id);
        try {
            await deactivateUser(user.id);
            if (editor !== "new" && editor?.id === user.id) setEditor(undefined);
            showSuccess("User deactivated");
            reload();
        } catch (error) {
            setActionError(userApiError(error, "Unable to deactivate this user."));
        } finally {
            setDeactivating(undefined);
        }
    }

    return (
        <div className="workspace-layout">
            <Navbar />
            <main className="workspace-content">
                <div className="workspace-heading">
                    <div><h1>Users</h1><p>Create accounts and manage access for regular users.</p></div>
                    {editor === undefined && (
                        <button type="button" onClick={() => setEditor("new")} className="button primary">
                            Create user
                        </button>
                    )}
                </div>

                {actionError && <p role="alert" className="mt-4 text-red-700">{actionError}</p>}
                {editor !== undefined && (
                    <ManagedUserForm key={editor === "new" ? "new" : editor.id}
                        user={editor === "new" ? undefined : editor} onCancel={() => setEditor(undefined)}
                        onSaved={message => { showSuccess(message); setActionError(""); setEditor(undefined); reload(); }} />
                )}

                <section aria-labelledby="user-list-title" className="workspace-card mt-6">
                    <h2 id="user-list-title" className="mb-4 text-xl font-bold">User directory</h2>
                    <form className="list-filters" onSubmit={event => {
                        event.preventDefault();
                        loadPage({ page: 1, search: search.trim() || undefined });
                    }}>
                        <label className="grow text-sm">Search by name or email
                            <input value={search} maxLength={100} onChange={event => setSearch(event.target.value)}
                                className="mt-1 block w-full rounded border p-2" />
                        </label>
                        <button type="submit" className="button primary">Search</button>
                        <label className="text-sm">Status
                            <select value={query.isActive === undefined ? "" : String(query.isActive)}
                                onChange={event => loadPage({ page: 1, isActive: event.target.value ? event.target.value === "true" : undefined })}
                                className="mt-1 block rounded border p-2">
                                <option value="">All</option><option value="true">Active</option><option value="false">Inactive</option>
                            </select>
                        </label>
                        <label className="text-sm">Sort
                            <select value={query.sortOrder} onChange={event => loadPage({ page: 1, sortOrder: event.target.value === "asc" ? "asc" : "desc" })}
                                className="mt-1 block rounded border p-2">
                                <option value="desc">Newest first</option><option value="asc">Oldest first</option>
                            </select>
                        </label>
                        <label className="text-sm">Rows per page
                            <select value={query.limit} onChange={event => loadPage({ page: 1, limit: Number(event.target.value) })}
                                className="mt-1 block rounded border p-2">
                                {[5, 10, 20, 50].map(size => <option key={size} value={size}>{size}</option>)}
                            </select>
                        </label>
                    </form>

                    {loading ? <p role="status">Loading users…</p> : listError ? (
                        <div role="alert" className="text-red-700">{listError}
                            <button type="button" onClick={reload} className="ml-2 underline">Retry</button>
                        </div>
                    ) : result?.data.length ? (
                        <>
                            <div className="overflow-x-auto">
                                <table className="workspace-table">
                                    <thead className="bg-gray-100">
                                        <tr>{["ID", "Name", "Email", "Status", "Verified", "Actions"].map(label =>
                                            <th key={label} scope="col" className="p-3">{label}</th>
                                        )}</tr>
                                    </thead>
                                    <tbody>
                                        {result.data.map(user => (
                                            <tr key={user.id} className="border-b">
                                                <td className="p-3">{user.id}</td>
                                                <td className="p-3">{user.name}</td>
                                                <td className="p-3">{user.email}</td>
                                                <td className="p-3"><span className={user.isActive ? "status-tag active" : "status-tag inactive"}>{user.isActive ? "Active" : "Inactive"}</span></td>
                                                <td className="p-3">{user.isVerified ? "Yes" : "No"}</td>
                                                <td className="p-3">
                                                    <div className="flex gap-3">
                                                        <button type="button" disabled={editor !== undefined} aria-label={`Edit ${user.name}`}
                                                            onClick={() => setEditor(user)} className="text-blue-700 hover:underline disabled:opacity-50">
                                                            Edit
                                                        </button>
                                                        {user.isActive && (
                                                            <button type="button" disabled={deactivating !== undefined || editor !== undefined}
                                                                aria-label={`Deactivate ${user.name}`} onClick={() => setPendingDeactivation(user)}
                                                                className="text-red-700 hover:underline disabled:opacity-50">
                                                                {deactivating === user.id ? "Deactivating…" : "Deactivate"}
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <PaginationControls pagination={result.pagination} onPageChange={page => loadPage({ page })} />
                        </>
                    ) : <p>No users found.</p>}
                </section>
                {pendingDeactivation && (
                    <DeactivateDialog name={pendingDeactivation.name} onCancel={() => setPendingDeactivation(undefined)}
                        onConfirm={() => void handleDeactivate(pendingDeactivation)} />
                )}
            </main>
        </div>
    );
}
