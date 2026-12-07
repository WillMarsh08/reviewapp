
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/admin-auth";
import AdminDashboard from "./dashboard";

async function DashboardContent() {
  const isAdmin = await verifyAdminSession();

  if (!isAdmin) {
    redirect("/admin/login");
  }

  return <AdminDashboard />;
}

export default function AdminPage() {
  return (
    <Suspense fallback={<p style={{ padding: "40px" }}>Loading dashboard...</p>}>
      <DashboardContent />
    </Suspense>
  );
}
