import axios from "axios";
import type { InternalAxiosRequestConfig } from "axios";

const options = {
    baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:3000/api/v1",
    withCredentials: true,
    headers: { "Content-Type": "application/json" }
};

const axiosInstance = axios.create(options);
const sessionClient = axios.create(options);
const publicAuthRoutes = new Set([
    "/auth/login", "/auth/register", "/auth/logout", "/auth/refresh",
    "/auth/forgot-password", "/auth/reset-password"
]);

type SessionRequest = InternalAxiosRequestConfig & {
    sessionGeneration?: number;
    sessionRetried?: true;
};

let refreshInFlight: Promise<void> | undefined;
let sessionGeneration = 0;
let onSessionExpired: (() => void) | undefined;

export function setSessionExpiredHandler(handler: () => void) {
    onSessionExpired = handler;
}

async function refreshSession() {
    const locks = globalThis.navigator?.locks;
    if (locks) {
        await locks.request("user-management-session-refresh", async () => {
            // A different tab may have already updated the shared cookies.
            try {
                await sessionClient.get("/auth/me");
                return;
            } catch (error) {
                if (!axios.isAxiosError(error) || error.response?.status !== 401) throw error;
            }
            await sessionClient.post("/auth/refresh");
        });
    } else {
        await sessionClient.post("/auth/refresh");
    }
    sessionGeneration++;
}

axiosInstance.interceptors.request.use(async (config: SessionRequest) => {
    if (config.url === "/auth/logout" && refreshInFlight) {
        await refreshInFlight.catch(() => undefined);
    }
    config.sessionGeneration = sessionGeneration;
    return config;
});

axiosInstance.interceptors.response.use(undefined, async (error: unknown) => {
    if (!axios.isAxiosError(error) || error.response?.status !== 401 || !error.config) {
        throw error;
    }

    const request: SessionRequest = error.config;
    if (publicAuthRoutes.has(request.url ?? "")) throw error;
    if (request.sessionRetried) {
        onSessionExpired?.();
        throw error;
    }

    request.sessionRetried = true;
    if (request.sessionGeneration === sessionGeneration) {
        refreshInFlight ??= refreshSession()
            .catch((refreshError: unknown) => {
                if (axios.isAxiosError(refreshError) && refreshError.response?.status === 401) {
                    onSessionExpired?.();
                }
                throw refreshError;
            })
            .finally(() => { refreshInFlight = undefined; });

        await refreshInFlight;
    }

    return axiosInstance(request);
});

export default axiosInstance;
