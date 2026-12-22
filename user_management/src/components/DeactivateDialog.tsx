import ConfirmationDialog from "./ConfirmationDialog";

export default function DeactivateDialog({ name, onCancel, onConfirm }: {
    name: string;
    onCancel: () => void;
    onConfirm: () => void;
}) {
    return (
        <ConfirmationDialog title="Deactivate account?" subject={name}
            description="This account will lose access." confirmLabel="Deactivate account"
            destructive onCancel={onCancel} onConfirm={onConfirm} />
    );
}
