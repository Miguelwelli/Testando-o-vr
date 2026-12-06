import type { Metadata } from "next";
import { AdminApp } from "@/components/admin/admin-app";

export const metadata: Metadata = {
  title: "Painel administrativo",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default function AdminPage() {
  const showDemoHint = !process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD === "admin123";
  return <AdminApp showDemoHint={showDemoHint} />;
}
