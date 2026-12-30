"use client";
// A panel that slides up from the bottom of the phone. The browser's own <dialog>
// is not used because it would cover the whole laptop screen, not the phone frame.
import { X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

type SheetProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
};

export function Sheet(props: SheetProps) {
  // On the server there is no page to attach to, and a sheet always starts closed.
  if (typeof document === "undefined") return null;
  const phone = document.getElementById("phone");
  if (!phone) return null;
  return createPortal(
    <AnimatePresence>{props.open && <SheetPanel {...props} />}</AnimatePresence>,
    phone,
  );
}

function SheetPanel({ onClose, title, children }: SheetProps) {
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const still = useReducedMotion();
  const hidden = still ? { opacity: 0 } : { y: "100%" };
  const shown = still ? { opacity: 1 } : { y: 0 };

  // Move focus into the sheet, and give it back when the sheet closes.
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    return () => before?.focus();
  }, []);

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key === "Escape") onClose();
    if (event.key !== "Tab" || !panel.current) return;
    // Keep Tab inside the sheet while it is open.
    const items = panel.current.querySelectorAll<HTMLElement>("button, a[href], input, textarea, select");
    const first = items[0];
    const last = items[items.length - 1];
    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === panel.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  }

  return (
    <div className="absolute inset-0 z-30 flex items-end" onKeyDown={onKeyDown}>
      <motion.div
        className="absolute inset-0 bg-scrim"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        onClick={onClose}
      />
      <motion.div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="card relative max-h-[85%] w-full overflow-y-auto rounded-t-[24px] px-5 pt-4 pb-[calc(2rem+env(safe-area-inset-bottom))] outline-none"
        initial={hidden}
        animate={shown}
        exit={hidden}
        transition={{ duration: 0.26, ease: "easeOut" }}
      >
        <div className="mb-2 flex items-center justify-between gap-4">
          <h2 id={titleId} className="text-xl font-extrabold">
            {title}
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="-mr-2 grid size-11 place-items-center text-soft">
            <X size={22} />
          </button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}
