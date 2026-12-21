import { Link } from "react-router-dom";
import { Button } from "@tantuui/react";
import { EmptyState } from "../../components/common/EmptyState";
import { PageHeader } from "../../components/common/PageHeader";
import { PriceDisplay } from "../../components/product/PriceDisplay";
import { ProductArt } from "../../components/product/ProductArt";
import { Rating } from "../../components/product/Rating";
import { productById } from "../../data/products";
import { useCart } from "../../hooks/useCart";
import { useToast } from "../../components/common/Toast";
import type { Product } from "../../types";

export function ComparePage() {
  const { compare, toggleCompare, addToCart } = useCart();
  const toast = useToast();
  const items = compare.map(productById).filter((p): p is Product => !!p);

  if (items.length === 0) {
    return <EmptyState icon="compare" title="Nothing to compare yet" text="Use the compare button on product cards to add up to 4 products." action={<Link to="/products"><Button intent="primary">Browse products</Button></Link>} />;
  }
  const specKeys = [...new Set(items.flatMap((p) => Object.keys(p.specs)))];
  const add = (p: Product) => { addToCart(p.id, { color: p.colors[0], size: p.sizes[0] }); toast.show(`${p.name} added to cart`); };

  return (
    <>
      <PageHeader title={`Compare Products (${items.length})`} crumbs={[{ label: "Home", to: "/" }, { label: "Compare" }]} />
      <div className="rtable">
        {/* Desktop: attributes as rows, products as columns. */}
        <table className="rtable__table compare-table">
          <caption className="sr-only">Product comparison</caption>
          <thead>
            <tr>
              <th scope="col"><span className="sr-only">Attribute</span></th>
              {items.map((p) => (
                <th key={p.id} scope="col">
                  <Link to={`/products/${p.id}`} className="compare-table__product"><ProductArt emoji={p.emoji} tone={p.tone} src={p.image} size="sm" /><span>{p.name}</span></Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr><th scope="row">Price</th>{items.map((p) => <td key={p.id}><PriceDisplay price={p.price} mrp={p.mrp} /></td>)}</tr>
            <tr><th scope="row">Rating</th>{items.map((p) => <td key={p.id}><Rating value={p.rating} count={p.reviewCount} /></td>)}</tr>
            <tr><th scope="row">Brand</th>{items.map((p) => <td key={p.id}>{p.brand}</td>)}</tr>
            {specKeys.map((k) => <tr key={k}><th scope="row">{k}</th>{items.map((p) => <td key={p.id}>{p.specs[k] ?? "-"}</td>)}</tr>)}
            <tr>
              <th scope="row"><span className="sr-only">Actions</span></th>
              {items.map((p) => (
                <td key={p.id}>
                  <div className="row-actions">
                    <Button size="sm" intent="primary" onClick={() => add(p)}>Add to Cart</Button>
                    <Button size="sm" variant="plain" intent="danger" onClick={() => toggleCompare(p.id)}>Remove</Button>
                  </div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
        {/* Mobile: one card per product. */}
        <ul className="rtable__cards">
          {items.map((p) => (
            <li key={p.id} className="rtable__card">
              <div className="rtable__card-title"><Link to={`/products/${p.id}`} className="compare-table__product"><ProductArt emoji={p.emoji} tone={p.tone} src={p.image} size="sm" /><span>{p.name}</span></Link></div>
              <dl>
                <div className="rtable__card-row"><dt>Price</dt><dd><PriceDisplay price={p.price} mrp={p.mrp} /></dd></div>
                <div className="rtable__card-row"><dt>Rating</dt><dd><Rating value={p.rating} count={p.reviewCount} /></dd></div>
                {Object.entries(p.specs).map(([k, v]) => <div key={k} className="rtable__card-row"><dt>{k}</dt><dd>{v}</dd></div>)}
              </dl>
              <div className="row-actions">
                <Button size="sm" intent="primary" onClick={() => add(p)}>Add to Cart</Button>
                <Button size="sm" variant="plain" intent="danger" onClick={() => toggleCompare(p.id)}>Remove</Button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
