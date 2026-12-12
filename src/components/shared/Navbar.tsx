import Link from "next/link";
import ThemeToggle from "./ThemeToggle";

const navigation = [
  { label: "Home", href: "/" },
  { label: "Browse Menu", href: "/menu" },
];

export default function Navbar() {
  return (
    <header className="sticky top-0 z-50 border-b border-[#eee2d5] bg-[#fffaf3]/95 backdrop-blur-md transition-colors dark:border-[#51443a] dark:bg-[#211b18]/95">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#c92f24] text-2xl">
            🍕
          </span>

          <span className="text-2xl font-extrabold tracking-tight text-[#29231f] dark:text-[#fffaf3]">
            Pizza<span className="text-[#c92f24] dark:text-[#f49a36]">Hub</span>
          </span>
        </Link>

        {/* Navigation */}
        <nav className="hidden items-center gap-9 md:flex">
          {navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-semibold text-[#625951] transition hover:text-[#c92f24] dark:text-[#d1c5ba] dark:hover:text-[#f49a36]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Authentication */}
        <div className="flex items-center gap-3">
          <ThemeToggle />

          <Link
            href="/login"
            className="hidden text-sm font-semibold text-[#29231f] transition hover:text-[#c92f24] dark:text-[#fffaf3] dark:hover:text-[#f49a36] sm:block"
          >
            Sign In
          </Link>

          <Link
            href="/register"
            className="rounded-full bg-[#c92f24] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#a9231b]"
          >
            Get Started
          </Link>
        </div>
      </div>
    </header>
  );
}
