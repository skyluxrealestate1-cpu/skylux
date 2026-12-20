"use client";

import React, { useState } from "react";
import { updateAdminUserAction, deleteAdminUserAction } from "@/app/admin-actions";
import type { AdminRole } from "@/types";
import { useRouter } from "next/navigation";
import { Trash2, Power, KeyRound } from "lucide-react";
import ConfirmModal from "@/components/admin/ConfirmModal";
import UpdateAdminPasswordModal from "@/components/admin/UpdateAdminPasswordModal";
import { useLanguage } from "@/components/LanguageContext";

interface AdminRowActionsProps {
  admin: {
    id: string;
    name: string;
    email: string;
    role: string;
    permissions: string[] | null;
    isActive: boolean;
  };
  currentUserId: string;
  isSuperAdmin: boolean;
}

export default function AdminRowActions({
  admin,
  currentUserId,
  isSuperAdmin,
}: AdminRowActionsProps) {
  const router = useRouter();
  const { language } = useLanguage();
  const isArabic = language === "ar";
  const [loading, setLoading] = useState(false);
  const [confirmRoleOpen, setConfirmRoleOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [passwordResetOpen, setPasswordResetOpen] = useState(false);
  const isSelf = admin.id === currentUserId;

  const handleToggleActive = async () => {
    if (isSelf) return;
    setLoading(true);
    await updateAdminUserAction(admin.id, { isActive: !admin.isActive });
    setLoading(false);
    router.refresh();
  };

  const nextRole: AdminRole = admin.role === "SUPER_ADMIN" ? "ADMIN" : "SUPER_ADMIN";

  const executeRoleToggle = async () => {
    setLoading(true);
    await updateAdminUserAction(admin.id, { role: nextRole });
    setLoading(false);
    setConfirmRoleOpen(false);
    router.refresh();
  };

  const executeDelete = async () => {
    setLoading(true);
    const res = await deleteAdminUserAction(admin.id);
    setLoading(false);
    setConfirmDeleteOpen(false);

    if (!res.success) {
      alert(res.error || (isArabic ? "فشل حذف الحساب" : "Failed to delete account"));
    } else {
      router.refresh();
    }
  };

  const roleLabel = admin.role === "SUPER_ADMIN"
    ? (isArabic ? "مشرف عام" : "SUPER ADMIN")
    : (isArabic ? "مسؤول" : "ADMIN");

  const nextRoleLabel = nextRole === "SUPER_ADMIN"
    ? (isArabic ? "مشرف عام" : "SUPER ADMIN")
    : (isArabic ? "مسؤول" : "ADMIN");

  return (
    <>
      <div className="flex items-center justify-end gap-2">
        {/* Role Badge / Toggle Button for SuperAdmin */}
        {isSuperAdmin && !isSelf ? (
          <button
            onClick={() => setConfirmRoleOpen(true)}
            disabled={loading}
            className={`px-2.5 py-1 rounded-md text-[10px] font-sans font-bold uppercase border transition-all ${
              admin.role === "SUPER_ADMIN"
                ? "bg-[#D4AF37]/10 text-[var(--crm-accent)] border-[#D4AF37]/30 hover:bg-[#D4AF37]/20"
                : "bg-chip text-muted border-line hover:bg-chip-hover"
            }`}
            title={isArabic ? "اضغط للتبديل بين مشرف عام ومسؤول" : "Click to toggle Super Admin / Admin"}
          >
            {roleLabel}
          </button>
        ) : (
          <span
            className={`px-2.5 py-1 rounded-md text-[10px] font-sans font-bold uppercase border ${
              admin.role === "SUPER_ADMIN"
                ? "bg-[#D4AF37]/10 text-[var(--crm-accent)] border-[#D4AF37]/30"
                : "bg-chip text-muted border-line"
            }`}
          >
            {roleLabel}
          </span>
        )}

        {/* Reset Password Button (Super Admin Only) */}
        {isSuperAdmin && (
          <button
            onClick={() => setPasswordResetOpen(true)}
            disabled={loading}
            className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 border border-amber-500/20 transition-colors"
            title={isArabic ? "تحديث كلمة مرور الموظف" : "Reset Staff Password"}
          >
            <KeyRound size={12} />
          </button>
        )}

        {/* Active Toggle Button */}
        {!isSelf && (
          <button
            onClick={handleToggleActive}
            disabled={loading}
            className={`p-1.5 rounded-lg border transition-colors ${
              admin.isActive
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20"
                : "bg-rose-500/10 text-rose-400 border-rose-500/20 hover:bg-rose-500/20"
            }`}
            title={
              admin.isActive
                ? (isArabic ? "تعطيل الحساب مؤقتاً" : "Deactivate Account")
                : (isArabic ? "إعادة تفعيل الحساب" : "Activate Account")
            }
          >
            <Power size={12} />
          </button>
        )}

        {/* Delete Button */}
        {isSuperAdmin && !isSelf && (
          <button
            onClick={() => setConfirmDeleteOpen(true)}
            disabled={loading}
            className="p-1.5 rounded-lg bg-chip text-muted hover:text-rose-400 hover:bg-rose-500/10 border border-line transition-colors"
            title={isArabic ? "حذف حساب المسؤول" : "Delete Admin"}
          >
            <Trash2 size={12} />
          </button>
        )}
      </div>

      {/* Role Change Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmRoleOpen}
        title={isArabic ? "تعديل صلاحية المسؤول" : "Modify Administrator Role"}
        description={
          isArabic
            ? `هل أنت متأكد من تغيير مستوى صلاحيات ${admin.name} (${admin.email}) إلى ${nextRoleLabel}؟`
            : `Are you sure you want to change the security tier of ${admin.name} (${admin.email}) to ${nextRole}?`
        }
        confirmText={isArabic ? `تحويل إلى ${nextRoleLabel}` : `Change to ${nextRole}`}
        variant="primary"
        loading={loading}
        onConfirm={executeRoleToggle}
        onCancel={() => setConfirmRoleOpen(false)}
      />

      {/* Delete Admin Confirmation Modal */}
      <ConfirmModal
        isOpen={confirmDeleteOpen}
        title={isArabic ? "حذف حساب المسؤول نهائياً" : "Delete Administrator Account"}
        description={
          isArabic
            ? `هل أنت متأكد من حذف حساب ${admin.name} (${admin.email}) بشكل نهائي؟ لا يمكن التراجع عن هذا الإجراء.`
            : `Are you sure you want to permanently delete ${admin.name} (${admin.email})? This action cannot be undone.`
        }
        confirmText={isArabic ? "حذف الحساب" : "Delete Account"}
        variant="danger"
        loading={loading}
        onConfirm={executeDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
      />

      {/* Update/Reset Password Modal */}
      <UpdateAdminPasswordModal
        isOpen={passwordResetOpen}
        onClose={() => setPasswordResetOpen(false)}
        admin={admin}
      />
    </>
  );
}

