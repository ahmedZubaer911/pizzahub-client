"use client";

import { Moon, Sun } from "lucide-react";

export default function ThemeToggle() {
  const toggleTheme = () => {
    const isDark = document.documentElement.classList.contains("dark");
    const nextTheme = isDark ? "light" : "dark";

    document.documentElement.classList.toggle("dark", nextTheme === "dark");

    localStorage.setItem("theme", nextTheme);
  };

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Toggle theme"
      className="flex h-10 w-10 items-center justify-center rounded-full border border-[#eee2d5] text-[#29231f] transition hover:border-[#c92f24] hover:text-[#c92f24] dark:border-[#51443a] dark:text-[#fffaf3]"
    >
      <Sun size={19} className="hidden dark:block" />
      <Moon size={19} className="block dark:hidden" />
    </button>
  );
}
