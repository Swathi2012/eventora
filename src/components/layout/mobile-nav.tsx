"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type NavLink = {
  label: string;
  href: string;
};

type MobileNavProps = {
  links: NavLink[];
};

export default function MobileNav({
  links,
}: MobileNavProps) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();

  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close the menu when the route changes.
//   useEffect(() => {
//     setIsOpen(false);
//   }, [pathname]);

  // Support Escape and keyboard focus.
  useEffect(() => {
    if (!isOpen) return;

    const firstLink = menuRef.current?.querySelector("a");
    firstLink?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="lg:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-label={isOpen ? "Close menu" : "Open menu"}
        aria-expanded={isOpen}
        aria-controls="eventora-mobile-menu"
        onClick={() => setIsOpen(!isOpen)}
        className="rounded-xl border border-violet-200 bg-white p-3 text-violet-700 transition hover:bg-violet-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
      >
        <span aria-hidden="true" className="text-xl">
          {isOpen ? "✕" : "☰"}
        </span>
      </button>

      {isOpen && (
        <div
          ref={menuRef}
          id="eventora-mobile-menu"
          className="absolute left-0 right-0 top-full z-50 border-b border-violet-100 bg-white p-5 shadow-xl"
        >
          <nav
            aria-label="Mobile navigation"
            className="flex flex-col gap-2"
          >
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsOpen(false)}
                aria-current={
                  pathname === link.href ? "page" : undefined
                }
                className="rounded-xl px-4 py-3 font-semibold text-slate-700 transition hover:bg-violet-100 hover:text-violet-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-600"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </div>
  );
}

