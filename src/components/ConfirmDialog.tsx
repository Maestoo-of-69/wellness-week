"use client";

import { useT } from "@/lib/i18n";
import Button from "./Button";
import Modal from "./Modal";

interface ConfirmDialogProps {
  title: string;
  text: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}

export default function ConfirmDialog({ title, text, confirmLabel, onConfirm, onClose }: ConfirmDialogProps) {
  const t = useT();
  return (
    <Modal title={title} onClose={onClose}>
      <p className="mt-2 wrap-anywhere text-ink-2">{text}</p>
      <div className="mt-6 flex flex-wrap justify-end gap-3">
        <Button variant="soft" onClick={onClose}>
          {t.form.cancel}
        </Button>
        <Button variant="danger" onClick={onConfirm}>
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
