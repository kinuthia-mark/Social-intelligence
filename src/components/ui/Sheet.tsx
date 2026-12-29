"use client";

import { useEffect, useRef } from "react";

/** A side panel. The native dialog keeps focus inside and closes on Escape. */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (open) ref.current?.showModal();
    else ref.current?.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      aria-label={title}
      className="m-0 ml-auto h-dvh max-h-none w-full max-w-sm bg-surface text-ink backdrop:bg-black/40"
    >
      <div className="flex min-h-full flex-col gap-5 p-6">
        <div className="flex items-center justify-between gap-4">
          <h2>{title}</h2>
          <button type="button" onClick={onClose} className="btn">Close</button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
