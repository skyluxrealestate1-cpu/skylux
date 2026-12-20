import React from "react";
import { getAdminSession } from "@/lib/auth/permissions";
import { getSystemSubscription } from "@/db/queries/subscription";
import { redirect } from "next/navigation";
import SubscriptionDashboardClient from "./SubscriptionDashboardClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Subscription Management | SkyLux CRM",
  robots: "noindex, nofollow",
};

export default async function DevSubscriptionPage() {
  const session = await getAdminSession();

  // Strict shadow guard: only DEV_ADMIN can enter this page
  if (!session || session.user.role !== "DEV_ADMIN") {
    redirect("/admin/dashboard");
  }

  const subscriptionConfig = await getSystemSubscription();

  return <SubscriptionDashboardClient initialConfig={subscriptionConfig} />;
}
