"use client";

import { createContext, useCallback, useContext, useState } from "react";

const ToastContext = createContext(() => {});

export const useToast = () => useContext(ToastContext);

const ICONS = {
  success: "fa-circle-check",
  danger: "fa-circle-exclamation",
  info: "fa-circle-info",
};

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const notify = useCallback((message, type = "success") => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((current) => [...current, { id, message, type }]);
    setTimeout(
      () => setToasts((current) => current.filter((t) => t.id !== id)),
      3500
    );
  }, []);

  return (
    <ToastContext.Provider value={notify}>
      {children}

      <div
        className="toast-container position-fixed bottom-0 end-0 p-3"
        style={{ zIndex: 2000 }}
        aria-live="polite"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`toast show align-items-center text-bg-${toast.type} border-0 mb-2`}
            role="status"
          >
            <div className="d-flex">
              <div className="toast-body">
                <i className={`fa-solid ${ICONS[toast.type]} me-2`}></i>
                {toast.message}
              </div>
              <button
                type="button"
                className="btn-close btn-close-white me-2 m-auto"
                aria-label="Close"
                onClick={() =>
                  setToasts((current) => current.filter((t) => t.id !== toast.id))
                }
              ></button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
