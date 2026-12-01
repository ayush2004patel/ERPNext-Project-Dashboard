import React from "react";
import ReactDOM from "react-dom/client";
import AppRouter from "@/router";
import ErrorBoundary from "@/components/ErrorBoundary";
import ToastProvider from "@/components/feedback/ToastProvider";
import "@/index.css";
import { applyPreferences, getPreferences } from "@/lib/preferences";

applyPreferences(getPreferences());

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <ToastProvider>
        <AppRouter />
      </ToastProvider>
    </ErrorBoundary>
  </React.StrictMode>
);
