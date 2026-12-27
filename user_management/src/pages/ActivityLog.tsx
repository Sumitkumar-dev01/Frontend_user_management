import { useEffect, useState } from "react";
import axios from "../config/axios";
import Navbar from "../components/Navbar";
import DirectoryState from "../components/DirectoryState";
import PaginationControls, { type Pagination } from "../components/PaginationControls";

const actionLabels = { CREATED: "Created", UPDATED: "Updated", DEACTIVATED: "Deactivated" };
const fieldLabels = { name: "Name", email: "Email", isActive: "Status" };
const emptyFilters = { action: "", actorEmail: "", from: "", to: "" };
const utcDate = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short", timeZone: "UTC" });

interface ActivityEvent {
    id: number;
    action: keyof typeof actionLabels;
    actorEmail: string;
    targetName: string;
    targetEmail: string;
    createdAt: string;
    changes: Partial<Record<keyof typeof fieldLabels, { before: string | boolean; after: string | boolean }>>;
}

interface ActivityResult {
    data: ActivityEvent[];
    pagination: Pagination;
}

function displayValue(value: string | boolean) {
    return typeof value === "boolean" ? (value ? "Active" : "Inactive") : value;
}

export default function ActivityLog({ scope }: { scope: "admins" | "users" }) {
    const [draft, setDraft] = useState(emptyFilters);
    const [filters, setFilters] = useState(emptyFilters);
    const [page, setPage] = useState(1);
    const [attempt, setAttempt] = useState(0);
    const [result, setResult] = useState<ActivityResult>();
    const [error, setError] = useState(false);

    useEffect(() => {
        const controller = new AbortController();
        axios.get<ActivityResult>(`/${scope}/activity`, {
            signal: controller.signal,
            params: {
                page,
                action: filters.action || undefined,
                actorEmail: filters.actorEmail || undefined,
                from: filters.from || undefined,
                to: filters.to || undefined
            }
        }).then(response => {
            if (!controller.signal.aborted) setResult(response.data);
        }).catch(() => {
            if (!controller.signal.aborted) setError(true);
        });
        return () => controller.abort();
    }, [scope, filters, page, attempt]);

    function applyFilters(values: typeof emptyFilters) {
        setResult(undefined);
        setError(false);
        setPage(1);
        setFilters({ ...values, actorEmail: values.actorEmail.trim() });
    }

    function clearFilters() {
        setDraft(emptyFilters);
        applyFilters(emptyFilters);
    }

    return (
        <div className="workspace-layout">
            <Navbar />
            <main className="workspace-content">
                <div className="workspace-heading">
                    <div>
                        <h1>Activity log</h1>
                        <p>Review changes to {scope === "admins" ? "administrator" : "user"} accounts.</p>
                    </div>
                </div>
                <section className="workspace-card mt-6" aria-label="Account activity">
                    <form className="activity-filters" onSubmit={event => { event.preventDefault(); applyFilters(draft); }}>
                        <label>Action
                            <select value={draft.action} onChange={event => setDraft({ ...draft, action: event.target.value })}>
                                <option value="">All actions</option>
                                {Object.entries(actionLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                            </select>
                        </label>
                        <label>Actor email
                            <input type="email" maxLength={254} value={draft.actorEmail}
                                onChange={event => setDraft({ ...draft, actorEmail: event.target.value })} />
                        </label>
                        <label>From (UTC)
                            <input type="date" max={draft.to || undefined} value={draft.from}
                                onChange={event => setDraft({ ...draft, from: event.target.value })} />
                        </label>
                        <label>To (UTC)
                            <input type="date" min={draft.from || undefined} value={draft.to}
                                onChange={event => setDraft({ ...draft, to: event.target.value })} />
                        </label>
                        <button type="submit" className="button primary">Apply filters</button>
                        {Object.values(draft).some(Boolean) && (
                            <button type="button" className="button landing-secondary" onClick={clearFilters}>Clear</button>
                        )}
                    </form>
                    {error ? (
                        <DirectoryState state="error" label="activity" message="Try loading the activity log again."
                            onRetry={() => { setError(false); setAttempt(value => value + 1); }} />
                    ) : !result ? (
                        <DirectoryState state="loading" label="activity" />
                    ) : result.data.length === 0 ? (
                        Object.values(filters).some(Boolean) ? (
                            <DirectoryState state="empty" label="activity" onClearFilters={clearFilters} />
                        ) : (
                            <p className="directory-state" role="status">Account changes will appear here as they happen.</p>
                        )
                    ) : (
                        <>
                            <ul className="activity-list" aria-label="Activity entries">
                                {result.data.map(event => (
                                    <li key={event.id}>
                                        <div className="activity-event-header">
                                            <strong>{actionLabels[event.action]} {event.targetName}</strong>
                                            <time dateTime={event.createdAt}>{utcDate.format(new Date(event.createdAt))} UTC</time>
                                        </div>
                                        <p className="activity-meta">{event.targetEmail} · By {event.actorEmail}</p>
                                        {Object.entries(event.changes).map(([field, values]) => (
                                            <p key={field} className="activity-change">
                                                {fieldLabels[field as keyof typeof fieldLabels]}: {displayValue(values.before)} → {displayValue(values.after)}
                                            </p>
                                        ))}
                                    </li>
                                ))}
                            </ul>
                            <PaginationControls pagination={result.pagination} itemLabel="events" onPageChange={next => {
                                setResult(undefined);
                                setPage(next);
                            }} />
                        </>
                    )}
                </section>
            </main>
        </div>
    );
}
