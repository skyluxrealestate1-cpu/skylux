import React from "react";
import AdminSidebar from "@/components/admin/AdminSidebar";
import AdminTopbar from "@/components/admin/AdminTopbar";
import { getAdminSession } from "@/lib/auth/permissions";
import { checkIsSystemLocked } from "@/db/queries/subscription";
import { getMyTodayAttendanceStatus } from "@/db/queries/hr";

import DeactivatedScreen from "@/components/admin/DeactivatedScreen";
import LockoutScreen from "@/components/admin/LockoutScreen";
import LockoutWarningBanner from "@/components/admin/LockoutWarningBanner";
import AdminMobileBottomNav from "@/components/admin/AdminMobileBottomNav";
import AdminI18nWrapper from "@/components/admin/AdminI18nWrapper";
import Link from "next/link";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "SkyLux CRM — Every lead, unit and deal, in one place",
  robots: "noindex, nofollow",
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getAdminSession();

  // If user is deactivated by super admin, show clean suspended account screen with logout button
  if (session?.isDeactivated) {
    return (
      <AdminI18nWrapper>
        <DeactivatedScreen email={session.user.email} />
      </AdminI18nWrapper>
    );
  }

  // If no session (e.g. on login page), render children directly
  if (!session) {
    return (
      <AdminI18nWrapper>
        <div className="min-h-screen bg-page text-ink flex flex-col justify-center transition-colors">
          {children}
        </div>
      </AdminI18nWrapper>
    );
  }

  // Evaluate System Subscription Lockout Status & Worker Attendance Status
  const [lockStatus, todayAttendance] = await Promise.all([
    checkIsSystemLocked(),
    getMyTodayAttendanceStatus(session.user.id, session.user.email),
  ]);
  const isDevAdmin = session.user.role === "DEV_ADMIN";

  // System is Locked: Block everyone EXCEPT Dev Admin!
  if (lockStatus.isLocked && !isDevAdmin) {
    return (
      <AdminI18nWrapper>
        <LockoutScreen
          amount={lockStatus.config.amount}
          currency={lockStatus.config.currency}
          billingPeriod={lockStatus.config.billingPeriod}
          titleEn={lockStatus.config.titleEn}
          titleAr={lockStatus.config.titleAr}
          messageEn={lockStatus.config.messageEn}
          messageAr={lockStatus.config.messageAr}
          reasonPoints={lockStatus.config.reasonPoints}
          paymentMethodEn={lockStatus.config.paymentMethodEn}
          paymentMethodAr={lockStatus.config.paymentMethodAr}
          paymentDetailsEn={lockStatus.config.paymentDetailsEn}
          paymentDetailsAr={lockStatus.config.paymentDetailsAr}
          contactWhatsapp={lockStatus.config.contactWhatsapp}
        />
      </AdminI18nWrapper>
    );
  }

  // Determine if grace period warning banner should be displayed
  const showWarningBanner =
    !isDevAdmin &&
    lockStatus.isScheduled &&
    lockStatus.hoursRemaining !== null &&
    lockStatus.hoursRemaining <= (lockStatus.config.gracePeriodHours || 24);

  return (
    <AdminI18nWrapper>
      <div className="min-h-screen bg-page text-ink flex flex-col md:flex-row transition-colors">
        {/* Desktop Sidebar */}
        <AdminSidebar
          userRole={session.user.role}
          permissions={session.user.permissions}
        />

        <div className="flex-1 flex flex-col min-w-0">
          {/* Dev Admin Stealth Lockout Notice */}
          {isDevAdmin && lockStatus.isLocked && (
            <div className="bg-rose-950/80 border-b border-rose-500/30 text-rose-300 text-xs px-4 py-2 font-mono flex items-center justify-between z-30">
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                <span>Dev Stealth Mode: System is LOCKED for all Super Admins, Sales, and Staff.</span>
              </span>
              <Link
                href="/admin/subscription"
                className="underline font-bold hover:text-white transition-colors"
              >
                Subscription Controls →
              </Link>
            </div>
          )}

          {/* Grace Period Warning Banner for Staff */}
          {showWarningBanner && (
            <LockoutWarningBanner
              amount={lockStatus.config.amount}
              currency={lockStatus.config.currency}
              lockAt={lockStatus.config.lockAt ? new Date(lockStatus.config.lockAt).toISOString() : null}
              hoursRemaining={lockStatus.hoursRemaining}
              titleEn={lockStatus.config.titleEn}
              titleAr={lockStatus.config.titleAr}
              contactWhatsapp={lockStatus.config.contactWhatsapp}
            />
          )}

          {/* Topbar Header */}
          <AdminTopbar
            userName={session.user.name}
            userEmail={session.user.email}
            userRole={session.user.role}
            todayAttendance={todayAttendance}
          />

          {/* Main Content Area with mobile safe padding */}
          <main className="flex-1 p-3.5 sm:p-6 md:p-8 pb-28 md:pb-8 overflow-y-auto overflow-x-clip max-w-7xl w-full mx-auto min-w-0">
            {children}
          </main>
        </div>

        {/* Mobile App Bottom Navigation Bar */}
        <AdminMobileBottomNav
          userRole={session.user.role}
          permissions={session.user.permissions}
          userName={session.user.name}
          userEmail={session.user.email}
        />
      </div>
    </AdminI18nWrapper>
  );
}
