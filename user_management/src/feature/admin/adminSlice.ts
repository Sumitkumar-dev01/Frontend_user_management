import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance from "../../config/axios";
import type { Pagination } from "../../components/PaginationControls";
import { adminError, listAdmins } from "./adminApi";
import type { Admin, AdminFields, AdminListQuery } from "./adminApi";

interface AdminState {
    admins: Admin[];
    pagination: Pagination | null;
    loading: boolean;
    error: string | null;
    creating: boolean;
    createError: string | null;
    listRequestId: string | null;
}

const initialState: AdminState = {
    admins: [],
    pagination: null,
    loading: false,
    error: null,
    creating: false,
    createError: null,
    listRequestId: null
};

export const getAllAdmins = createAsyncThunk<
    Awaited<ReturnType<typeof listAdmins>>, AdminListQuery, { rejectValue: string }
>("admin/getAllAdmins", async (query, { signal, rejectWithValue }) => {
    try {
        return await listAdmins(query, signal);
    } catch (error) {
        return rejectWithValue(adminError(error, "Failed to fetch admins."));
    }
});

export const createAdmin = createAsyncThunk<Admin, AdminFields, { rejectValue: string }>(
    "admin/createAdmin",
    async (credentials, { rejectWithValue }) => {
        try {
            const { data } = await axiosInstance.post<{ data: Admin }>("/admins", credentials);
            return data.data;
        } catch (error) {
            return rejectWithValue(adminError(error, "Failed to create admin."));
        }
    }
);

const adminSlice = createSlice({
    name: "admin",
    initialState,
    reducers: {},
    extraReducers: builder => {
        builder
            .addCase(createAdmin.pending, state => {
                state.creating = true;
                state.createError = null;
            })
            .addCase(createAdmin.fulfilled, state => {
                state.creating = false;
            })
            .addCase(createAdmin.rejected, (state, action) => {
                state.creating = false;
                state.createError = action.payload || "Failed to create admin.";
            })
            .addCase(getAllAdmins.pending, (state, action) => {
                state.listRequestId = action.meta.requestId;
                state.loading = true;
                state.error = null;
            })
            .addCase(getAllAdmins.fulfilled, (state, action) => {
                if (state.listRequestId !== action.meta.requestId) return;
                state.loading = false;
                state.admins = action.payload.admins;
                state.pagination = action.payload.pagination;
            })
            .addCase(getAllAdmins.rejected, (state, action) => {
                if (state.listRequestId !== action.meta.requestId) return;
                state.loading = false;
                if (!action.meta.aborted) state.error = action.payload || "Failed to fetch admins.";
            });
    }
});

export default adminSlice.reducer;
