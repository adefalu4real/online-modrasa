"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { BookOpen, Mail, MapPin } from "lucide-react";

export default function Footer() {
  const [year, setYear] = useState(0);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="flex items-center gap-3">
              <BookOpen size={30} className="text-[#C5A45D]" />
              <h2 className="text-2xl font-bold">
                Online Madrasah
              </h2>
            </div>

            <p className="mt-4 max-w-sm">
              Making authentic Islamic education accessible
              through personalised online teaching for
              children and adults.
            </p>

            <p className="mt-4 flex items-center gap-2">
              <Mail size={16} className="text-[#C5A45D]" />
              Contact us through our contact page.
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
            {"©"} {year} Online Madrasah.
            All rights reserved.
          </span>

          <span>Learn • Grow • Practice</span>
        </div>
      </div>
    </footer>
  );
}