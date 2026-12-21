import type { ReactNode } from "react";
import { Modal as TuiModal, ModalFooter, ModalHeader } from "@tantuui/react";
import { useMediaQuery } from "../../hooks/useMediaQuery";

interface OverlayProps {
  isOpen: boolean;
  onClose: () => void;
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}

/** Centered dialog. Becomes a bottom sheet on phones. */
export function Modal({ isOpen, onClose, title, subtitle, children, footer }: OverlayProps) {
  const isMobile = useMediaQuery("(max-width: 767px)");
  return (
    <TuiModal
      isOpen={isOpen}
      onClose={onClose}
      {...(isMobile ? { placement: "bottom" as const, width: "100%", maxHeight: "90vh" } : { placement: "center" as const, size: "md" as const })}
      header={<ModalHeader title={title} subtitle={subtitle} showCloseIcon onClose={onClose} />}
      footer={footer ? <ModalFooter>{footer}</ModalFooter> : undefined}
    >
      <div className="stack">{children}</div>
    </TuiModal>
  );
}

/** Side drawer (left or right) on desktop. On phones every overlay becomes a bottom sheet. */
export function Drawer({ side = "right", ...p }: OverlayProps & { side?: "left" | "right" }) {
  const isMobile = useMediaQuery("(max-width: 767px)");
  return (
    <TuiModal
      isOpen={p.isOpen}
      onClose={p.onClose}
      {...(isMobile
        ? { placement: "bottom" as const, width: "100%", maxHeight: "90vh" }
        : { placement: side, width: "min(24rem, 100vw)" })}
      header={<ModalHeader title={p.title} subtitle={p.subtitle} showCloseIcon onClose={p.onClose} />}
      footer={p.footer ? <ModalFooter>{p.footer}</ModalFooter> : undefined}
    >
      <div className="stack">{p.children}</div>
    </TuiModal>
  );
}
