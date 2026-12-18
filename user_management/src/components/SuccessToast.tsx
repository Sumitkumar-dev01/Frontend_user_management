import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";

import { SuccessToastContext } from "./successToastContext";

export function SuccessToastProvider({ children }: { children: ReactNode }) {
    const [toast, setToast] = useState<{ title: string; detail?: string } | null>(null);
    const show = useCallback((title: string, detail?: string) => setToast({ title, detail }), []);

    useEffect(() => {
        if (!toast) return;
        const timeout = window.setTimeout(() => setToast(null), 6500);
        return () => window.clearTimeout(timeout);
    }, [toast]);

    return (
        <SuccessToastContext.Provider value={show}>
            {children}
            <div className="success-toast-area">
                <div role="status" aria-live="polite" aria-atomic="true">
                    {toast && (
                        <div className="success-toast">
                            <span className="success-toast-icon" aria-hidden="true">✓</span>
                            <div><strong>{toast.title}</strong>{toast.detail && <p>{toast.detail}</p>}</div>
                            <button type="button" aria-label="Dismiss notification" onClick={() => setToast(null)}>×</button>
                        </div>
                    )}
                </div>
            </div>
        </SuccessToastContext.Provider>
    );
}
