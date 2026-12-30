"use client";
// Short messages at the top, where they don't cover what you are tapping. Use: const toast = useToast(); toast("Saved");
import { AnimatePresence, motion } from "motion/react";
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

const SHOW_FOR_MS = 2600;
const ToastContext = createContext<(message: string) => void>(() => {});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<{ id: number; message: string } | null>(null);
  const show = useCallback((message: string) => setToast({ id: Date.now(), message }), []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), SHOW_FOR_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  return (
    <ToastContext value={show}>
      {children}
      <div
        role="status"
        className="pointer-events-none absolute inset-x-5 top-[calc(1rem+env(safe-area-inset-top))] z-40 flex justify-center"
      >
        <AnimatePresence mode="wait">
          {toast && (
            <motion.p
              key={toast.id}
              className="card rounded-full px-5 py-3 text-sm font-semibold"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              {toast.message}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </ToastContext>
  );
}
