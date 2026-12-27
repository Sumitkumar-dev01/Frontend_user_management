import DirectoryState from "../components/DirectoryState";
import DirectoryFilters from "../components/DirectoryFilters";
import AccountDirectory from "../components/AccountDirectory";
import { useEffect, useState } from "react";
import AdminDetails from "../components/AdminDetails";
import CreateAdminForm from "../components/CreateAdminForm";
import Navbar from "../components/Navbar";
import PaginationControls from "../components/PaginationControls";
import { useAppDispatch, useAppSelector } from "../app/hooks";
import { getAllAdmins } from "../feature/admin/adminSlice";
import type { AdminListQuery } from "../feature/admin/adminApi";

export default function SuperAdminDashboard() {
    const dispatch = useAppDispatch();
    const { admins, pagination, loading, error } = useAppSelector(state => state.admin);
    const [query, setQuery] = useState<AdminListQuery>({ page: 1, limit: 10, sortOrder: "desc" });
    const [search, setSearch] = useState("");
    const [selectedId, setSelectedId] = useState<number>();
    const [revision, setRevision] = useState(0);
    const [showCreate, setShowCreate] = useState(false);

    useEffect(() => {
        const request = dispatch(getAllAdmins(query));
        void request.unwrap().then(({ pagination }) => {
            const lastPage = Math.max(1, pagination.totalPages);
            if (query.page > lastPage) {
                setQuery(current => current === query ? { ...current, page: lastPage } : current);
            }
        }).catch(() => undefined);
        return () => request.abort();
    }, [dispatch, query, revision]);

    function clearFilters() {
        setSearch("");
        updateFilters({ page: 1, search: undefined, isActive: undefined, sortOrder: "desc" });
    }

    function reload() {
        setRevision(value => value + 1);
    }

    function updateFilters(filters: Partial<AdminListQuery>) {
        setQuery(current => ({ ...current, ...filters, page: 1 }));
    }

    return (
        <div className="workspace-layout">
            <Navbar />
            <main className="workspace-content">
                <header className="workspace-heading">
                    <div><h1>Administrators</h1><p>Create and manage administrator accounts.</p></div>
                    <button type="button" className="button primary" aria-expanded={showCreate}
                        aria-controls="create-admin-panel" onClick={() => setShowCreate(current => !current)}>
                        {showCreate ? "Close create form" : "Create administrator"}
                    </button>
                </header>
                <div id="create-admin-panel" hidden={!showCreate}>{showCreate && <CreateAdminForm onCreated={reload} />}</div>

                {selectedId !== undefined && (
                    <AdminDetails key={selectedId} id={selectedId} onClose={() => setSelectedId(undefined)} onChange={reload} />
                )}

                <section aria-labelledby="admin-list-title" className="workspace-card mt-6">
                    <h2 id="admin-list-title" className="mb-4 text-xl font-bold">Administrator directory</h2>
                    <DirectoryFilters query={query} search={search} onSearchChange={setSearch} onClear={clearFilters} onChange={updateFilters} />

                    {!loading && !error && !!admins.length && (
                        <p role="status" className="mb-3 text-sm text-gray-600">{pagination?.total ?? 0} administrators found</p>
                    )}
                    {loading ? <DirectoryState state="loading" label="administrators" /> : error ? (
                        <DirectoryState state="error" label="administrators" message={error} onRetry={reload} />
                    ) : admins.length ? (
                        <>
                            <AccountDirectory accounts={admins} actions={admin => (
                                <button type="button" aria-label={`View ${admin.name}`}
                                    onClick={() => setSelectedId(admin.id)} className="text-blue-700 hover:underline">
                                    View details
                                </button>
                            )} />
                            {pagination && <PaginationControls itemLabel="administrators" pagination={pagination}
                                onPageChange={page => setQuery(current => ({ ...current, page }))} />}
                        </>
                    ) : <DirectoryState state="empty" label="administrators" onClearFilters={clearFilters} />}
                </section>
            </main>
        </div>
    );
}
