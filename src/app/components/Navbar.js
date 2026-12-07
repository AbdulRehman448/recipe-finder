"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import useFavorites from "../hooks/useFavorites";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/recipes", label: "Recipes" },
  { href: "/favorites", label: "Favorites" },
];

export default function Navbar() {
  const pathname = usePathname();
  const { ids } = useFavorites();
  const [open, setOpen] = useState(false);

  const isActive = (href) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header className="sticky-top site-header">
      <nav className="navbar navbar-expand-lg py-3">
        <div className="container">
          <Link
            href="/"
            className="navbar-brand p-0"
            aria-label="Recipe Finder home"
            onClick={() => setOpen(false)}
          >
            <Image
              src="/recipe-finder-logo.png"
              alt="Recipe Finder"
              width={920}
              height={408}
              priority
              className="site-logo"
            />
          </Link>

          <button
            className="navbar-toggler border-0 shadow-none"
            type="button"
            aria-controls="mainNavbar"
            aria-expanded={open}
            aria-label="Toggle navigation"
            onClick={() => setOpen((value) => !value)}
          >
            <i className={`fa-solid ${open ? "fa-xmark" : "fa-bars"} fs-4`}></i>
          </button>

          <div
            className={`collapse navbar-collapse ${open ? "show" : ""}`}
            id="mainNavbar"
          >
            <ul className="navbar-nav ms-auto align-items-lg-center gap-lg-2 pt-3 pt-lg-0">
              {LINKS.map((link) => (
                <li className="nav-item" key={link.href}>
                  <Link
                    href={link.href}
                    className={`nav-link fw-semibold px-lg-3 ${
                      isActive(link.href) ? "nav-link-active" : ""
                    }`}
                    onClick={() => setOpen(false)}
                  >
                    {link.label}
                    {link.href === "/favorites" && ids.length > 0 && (
                      <span className="badge rounded-pill bg-danger ms-2">
                        {ids.length}
                      </span>
                    )}
                  </Link>
                </li>
              ))}

              <li className="nav-item ms-lg-2 mt-2 mt-lg-0">
                <Link
                  href="/add-recipe"
                  className="btn btn-primary-custom"
                  onClick={() => setOpen(false)}
                >
                  <i className="fa-solid fa-plus me-2"></i>
                  Add Recipe
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
}
