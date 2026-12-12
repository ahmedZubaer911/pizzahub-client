
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";
import { SiFacebook, SiInstagram, SiX } from "@icons-pack/react-simple-icons";
import CurrentYear from "./CurrentYear";

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "Browse Menu", href: "/menu" },
  { label: "Sign In", href: "/login" },
  { label: "Create Account", href: "/register" },
];

export default function Footer() {
  return (
    <footer className="bg-[#29231f] text-white transition-colors dark:bg-[#171310]">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-8">
        {/* Brand */}
        <div>
          <Link href="/" className="text-2xl font-extrabold">
            🍕 Pizza<span className="text-[#f49a36]">Hub</span>
          </Link>

          <p className="mt-4 max-w-xs text-sm leading-7 text-white/60">
            Bringing people together, one delicious pizza at a time. Discover
            your favorites and enjoy fresh flavors delivered right to your
            doorstep.
          </p>

          <div className="mt-5 flex gap-3">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="rounded-full bg-white/10 p-2.5 transition hover:bg-[#c92f24]"
            >
              <SiFacebook size={18} />
            </a>
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram"
              className="rounded-full bg-white/10 p-2.5 transition hover:bg-[#c92f24]"
            >
              <SiInstagram size={18} />
            </a>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noreferrer"
              aria-label="X"
              className="rounded-full bg-white/10 p-2.5 transition hover:bg-[#c92f24]"
            >
              <SiX size={18} />
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="mb-5 text-lg font-bold">Quick Links</h3>
          <ul className="space-y-3">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-sm text-white/60 transition hover:text-[#f49a36]"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div>
          <h3 className="mb-5 text-lg font-bold">Contact Us</h3>
          <ul className="space-y-4 text-sm text-white/60">
            <li className="flex items-start gap-3">
              <Mail size={18} className="shrink-0 text-[#f49a36]" />
              support@pizzahub.com
            </li>
            <li className="flex items-start gap-3">
              <Phone size={18} className="shrink-0 text-[#f49a36]" />
              +880 1700-000000
            </li>
            <li className="flex items-start gap-3">
              <MapPin size={18} className="shrink-0 text-[#f49a36]" />
              Dhaka, Bangladesh
            </li>
          </ul>
        </div>

        {/* Opening Message */}
        <div>
          <h3 className="mb-5 text-lg font-bold">Hungry Yet?</h3>
          <p className="text-sm leading-7 text-white/60">
            Your next favorite pizza is just a few clicks away. Explore our menu
            and find something delicious today!
          </p>
          <Link
            href="/menu"
            className="mt-5 inline-flex rounded-full bg-[#c92f24] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#a9231b]"
          >
            Explore Menu →
          </Link>
        </div>
      </div>

      <div className="border-t border-white/10 px-5 py-6 text-center text-xs text-white/40">
        © <CurrentYear /> PizzaHub. All rights reserved.
      </div>
    </footer>
  );
}
