"use client";

import React from "react";
import NewLeadModal from "@/components/admin/skylux/NewLeadModal";

interface CreateLeadModalProps {
  isOpen: boolean;
  onClose: () => void;
  agents?: Array<{ id: string; name: string }>;
  isManager?: boolean;
}

export default function CreateLeadModal({
  isOpen,
  onClose,
  agents = [],
  isManager = false,
}: CreateLeadModalProps) {
  return (
    <NewLeadModal
      open={isOpen}
      onClose={onClose}
      agents={agents}
      isManager={isManager}
    />
  );
}
