
"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const routes: Record<string, string> = {
  "/product": "/#products",
  "/products": "/#products",
  "/contact": "/#contact",
  "/about": "/#about",
};

export default function RouteRedirect() {
  const pathname = usePathname();

  useEffect(() => {
    const destination = routes[pathname.toLowerCase()];

    if (destination) {
      window.location.replace(destination);
    }
  }, [pathname]);

  return null;
}
