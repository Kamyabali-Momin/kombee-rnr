"use client";

import React from "react";
import { Modal } from "./Modal";
import { Button } from "./Button";
import { StateIllustration } from "./StateIllustration";

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  loading = false,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "primary";
  loading?: boolean;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-md">
      <div className="flex flex-col items-center text-center gap-3.5 pt-1">
        <StateIllustration
          name={variant === "danger" ? "alert-delete" : "alert-info"}
          size="md"
        />
        <p className="text-[14px] leading-[22px] text-[var(--text-muted)] max-w-sm">
          {description}
        </p>

        <div className="flex justify-center gap-2.5 pt-2 w-full">
          <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            type="button"
            variant={variant === "danger" ? "danger" : "primary"}
            loading={loading}
            onClick={onConfirm}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
