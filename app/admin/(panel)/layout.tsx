import { requireAdmin } from "@/lib/admin";
import { signOut } from "../actions";
import { AdminShell } from "./ui";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();
  return <AdminShell email={user.email ?? ""} signOut={signOut}>{children}</AdminShell>;
}
