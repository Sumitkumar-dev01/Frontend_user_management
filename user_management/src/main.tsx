import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { Provider } from "react-redux";
import { BrowserRouter } from "react-router-dom";

import { store } from "./app/store";
import { clearAuth } from "./feature/auth/authSlice";
import { setSessionExpiredHandler } from "./config/axios";
import App from "./App";
import { SuccessToastProvider } from "./components/SuccessToast";
import "./App.css";


setSessionExpiredHandler(() => store.dispatch(clearAuth()));

createRoot(document.getElementById("root")!).render(
    <StrictMode>
        <Provider store={store}>
            <BrowserRouter>
                <SuccessToastProvider>
                    <App />
                </SuccessToastProvider>
            </BrowserRouter>
        </Provider>
    </StrictMode>
);