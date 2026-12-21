import { Button } from "@tantuui/react";
import { useCart } from "../../hooks/useCart";
import { Icon } from "../common/Icon";
import { useToast } from "../common/Toast";

export function WishlistButton({ productId, name, variant = "icon" }: { productId: string; name: string; variant?: "icon" | "full" }) {
  const { wishlist, toggleWishlist } = useCart();
  const toast = useToast();
  const on = wishlist.includes(productId);
  const click = () => toast.show(toggleWishlist(productId) ? "Added to wishlist" : "Removed from wishlist", "info");

  if (variant === "full") {
    return (
      <Button variant="outline" size="lg" aria-pressed={on} onClick={click} leadingIcon={<Icon name="heart" size={18} filled={on} />}>
        {on ? "Wishlisted" : "Add to Wishlist"}
      </Button>
    );
  }
  return (
    <button type="button" className={`wish-btn${on ? " is-on" : ""}`} aria-pressed={on} aria-label={`${on ? "Remove" : "Add"} ${name} ${on ? "from" : "to"} wishlist`} onClick={click}>
      <Icon name="heart" size={18} filled={on} />
    </button>
  );
}
