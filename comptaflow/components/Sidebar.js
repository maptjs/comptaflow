"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/dashboard", label: "Dashboard", icon: "▤" },
  { href: "/production", label: "Production Center", icon: "▥" },
  { href: "/clients", label: "Clients", icon: "◔" },
  { href: "/documents", label: "Documents", icon: "▦" },
  { href: "/export", label: "Export", icon: "⇪" },
  { href: "/archives", label: "Archives", icon: "▣" },
  { href: "/journal", label: "Journal", icon: "≣" },
  { href: "/recycle", label: "Corbeille", icon: "♻" }
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="bg-ink text-[#E7E9E2] p-6 flex flex-col gap-7 h-full">
      <div className="flex items-center gap-2.5 px-1">
        <div className="w-9 h-9 rounded-full border border-white/30 flex items-center justify-center font-display font-extrabold text-[13px]">
          CF
        </div>
        <div>
          <div className="font-display font-bold text-[16.5px]">ComptaFlow</div>
          <div className="text-[10.5px] text-[#9AA4B8] uppercase tracking-wider">Document OS</div>
        </div>
      </div>

      <nav className="flex flex-col gap-0.5">
        {NAV.map((item) => {
          const active = pathname?.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13.5px] ${
                active ? "bg-white/10 text-white font-semibold" : "text-[#C4CAD8]"
              }`}
            >
              {active && <span className="absolute -left-4 top-2 bottom-2 w-[3px] bg-ochre rounded" />}
              <span className="w-4 text-center opacity-85">{item.icon}</span>
              {item.label}
            </Link>
          );
        })}
        <div className="text-[10px] tracking-wider uppercase text-[#717C92] mt-3 mb-1 px-2.5">Système</div>
        <Link
          href="/settings"
          className={`relative flex items-center gap-2.5 px-2.5 py-2 rounded-md text-[13.5px] ${
            pathname?.startsWith("/settings") ? "bg-white/10 text-white font-semibold" : "text-[#C4CAD8]"
          }`}
        >
          {pathname?.startsWith("/settings") && <span className="absolute -left-4 top-2 bottom-2 w-[3px] bg-ochre rounded" />}
          <span className="w-4 text-center opacity-85">⚙</span>
          Réglages
        </Link>
      </nav>

      <div className="mt-auto flex items-center gap-2 px-2.5 py-2 rounded-md bg-white/5 text-[11.5px] text-[#9AA4B8]">
        <span className="w-1.5 h-1.5 rounded-full bg-green" />
        Cabinet Benali &amp; Associés
      </div>
    </aside>
  );
}
