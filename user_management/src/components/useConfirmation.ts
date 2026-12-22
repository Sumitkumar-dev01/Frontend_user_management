import { useState } from "react";
import type { ComponentProps } from "react";
import type ConfirmationDialog from "./ConfirmationDialog";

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
