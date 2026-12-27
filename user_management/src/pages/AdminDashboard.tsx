import AccountHistoryDialog from "../components/AccountHistoryDialog";
import ConfirmationDialog from "../components/ConfirmationDialog";
import { useConfirmation } from "../components/useConfirmation";
import DirectoryState from "../components/DirectoryState";
import DirectoryFilters from "../components/DirectoryFilters";
import AccountDirectory from "../components/AccountDirectory";
import { useEffect, useState } from "react";
import DeactivateDialog from "../components/DeactivateDialog";
import { useSuccessToast } from "../components/successToastContext";
import ManagedUserForm from "../components/ManagedUserForm";
import Navbar from "../components/Navbar";
import PaginationControls from "../components/PaginationControls";
import { deactivateUser, listUsers, reactivateUser, userApiError } from "../feature/user/userApi";
import type { ManagedUser, UserListQuery } from "../feature/user/userApi";

export default function AdminDashboard() {
    const [query, setQuery] = useState<UserListQuery>({ page: 1, limit: 10, sortOrder: "desc" });
    const [search, setSearch] = useState("");
    const [result, setResult] = useState<Awaited<ReturnType<typeof listUsers>>>();
    const [loading, setLoading] = useState(true);
    const [listError, setListError] = useState("");
    const [actionError, setActionError] = useState("");
    const showSuccess = useSuccessToast();
    const { dialog, requestConfirmation } = useConfirmation();
    const [historyAccount, setHistoryAccount] = useState<ManagedUser>();
    const [pendingDeactivation, setPendingDeactivation] = useState<ManagedUser>();
    const [editor, setEditor] = useState<ManagedUser | "new">();
    const [changingStatus, setChangingStatus] = useState<number>();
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

    async function changeStatus(user: ManagedUser, activate = false) {

        setPendingDeactivation(undefined);
        if (changingStatus !== undefined) return;
        setActionError("");

        setChangingStatus(user.id);
        try {
            if (activate) await reactivateUser(user.id);
            else await deactivateUser(user.id);
            if (editor !== "new" && editor?.id === user.id) setEditor(undefined);
            showSuccess(activate ? "User reactivated" : "User deactivated");
            reload();
        } catch (error) {
            setActionError(userApiError(error, "Unable to change this user’s status."));
        } finally {
            setChangingStatus(undefined);
        }
    }

    function confirmReactivation(user: ManagedUser) {
        requestConfirmation({
            title: "Reactivate user?",
            subject: user.name,
            description: "This user will be able to sign in again.",
            confirmLabel: "Reactivate",
            onConfirm: () => changeStatus(user, true)
        });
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
                                <div className="flex flex-wrap gap-3">
                                    <button type="button" disabled={editor !== undefined} aria-label={`Edit ${user.name}`}
                                        onClick={() => setEditor(user)} className="text-blue-700 hover:underline disabled:opacity-50">
                                        Edit
                                    </button>
                                    {user.isActive ? (
                                        <button type="button" disabled={changingStatus !== undefined || editor !== undefined}
                                            aria-label={`Deactivate ${user.name}`} onClick={() => setPendingDeactivation(user)}
                                            className="text-red-700 hover:underline disabled:opacity-50">
                                            {changingStatus === user.id ? "Working…" : "Deactivate"}
                                        </button>
                                    ) : (
                                        <button type="button" disabled={changingStatus !== undefined || editor !== undefined}
                                            aria-label={`Reactivate ${user.name}`} onClick={() => confirmReactivation(user)}
                                            className="text-green-800 hover:underline disabled:opacity-50">
                                            {changingStatus === user.id ? "Working…" : "Reactivate"}
                                        </button>
                                    )}
                                    <button type="button" aria-label={`View history for ${user.name}`}
                                        onClick={() => setHistoryAccount(user)} className="text-blue-700 hover:underline">
                                        History
                                    </button>
                                </div>
                            )} />
                            <PaginationControls itemLabel="users" pagination={result.pagination} onPageChange={page => loadPage({ page })} />
                        </>
                    ) : <DirectoryState state="empty" label="users" onClearFilters={clearFilters} />}
                </section>
                {historyAccount && (
                    <AccountHistoryDialog key={historyAccount.id} id={historyAccount.id} name={historyAccount.name}
                        revision={revision} onClose={() => setHistoryAccount(undefined)} />
                )}
                {dialog && <ConfirmationDialog {...dialog} />}
                {pendingDeactivation && (
                    <DeactivateDialog name={pendingDeactivation.name} onCancel={() => setPendingDeactivation(undefined)}
                        onConfirm={() => void changeStatus(pendingDeactivation)} />
                )}
            </main>
        </div>
    );
}
