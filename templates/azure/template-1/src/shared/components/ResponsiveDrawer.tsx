"use client";
import type { ReactNode } from "react";
import { Modal, ModalFooter, ModalHeader } from "@/shared/ui";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";

interface ResponsiveDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  /** Drawer width on desktop. Defaults to 420px. */
  width?: string;
}

/** Right-side drawer on md+ screens, bottom sheet on mobile. Built on the TantuUI Modal. */
export function ResponsiveDrawer({ isOpen, onClose, title, subtitle, footer, children, width = "420px" }: ResponsiveDrawerProps) {
  const desktop = useMediaQuery("(min-width: 768px)", true);
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      placement={desktop ? "right" : "bottom"}
      width={desktop ? width : undefined}
      maxHeight={desktop ? undefined : "85vh"}
      showCloseIcon
      header={<ModalHeader title={title} subtitle={subtitle} />}
      // `footer` replaces the default footer element, so wrap it to keep TantuUI's footer layout
      footer={footer ? <ModalFooter>{footer}</ModalFooter> : undefined}
    >
      {children}
    </Modal>
  );
}
