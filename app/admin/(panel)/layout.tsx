import { requireAdmin } from "@/lib/admin";
import { signOut } from "../actions";
import { AdminNav } from "./nav";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();
  return (
    <div className="admin grid md:grid-cols-[240px_1fr]">
      <aside className="md:sticky md:top-0 md:h-screen border-b md:border-b-0 md:border-r border-[var(--line-light)] p-4 flex md:flex-col gap-4">
        <div className="px-2 pt-2">
          <p className="font-display text-[26px] leading-none">Melodiya</p>
          <p className="a-label mt-1">Admin panel</p>
        </div>
        <AdminNav />
        <form action={signOut} className="md:hidden ml-auto"><button className="a-btn-ghost">Çıxış</button></form>
        <div className="mt-auto hidden md:block px-2">
          <p className="text-[13px] text-[var(--slate)] break-all">{user.email}</p>
          <form action={signOut} className="mt-3"><button className="a-btn-ghost w-full">Çıxış</button></form>
        </div>
      </aside>
      <main className="p-5 md:p-10 min-w-0">{children}</main>
    </div>
  );
}
