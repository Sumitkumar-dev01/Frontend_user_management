import { useState } from "react";
import type { ComponentProps } from "react";
import type ConfirmationDialog from "./ConfirmationDialog";
import type { AccountPreviewChange } from "./ConfirmationDialog";

type Confirmation = Omit<ComponentProps<typeof ConfirmationDialog>, "onCancel">;

export function useConfirmation() {
    const [pending, requestConfirmation] = useState<Confirmation>();
    const dialog = pending && {
        ...pending,
        onCancel: () => requestConfirmation(undefined),
        onConfirm: () => {
            requestConfirmation(undefined);
            pending.onConfirm();
        }
    };
    return { dialog, requestConfirmation };
}

export function previewAccountChanges(
    account: { name: string; email: string },
    changes: { name?: string; email?: string }
): AccountPreviewChange[] {
    const preview: AccountPreviewChange[] = [];
    if (changes.name !== undefined && changes.name !== account.name) {
        preview.push({ label: "Name", before: account.name, after: changes.name });
    }
    if (changes.email !== undefined && changes.email !== account.email) {
        preview.push({ label: "Email", before: account.email, after: changes.email });
    }
    return preview;
}
