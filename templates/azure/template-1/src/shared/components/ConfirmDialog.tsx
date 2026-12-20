"use client";
import type { ReactNode } from "react";
import { Button, Modal, ModalFooter, ModalHeader, Text } from "@/shared/ui";

interface ConfirmDialogProps {
  isOpen: boolean;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}

/** Centered TantuUI Modal for destructive confirmations. */
export function ConfirmDialog({ isOpen, title, children, confirmLabel, onConfirm, onClose }: ConfirmDialogProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      width="420px"
      showCloseIcon
      header={<ModalHeader title={title} />}
      footer={
        <ModalFooter>
          <Button variant="outline" size="md" onClick={onClose}>Cancel</Button>
          <Button intent="danger" size="md" onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</Button>
        </ModalFooter>
      }
    >
      <Text as="div" size="sm">{children}</Text>
    </Modal>
  );
}
