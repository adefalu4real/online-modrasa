
"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import Image from "next/image";

const links = [
  { name: "Home", href: "/" },
  { name: "About Us", href: "/about" },
  { name: "Our Courses", href: "/courses" },
  { name: "How It Works", href: "/how-it-works" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      <nav className="container flex min-h-[78px] items-center justify-between gap-5">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/images/noorul-ilm-logo.png"
            alt="Noorul Ilm Online Madrasah logo"
            width={64}
            height={64}
            className="h-14 w-14 rounded-full object-contain"
            priority
          />

          <span>
            <span className="block text-xl font-bold text-[#064E3B]">
              <span className="block text-sm font-bold uppercase tracking-wider text-[#173e31]">
                Noorul Ilm
              </span>
              <span className="block text-xs text-[#a78642]">
                Online Madrasah
              </span>
            </span>

            <span className="text-[10px] uppercase tracking-[2px] text-[#C5A45D]">
              Learn • Grow • Practice
            </span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-6 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-[#252A27] transition hover:text-[#0B6B50]"
            >
              {link.name}
            </Link>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            href="/student/login"
            className="text-sm font-bold text-[#064E3B] transition hover:text-[#0B6B50]"
          >
            Student Login
          </Link>

          <Link href="/register" className="primary-btn">
            Register Now
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="rounded-lg p-2 text-[#064E3B] hover:bg-[#edf5ef] lg:hidden"
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>
      </nav>

      {/* Mobile Navigation */}
      {open && (
        <div className="border-t border-gray-100 bg-white px-6 py-5 shadow-lg lg:hidden">
          <div className="container flex flex-col gap-5">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className="font-medium text-[#252A27] hover:text-[#0B6B50]"
              >
                {link.name}
              </Link>
            ))}

            <hr className="border-gray-100" />

            <Link
              href="/student/login"
              onClick={() => setOpen(false)}
              className="font-bold text-[#064E3B]"
            >
              Student Login
            </Link>

            <Link
              href="/register"
              onClick={() => setOpen(false)}
              className="primary-btn"
            >
              Register Now
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
