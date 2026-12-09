"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/admin", l: "Dashboard" },
  { href: "/admin/requests", l: "Müraciətlər" },
  { href: "/admin/concerts", l: "Konsertlər" },
  { href: "/admin/content", l: "Məzmun" },
  { href: "/admin/messages", l: "Mesajlar" },
  { href: "/admin/password", l: "Şifrəni dəyiş" },
];

export function AdminNav() {
  const p = usePathname();
  return (
    <nav className="a-nav flex md:flex-col gap-1 overflow-x-auto" aria-label="Admin">
      {LINKS.map((x) => {
        const active = x.href === "/admin" ? p === "/admin" : p.startsWith(x.href);
        return <Link key={x.href} href={x.href} aria-current={active ? "page" : undefined} className="whitespace-nowrap">{x.l}</Link>;
      })}
    </nav>
  );
}
