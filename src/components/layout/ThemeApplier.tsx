"use client";

import { useEffect } from "react";
import { useUI } from "@/lib/store";

/** Loads saved preferences after hydration, so server and browser HTML match. */
export function ThemeApplier() {
  useEffect(() => {
    void useUI.persist.rehydrate();
    const apply = () => { document.documentElement.dataset.theme = useUI.getState().theme; };
    apply();
    return useUI.subscribe(apply);
  }, []);
  return null;
}
