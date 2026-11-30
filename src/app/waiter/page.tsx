
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/better-auth";
import WaiterDashboard from "./WaiterDashboard";

export const dynamic = "force-dynamic";

export default async function WaiterPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  if (session.user.role !== "waiter") {
    if (session.user.role === "admin") {
      redirect("/admin");
    }

    redirect("/");
  }

  return <WaiterDashboard key={session.session.id} />;
}
