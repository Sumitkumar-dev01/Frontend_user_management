import { isAxiosError } from "axios";
import type { Pagination } from "../../components/PaginationControls";
import axiosInstance from "../../config/axios";

export interface ManagedUser {
    id: number;
    name: string;
    email: string;
    role: "USER";
    isActive: boolean;
    isVerified: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface UserListQuery {
    page: number;
    limit: number;
    search?: string;
    isActive?: boolean;
    sortOrder: "asc" | "desc";
}

interface UserFields {
    name: string;
    email: string;
}

export async function listUsers(params: UserListQuery, signal: AbortSignal) {
    const { data } = await axiosInstance.get<{ data: ManagedUser[]; pagination: Pagination }>("/users", { params, signal });
    return data;
}

export async function createUser(fields: UserFields & { password: string }) {
    const { data } = await axiosInstance.post<{ data: ManagedUser }>("/users", fields);
    return data.data;
}

export async function updateUser(id: number, fields: Partial<UserFields>) {
    const { data } = await axiosInstance.patch<{ data: ManagedUser }>(`/users/${id}`, fields);
    return data.data;
}

export async function deactivateUser(id: number) {
    const { data } = await axiosInstance.delete<{ data: ManagedUser }>(`/users/${id}`);
    return data.data;
}

export function userApiError(error: unknown, fallback: string) {
    return isAxiosError<{ message?: string }>(error) ? error.response?.data?.message || fallback : fallback;
}

export async function reactivateUser(id: number) {
    const { data } = await axiosInstance.patch<{ data: ManagedUser }>(`/users/${id}/reactivate`);
    return data.data;
}
