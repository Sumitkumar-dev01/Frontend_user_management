type Props = { label: string } & (
    | { state: "loading" }
    | { state: "error"; message: string; onRetry: () => void }
    | { state: "empty"; onClearFilters: () => void }
);

export default function DirectoryState(props: Props) {
    if (props.state === "loading") {
        return (
            <div role="status">
                <span className="sr-only">Loading {props.label}…</span>
                <div className="directory-skeleton" aria-hidden="true">
                    {[0, 1, 2].map(row => (
                        <div key={row}><span /><span /><span /></div>
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div className="directory-state" role={props.state === "error" ? "alert" : "status"}>
            <p><strong>{props.state === "error" ? `Couldn’t load ${props.label}` : `No ${props.label} found`}</strong></p>
            {props.state === "error" ? (
                <>
                    <p className="directory-state-detail">{props.message}</p>
                    <button type="button" className="button primary" onClick={props.onRetry}>Retry</button>
                </>
            ) : (
                <button type="button" className="button landing-secondary" onClick={props.onClearFilters}>Clear filters</button>
            )}
        </div>
    );
}
