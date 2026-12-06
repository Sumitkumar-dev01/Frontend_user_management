import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import axiosInstance from "../../config/axios";

type Role = "SUPER_ADMIN" | "ADMIN" | "USER";

interface User {
    id: number;
    email: string;
    role: Role;
    name?: string;
    isVerified?: boolean;
}

interface LoginCredentials {
    email: string;
    password: string;
}

interface AuthState {
    user: User | null;
    isAuthenticated: boolean;
    isInitialized: boolean;
    loading: boolean;
    error: string | null;
}

const initialState: AuthState = {
    user: null,
    isAuthenticated: false,
    isInitialized: false,
    loading: false,
    error: null
};

// Login API
export const loginUser = createAsyncThunk<
    User,
    LoginCredentials,
    { rejectValue: string }
>(
    "auth/login",
    async (credentials, { rejectWithValue }) => {
        try {
            const response = await axiosInstance.post(
                "/auth/login",
                credentials
            );

            return response.data.data.user;

        } catch (error) {
            if (axios.isAxiosError(error)) {
                return rejectWithValue(
                    error.response?.data?.message ||
                    "Login failed"
                );
            }

            return rejectWithValue("Something went wrong");
        }
    }
);

// Get authenticated user
export const getMe = createAsyncThunk<
    User,
    void,
    { rejectValue: string }
>(
    "auth/getMe",
    async (_, { rejectWithValue }) => {
        try {
            const response = await axiosInstance.get("/auth/me");

            return response.data.data;

        } catch (error) {
            if (axios.isAxiosError(error)) {
                return rejectWithValue(
                    error.response?.data?.message ||
                    "Unable to check session"
                );
            }

            return rejectWithValue("Something went wrong");
        }
    }
);

const authSlice = createSlice({
    name: "auth",
    initialState,

    reducers: {
        clearError: (state) => {
            state.error = null;
        }
    },

    extraReducers: (builder) => {
        builder

            // Login
            .addCase(loginUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })

            .addCase(loginUser.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload;
                state.isAuthenticated = true;
                state.isInitialized = true;
            })

            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false;
                state.user = null;
                state.isAuthenticated = false;
                state.error = action.payload || "Login failed";
            })

            // Get Me
            .addCase(getMe.pending, (state) => {
                state.isInitialized = false;
            })

            .addCase(getMe.fulfilled, (state, action) => {
                state.user = action.payload;
                state.isAuthenticated = true;
                state.isInitialized = true;
            })

            .addCase(getMe.rejected, (state) => {
                state.user = null;
                state.isAuthenticated = false;
                state.isInitialized = true;
            });


            
    }
});

export const { clearError } = authSlice.actions;

export default authSlice.reducer;




export const logoutUser = createAsyncThunk<
    void,
    void,
    { rejectValue: string }
>(
    "auth/logout",
    async (_, { rejectWithValue }) => {
        try {
            await axiosInstance.post("/auth/logout");

        } catch (error) {
            if (axios.isAxiosError(error)) {
                return rejectWithValue(
                    error.response?.data?.message ||
                    "Logout failed"
                );
            }

            return rejectWithValue("Something went wrong");
        }
    }
);

extraReducers: (builder) => {
    builder

        // Login
        .addCase(loginUser.pending, (state) => {
            state.loading = true;
            state.error = null;
        })

        .addCase(loginUser.fulfilled, (state, action) => {
            state.loading = false;
            state.user = action.payload;
            state.isAuthenticated = true;
            state.isInitialized = true;
        })

        .addCase(loginUser.rejected, (state, action) => {
            state.loading = false;
            state.user = null;
            state.isAuthenticated = false;
            state.error = action.payload || "Login failed";
        })

        // Get Me
        .addCase(getMe.pending, (state) => {
            state.isInitialized = false;
        })

        .addCase(getMe.fulfilled, (state, action) => {
            state.user = action.payload;
            state.isAuthenticated = true;
            state.isInitialized = true;
        })

        .addCase(getMe.rejected, (state) => {
            state.user = null;
            state.isAuthenticated = false;
            state.isInitialized = true;
        })

        // Logout
        .addCase(logoutUser.pending, (state) => {
            state.loading = true;
            state.error = null;
        })

        .addCase(logoutUser.fulfilled, (state) => {
            state.loading = false;
            state.user = null;
            state.isAuthenticated = false;
            state.isInitialized = true;
            state.error = null;
        })

        .addCase(logoutUser.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload || "Logout failed";
        });
}