import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

// Shared by the full-screen overlays: opens the <dialog>, holds the page still
// behind it, and fades it out before it is removed.
export default function useModal(onClose, closeMs) {
  const dialogRef = useRef(null);
  const [isClosing, setIsClosing] = useState(false);
  const close = useCallback(() => setIsClosing(true), []);

  // A layout effect, so the dialog closes while still on the page and focus returns.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const { body, documentElement } = document;
    // Values are put back as found, because one overlay can open above another.
    const before = { overflow: documentElement.style.overflow, padding: body.style.paddingRight };
    const scrollbar = window.innerWidth - documentElement.clientWidth;
    documentElement.style.overflow = "hidden";
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    if (!dialog.open) dialog.showModal();
    dialog.focus(); // start on the overlay itself, not with a ring around the close button
    return () => {
      if (dialog.open) dialog.close();
      documentElement.style.overflow = before.overflow;
      body.style.paddingRight = before.padding;
    };
  }, []);

  useEffect(() => {
    if (!isClosing) return undefined;
    const timer = setTimeout(onClose, closeMs);
    return () => clearTimeout(timer);
  }, [isClosing, onClose, closeMs]);

  return { dialogRef, isClosing, close };
}
