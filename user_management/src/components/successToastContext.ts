import { createContext, useContext } from "react";

export const SuccessToastContext = createContext<((title: string, detail?: string) => void) | null>(null);

export function useSuccessToast() {
    const show = useContext(SuccessToastContext);
    if (!show) throw new Error("SuccessToastProvider is required.");
    return show;
}
