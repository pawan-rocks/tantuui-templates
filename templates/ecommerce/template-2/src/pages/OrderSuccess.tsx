import { Link } from "react-router-dom";
import { Icon } from "../components/Icon";
import { useStore } from "../hooks/useStore";
import { inr } from "../data/catalog";

export function OrderSuccessPage() {
  const { lastOrder } = useStore();
  return (
    <div className="container">
      <div className="card success">
        <span className="success__badge"><Icon name="check" size={40} /></span>
        <h1>Order Placed!</h1>
        <p className="muted">{lastOrder ? <>Your order <strong>{lastOrder.id}</strong> has been confirmed.</> : "Your order has been confirmed."}</p>
        {lastOrder && (
          <dl className="kv">
            <div><dt>Items</dt><dd>{lastOrder.count}</dd></div>
            <div><dt>Total paid</dt><dd>{inr(lastOrder.total)}</dd></div>
            <div><dt>Placed on</dt><dd>{lastOrder.placedAt}</dd></div>
            <div><dt>Delivering to</dt><dd className="kv__wrap">{lastOrder.address}</dd></div>
          </dl>
        )}
        <div className="row row--center">
          <Link className="btn-link btn-link--primary" to="/account/orders">Track Order</Link>
          <Link className="btn-link" to="/">Continue Shopping</Link>
        </div>
      </div>
    </div>
  );
}
