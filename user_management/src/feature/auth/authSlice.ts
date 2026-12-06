import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import axios from "axios";
import axiosInstance from "../../config/axios";

// Types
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


interface RegisterCredentials {
    name: string;
    email: string;
    password: string;
}

// Initial State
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

// Logout API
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


// Register API
export const registerUser = createAsyncThunk<
    User,
    RegisterCredentials,
    { rejectValue: string }
>(
    "auth/register",
    async (credentials, { rejectWithValue }) => {
        try {
            const response = await axiosInstance.post(
                "/auth/register",
                credentials
            );

            return response.data.data;

        } catch (error) {
            if (axios.isAxiosError(error)) {
                return rejectWithValue(
                    error.response?.data?.message ||
                    "Registration failed"
                );
            }

            return rejectWithValue("Something went wrong");
        }
    }
);

// Auth Slice
const authSlice = createSlice({
    name: "auth",
    initialState,

  reducers: {
    clearError: (state) => {
        state.error = null;
    },

    clearAuth: (state) => {
        state.user = null;
        state.isAuthenticated = false;
        state.isInitialized = true;
        state.loading = false;
        state.error = null;
    }
},

    extraReducers: (builder) => {
        builder

           
            // LOGIN
           

            .addCase(loginUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })

            .addCase(loginUser.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload;
                state.isAuthenticated = true;
                state.isInitialized = true;
                state.error = null;
            })

            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false;
                state.user = null;
                state.isAuthenticated = false;
                state.isInitialized = true;
                state.error = action.payload || "Login failed";
            })

            
            // GET ME
          

            .addCase(getMe.pending, (state) => {
                state.isInitialized = false;
            })

            .addCase(getMe.fulfilled, (state, action) => {
                state.user = action.payload;
                state.isAuthenticated = true;
                state.isInitialized = true;
                state.error = null;
            })

            .addCase(getMe.rejected, (state) => {
                state.user = null;
                state.isAuthenticated = false;
                state.isInitialized = true;
            })

            // Registration
            .addCase(registerUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })

            .addCase(registerUser.fulfilled, (state) => {
                state.loading = false;
                state.error = null;
            })

            .addCase(registerUser.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload || "Registration failed";
            })

      
            // LOGOUT
            .addCase(logoutUser.pending, (state) => {
                console.log("extrareducers executed"); 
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
});


// Export actions
export const { clearError, clearAuth } = authSlice.actions;

// Export reducer
export default authSlice.reducer;