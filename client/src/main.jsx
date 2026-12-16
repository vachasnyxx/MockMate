import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import App from "./App";
import { AuthProvider } from "./lib/auth";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <AuthProvider>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#161614",
            color: "#f1efe8",
            border: "1px solid rgba(241,239,232,0.14)",
            borderRadius: "8px",
            fontSize: "13px",
            boxShadow: "0 18px 40px -18px rgba(22,22,20,0.55)",
          },
        }}
      />
    </AuthProvider>
  </BrowserRouter>
);
