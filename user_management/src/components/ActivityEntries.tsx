import type { Pagination } from "./PaginationControls";

import { actionLabels } from "./activityLabels";

const fieldLabels = { name: "Name", email: "Email", isActive: "Status" };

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

export interface ActivityResult {
    data: ActivityEvent[];
    pagination: Pagination;
}

function displayValue(value: string | boolean) {
    return typeof value === "boolean" ? (value ? "Active" : "Inactive") : value;
}


export default function ActivityEntries({ events }: { events: ActivityEvent[] }) {
    return (
        <ul className="activity-list" aria-label="Activity entries">
            {events.map(event => (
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
    );
}
