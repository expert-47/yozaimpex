import { useEffect, useRef } from "react";

/** Opens a native <dialog> as a modal (focus trap, Escape) and locks page scroll. */
export function useModal(open: boolean) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (!open || !dialog) return;
    dialog.showModal();
    document.documentElement.style.overflow = "hidden";
    return () => {
      dialog.close();
      document.documentElement.style.overflow = "";
    };
  }, [open]);
  return ref;
}
