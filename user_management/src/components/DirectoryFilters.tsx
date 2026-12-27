import { useState } from "react";

type DirectoryQuery = {
    search?: string;
    isActive?: boolean;
    sortOrder: "asc" | "desc";
    limit: number;
};

export default function DirectoryFilters({ query, onChange }: {
    query: DirectoryQuery;
    onChange: (filters: Partial<DirectoryQuery>) => void;
}) {
    const [search, setSearch] = useState(query.search ?? "");
    const canClear = !!(search || query.search || query.isActive !== undefined || query.sortOrder !== "desc");

    function clearFilters() {
        setSearch("");
        onChange({ search: undefined, isActive: undefined, sortOrder: "desc" });
    }

    return (
        <form className="list-filters" role="search" onSubmit={event => {
            event.preventDefault();
            onChange({ search: search.trim() || undefined });
        }}>
            <label className="directory-search grow text-sm">Search by name or email
                <input value={search} maxLength={100} onChange={event => setSearch(event.target.value)}
                    className="mt-1 block w-full rounded border p-2" />
            </label>
            <button type="submit" className="button primary directory-search-button">Search</button>
            <label className="text-sm">Status
                <select value={query.isActive === undefined ? "" : String(query.isActive)}
                    onChange={event => onChange({ isActive: event.target.value ? event.target.value === "true" : undefined })}
                    className="mt-1 block rounded border p-2">
                    <option value="">All</option>
                    <option value="true">Active</option>
                    <option value="false">Inactive</option>
                </select>
            </label>
            <label className="text-sm">Sort
                <select value={query.sortOrder} onChange={event => onChange({ sortOrder: event.target.value === "asc" ? "asc" : "desc" })}
                    className="mt-1 block rounded border p-2">
                    <option value="desc">Newest first</option>
                    <option value="asc">Oldest first</option>
                </select>
            </label>
            <label className="text-sm">Rows per page
                <select value={query.limit} onChange={event => onChange({ limit: Number(event.target.value) })}
                    className="mt-1 block rounded border p-2">
                    {[5, 10, 20, 50].map(size => <option key={size} value={size}>{size}</option>)}
                </select>
            </label>
            {canClear && (
                <button type="button" onClick={clearFilters} className="button landing-secondary directory-clear">Clear filters</button>
            )}
        </form>
    );
}
