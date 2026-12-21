import { useRef, useState } from "react";
import { Button, Popover, Text } from "@tantuui/react";
import { Icon } from "../common/Icon";

/**
 * Floating circle button, bottom-right, that returns to the master catalog (all templates).
 * Same spot and look as the "Back to TantuUI" button on the master page. Only shown under the
 * master app (/<category>/<id>/); standalone the base path is "/" and it is hidden.
 */
export function BackToCatalog() {
  const ref = useRef<HTMLButtonElement>(null);
  const [tip, setTip] = useState(false);
  const underMaster = import.meta.env.BASE_URL.split("/").filter(Boolean).length > 0;
  if (!underMaster) return null;
  return (
    <>
      {/* The master is a different app, so this is a full page load. */}
      <Button
        ref={ref}
        intent="primary"
        size="lg"
        iconOnly
        className="back-fab"
        aria-label="Back to all templates"
        leadingIcon={<Icon name="arrowLeft" size={20} />}
        onClick={() => window.location.assign("/")}
        onMouseEnter={() => setTip(true)}
        onMouseLeave={() => setTip(false)}
        onFocus={() => setTip(true)}
        onBlur={() => setTip(false)}
      />
      <Popover triggerRef={ref} isOpen={tip} placement="left" offset={8} closeOnOutsideClick={false} closeOnEscape={false}>
        <Text as="span" size="xs" weight="medium" color="white" className="tip-popover">Back to all templates</Text>
      </Popover>
    </>
  );
}
