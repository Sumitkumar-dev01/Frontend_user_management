import { isAxiosError } from "axios";
import axiosInstance from "../../config/axios";

export async function requestPasswordReset(email: string) {
    const { data } = await axiosInstance.post<{ message: string }>("/auth/forgot-password", { email });
    return data.message;
}

export async function resetPassword(token: string, password: string) {
    await axiosInstance.post("/auth/reset-password", { token, password });
}

export function passwordRequestError(error: unknown, fallback: string) {
    if (!isAxiosError<{ message?: string }>(error)) return fallback;
    return error.response?.data?.message || fallback;
}
