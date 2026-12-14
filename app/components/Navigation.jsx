"use client";

import { Menu } from "lucide-react";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Image from "next/image";

const scrollToSection = (sectionId) => {
  const section = document.getElementById(sectionId);
  if (!section) return;

  window.scrollTo({
    top: section.getBoundingClientRect().top + window.scrollY - 64,
    behavior: "smooth",
  });
};

export default function Navigation() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const [activeSection, setActiveSection] = useState("home");

  const navItem =
    "relative px-4 py-2 rounded-md border border-transparent overflow-hidden transition-all duration-300 hover:border-red-600 hover:text-red-600 hover:text-lg before:absolute before:inset-0 before:bg-gradient-to-r before:from-transparent before:via-red-500/30 before:to-transparent before:-translate-x-full before:transition-transform before:duration-500 hover:before:translate-x-full";

  useEffect(() => {
    if (pathname !== "/") return;

    const sectionIds = ["home", "products", "about", "contact"];
    const updateFromHash = () => {
      const sectionId = window.location.hash.slice(1);
      const targetId = sectionIds.includes(sectionId) ? sectionId : "home";
      setActiveSection(targetId);
      scrollToSection(targetId);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntry = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];

        if (!visibleEntry) return;

        const sectionId = visibleEntry.target.id;
        setActiveSection(sectionId);
      },
      { rootMargin: "-56px 0px -70% 0px", threshold: 0 },
    );

    sectionIds.forEach((sectionId) => {
      const section = document.getElementById(sectionId);
      if (section) observer.observe(section);
    });

    if (window.location.hash) {
      window.requestAnimationFrame(updateFromHash);
    }

    window.addEventListener("hashchange", updateFromHash);
    window.addEventListener("popstate", updateFromHash);

    return () => {
      observer.disconnect();
      window.removeEventListener("hashchange", updateFromHash);
      window.removeEventListener("popstate", updateFromHash);
    };
  }, [pathname]);

  const getNavClass = (sectionId, path) => {
    const isActive =
      pathname === "/" ? activeSection === sectionId : pathname === path;
    return `${navItem} ${isActive ? "text-red-600 border-red-600" : ""}`;
  };
  const getNavHref = (sectionId) => `/#${sectionId}`;

  const toggleMenu = () => setIsMenuOpen((prev) => !prev);
  const closeMenu = () => setIsMenuOpen(false);
  const navigateToSection = (event, sectionId) => {
    closeMenu();
    if (pathname !== "/") return;

    event.preventDefault();
    const hash = `#${sectionId}`;
    if (window.location.hash !== hash) {
      window.history.pushState(window.history.state, "", `/${hash}`);
    }

    setActiveSection(sectionId);
    scrollToSection(sectionId);
  };

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-sm shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Bar */}
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/images/logo.png"
              alt="Bulldroid Logo"
              width={40}
              height={40}
              className="h-13 w-auto"
              priority
            />

            <div className="leading-tight">
              <p className="text-lg font-bold text-red-600">
                BULLDROID
              </p>
              <p className="text-xs text-gray-600">
                AGRI ROBOTICS PVT LTD
              </p>
            </div>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-4">
            <a
              href={getNavHref("home")}
              onClick={(event) => navigateToSection(event, "home")}
              className={getNavClass("home", "/")}
            >
              Home
            </a>

            <a
              href={getNavHref("products")}
              onClick={(event) => navigateToSection(event, "products")}
              className={getNavClass("products", "/products")}
            >
              Products
            </a>

            <a
              href={getNavHref("about")}
              onClick={(event) => navigateToSection(event, "about")}
              className={getNavClass("about", "/about")}
            >
              About Us
            </a>

            <a
              href={getNavHref("contact")}
              onClick={(event) => navigateToSection(event, "contact")}
              className={getNavClass("contact", "/contact")}
            >
              Contact
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            className={`md:hidden p-2 rounded-md transition ${
              isMenuOpen ? "bg-red-700 text-white" : "bg-transparent"
            }`}
            onClick={toggleMenu}
            aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={isMenuOpen}
          >
            <Menu className="h-6 w-6" />
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t flex flex-col gap-4">
            <a
              href={getNavHref("home")}
              onClick={(event) => navigateToSection(event, "home")}
              className={getNavClass("home", "/")}
            >
              Home
            </a>

            <a
              href={getNavHref("products")}
              onClick={(event) => navigateToSection(event, "products")}
              className={getNavClass("products", "/products")}
            >
              Products
            </a>

            <a
              href={getNavHref("about")}
              onClick={(event) => navigateToSection(event, "about")}
              className={getNavClass("about", "/about")}
            >
              About Us
            </a>

            <a
              href={getNavHref("contact")}
              onClick={(event) => navigateToSection(event, "contact")}
              className={getNavClass("contact", "/contact")}
            >
              Contact
            </a>
          </div>
        )}
      </div>
    </nav>
  );
}