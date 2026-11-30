
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/better-auth";
import AdminDashboard from "./AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  // Get the current Better Auth session
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  // Not logged in
  if (!session) {
    redirect("/login");
  }

  // Logged-in customer cannot access admin dashboard
  if (session.user.role !== "admin") {
    redirect("/");
  }

  return <AdminDashboard key={session.session.id} />;
}
