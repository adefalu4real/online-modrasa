"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { BookOpen, Mail } from "lucide-react";
import Image from "next/image";

const subscribe = () => () => {};

export default function Footer() {
  const year = useSyncExternalStore(
    subscribe,
    () => new Date().getFullYear(),
    () => 2026
  );

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="flex items-center gap-3">
             <Image
                                       src="/images/noorul-ilm-logo.png"
                                       alt="Noorul Ilm Online Madrasah logo"
                                       width={64}
                                       height={64}
                                       className="h-14 w-14 rounded-full object-contain"
                                       priority
                                     />
              <p className="text-sm font-bold uppercase tracking-wider text-[#173e31]">
                Noorul Ilm
              </p>
              <p className="text-xs text-[#a78642]">Online Madrasah</p>
            </div>

            <p className="mt-4 max-w-sm">
              Making authentic Islamic education accessible
              through personalised online teaching for
              children and adults.
            </p>

            <p className="mt-4 flex items-center gap-2">
              <Mail size={16} className="text-[#C5A45D]" />
              <Link href="/contact" className="underline underline-offset-4 hover:text-white">
                Contact us through our contact page.
              </Link>
            </p>
          </div>

          <div>
            <h3 className="font-bold">Quick Links</h3>
            <div className="mt-4 flex flex-col">
              <Link href="/">Home</Link>
              <Link href="/about">About Us</Link>
              <Link href="/courses">Our Courses</Link>
              <Link href="/how-it-works">How It Works</Link>
              <Link href="/contact">Contact</Link>
              <Link href="/signin">Student &amp; Admin Sign In</Link>
            </div>
          </div>

          <div>
            <h3 className="font-bold">Our Courses</h3>
            <div className="mt-4 flex flex-col">
              <Link href="/courses/arabic-language">
                Arabic Language
              </Link>
              <Link href="/courses/quran-studies">
                Quran Studies
              </Link>
              <Link href="/courses/islamic-studies">
                Islamic Studies
              </Link>
            </div>
          </div>
        </div>

        <div className="footer-bottom flex flex-wrap justify-between gap-3">
          <span>
            {"©"} {year} Noorul Ilm Online Madrasah.
            All rights reserved.
          </span>

          <span>Learn • Grow • Practice</span>
        </div>
      </div>
    </footer>
  );
}
