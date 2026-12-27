export default function SessionShimmer() {
    return (
        <main className="session-loading" aria-busy="true">
            <span className="sr-only" role="status">Loading your session</span>
            <div className="session-skeleton" aria-hidden="true">
                <div className="session-skeleton-mark" />
                <div className="session-skeleton-title" />
                <div className="session-skeleton-field" />
                <div className="session-skeleton-field" />
                <div className="session-skeleton-button" />
            </div>
        </main>
    );
}
