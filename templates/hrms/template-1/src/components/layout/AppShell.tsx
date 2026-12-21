import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Modal, ModalHeader } from "@tantuui/react";
import { AppHeader } from "./AppHeader";
import { AppSidebar } from "./AppSidebar";
import { BackToCatalog } from "./BackToCatalog";
import { useMediaQuery } from "../../lib/hooks";

/**
 * Responsive shell.
 * Desktop (>= 1024px): persistent sidebar, user can collapse to icons.
 * Tablet (768-1023px): icon rail.
 * Mobile (< 768px): sidebar becomes a left drawer.
 */
export function AppShell() {
  const isMobile = useMediaQuery("(max-width: 767px)");
  const isTablet = useMediaQuery("(min-width: 768px) and (max-width: 1023px)");
  const [userCollapsed, setUserCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => { setDrawerOpen(false); }, [pathname]);
  useEffect(() => { window.scrollTo({ top: 0 }); }, [pathname]);

  const collapsed = !isMobile && (isTablet || userCollapsed);
  const cls = ["app", collapsed ? "app--collapsed" : "", isMobile ? "app--no-sidebar" : ""].filter(Boolean).join(" ");

  return (
    <div className={cls}>
      <a href="#main" className="sr-only">Skip to content</a>
      <AppHeader
        showMenuButton={isMobile}
        onMenu={() => setDrawerOpen(true)}
        onToggleSidebar={() => setUserCollapsed((c) => !c)}
        canCollapse={!isTablet}
      />
      {!isMobile && <AppSidebar collapsed={collapsed} />}
      <main id="main" className="main">
        <Outlet />
      </main>
      <BackToCatalog />
      {isMobile && (
        <Modal
          isOpen={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          placement="left"
          width="min(var(--tui-spacing-80), 85vw)"
          header={<ModalHeader title="TantuUI-HRMS" showCloseIcon onClose={() => setDrawerOpen(false)} />}
        >
          <AppSidebar drawer onNavigate={() => setDrawerOpen(false)} />
        </Modal>
      )}
    </div>
  );
}
