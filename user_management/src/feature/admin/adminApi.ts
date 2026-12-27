import { isAxiosError } from "axios";
import axiosInstance from "../../config/axios";
import type { Pagination } from "../../components/PaginationControls";

export interface Admin {
    id: number;
    name: string;
    email: string;
    role: "ADMIN";
    isVerified: boolean;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface AdminListQuery {
    page: number;
    limit: number;
    search?: string;
    isActive?: boolean;
    sortOrder: "asc" | "desc";
}

export interface AdminFields {
    name: string;
    email: string;
    password: string;
}

export async function listAdmins(params: AdminListQuery, signal: AbortSignal) {
    const { data } = await axiosInstance.get<{ data: Admin[]; pagination: Pagination }>("/admins", { params, signal });
    return { admins: data.data, pagination: data.pagination };
}

export async function getAdmin(id: number, signal: AbortSignal) {
    const { data } = await axiosInstance.get<{ data: Admin }>(`/admins/${id}`, { signal });
    return data.data;
}

export async function saveAdmin(id: number, changes: Partial<AdminFields>) {
    const { data } = await axiosInstance.patch<{ data: Admin }>(`/admins/${id}`, changes);
    return data.data;
}

export async function deactivateAdmin(id: number) {
    const { data } = await axiosInstance.delete<{ data: Admin }>(`/admins/${id}`);
    return data.data;
}

export function adminError(error: unknown, fallback: string) {
    return isAxiosError<{ message?: string }>(error) ? error.response?.data?.message || fallback : fallback;
}

export async function reactivateAdmin(id: number) {
    const { data } = await axiosInstance.patch<{ data: Admin }>(`/admins/${id}/reactivate`);
    return data.data;
}
