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
                    <form className="list-filters" onSubmit={event => {
                        event.preventDefault();
                        updateFilters({ search: search.trim() || undefined });
                    }}>
                        <label className="grow text-sm">Search by name or email
                            <input value={search} maxLength={100} onChange={event => setSearch(event.target.value)}
                                className="mt-1 block w-full rounded border p-2" />
                        </label>
                        <button type="submit" className="button primary">Search</button>
                        <label className="text-sm">Status
                            <select value={query.isActive === undefined ? "" : String(query.isActive)}
                                onChange={event => updateFilters({ isActive: event.target.value ? event.target.value === "true" : undefined })}
                                className="mt-1 block rounded border p-2">
                                <option value="">All</option><option value="true">Active</option><option value="false">Inactive</option>
                            </select>
                        </label>
                        <label className="text-sm">Sort
                            <select value={query.sortOrder} onChange={event => updateFilters({ sortOrder: event.target.value === "asc" ? "asc" : "desc" })}
                                className="mt-1 block rounded border p-2">
                                <option value="desc">Newest first</option><option value="asc">Oldest first</option>
                            </select>
                        </label>
                        <label className="text-sm">Rows per page
                            <select value={query.limit} onChange={event => updateFilters({ limit: Number(event.target.value) })}
                                className="mt-1 block rounded border p-2">
                                {[5, 10, 20, 50].map(size => <option key={size} value={size}>{size}</option>)}
                            </select>
                        </label>
                    </form>

                    {loading ? <p role="status">Loading administrators…</p> : error ? (
                        <div role="alert" className="text-red-700">
                            {error} <button type="button" onClick={reload} className="ml-2 underline">Retry</button>
                        </div>
                    ) : admins.length ? (
                        <>
                            <div className="overflow-x-auto">
                                <table className="workspace-table">
                                    <thead className="bg-gray-100">
                                        <tr>{["ID", "Name", "Email", "Status", "Verified", "Actions"].map(label =>
                                            <th key={label} scope="col" className="p-3">{label}</th>
                                        )}</tr>
                                    </thead>
                                    <tbody>
                                        {admins.map(admin => (
                                            <tr key={admin.id} className="border-b">
                                                <td className="p-3">{admin.id}</td>
                                                <td className="p-3">{admin.name}</td>
                                                <td className="p-3">{admin.email}</td>
                                                <td className="p-3"><span className={admin.isActive ? "status-tag active" : "status-tag inactive"}>{admin.isActive ? "Active" : "Inactive"}</span></td>
                                                <td className="p-3">{admin.isVerified ? "Yes" : "No"}</td>
                                                <td className="p-3">
                                                    <button type="button" aria-label={`View ${admin.name}`}
                                                        onClick={() => setSelectedId(admin.id)} className="text-blue-700 hover:underline">
                                                        View details
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            {pagination && <PaginationControls pagination={pagination}
                                onPageChange={page => setQuery(current => ({ ...current, page }))} />}
                        </>
                    ) : <p>No administrators found.</p>}
                </section>
            </main>
        </div>
    );
}
