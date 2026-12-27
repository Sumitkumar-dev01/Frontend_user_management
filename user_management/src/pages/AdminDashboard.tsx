import DirectoryState from "../components/DirectoryState";
import DirectoryFilters from "../components/DirectoryFilters";
import AccountDirectory from "../components/AccountDirectory";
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

    function clearFilters() {
        setSearch("");
        loadPage({ page: 1, search: undefined, isActive: undefined, sortOrder: "desc" });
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
                    <DirectoryFilters query={query} search={search} onSearchChange={setSearch} onClear={clearFilters} onChange={filters => loadPage({ ...filters, page: 1 })} />

                    {!loading && !listError && !!result?.data.length && (
                        <p role="status" className="mb-3 text-sm text-gray-600">{result?.pagination.total ?? 0} users found</p>
                    )}
                    {loading ? <DirectoryState state="loading" label="users" /> : listError ? (
                        <DirectoryState state="error" label="users" message={listError} onRetry={reload} />
                    ) : result?.data.length ? (
                        <>
                            <AccountDirectory accounts={result.data} actions={user => (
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
                            )} />
                            <PaginationControls itemLabel="users" pagination={result.pagination} onPageChange={page => loadPage({ page })} />
                        </>
                    ) : <DirectoryState state="empty" label="users" onClearFilters={clearFilters} />}
                </section>
                {pendingDeactivation && (
                    <DeactivateDialog name={pendingDeactivation.name} onCancel={() => setPendingDeactivation(undefined)}
                        onConfirm={() => void handleDeactivate(pendingDeactivation)} />
                )}
            </main>
        </div>
    );
}
