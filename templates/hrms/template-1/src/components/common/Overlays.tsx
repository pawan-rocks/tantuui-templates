import type { ReactNode } from "react";
import { Button, Modal, ModalFooter, ModalHeader } from "@tantuui/react";

/** Right-side detail drawer built on the TantuUI Modal (placement="right"). */
export function DetailDrawer({
  isOpen, onClose, title, subtitle, children, footer,
}: {
  isOpen: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      placement="right"
      width="min(calc(var(--tui-spacing-96) + var(--tui-spacing-32)), 100vw)"
      header={<ModalHeader title={title} subtitle={subtitle} showCloseIcon onClose={onClose} />}
      footer={footer ? <ModalFooter>{footer}</ModalFooter> : undefined}
    >
      <div className="tui-flex tui-flex-col tui-gap-5">{children}</div>
    </Modal>
  );
}

/** Centered dialog with a title and optional footer actions. */
export function Dialog({
  isOpen, onClose, title, subtitle, children, footer, size = "md",
}: {
  isOpen: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: "sm" | "md" | "lg";
}) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      placement="center"
      size={size}
      header={<ModalHeader title={title} subtitle={subtitle} showCloseIcon onClose={onClose} />}
      footer={footer ? <ModalFooter>{footer}</ModalFooter> : undefined}
    >
      <div className="tui-flex tui-flex-col tui-gap-4">{children}</div>
    </Modal>
  );
}

export function ConfirmDialog({
  isOpen, title, message, confirmLabel = "Confirm", intent = "primary", onConfirm, onCancel,
}: {
  isOpen: boolean;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  intent?: "primary" | "danger" | "success";
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <Dialog
      isOpen={isOpen}
      onClose={onCancel}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="outline" intent="default" onClick={onCancel}>Cancel</Button>
          <Button intent={intent} onClick={onConfirm}>{confirmLabel}</Button>
        </>
      }
    >
      {message}
    </Dialog>
  );
}
