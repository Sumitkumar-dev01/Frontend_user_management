import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import axiosInstance from "../../config/axios";

interface Admin {
    id: number;
    name: string;
    email: string;
    role: "ADMIN";
    isVerified: boolean;
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
}

interface Pagination {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
}

interface GetAdminsResponse {
    admins: Admin[];
    pagination: Pagination;
}

interface AdminState {
    admins: Admin[];
    pagination: Pagination | null;
    loading: boolean;
    error: string | null;
    creating: boolean;
    createError: string | null;
}

interface CreateAdminCredentials {
    name: string;
    email: string;
    password: string;
}

const initialState: AdminState = {
    admins: [],
    pagination: null,
    loading: false,
    error: null,
    creating: false,
    createError: null
};

// Get All Admins API
export const getAllAdmins = createAsyncThunk<
    GetAdminsResponse,
    void,
    { rejectValue: string }
>(
    "admin/getAllAdmins",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axiosInstance.get("/admins");

            return {
                admins: response.data.data,
                pagination: response.data.pagination
            };

        } catch (error) {
            if (axios.isAxiosError(error)) {
                return rejectWithValue(
                    error.response?.data?.message ||
                    "Failed to fetch admins"
                );
            }

            return rejectWithValue("Something went wrong");
        }
    }
);

export const createAdmin = createAsyncThunk<
    Admin,
    CreateAdminCredentials,
    { rejectValue: string }
>(
    "admin/createAdmin",
    async (credentials, { rejectWithValue }) => {
        try {
            const response = await axiosInstance.post(
                "/admins",
                credentials
            );

            return response.data.data;

        } catch (error) {
            if (axios.isAxiosError(error)) {
                return rejectWithValue(
                    error.response?.data?.message ||
                    "Failed to create admin"
                );
            }

            return rejectWithValue("Something went wrong");
        }
    }
);

const adminSlice = createSlice({
    name: "admin",
    initialState,

    reducers: {
        clearAdminError: (state) => {
            state.error = null;
        }
    },

    extraReducers: (builder) => {
        builder
            // Create Admin
.addCase(createAdmin.pending, (state) => {
    state.creating = true;
    state.createError = null;
})

.addCase(createAdmin.fulfilled, (state) => {
    state.creating = false;
    state.createError = null;
})

.addCase(createAdmin.rejected, (state, action) => {
    state.creating = false;
    state.createError =
        action.payload || "Failed to create admin";
})

            // Get All Admins
            .addCase(getAllAdmins.pending, (state) => {
                state.loading = true;
                state.error = null;
            })

            .addCase(getAllAdmins.fulfilled, (state, action) => {
                state.loading = false;
                state.admins = action.payload.admins;
                state.pagination = action.payload.pagination;
            })

            .addCase(getAllAdmins.rejected, (state, action) => {
                state.loading = false;
                state.error =
                    action.payload || "Failed to fetch admins";
            });
    }
});

export const { clearAdminError } = adminSlice.actions;

export default adminSlice.reducer;