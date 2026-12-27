import { useEffect, useId, useRef } from "react";

export interface AccountPreviewChange {
    label: "Name" | "Email" | "Phone" | "City" | "Country";
    before: string;
    after: string;
}

export default function ConfirmationDialog({ title, subject, description: message, confirmLabel, changes, destructive, onCancel, onConfirm }: {
    title: string;
    subject: string;
    description: string;
    confirmLabel: string;
    changes?: AccountPreviewChange[];
    destructive?: boolean;
    onCancel: () => void;
    onConfirm: () => void;
}) {
    const dialog = useRef<HTMLDialogElement>(null);
    const cancel = useRef<HTMLButtonElement>(null);
    const heading = useId();
    const description = useId();

    useEffect(() => {
        const element = dialog.current;
        element?.showModal();
        cancel.current?.focus();
        return () => element?.close();
    }, []);

    return (
        <dialog ref={dialog} className="deactivate-dialog" aria-labelledby={heading} aria-describedby={description}
            onCancel={event => { event.preventDefault(); onCancel(); }}>
            <h2 id={heading}>{title}</h2>
            <p id={description}>{message}</p>
            <p className="confirmation-subject"><strong>{subject}</strong></p>
            {changes && changes.length > 0 && (
                <dl className="confirmation-changes">
                    {changes.map(change => (
                        <div key={change.label} className="confirmation-change">
                            <dt>{change.label}</dt>
                            <dd><span>Before</span>{change.before}</dd>
                            <dd><span>After</span>{change.after}</dd>
                        </div>
                    ))}
                </dl>
            )}
            <div className="deactivate-dialog-actions">
                <button ref={cancel} type="button" className="button dialog-cancel" onClick={onCancel}>Cancel</button>
                <button type="button" className={destructive ? "button dialog-danger" : "button primary"} onClick={onConfirm}>{confirmLabel}</button>
            </div>
        </dialog>
    );
}
