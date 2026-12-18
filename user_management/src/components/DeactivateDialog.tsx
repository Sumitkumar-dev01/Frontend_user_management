import { useEffect, useId, useRef } from "react";

export default function DeactivateDialog({ name, onCancel, onConfirm }: {
    name: string;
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
            <h2 id={heading}>Deactivate account?</h2>
            <p id={description}><strong>{name}</strong> will lose access to their account.</p>
            <div className="deactivate-dialog-actions">
                <button ref={cancel} type="button" className="button dialog-cancel" onClick={onCancel}>Cancel</button>
                <button type="button" className="button dialog-danger" onClick={onConfirm}>Deactivate account</button>
            </div>
        </dialog>
    );
}
