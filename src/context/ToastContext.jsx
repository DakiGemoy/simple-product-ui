import { createContext, useCallback, useContext, useState } from "react";
import { Check, CircleAlert, X } from "lucide-react";

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const dismissToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const pushToast = useCallback((type, message) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((current) => [...current, { id, type, message }]);
    window.setTimeout(() => dismissToast(id), 5000);
  }, [dismissToast]);

  const notifyResponse = useCallback((status, response, successMessage) => {
    const isSuccess = status === 200;
    const validation = response?.data;
    const validationMessage =
      validation && typeof validation === "object"
        ? Object.entries(validation).map(([field, message]) => `${field}: ${message}`).join(" · ")
        : typeof validation === "string"
          ? validation
          : "";
    const message = isSuccess
      ? successMessage || response?.message || "Request completed."
      : [response?.message, validationMessage].filter(Boolean).join(": ") || "The request could not be completed.";

    pushToast(isSuccess ? "success" : "error", message);
  }, [pushToast]);

  return (
    <ToastContext.Provider value={{ notifyResponse, pushToast }}>
      {children}
      <div className="toast-stack" aria-live="polite" aria-atomic="false">
        {toasts.map((toast) => (
          <div className={`toast toast--${toast.type}`} key={toast.id} role="status">
            <span className="toast__icon" aria-hidden="true">
              {toast.type === "success" ? <Check size={17} /> : <CircleAlert size={17} />}
            </span>
            <span className="toast__message">{toast.message}</span>
            <button className="toast__close" onClick={() => dismissToast(toast.id)} aria-label="Dismiss notification">
              <X size={15} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within ToastProvider.");
  return context;
}
