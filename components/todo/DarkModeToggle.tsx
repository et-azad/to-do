"use client";

import { useCallback } from "react";
import { Sun, Moon } from "lucide-react";

const STORAGE_KEY = "theme";

export function DarkModeToggle() {
  // No React state needed — the `.dark` class on <html> (set by the inline <head>
  // script before first paint) is the single source of truth.  CSS `dark:hidden` /
  // `dark:block` toggles the icon, so server and client always render identical HTML
  // and there is no hydration mismatch.
  const toggle = useCallback(() => {
    const next = !document.documentElement.classList.contains("dark");
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem(STORAGE_KEY, next ? "dark" : "light");
  }, []);

  return (
    <button
      onClick={toggle}
      aria-label="Toggle theme"
      title="Toggle theme"
      className="
        fixed bottom-6 right-6 z-50
        h-12 w-12 rounded-full
        bg-primary text-primary-foreground
        shadow-lg shadow-primary/30
        border border-primary/20
        flex items-center justify-center
        hover:scale-110 hover:shadow-xl hover:shadow-primary/40
        active:scale-95
        transition-all duration-200
      "
    >
      {/* Both icons are always rendered; CSS shows the correct one based on the
          .dark class — identical HTML on server and client, zero hydration mismatch. */}
      <Sun  className="w-5 h-5 hidden dark:block" />
      <Moon className="w-5 h-5 block dark:hidden" />
    </button>
  );
}
