import { useEffect, useId, useRef } from "react";
import AccountHistory from "./AccountHistory";

export default function AccountHistoryDialog({ id, name, revision, onClose }: {
    id: number;
    name: string;
    revision: number;
    onClose: () => void;
}) {
    const dialog = useRef<HTMLDialogElement>(null);
    const closeButton = useRef<HTMLButtonElement>(null);
    const heading = useId();

    useEffect(() => {
        const element = dialog.current;
        const trigger = document.activeElement;
        element?.showModal();
        closeButton.current?.focus({ preventScroll: true });
        return () => {
            element?.close();
            if (trigger instanceof HTMLElement) trigger.focus({ preventScroll: true });
        };
    }, []);

    return (
        <dialog ref={dialog} className="deactivate-dialog account-history-dialog" aria-labelledby={heading}
            onCancel={event => { event.preventDefault(); onClose(); }}>
            <header className="flex flex-wrap items-center justify-between gap-3">
                <h2 id={heading}>{name}</h2>
                <button ref={closeButton} type="button" className="button dialog-cancel" onClick={onClose}>
                    Close history
                </button>
            </header>
            <AccountHistory scope="users" id={id} revision={revision} />
        </dialog>
    );
}
