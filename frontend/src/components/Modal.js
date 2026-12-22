"use client";

import { useEffect, useRef } from "react";

/** Dialog bawaan browser: fokus terkunci di dalam, Esc dan klik di luar menutupnya. */
export default function Modal({ label, onClose, className = "", children }) {
  const dialog = useRef(null);

  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-label={label}
      onClose={() => !dialog.current?.open && onClose()}
      onClick={(event) => event.target === event.currentTarget && dialog.current.close()}
      className={`modal ${className}`}
    >
      {children}
    </dialog>
  );
}
