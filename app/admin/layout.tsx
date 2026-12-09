import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin — Melodiya",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};
export const dynamic = "force-dynamic";

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return <div lang="az">{children}</div>;
}
