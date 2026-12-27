export interface Pagination {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

interface Props {
    pagination: Pagination;
    itemLabel: string;
    onPageChange: (page: number) => void;
}

export default function PaginationControls({ pagination, itemLabel, onPageChange }: Props) {
    const { page, limit, total, totalPages, hasNextPage, hasPreviousPage } = pagination;
    if (!total) return null;

    return (
        <nav aria-label="Pagination" className="directory-pagination mt-5 flex flex-wrap items-center justify-between gap-3 text-sm">
            <p className="text-gray-600">
                Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total} {itemLabel}
            </p>
            <div className="directory-page-buttons flex items-center gap-3">
                <button type="button" disabled={!hasPreviousPage} onClick={() => onPageChange(page - 1)}
                    className="rounded border px-3 py-2 disabled:opacity-50">Previous</button>
                <span>Page {page} of {totalPages}</span>
                <button type="button" disabled={!hasNextPage} onClick={() => onPageChange(page + 1)}
                    className="rounded border px-3 py-2 disabled:opacity-50">Next</button>
            </div>
        </nav>
    );
}
