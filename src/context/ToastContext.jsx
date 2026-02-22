import React, { createContext, useContext, useState, useCallback } from 'react';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { cn } from '../lib/utils';
import { createPortal } from 'react-dom';

const ToastContext = createContext(null);

export const useToast = () => {
    const context = useContext(ToastContext);
    if (!context) throw new Error('useToast must be used within a ToastProvider');
    return context;
};

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const addToast = useCallback(({ title, description, type = 'default', duration = 3000 }) => {
        const id = Math.random().toString(36).substr(2, 9);
        setToasts((prev) => [...prev, { id, title, description, type, duration }]);

        if (duration > 0) {
            setTimeout(() => {
                removeToast(id);
            }, duration);
        }
    }, []);

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, []);

    return (
        <ToastContext.Provider value={{ addToast, removeToast }}>
            {children}
            {createPortal(
                <div className="fixed bottom-0 right-0 z-[100] flex flex-col gap-2 p-4 max-w-[420px] w-full">
                    {toasts.map((toast) => (
                        <div
                            key={toast.id}
                            className={cn(
                                "group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-6 pr-8 shadow-lg transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[state=closed]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:animate-in data-[state=open]:slide-in-from-bottom-full",
                                toast.type === 'default' && "bg-background text-foreground border",
                                toast.type === 'success' && "bg-green-600 text-white border-green-600",
                                toast.type === 'error' && "bg-destructive text-destructive-foreground border-destructive",
                                toast.type === 'warning' && "bg-yellow-500 text-white border-yellow-500"
                            )}
                        >
                            <div className="flex gap-3 items-start">
                                {toast.type === 'success' && <CheckCircle className="h-5 w-5 mt-0.5" />}
                                {toast.type === 'error' && <AlertCircle className="h-5 w-5 mt-0.5" />}
                                {toast.type === 'warning' && <AlertCircle className="h-5 w-5 mt-0.5" />}
                                {toast.type === 'default' && <Info className="h-5 w-5 mt-0.5" />}
                                <div className="grid gap-1">
                                    {toast.title && <div className="text-sm font-semibold">{toast.title}</div>}
                                    {toast.description && <div className="text-sm opacity-90">{toast.description}</div>}
                                </div>
                            </div>
                            <button
                                onClick={() => removeToast(toast.id)}
                                className={cn(
                                    "absolute right-2 top-2 rounded-md p-1 opacity-0 transition-opacity focus:opacity-100 focus:outline-none focus:ring-2 group-hover:opacity-100",
                                    toast.type === 'default' ? "text-foreground/50 hover:text-foreground" : "text-white/50 hover:text-white"
                                )}
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    ))}
                </div>,
                document.body
            )}
        </ToastContext.Provider>
    );
};
