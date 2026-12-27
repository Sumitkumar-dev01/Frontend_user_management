import { useEffect, useState } from "react";
import axios from "../config/axios";
import ActivityEntries, { type ActivityResult } from "./ActivityEntries";
import DirectoryState from "./DirectoryState";
import PaginationControls from "./PaginationControls";

export default function AccountHistory({ scope, id, revision }: {
    scope: "admins" | "users";
    id: number;
    revision: number;
}) {
    const [page, setPage] = useState(1);
    const [attempt, setAttempt] = useState(0);
    const [response, setResponse] = useState<{
        page: number;
        revision: number;
        attempt: number;
        result?: ActivityResult;
    }>();

    useEffect(() => {
        const controller = new AbortController();
        const request = { page, revision, attempt };
        void axios.get<ActivityResult>(`/${scope}/${id}/history`, {
            params: { page },
            signal: controller.signal
        }).then(({ data }) => {
            if (!controller.signal.aborted) setResponse({ ...request, result: data });
        }).catch(() => {
            if (!controller.signal.aborted) setResponse(request);
        });
        return () => controller.abort();
    }, [scope, id, page, revision, attempt]);

    const current = response?.page === page && response.revision === revision && response.attempt === attempt
        ? response
        : undefined;

    return (
        <section className="mt-5" aria-label="Account history">
            <h3 className="mb-3 text-lg font-semibold">Account history</h3>
            {!current ? <DirectoryState state="loading" label="account history" /> : !current.result ? (
                <DirectoryState state="error" label="account history" message="Try loading this account’s history again."
                    onRetry={() => setAttempt(value => value + 1)} />
            ) : current.result.data.length ? (
                <>
                    <ActivityEntries events={current.result.data} />
                    <PaginationControls pagination={current.result.pagination} itemLabel="events" onPageChange={setPage} />
                </>
            ) : <p className="directory-state" role="status">No changes have been recorded for this account yet.</p>}
        </section>
    );
}
