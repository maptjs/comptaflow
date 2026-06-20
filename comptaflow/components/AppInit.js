"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";

export default function AppInit() {
  const purgeExpired = useStore((s) => s.purgeExpired);

  useEffect(() => {
    const saved = localStorage.getItem("comptaflow-theme");
    if (saved) document.documentElement.setAttribute("data-theme", saved);
    purgeExpired();
  }, [purgeExpired]);

  return null;
}
